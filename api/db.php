<?php
/**
 * Saúde+ — funções comuns da API: ler a configuração,
 * conectar ao MySQL (PDO) e responder em JSON.
 */
declare(strict_types=1);

// Arquivo interno: só pode ser incluído por outros arquivos, nunca aberto pelo navegador.
if (realpath($_SERVER['SCRIPT_FILENAME'] ?? '') === __FILE__) {
    http_response_code(404);
    exit;
}

// Horário de Brasília em todo o PHP (a HostGator pode estar em outro fuso).
// O MySQL usa o mesmo fuso: veja SET time_zone em conectar().
const FUSO = 'America/Sao_Paulo';
date_default_timezone_set(FUSO);

// Avisos do PHP (Warning, Deprecated...) NUNCA podem sair no meio do JSON:
// o site não conseguiria ler a resposta e cairia no arquivo de reserva.
// Eles vão só para o log de erros da hospedagem; qualquer texto solto é descartado.
ini_set('display_errors', '0');
ini_set('log_errors', '1');
ob_start();

/** Envia uma resposta JSON e encerra. */
function responder_json(int $status, array $dados): void
{
    while (ob_get_level() > 0) {
        ob_end_clean(); // descarta qualquer texto que tenha escapado antes do JSON
    }
    $json = json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    if ($json === false) {
        error_log('[Saúde+] json_encode: ' . json_last_error_msg());
        $status = 500;
        $json = '{"ok":false,"erro":"Erro ao montar a resposta."}';
    }
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    // Dados que mudam a toda hora (movimento, equipe, notícias): nunca guardar em cache,
    // nem no navegador, nem em servidores no meio do caminho.
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');
    echo $json;
    exit;
}

/**
 * Data do banco ("AAAA-MM-DD HH:MM:SS", horário de Brasília) -> ISO 8601 com fuso,
 * ex.: "2026-12-18T14:20:00-03:00". Assim o navegador sabe exatamente que horário é,
 * mesmo num celular configurado em outro fuso.
 */
function data_iso(?string $valor): ?string
{
    if ($valor === null || $valor === '') {
        return null;
    }
    $d = DateTimeImmutable::createFromFormat('Y-m-d H:i:s', $valor, new DateTimeZone(FUSO));
    return $d ? $d->format(DATE_ATOM) : null;
}

/** Lê api/config.php (uma única vez). */
function config(): array
{
    static $config = null;
    if ($config === null) {
        $arquivo = __DIR__ . '/config.php';
        if (!is_file($arquivo)) {
            responder_json(500, [
                'ok'   => false,
                'erro' => 'Configuração ausente: copie api/config.example.php para api/config.php e preencha os dados do banco.',
            ]);
        }
        $config = require $arquivo;
    }
    return $config;
}

/** Abre (uma única vez) a conexão com o banco. */
function conectar(): PDO
{
    static $pdo = null;
    if ($pdo === null) {
        $c = config();
        $dsn = sprintf('mysql:host=%s;dbname=%s;charset=utf8mb4', $c['db_host'], $c['db_name']);
        $pdo = new PDO($dsn, $c['db_user'], $c['db_pass'], [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION, // erros viram exceções
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,       // resultados como arrays com nomes
            PDO::ATTR_EMULATE_PREPARES   => false,                  // prepared statements reais
        ]);
        // O servidor da HostGator pode estar em outro fuso; usamos o horário de Brasília
        // para que NOW() e CURDATE() correspondam ao "hoje" do Brasil.
        // O deslocamento vem do próprio PHP (America/Sao_Paulo): hoje '-03:00'. Se o horário
        // de verão voltar, PHP e MySQL continuam iguais. (Valor gerado aqui, não vem do usuário.)
        $pdo->exec("SET time_zone = '" . (new DateTimeImmutable('now', new DateTimeZone(FUSO)))->format('P') . "'");
    }
    return $pdo;
}

/** Resposta padrão de erro interno (esconde detalhes, a menos que debug = true). */
function erro_interno(Throwable $e): void
{
    error_log('[Saúde+] ' . $e->getMessage());
    $resposta = ['ok' => false, 'erro' => 'Erro ao consultar o banco de dados.'];
    if (!empty(config()['debug'])) {
        $resposta['detalhe'] = $e->getMessage();
    }
    responder_json(500, $resposta);
}
