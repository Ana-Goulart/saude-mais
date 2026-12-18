<?php
/**
 * Saúde+ — API de unidades de saúde
 *
 * Exemplos:
 *   api/unidades.php                 -> todas as unidades
 *   api/unidades.php?idioma=ht       -> só unidades com alguém que fala crioulo haitiano
 *   api/unidades.php?tipo=upa        -> só UPAs
 *   api/unidades.php?idioma=es&tipo=ubs
 * Tipos: ubs, upa, hospital, ceo, consultorio_rua (maiúsculas também são aceitas)
 */
declare(strict_types=1);

require __DIR__ . '/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    header('Allow: GET');
    responder_json(405, ['ok' => false, 'erro' => 'Método não permitido. Use GET.']);
}

// ---------- Filtros (validados antes de chegar ao banco) ----------
$idioma = strtolower(trim((string)($_GET['idioma'] ?? '')));
if ($idioma !== '' && !preg_match('/^[a-z]{2,3}$/', $idioma)) {
    responder_json(400, ['ok' => false, 'erro' => 'Parâmetro "idioma" inválido. Use um código como pt, en, es, fr ou ht.']);
}

const TIPOS = ['ubs', 'upa', 'hospital', 'ceo', 'consultorio_rua'];
$tipo = strtolower(trim((string)($_GET['tipo'] ?? '')));
if ($tipo !== '' && !in_array($tipo, TIPOS, true)) {
    responder_json(400, ['ok' => false, 'erro' => 'Parâmetro "tipo" inválido. Use: ' . implode(', ', TIPOS) . '.']);
}

