<?php
/**
 * Saúde+ — login do painel das unidades.
 * POST (JSON) { "usuario": "upa.norte", "senha": "..." } + cabeçalho X-CSRF-Token (de api/sessao.php)
 *
 * - Senha conferida com password_verify (o banco guarda só o hash).
 * - 5 erros do mesmo usuário + IP em 15 minutos = bloqueio de 15 minutos
 *   (e 20 erros do mesmo IP, somando todos os usuários).
 * - Ao entrar, o id da sessão é trocado (session_regenerate_id) e o token CSRF também.
 */
declare(strict_types=1);

require __DIR__ . '/auth.php';

exigir_metodo(['POST']);
iniciar_sessao();
exigir_csrf();
$dados = ler_json();

// Mesmo com dados mal formatados, a resposta é a mesma de "senha errada"
$usuario = is_string($dados['usuario'] ?? null) ? strtolower(trim($dados['usuario'])) : '';
$senha   = is_string($dados['senha'] ?? null) ? $dados['senha'] : '';
$formatoOk = preg_match('/^[a-z0-9._-]{3,60}$/', $usuario) === 1 && $senha !== '' && strlen($senha) <= 200;
$usuarioRegistro = substr(preg_replace('/[^a-z0-9._-]/', '', $usuario) ?? '', 0, 60) ?: '?';

const MENSAGEM_ERRO = 'Usuário ou senha incorretos.';
// Hash de uma senha qualquer: usado quando o usuário não existe, para a resposta
// demorar o mesmo tempo (assim não dá para descobrir quais usuários existem).
const HASH_FALSO = '$2y$10$qld6fOs45MfufR4LtGE/TOiaESlqKqUIUp5J.7ACObn0ZWUM4uFg6';

try {
    $pdo = conectar();
    $ip = ip_do_pedido();

    // Limpeza: tentativas com mais de 1 dia não servem mais
    $pdo->exec('DELETE FROM tentativas_login WHERE criado_em < NOW() - INTERVAL 1 DAY');

    $falta = segundos_de_bloqueio($pdo, $usuarioRegistro, $ip);
    if ($falta > 0) {
        $minutos = (int)ceil($falta / 60);
        header('Retry-After: ' . $falta);
        responder_json(429, [
            'ok'     => false,
            'codigo' => 'bloqueado',
            'erro'   => "Muitas tentativas erradas. Tente de novo em $minutos minuto(s).",
            'minutos' => $minutos,
        ]);
    }

    // Registra a tentativa ANTES de conferir a senha (e apaga se der certo).
    // Assim, vários pedidos ao mesmo tempo não passam do limite de 5.
    registrar_erro_login($pdo, $usuarioRegistro, $ip);

    $linha = false;
    if ($formatoOk) {
        $stmt = $pdo->prepare(
            'SELECT up.id, up.senha_hash
               FROM usuarios_painel up
               LEFT JOIN unidades un ON un.id = up.unidade_id
              WHERE up.usuario = ? AND ' . SQL_USUARIO_VALIDO
        );
        $stmt->execute([$usuario]);
        $linha = $stmt->fetch();
    }
    $senhaOk = password_verify($formatoOk ? $senha : '', $linha ? $linha['senha_hash'] : HASH_FALSO);

    if (!$linha || !$senhaOk) {
        responder_json(401, ['ok' => false, 'codigo' => 'credenciais', 'erro' => MENSAGEM_ERRO]);
    }

    // Deu certo: limpa os erros deste usuário + IP, troca o id da sessão e o token
    $pdo->prepare('DELETE FROM tentativas_login WHERE usuario = ? AND ip = ?')->execute([$usuarioRegistro, $ip]);
    session_regenerate_id(true);
    $_SESSION = [
        'usuario_id' => (int)$linha['id'],
        'ultimo_uso' => time(),
    ];
    $csrf = novo_token_csrf();

    $atualiza = $pdo->prepare('UPDATE usuarios_painel SET ultimo_acesso = NOW() WHERE id = ?');
    $atualiza->execute([(int)$linha['id']]);
    // Se o PHP passar a usar um algoritmo mais forte, o hash é atualizado sem ninguém perceber
    if (password_needs_rehash($linha['senha_hash'], PASSWORD_DEFAULT)) {
        try {
            $pdo->prepare('UPDATE usuarios_painel SET senha_hash = ? WHERE id = ?')
                ->execute([password_hash($senha, PASSWORD_DEFAULT), (int)$linha['id']]);
        } catch (Throwable $e) {
            error_log('[Saúde+] rehash: ' . $e->getMessage()); // não impede o login
        }
    }

    $u = usuario_da_sessao();
    responder_json(200, ['ok' => true, 'csrf' => $csrf, 'usuario' => $u['usuario'], 'papel' => $u['papel'], 'unidade' => $u['unidade_nome']]);
} catch (Throwable $e) {
    erro_interno($e);
}
