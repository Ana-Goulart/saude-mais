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

/** Envia uma resposta JSON e encerra. */
function responder_json(int $status, array $dados): void
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('X-Content-Type-Options: nosniff');
    header('Cache-Control: no-store');
    echo json_encode($dados, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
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
        $pdo->exec("SET time_zone = '-03:00'");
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