try {
    $pdo = conectar();

    // ---------- 1) Unidades ----------
    $sql = 'SELECT u.id, u.nome, u.tipo, u.endereco, u.sem_endereco_fixo, u.bairro, u.cidade, u.uf, u.cep, u.telefone,
                   u.dias_funcionamento, u.hora_abertura, u.hora_fechamento, u.funciona_24h,
                   u.latitude, u.longitude,
                   u.movimento, u.movimento_em, TIMESTAMPDIFF(MINUTE, u.movimento_em, NOW()) AS movimento_minutos
              FROM unidades u
             WHERE u.ativo = 1';
    $params = [];

    if ($tipo !== '') {
        $sql .= ' AND u.tipo = :tipo';
        $params[':tipo'] = $tipo;
    }
    if ($idioma !== '') {
        $sql .= ' AND EXISTS (
                    SELECT 1
                      FROM profissionais p
                      JOIN profissional_idioma pi ON pi.profissional_id = p.id
                     WHERE p.unidade_id = u.id AND p.ativo = 1 AND pi.idioma = :idioma)';
        $params[':idioma'] = $idioma;
    }
    $sql .= " ORDER BY FIELD(u.tipo, 'ubs', 'upa', 'hospital', 'ceo', 'consultorio_rua'), u.nome";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $linhas = $stmt->fetchAll();

    $filtros = ['idioma' => $idioma ?: null, 'tipo' => $tipo ?: null];

    if (!$linhas) {
        responder_json(200, ['ok' => true, 'total' => 0, 'filtros' => $filtros, 'unidades' => []]);
    }

    // Monta cada unidade com listas vazias para preencher depois
    $unidades = [];
    foreach ($linhas as $l) {
        $id = (int)$l['id'];
        $unidades[$id] = [
            'id'       => $id,
            'nome'     => $l['nome'],
            'tipo'     => $l['tipo'],
            'endereco' => $l['endereco'],
            'sem_endereco_fixo' => (bool)$l['sem_endereco_fixo'],
            'bairro'   => $l['bairro'],
            'cidade'   => $l['cidade'],
            'uf'       => $l['uf'],
            'cep'      => $l['cep'],
            'telefone' => $l['telefone'],
            'horario'  => [
                'dias'      => $l['dias_funcionamento'],
                'abre'      => $l['hora_abertura'] !== null ? substr($l['hora_abertura'], 0, 5) : null,
                'fecha'     => $l['hora_fechamento'] !== null ? substr($l['hora_fechamento'], 0, 5) : null,
                '24h'       => (bool)$l['funciona_24h'],
            ],
            'localizacao'    => ($l['latitude'] !== null && $l['longitude'] !== null)
                ? ['lat' => (float)$l['latitude'], 'lng' => (float)$l['longitude']]
                : null,
            // Movimento agora (só UPAs). O site decide se ainda vale:
            // baixo/médio valem 1h30, alto vale 1 hora (veja assets/js/movimento.js).
            'movimento'      => ($l['tipo'] === 'upa' && $l['movimento'] !== null && $l['movimento_em'] !== null)
                ? [
                    'nivel'         => $l['movimento'],
                    'em'            => data_iso($l['movimento_em']),    // ISO 8601 com fuso: "2026-12-18T14:20:00-03:00"
                    'minutos_atras' => (int)$l['movimento_minutos'],    // calculado pelo banco (não depende do relógio do celular)
                  ]
                : null,
            'idiomas'        => [],
            'especialidades' => [],
            'servicos'       => [],
            'exames'         => [],
            'profissionais'  => [],
        ];
    }

    $ids = array_keys($unidades);
    $marcadores = implode(',', array_fill(0, count($ids), '?')); // "?,?,?" — um para cada id

    // ---------- 2) Especialidades, serviços e exames ----------
    $stmt = $pdo->prepare(
        "SELECT us.unidade_id, s.codigo, s.nome, s.tipo
           FROM unidade_servico us
           JOIN servicos s ON s.id = us.servico_id
          WHERE us.unidade_id IN ($marcadores)
          ORDER BY s.nome"
    );
    $stmt->execute($ids);
    $grupo = ['especialidade' => 'especialidades', 'servico' => 'servicos', 'exame' => 'exames'];
    foreach ($stmt->fetchAll() as $s) {
        $unidades[(int)$s['unidade_id']][$grupo[$s['tipo']]][] = ['codigo' => $s['codigo'], 'nome' => $s['nome']];
    }

    // ---------- 3) Idiomas de cada profissional ----------
    $stmt = $pdo->prepare(
        "SELECT pi.profissional_id, pi.idioma
           FROM profissional_idioma pi
           JOIN profissionais p ON p.id = pi.profissional_id
          WHERE p.ativo = 1 AND p.unidade_id IN ($marcadores)
          ORDER BY pi.idioma"
    );
    $stmt->execute($ids);
    $idiomasPorProfissional = [];
    foreach ($stmt->fetchAll() as $i) {
        $idiomasPorProfissional[(int)$i['profissional_id']][] = $i['idioma'];
    }

    // ---------- 4) Profissionais ----------
    $stmt = $pdo->prepare(
        "SELECT p.id, p.unidade_id, p.funcao, p.turno, p.presente_hoje, p.atualizado_em,
                s.codigo AS especialidade
           FROM profissionais p
           LEFT JOIN servicos s ON s.id = p.servico_id
          WHERE p.ativo = 1 AND p.unidade_id IN ($marcadores)
          ORDER BY p.funcao, p.id"
    );
    $stmt->execute($ids);
    foreach ($stmt->fetchAll() as $p) {
        $idiomas = $idiomasPorProfissional[(int)$p['id']] ?? [];
        $uid = (int)$p['unidade_id'];
        $unidades[$uid]['profissionais'][] = [
            // o nome NUNCA sai na API pública (só aparece no painel da unidade)
            'funcao'        => $p['funcao'],
            'especialidade' => $p['especialidade'],
            'turno'         => $p['turno'],
            'idiomas'       => $idiomas,
            // disponibilidade: o site só considera presente_hoje se atualizado_em for de hoje
            'presente_hoje' => (bool)$p['presente_hoje'],
            'atualizado_em' => data_iso($p['atualizado_em']),   // ISO 8601 com fuso (horário de Brasília)
        ];
        // idiomas falados na unidade = soma dos idiomas da equipe
        $unidades[$uid]['idiomas'] = array_values(array_unique(array_merge($unidades[$uid]['idiomas'], $idiomas)));
    }
    foreach ($unidades as &$u) {
        sort($u['idiomas']);
    }
    unset($u);

    responder_json(200, [
        'ok'       => true,
        'gerado_em' => date(DATE_ATOM),   // horário do servidor (Brasília), útil para conferir o fuso
        'total'    => count($unidades),
        'filtros'  => $filtros,
        'unidades' => array_values($unidades),
    ]);
} catch (Throwable $e) {
    erro_interno($e);
}
