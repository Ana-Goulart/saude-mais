<?php
/**
 * Saúde+ — funções do PAINEL DAS UNIDADES: sessão, login, CSRF e validação.
 *
 * Arquivo interno: é incluído pelos endpoints (login.php, painel/*.php)
 * e bloqueado no .htaccess para quem tentar abrir pelo navegador.
 *
 * Regras de segurança (resumo):
 * - Sessão PHP com cookie HttpOnly + Secure + SameSite=Strict (só funciona em https).
 * - Toda ação que altera dados exige POST com JSON e o cabeçalho X-CSRF-Token.
 * - O usuário é relido do banco a cada pedido: se for desativado, perde o acesso na hora.
 * - A unidade que pode ser alterada vem SEMPRE da sessão, nunca do navegador.
 */
declare(strict_types=1);

require_once __DIR__ . '/db.php';

if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

const SESSAO_NOME        = 'saudemais_painel';
const SESSAO_INATIVIDADE = 7200;   // segundos sem uso até sair sozinho (2 horas)
const JSON_TAMANHO_MAX   = 65536;  // bytes aceitos no corpo de um pedido

// Limite de tentativas de login
const LOGIN_JANELA_MINUTOS  = 15;  // janela e duração do bloqueio
const LOGIN_MAX_ERROS       = 5;   // por usuário + IP
const LOGIN_MAX_ERROS_IP    = 20;  // por IP, somando todos os usuários

// Listas fixas (iguais às do site)
const FUNCOES = ['medico', 'enfermeiro', 'tecnico_enfermagem', 'dentista', 'auxiliar_saude_bucal',
                 'psicologo', 'agente_saude', 'farmaceutico', 'recepcao', 'interprete'];
const TURNOS  = ['manha', 'tarde', 'noite', 'integral'];
const NIVEIS_MOVIMENTO = ['baixo', 'medio', 'alto'];

// ---------------------------------------------------------------------------
// Sessão
// ---------------------------------------------------------------------------
function iniciar_sessao(): void
{
    if (session_status() === PHP_SESSION_ACTIVE) {
        return;
    }
    ini_set('session.use_strict_mode', '1');   // não aceita id de sessão inventado
    ini_set('session.use_only_cookies', '1');  // id só por cookie, nunca pela URL
    ini_set('session.use_trans_sid', '0');
    // Sem isto, o PHP pode apagar a sessão depois de ~24 min (padrão), antes das 2 horas
    ini_set('session.gc_maxlifetime', (string)SESSAO_INATIVIDADE);
    session_name(SESSAO_NOME);
    session_set_cookie_params([
        'lifetime' => 0,          // some ao fechar o navegador
        'path'     => '/',
        'secure'   => true,       // só em https
        'httponly' => true,       // JavaScript não consegue ler
        'samesite' => 'Strict',   // não é enviado a partir de outros sites
    ]);
    session_start();

    // Saída automática por inatividade
    $agora = time();
    if (isset($_SESSION['ultimo_uso']) && $agora - (int)$_SESSION['ultimo_uso'] > SESSAO_INATIVIDADE) {
        $_SESSION = [];
        session_regenerate_id(true);
    }
    $_SESSION['ultimo_uso'] = $agora;
}

function encerrar_sessao(): void
{
    iniciar_sessao();
    $_SESSION = [];
    $p = session_get_cookie_params();
    setcookie(session_name(), '', [
        'expires'  => time() - 3600,
        'path'     => $p['path'],
        'secure'   => $p['secure'],
        'httponly' => $p['httponly'],
        'samesite' => $p['samesite'],
    ]);
    session_destroy();
}

// ---------------------------------------------------------------------------
// CSRF: um token aleatório por sessão, enviado pelo painel no cabeçalho X-CSRF-Token
// ---------------------------------------------------------------------------
function token_csrf(): string
{
    if (empty($_SESSION['csrf']) || !is_string($_SESSION['csrf'])) {
        $_SESSION['csrf'] = bin2hex(random_bytes(32));
    }
    return $_SESSION['csrf'];
}

