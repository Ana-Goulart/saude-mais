<?php
/**
 * Saúde+ — API pública de notícias de saúde
 *
 * GET api/noticias.php?cidade=cidade-exemplo
 *   -> SÓ as notícias PUBLICADAS dessa cidade, da mais recente para a mais antiga,
 *      em todos os idiomas. Cada tradução é um item; as traduções da mesma notícia
 *      têm o mesmo "grupo_id". O site escolhe a versão no idioma da pessoa
 *      (ou mostra em português, com o aviso "Disponível apenas em português").
 *
 * Rascunhos (publicada = 0) nunca saem aqui.
 */
declare(strict_types=1);

require __DIR__ . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    responder_json(405, ['ok' => false, 'erro' => 'Método não permitido. Use GET.']);
}

const MAX_NOTICIAS_SITE = 500; // traduções devolvidas (as mais recentes)

$cidade = strtolower(trim((string)($_GET['cidade'] ?? '')));
if (!preg_match('/^[a-z0-9-]{1,60}$/', $cidade)) {
    responder_json(400, ['ok' => false, 'erro' => 'Parâmetro "cidade" inválido. Exemplo: cidade=cidade-exemplo']);
}

try {
    $stmt = conectar()->prepare(
        'SELECT id, grupo_id, idioma, categoria, titulo, resumo, conteudo, data_publicacao
           FROM noticias
          WHERE cidade_id = ? AND publicada = 1
          ORDER BY data_publicacao DESC, grupo_id DESC, id
          LIMIT ' . MAX_NOTICIAS_SITE
    );
    $stmt->execute([$cidade]);
    $noticias = [];
    foreach ($stmt->fetchAll() as $n) {
        $noticias[] = [
            'id'        => (int)$n['id'],
            'grupo_id'  => (int)$n['grupo_id'],
            'idioma'    => $n['idioma'],
            'categoria' => $n['categoria'],
            'titulo'    => $n['titulo'],
            'resumo'    => $n['resumo'],
            'texto'     => $n['conteudo'],
            'data'      => $n['data_publicacao'],   // "AAAA-MM-DD" (ISO 8601)
        ];
    }
    responder_json(200, ['ok' => true, 'cidade' => $cidade, 'total' => count($noticias), 'noticias' => $noticias]);
} catch (Throwable $e) {
    erro_interno($e);
}
