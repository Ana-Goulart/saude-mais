<?php
/**
 * Saúde+ — "Equipe de hoje" (painel).
 * POST (JSON + X-CSRF-Token):
 *   { "profissionais": [ { "id": 5, "presente": true }, { "id": 8, "presente": false } ] }
 * Um toque no painel manda 1 pessoa; "Confirmar equipe de hoje" manda todas.
 * Grava presente_hoje e atualizado_em = agora (horário de Brasília).
 * Se QUALQUER id não for da unidade do usuário, nada é gravado.
 */
declare(strict_types=1);

require __DIR__ . '/../auth.php';

try {
    [$u, $d] = pedido_de_alteracao();
    $unidadeId = $u['unidade_id'];
    $itens = validar_lista($d['profissionais'] ?? null, 300, 'profissionais');
    if (!$itens) {
        erro_validacao('Nenhum profissional enviado.');
    }

    $marcacoes = [];
    foreach ($itens as $item) {
        if (!is_array($item)) {
            erro_validacao('Dados inválidos.');
        }
        $marcacoes[validar_id($item['id'] ?? null)] = validar_bool($item['presente'] ?? null, 'presente');
    }

    $pdo = conectar();
    $pdo->beginTransaction();

    // Só profissionais ativos DESTA unidade
    $stmt = $pdo->prepare('SELECT id FROM profissionais WHERE unidade_id = ? AND ativo = 1 FOR UPDATE');
    $stmt->execute([$unidadeId]);
    $daUnidade = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));
    foreach (array_keys($marcacoes) as $id) {
        if (!in_array($id, $daUnidade, true)) {
            $pdo->rollBack();
            responder_json(404, ['ok' => false, 'erro' => 'Profissional não encontrado nesta unidade.']);
        }
    }

    $upd = $pdo->prepare('UPDATE profissionais SET presente_hoje = ?, atualizado_em = NOW() WHERE id = ? AND unidade_id = ?');
    foreach ($marcacoes as $id => $presente) {
        $upd->execute([$presente ? 1 : 0, $id, $unidadeId]);
    }
    $agora = $pdo->query('SELECT NOW()')->fetchColumn();
    $pdo->commit();

    responder_json(200, ['ok' => true, 'atualizados' => count($marcacoes), 'atualizado_em' => data_iso((string)$agora)]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    erro_interno($e);
}