function novo_token_csrf(): string
{
    $_SESSION['csrf'] = bin2hex(random_bytes(32));
    return $_SESSION['csrf'];
}

function exigir_csrf(): void
{
    $enviado = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $guardado = $_SESSION['csrf'] ?? '';
    if (!is_string($enviado) || !is_string($guardado) || $guardado === '' || !hash_equals($guardado, $enviado)) {
        responder_json(403, [
            'ok'     => false,
            'codigo' => 'csrf',
            'erro'   => 'Sessão expirada. Recarregue a página e tente de novo.',
        ]);
    }
}

// ---------------------------------------------------------------------------
// Pedidos
// ---------------------------------------------------------------------------
function exigir_metodo(array $permitidos): string
{
    $metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if (!in_array($metodo, $permitidos, true)) {
        header('Allow: ' . implode(', ', $permitidos));
        responder_json(405, ['ok' => false, 'erro' => 'Método não permitido.']);
    }
    return $metodo;
}

/** Lê o corpo JSON de um POST (com limite de tamanho). Sempre devolve um array. */
function ler_json(): array
{
    $tipo = (string)($_SERVER['CONTENT_TYPE'] ?? '');
    if (stripos($tipo, 'application/json') !== 0) {
        responder_json(415, ['ok' => false, 'erro' => 'Envie os dados em JSON.']);
    }
    $bruto = file_get_contents('php://input', false, null, 0, JSON_TAMANHO_MAX + 1);
    if ($bruto === false || strlen($bruto) > JSON_TAMANHO_MAX) {
        responder_json(413, ['ok' => false, 'erro' => 'Dados grandes demais.']);
    }
    $dados = json_decode($bruto, true, 8);
    if (!is_array($dados)) {
        responder_json(400, ['ok' => false, 'erro' => 'Dados inválidos.']);
    }
    return $dados;
}

/** Atalho para os endpoints do painel que alteram dados: POST + JSON + login + CSRF. */
function pedido_de_alteracao(): array
{
    exigir_metodo(['POST']);
    $usuario = exigir_login();
    exigir_csrf();
    return [$usuario, ler_json()];
}

// ---------------------------------------------------------------------------
// Login
// ---------------------------------------------------------------------------
/**
 * Usuário logado, relido do banco (com a unidade dele), ou null.
 * Só vale para usuários ativos e ligados a uma unidade.
 */
function usuario_da_sessao(): ?array
{
    iniciar_sessao();
    $id = $_SESSION['usuario_id'] ?? null;
    if (!is_int($id)) {
        return null;
    }
    $stmt = conectar()->prepare(
        'SELECT up.id, up.usuario, up.nome, up.unidade_id,
                un.nome AS unidade_nome, un.tipo AS unidade_tipo
           FROM usuarios_painel up
           JOIN unidades un ON un.id = up.unidade_id
          WHERE up.id = ? AND up.ativo = 1 AND un.ativo = 1'
    );
    $stmt->execute([$id]);
    $linha = $stmt->fetch();
    if (!$linha) {
        $_SESSION = [];
        return null;
    }
    $linha['id'] = (int)$linha['id'];
    $linha['unidade_id'] = (int)$linha['unidade_id'];
    return $linha;
}

function exigir_login(): array
{
    $usuario = usuario_da_sessao();
    if ($usuario === null) {
        responder_json(401, ['ok' => false, 'codigo' => 'login', 'erro' => 'Faça login para continuar.']);
    }
    return $usuario;
}

function ip_do_pedido(): string
{
    // REMOTE_ADDR é o único endereço confiável (cabeçalhos como X-Forwarded-For podem ser inventados)
    return substr((string)($_SERVER['REMOTE_ADDR'] ?? 'desconhecido'), 0, 45);
}

/**
 * Quantos segundos faltam para o bloqueio acabar (0 = pode tentar).
 * Bloqueia com 5 erros do mesmo usuário + IP, ou 20 erros do mesmo IP, nos últimos 15 minutos.
 */
