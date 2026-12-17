<?php
/**
 * Saúde+ — sair do painel. POST + cabeçalho X-CSRF-Token.
 */
declare(strict_types=1);

require __DIR__ . '/auth.php';

exigir_metodo(['POST']);
iniciar_sessao();
exigir_csrf();
encerrar_sessao();
responder_json(200, ['ok' => true]);
