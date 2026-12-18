<?php
/**
 * Saúde+ — "Movimento agora" (painel, SOMENTE UPAs).
 * POST (JSON + X-CSRF-Token): { "nivel": "baixo" | "medio" | "alto" }
 * Grava o nível e o horário. O site do cidadão mostra Baixo/Médio por 1h30 e Alto por 1 hora.
 */
declare(strict_types=1);

require __DIR__ . '/../auth.php';

try {
    [$u, $d] = pedido_de_alteracao();
    if ($u['unidade_tipo'] !== 'upa') {
        responder_json(403, ['ok' => false, 'erro' => 'O movimento só é informado pelas UPAs.']);
    }
    $nivel = validar_opcao($d['nivel'] ?? null, NIVEIS_MOVIMENTO, 'nivel');

    $pdo = conectar();
    $pdo->prepare('UPDATE unidades SET movimento = ?, movimento_em = NOW() WHERE id = ? AND tipo = \'upa\'')
        ->execute([$nivel, $u['unidade_id']]);
    $stmt = $pdo->prepare('SELECT movimento, movimento_em FROM unidades WHERE id = ?');
    $stmt->execute([$u['unidade_id']]);
    $m = $stmt->fetch();

    responder_json(200, ['ok' => true, 'movimento' => ['nivel' => $m['movimento'], 'em' => data_iso($m['movimento_em']), 'minutos_atras' => 0]]);
} catch (Throwable $e) {
    erro_interno($e);
}