function segundos_de_bloqueio(PDO $pdo, string $usuario, string $ip): int
{
    $janela = LOGIN_JANELA_MINUTOS * 60;
    $consultas = [
        ['SELECT COUNT(*) AS erros, TIMESTAMPDIFF(SECOND, MAX(criado_em), NOW()) AS idade
            FROM tentativas_login
           WHERE usuario = ? AND ip = ? AND criado_em > NOW() - INTERVAL ? MINUTE',
         [$usuario, $ip, LOGIN_JANELA_MINUTOS], LOGIN_MAX_ERROS],
        ['SELECT COUNT(*) AS erros, TIMESTAMPDIFF(SECOND, MAX(criado_em), NOW()) AS idade
            FROM tentativas_login
           WHERE ip = ? AND criado_em > NOW() - INTERVAL ? MINUTE',
         [$ip, LOGIN_JANELA_MINUTOS], LOGIN_MAX_ERROS_IP],
    ];
    $falta = 0;
    foreach ($consultas as [$sql, $params, $limite]) {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $r = $stmt->fetch();
        if ((int)$r['erros'] >= $limite) {
            $falta = max($falta, $janela - (int)$r['idade']);
        }
    }
    return max(0, $falta);
}

function registrar_erro_login(PDO $pdo, string $usuario, string $ip): void
{
    $stmt = $pdo->prepare('INSERT INTO tentativas_login (usuario, ip, criado_em) VALUES (?, ?, NOW())');
    $stmt->execute([$usuario, $ip]);
}

// ---------------------------------------------------------------------------
// Validação dos campos recebidos
// ---------------------------------------------------------------------------
function erro_validacao(string $mensagem): void
{
    responder_json(422, ['ok' => false, 'codigo' => 'validacao', 'erro' => $mensagem]);
}

/** Número inteiro positivo (aceita 5 ou "5"). */
function validar_id($valor): int
{
    $id = (is_int($valor) || is_string($valor))
        ? filter_var($valor, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1, 'max_range' => 4294967295]])
        : false;
    if ($id === false) {
        erro_validacao('Identificador inválido.');
    }
    return $id;
}

/** Texto curto: tira espaços nas pontas e caracteres de controle; '' vira null. */
function validar_texto($valor, int $maximo, string $campo): ?string
{
    if ($valor === null) {
        return null;
    }
    if (!is_string($valor) || !mb_check_encoding($valor, 'UTF-8')) {
        erro_validacao("Campo \"$campo\" inválido.");
    }
    $texto = trim((string)preg_replace('/[\x00-\x1F\x7F]/u', ' ', $valor));
    if (mb_strlen($texto) > $maximo) {
        erro_validacao("Campo \"$campo\": no máximo $maximo caracteres.");
    }
    return $texto === '' ? null : $texto;
}

function validar_opcao($valor, array $opcoes, string $campo): string
{
    if (!is_string($valor) || !in_array($valor, $opcoes, true)) {
        erro_validacao("Campo \"$campo\" inválido.");
    }
    return $valor;
}

function validar_bool($valor, string $campo): bool
{
    if (!is_bool($valor)) {
        erro_validacao("Campo \"$campo\" inválido.");
    }
    return $valor;
}

/** Lista de valores sem repetição, com tamanho máximo. */
function validar_lista($valor, int $maximo, string $campo): array
{
    // ($valor === array_values($valor)) confere que é uma lista [..], não um objeto {..}
    if (!is_array($valor) || $valor !== array_values($valor) || count($valor) > $maximo) {
        erro_validacao("Campo \"$campo\" inválido.");
    }
    return $valor;
}

/** Códigos de idioma cadastrados na tabela idiomas. */
function idiomas_validos(PDO $pdo): array
{
    return $pdo->query('SELECT codigo FROM idiomas ORDER BY codigo')->fetchAll(PDO::FETCH_COLUMN);
}
