<?php
/**
 * Saúde+ — dados da unidade (painel): horário, telefone e serviços oferecidos.
 *
 * GET  -> dados atuais + lista de todos os serviços possíveis
 * POST (JSON + X-CSRF-Token):
 *   { "telefone": "(31) 0000-0000"|"", "dias": "seg_sex"|"seg_sab"|"todos",
 *     "funciona_24h": false, "abre": "07:00", "fecha": "17:00", "servicos": [1, 2, 9] }
 */
declare(strict_types=1);

require __DIR__ . '/../auth.php';

const DIAS = ['seg_sex', 'seg_sab', 'todos'];

function dados_unidade(PDO $pdo, int $id): array
{
    $stmt = $pdo->prepare(
        'SELECT id, nome, tipo, telefone, dias_funcionamento, hora_abertura, hora_fechamento, funciona_24h
           FROM unidades WHERE id = ?'
    );
    $stmt->execute([$id]);
    $u = $stmt->fetch();

    $stmt = $pdo->prepare('SELECT servico_id FROM unidade_servico WHERE unidade_id = ? ORDER BY servico_id');
    $stmt->execute([$id]);
    $marcados = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));

    $catalogo = $pdo->query("SELECT id, codigo, tipo, nome FROM servicos ORDER BY FIELD(tipo, 'especialidade', 'servico', 'exame'), nome")->fetchAll();
    foreach ($catalogo as &$s) {
        $s['id'] = (int)$s['id'];
    }
    unset($s);

    return [
        'id'           => (int)$u['id'],
        'nome'         => $u['nome'],
        'tipo'         => $u['tipo'],
        'telefone'     => $u['telefone'],
        'dias'         => $u['dias_funcionamento'],
        'abre'         => $u['hora_abertura'] !== null ? substr($u['hora_abertura'], 0, 5) : null,
        'fecha'        => $u['hora_fechamento'] !== null ? substr($u['hora_fechamento'], 0, 5) : null,
        'funciona_24h' => (bool)$u['funciona_24h'],
        'servicos'     => $marcados,
        'catalogo'     => $catalogo,
    ];
}

function validar_hora($valor, string $campo): string
{
    if (!is_string($valor) || !preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $valor)) {
        erro_validacao("Horário de \"$campo\" inválido. Use o formato 07:00.");
    }
    return $valor;
}

try {
    $metodo = exigir_metodo(['GET', 'POST']);
    $pdo = conectar();

    if ($metodo === 'GET') {
        $u = exigir_login();
        responder_json(200, ['ok' => true, 'unidade' => dados_unidade($pdo, $u['unidade_id'])]);
    }

    [$u, $d] = pedido_de_alteracao();
    $unidadeId = $u['unidade_id'];

    // Telefone: vazio ou de 8 a 20 caracteres com números, espaço, ( ) + - .
    $telefone = validar_texto($d['telefone'] ?? null, 20, 'telefone');
    if ($telefone !== null && (!preg_match('/^[0-9()+\-. ]+$/', $telefone) || preg_match_all('/\d/', $telefone) < 8)) {
        erro_validacao('Telefone inválido. Exemplo: (31) 3333-4444.');
    }
    $dias = validar_opcao($d['dias'] ?? null, DIAS, 'dias');
    $h24 = validar_bool($d['funciona_24h'] ?? null, 'funciona_24h');
    $abre = $fecha = null;
    if (!$h24) {
        $abre = validar_hora($d['abre'] ?? null, 'abre');
        $fecha = validar_hora($d['fecha'] ?? null, 'fecha');
        if ($abre >= $fecha) {
            erro_validacao('O horário de fechar precisa ser depois do horário de abrir.');
        }
    }

    $servicos = [];
    foreach (validar_lista($d['servicos'] ?? null, 200, 'servicos') as $s) {
        $servicos[validar_id($s)] = true;
    }
    $servicos = array_keys($servicos);
    if ($servicos) {
        $marcadores = implode(',', array_fill(0, count($servicos), '?'));
        $conta = $pdo->prepare("SELECT COUNT(*) FROM servicos WHERE id IN ($marcadores)");
        $conta->execute($servicos);
        if ((int)$conta->fetchColumn() !== count($servicos)) {
            erro_validacao('Serviço inválido.');
        }
    }

    $pdo->beginTransaction();
    $pdo->prepare('UPDATE unidades SET telefone = ?, dias_funcionamento = ?, hora_abertura = ?, hora_fechamento = ?, funciona_24h = ?
                    WHERE id = ?')
        ->execute([$telefone, $dias, $abre, $fecha, $h24 ? 1 : 0, $unidadeId]);
    $pdo->prepare('DELETE FROM unidade_servico WHERE unidade_id = ?')->execute([$unidadeId]);
    $ins = $pdo->prepare('INSERT INTO unidade_servico (unidade_id, servico_id) VALUES (?, ?)');
    foreach ($servicos as $sid) {
        $ins->execute([$unidadeId, $sid]);
    }
    $pdo->commit();

    responder_json(200, ['ok' => true, 'unidade' => dados_unidade($pdo, $unidadeId)]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    erro_interno($e);
}
