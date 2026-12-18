<?php
/**
 * Saúde+ — notícias no painel (SOMENTE o perfil "comunicacao").
 *
 * GET  -> todas as notícias da cidade do usuário (publicadas e rascunhos)
 * POST (JSON + X-CSRF-Token):
 *   { "acao": "criar",   "idioma": "pt", "titulo": "...", "resumo": "...", "texto": "...",
 *     "categoria": "vacinacao", "data": "2026-12-18", "publicada": true|false,
 *     "versao_de": null | <id de uma notícia> }      // liga a tradução à mesma notícia (grupo_id)
 *   { "acao": "editar",   "id": 5, ...mesmos campos... }
 *   { "acao": "publicar", "id": 5, "publicada": true|false }
 *   { "acao": "excluir",  "id": 5 }
 *
 * Segurança:
 * - Só o perfil "comunicacao" entra (as equipes das unidades recebem 403), conferido no servidor.
 * - A cidade vem SEMPRE da sessão: uma notícia de outra cidade dá "não encontrada".
 * - Cada notícia tem no máximo 1 versão por idioma (o banco também garante).
 */
declare(strict_types=1);

require __DIR__ . '/../auth.php';

const CATEGORIAS_NOTICIA = ['vacinacao', 'campanhas', 'dengue', 'avisos', 'horarios'];
const MAX_NOTICIAS_CIDADE = 2000;
const TAM_TITULO = 200;
const TAM_RESUMO = 400;
const TAM_TEXTO  = 10000;

function listar_noticias(PDO $pdo, string $cidade): array
{
    $stmt = $pdo->prepare(
        'SELECT id, grupo_id, idioma, categoria, titulo, resumo, conteudo, publicada, data_publicacao, atualizado_em
           FROM noticias
          WHERE cidade_id = ?
          ORDER BY data_publicacao DESC, grupo_id DESC, id'
    );
    $stmt->execute([$cidade]);
    $lista = [];
    foreach ($stmt->fetchAll() as $n) {
        $lista[] = [
            'id'            => (int)$n['id'],
            'grupo_id'      => (int)$n['grupo_id'],
            'idioma'        => $n['idioma'],
            'categoria'     => $n['categoria'],
            'titulo'        => $n['titulo'],
            'resumo'        => $n['resumo'],
            'texto'         => $n['conteudo'],
            'publicada'     => (bool)$n['publicada'],
            'data'          => $n['data_publicacao'],
            'atualizado_em' => data_iso($n['atualizado_em']),
        ];
    }
    return $lista;
}

/** Lê e valida os campos de uma notícia. */
function campos_noticia(PDO $pdo, array $d): array
{
    $titulo = validar_texto($d['titulo'] ?? null, TAM_TITULO, 'título');
    $resumo = validar_texto($d['resumo'] ?? null, TAM_RESUMO, 'resumo');
    if ($titulo === null) {
        erro_validacao('Preencha o título.');
    }
    if ($resumo === null) {
        erro_validacao('Preencha o resumo.');
    }
    $versaoDe = $d['versao_de'] ?? null;
    return [
        'idioma'    => validar_opcao($d['idioma'] ?? null, idiomas_validos($pdo), 'idioma'),
        'titulo'    => $titulo,
        'resumo'    => $resumo,
        'texto'     => validar_texto_longo($d['texto'] ?? null, TAM_TEXTO, 'texto'),
        'categoria' => validar_opcao($d['categoria'] ?? null, CATEGORIAS_NOTICIA, 'categoria'),
        'data'      => validar_data($d['data'] ?? null, 'data'),
        'publicada' => validar_bool($d['publicada'] ?? null, 'publicada'),
        'versao_de' => ($versaoDe === null || $versaoDe === '') ? null : validar_id($versaoDe),
    ];
}

/** Notícia da cidade do usuário (trava a linha até o fim da transação), ou 404. */
function noticia_da_cidade(PDO $pdo, int $id, string $cidade): array
{
    $stmt = $pdo->prepare('SELECT id, grupo_id, idioma FROM noticias WHERE id = ? AND cidade_id = ? FOR UPDATE');
    $stmt->execute([$id, $cidade]);
    $n = $stmt->fetch();
    if (!$n) {
        $pdo->rollBack();
        responder_json(404, ['ok' => false, 'erro' => 'Notícia não encontrada.']);
    }
    return $n;
}

/** Em qual grupo a notícia vai ficar: o da notícia escolhida em "versão de", ou um grupo novo. */
function grupo_destino(PDO $pdo, ?int $versaoDe, string $cidade, ?int $grupoAtual): int
{
    if ($versaoDe !== null) {
        $stmt = $pdo->prepare('SELECT grupo_id FROM noticias WHERE id = ? AND cidade_id = ? FOR UPDATE');
        $stmt->execute([$versaoDe, $cidade]);
        $g = $stmt->fetchColumn();
        if ($g === false) {
            $pdo->rollBack();
            erro_validacao('A notícia escolhida em "Versão de" não existe mais.');
        }
        return (int)$g;
    }
    if ($grupoAtual !== null) {
        return $grupoAtual;
    }
    // Grupo novo: o maior número + 1. Travar a linha do maior grupo faz duas notícias
    // criadas no mesmo instante esperarem uma pela outra (e não ganharem o mesmo grupo).
    $maior = $pdo->query('SELECT grupo_id FROM noticias ORDER BY grupo_id DESC LIMIT 1 FOR UPDATE')->fetchColumn();
    return ($maior === false ? 0 : (int)$maior) + 1;
}

