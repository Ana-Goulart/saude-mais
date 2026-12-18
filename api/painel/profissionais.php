<?php
/**
 * Saúde+ — profissionais da unidade (painel).
 *
 * GET  -> lista da equipe da unidade do usuário logado (com o id de cada pessoa)
 * POST (JSON + X-CSRF-Token):
 *   { "acao": "criar",   "nome": "..."|null, "funcao": "medico", "turno": "manha", "idiomas": ["pt","es"] }
 *   { "acao": "editar",  "id": 5, ...mesmos campos... }
 *   { "acao": "remover", "id": 5 }
 *
 * A unidade é SEMPRE a do usuário logado: um id de outra unidade dá "não encontrado".
 */
declare(strict_types=1);

require __DIR__ . '/../auth.php';

const MAX_PROFISSIONAIS = 300; // por unidade

/** Equipe da unidade, no formato usado pelo painel. */
function listar_equipe(PDO $pdo, int $unidadeId): array
{
    $stmt = $pdo->prepare(
        'SELECT id, nome, funcao, turno, presente_hoje, atualizado_em,
                (atualizado_em IS NOT NULL AND DATE(atualizado_em) = CURDATE()) AS confirmado_hoje
           FROM profissionais
          WHERE unidade_id = ? AND ativo = 1
          ORDER BY FIELD(turno, \'manha\', \'tarde\', \'integral\', \'noite\'), funcao, id'
    );
    $stmt->execute([$unidadeId]);
    $equipe = [];
    foreach ($stmt->fetchAll() as $p) {
        $equipe[(int)$p['id']] = [
            'id'              => (int)$p['id'],
            'nome'            => $p['nome'],
            'funcao'          => $p['funcao'],
            'turno'           => $p['turno'],
            'idiomas'         => [],
            'presente_hoje'   => (bool)$p['presente_hoje'],
            'atualizado_em'   => data_iso($p['atualizado_em']),
            'confirmado_hoje' => (bool)$p['confirmado_hoje'],
        ];
    }
    if ($equipe) {
        $stmt = $pdo->prepare(
            'SELECT pi.profissional_id, pi.idioma
               FROM profissional_idioma pi
               JOIN profissionais p ON p.id = pi.profissional_id
              WHERE p.unidade_id = ? AND p.ativo = 1
              ORDER BY pi.idioma'
        );
        $stmt->execute([$unidadeId]);
        foreach ($stmt->fetchAll() as $i) {
            $equipe[(int)$i['profissional_id']]['idiomas'][] = $i['idioma'];
        }
    }
    return array_values($equipe);
}

/** Lê e valida os campos de um profissional. */
function campos_profissional(PDO $pdo, array $d): array
{
    $idiomas = array_values(array_unique(validar_lista($d['idiomas'] ?? null, 10, 'idiomas'), SORT_REGULAR));
    $validos = idiomas_validos($pdo);
    foreach ($idiomas as $i) {
        if (!is_string($i) || !in_array($i, $validos, true)) {
            erro_validacao('Idioma inválido.');
        }
    }
    if (!$idiomas) {
        erro_validacao('Marque pelo menos um idioma.');
    }
    return [
        'nome'    => validar_texto($d['nome'] ?? null, 120, 'nome'),
        'funcao'  => validar_opcao($d['funcao'] ?? null, FUNCOES, 'funcao'),
        'turno'   => validar_opcao($d['turno'] ?? null, TURNOS, 'turno'),
        'idiomas' => $idiomas,
    ];
}

function gravar_idiomas(PDO $pdo, int $profissionalId, array $idiomas): void
{
    $pdo->prepare('DELETE FROM profissional_idioma WHERE profissional_id = ?')->execute([$profissionalId]);
    $ins = $pdo->prepare('INSERT INTO profissional_idioma (profissional_id, idioma) VALUES (?, ?)');
    foreach ($idiomas as $i) {
        $ins->execute([$profissionalId, $i]);
    }
}

/** Confere que o profissional existe E é da unidade do usuário (trava a linha até o fim da transação). */
function exigir_da_unidade(PDO $pdo, int $id, int $unidadeId): void
{
    $stmt = $pdo->prepare('SELECT id FROM profissionais WHERE id = ? AND unidade_id = ? AND ativo = 1 FOR UPDATE');
    $stmt->execute([$id, $unidadeId]);
    if (!$stmt->fetch()) {
        $pdo->rollBack();
        responder_json(404, ['ok' => false, 'erro' => 'Profissional não encontrado nesta unidade.']);
    }
}

try {
    $metodo = exigir_metodo(['GET', 'POST']);
    $pdo = conectar();

    if ($metodo === 'GET') {
        $u = exigir_login();
        responder_json(200, ['ok' => true, 'profissionais' => listar_equipe($pdo, $u['unidade_id'])]);
    }

    [$u, $d] = pedido_de_alteracao();
    $unidadeId = $u['unidade_id'];
    $acao = validar_opcao($d['acao'] ?? null, ['criar', 'editar', 'remover'], 'acao');
    // Primeiro valida tudo; só depois mexe no banco
    $id = $acao === 'criar' ? 0 : validar_id($d['id'] ?? null);
    $c = $acao === 'remover' ? null : campos_profissional($pdo, $d);

    $pdo->beginTransaction();
    if ($acao === 'criar') {
        // trava a unidade para dois cadastros ao mesmo tempo não passarem do limite
        $pdo->prepare('SELECT id FROM unidades WHERE id = ? FOR UPDATE')->execute([$unidadeId]);
        $conta = $pdo->prepare('SELECT COUNT(*) FROM profissionais WHERE unidade_id = ? AND ativo = 1');
        $conta->execute([$unidadeId]);
        if ((int)$conta->fetchColumn() >= MAX_PROFISSIONAIS) {
            $pdo->rollBack();
            erro_validacao('Limite de profissionais da unidade atingido.');
        }
        $pdo->prepare('INSERT INTO profissionais (unidade_id, nome, funcao, turno, presente_hoje, atualizado_em)
                       VALUES (?, ?, ?, ?, 0, NULL)')
            ->execute([$unidadeId, $c['nome'], $c['funcao'], $c['turno']]);
        $id = (int)$pdo->lastInsertId();
        gravar_idiomas($pdo, $id, $c['idiomas']);
    } elseif ($acao === 'editar') {
        exigir_da_unidade($pdo, $id, $unidadeId);
        $pdo->prepare('UPDATE profissionais SET nome = ?, funcao = ?, turno = ? WHERE id = ? AND unidade_id = ?')
            ->execute([$c['nome'], $c['funcao'], $c['turno'], $id, $unidadeId]);
        gravar_idiomas($pdo, $id, $c['idiomas']);
    } else {
        exigir_da_unidade($pdo, $id, $unidadeId);
        // os idiomas da pessoa saem junto (ON DELETE CASCADE)
        $pdo->prepare('DELETE FROM profissionais WHERE id = ? AND unidade_id = ?')->execute([$id, $unidadeId]);
    }
    $pdo->commit();

    responder_json(200, ['ok' => true, 'id' => $id, 'profissionais' => listar_equipe($pdo, $unidadeId)]);
} catch (Throwable $e) {
    if (isset($pdo) && $pdo->inTransaction()) {
        $pdo->rollBack();
    }
    erro_interno($e);
}
