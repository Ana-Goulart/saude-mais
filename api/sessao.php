<?php
/**
 * Saúde+ — situação da sessão do painel. GET.
 *
 * Sempre devolve um token CSRF (o painel precisa dele até para fazer login).
 * Logado: devolve também o usuário e o perfil ("papel"):
 *   'unidade'     -> com a unidade dele (e o movimento, se for UPA);
 *   'comunicacao' -> com a cidade dele (unidade = null).
 */
declare(strict_types=1);

require __DIR__ . '/auth.php';

exigir_metodo(['GET']);

try {
    $u = usuario_da_sessao();
    $csrf = token_csrf();
    if ($u === null) {
        responder_json(200, ['ok' => true, 'logado' => false, 'csrf' => $csrf]);
    }

    if ($u['papel'] !== PAPEL_UNIDADE) {
        responder_json(200, [
            'ok'      => true,
            'logado'  => true,
            'csrf'    => $csrf,
            'usuario' => ['usuario' => $u['usuario'], 'nome' => $u['nome'], 'papel' => $u['papel']],
            'cidade'  => $u['cidade_id'],
            'unidade' => null,
        ]);
    }

    $stmt = conectar()->prepare(
        'SELECT movimento, movimento_em, TIMESTAMPDIFF(MINUTE, movimento_em, NOW()) AS minutos
           FROM unidades WHERE id = ?'
    );
    $stmt->execute([$u['unidade_id']]);
    $m = $stmt->fetch();

    responder_json(200, [
        'ok'      => true,
        'logado'  => true,
        'csrf'    => $csrf,
        'usuario' => ['usuario' => $u['usuario'], 'nome' => $u['nome'], 'papel' => $u['papel']],
        'unidade' => [
            'id'        => $u['unidade_id'],
            'nome'      => $u['unidade_nome'],
            'tipo'      => $u['unidade_tipo'],
            'movimento' => ($u['unidade_tipo'] === 'upa' && $m && $m['movimento'] !== null)
                ? ['nivel' => $m['movimento'], 'em' => data_iso($m['movimento_em']), 'minutos_atras' => (int)$m['minutos']]
                : null,
        ],
    ]);
} catch (Throwable $e) {
    erro_interno($e);
}