/** Uma notícia só pode ter UMA versão em cada idioma. */
function exigir_idioma_livre(PDO $pdo, int $grupo, string $idioma, int $ignorarId): void
{
    $stmt = $pdo->prepare('SELECT id FROM noticias WHERE grupo_id = ? AND idioma = ? AND id <> ?');
    $stmt->execute([$grupo, $idioma, $ignorarId]);
    if ($stmt->fetch()) {
        $pdo->rollBack();
        responder_json(409, ['ok' => false, 'codigo' => 'idioma_repetido',
            'erro' => 'Esta notícia já tem uma versão neste idioma. Edite a versão que já existe.']);
    }
}

try {
    $metodo = exigir_metodo(['GET', 'POST']);
    $pdo = conectar();

    if ($metodo === 'GET') {
        $u = exigir_login(PAPEL_COMUNICACAO);
        responder_json(200, ['ok' => true, 'cidade' => $u['cidade_id'], 'noticias' => listar_noticias($pdo, $u['cidade_id'])]);
    }

    [$u, $d] = pedido_de_alteracao(PAPEL_COMUNICACAO);
    $cidade = (string)$u['cidade_id'];
    $acao = validar_opcao($d['acao'] ?? null, ['criar', 'editar', 'publicar', 'excluir'], 'acao');
    // Primeiro valida tudo; só depois mexe no banco
    $id = $acao === 'criar' ? 0 : validar_id($d['id'] ?? null);
    $c = in_array($acao, ['criar', 'editar'], true) ? campos_noticia($pdo, $d) : null;
    $publicada = $acao === 'publicar' ? validar_bool($d['publicada'] ?? null, 'publicada') : null;

    $pdo->beginTransaction();
    if ($acao === 'criar') {
        $conta = $pdo->prepare('SELECT COUNT(*) FROM noticias WHERE cidade_id = ?');
        $conta->execute([$cidade]);
        if ((int)$conta->fetchColumn() >= MAX_NOTICIAS_CIDADE) {
            $pdo->rollBack();
            erro_validacao('Limite de notícias atingido. Exclua notícias antigas.');
        }
        $grupo = grupo_destino($pdo, $c['versao_de'], $cidade, null);
        exigir_idioma_livre($pdo, $grupo, $c['idioma'], 0);
        $pdo->prepare('INSERT INTO noticias (grupo_id, cidade_id, idioma, categoria, titulo, resumo, conteudo,
                                             publicada, data_publicacao, autor_id, criado_em, atualizado_em)
                       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())')
            ->execute([$grupo, $cidade, $c['idioma'], $c['categoria'], $c['titulo'], $c['resumo'], $c['texto'],
                       $c['publicada'] ? 1 : 0, $c['data'], $u['id']]);
        $id = (int)$pdo->lastInsertId();
    } elseif ($acao === 'editar') {
        $atual = noticia_da_cidade($pdo, $id, $cidade);
        if ($c['versao_de'] === $id) {
            $c['versao_de'] = null; // "versão de si mesma" = continua no mesmo grupo
        }
        $grupo = grupo_destino($pdo, $c['versao_de'], $cidade, (int)$atual['grupo_id']);
        exigir_idioma_livre($pdo, $grupo, $c['idioma'], $id);
        $pdo->prepare('UPDATE noticias
                          SET grupo_id = ?, idioma = ?, categoria = ?, titulo = ?, resumo = ?, conteudo = ?,
                              publicada = ?, data_publicacao = ?, autor_id = ?, atualizado_em = NOW()
                        WHERE id = ? AND cidade_id = ?')
            ->execute([$grupo, $c['idioma'], $c['categoria'], $c['titulo'], $c['resumo'], $c['texto'],
                       $c['publicada'] ? 1 : 0, $c['data'], $u['id'], $id, $cidade]);
    } elseif ($acao === 'publicar') {
        noticia_da_cidade($pdo, $id, $cidade);
        $pdo->prepare('UPDATE noticias SET publicada = ?, autor_id = ?, atualizado_em = NOW() WHERE id = ? AND cidade_id = ?')
            ->execute([$publicada ? 1 : 0, $u['id'], $id, $cidade]);
    } else {
        noticia_da_cidade($pdo, $id, $cidade);
        $pdo->prepare('DELETE FROM noticias WHERE id = ? AND cidade_id = ?')->execute([$id, $cidade]);
    }
    $pdo->commit();

    responder_json(200, ['ok' => true, 'id' => $id, 'noticias' => listar_noticias($pdo, $cidade)]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    // Duas pessoas salvando a mesma tradução ao mesmo tempo: o banco recusa (chave única)
    if ($e instanceof PDOException && ($e->errorInfo[1] ?? null) === 1062) {
        responder_json(409, ['ok' => false, 'codigo' => 'idioma_repetido',
            'erro' => 'Esta notícia já tem uma versão neste idioma. Edite a versão que já existe.']);
    }
    erro_interno($e);
}
