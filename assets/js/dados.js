/* =========================================================
   Saúde+ — carregamento dos dados das unidades
   1º tenta a API (api/unidades.php, que lê o MySQL na HostGator).
   Se a API não responder (ex.: Live Server, sem PHP), usa a
   reserva data/unidades.json, que tem os mesmos dados do seed.sql.
   ========================================================= */
const DADOS = (function () {
  'use strict';

  const URL_API = 'api/unidades.php';
  const URL_RESERVA = 'data/unidades.json';
  const TEMPO_LIMITE = 6000; // ms esperando a API antes de desistir

  let unidades = null; // guardadas na memória depois da 1ª busca
  let fonte = null;
  let pedido = null;   // evita buscar duas vezes ao mesmo tempo

  async function buscarJson(url, limite) {
    const controle = new AbortController();
    const timer = setTimeout(function () { controle.abort(); }, limite);
    try {
      const r = await fetch(url, { cache: 'no-store', signal: controle.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const json = await r.json(); // sem PHP, o servidor devolve o código-fonte e isto falha
      if (!json || json.ok !== true || !Array.isArray(json.unidades)) throw new Error('resposta inválida');
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  async function carregar() {
    try {
      unidades = (await buscarJson(URL_API, TEMPO_LIMITE)).unidades;
      fonte = 'api';
      console.info('[Saúde+] Unidades carregadas da API (' + URL_API + '): ' + unidades.length);
    } catch (erroApi) {
      console.warn('[Saúde+] API indisponível (' + erroApi.message + '). Usando a reserva ' + URL_RESERVA + '.');
      const reserva = await buscarJson(URL_RESERVA, TEMPO_LIMITE * 2);
      ajustarDatasDemonstracao(reserva);
      unidades = reserva.unidades;
      fonte = 'reserva';
      console.info('[Saúde+] Unidades carregadas da reserva (' + URL_RESERVA + '): ' + unidades.length);
    }
    return unidades;
  }

  // A reserva é um arquivo fixo, gerado num dia ("data_referencia").
  // Para a DEMONSTRAÇÃO continuar fazendo sentido em outros dias, as datas de
  // atualização são deslocadas: o que era "hoje" no arquivo vira hoje de verdade.
  // Isso só acontece com a reserva (dados fictícios) — nunca com a API.
  function ajustarDatasDemonstracao(json) {
    if (!json.data_referencia) return;
    const p = json.data_referencia.split('-').map(Number);
    const ref = new Date(p[0], p[1] - 1, p[2]);
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const dias = Math.round((hoje - ref) / 86400000);
    if (!dias) return;

    function dois(n) { return String(n).padStart(2, '0'); }
    json.unidades.forEach(function (u) {
      u.profissionais.forEach(function (pr) {
        if (!pr.atualizado_em) return;
        const m = pr.atualizado_em.match(/^(\d{4})-(\d{2})-(\d{2})[ T](.*)$/);
        if (!m) return;
        const d = new Date(+m[1], +m[2] - 1, +m[3] + dias);
        pr.atualizado_em = d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()) + ' ' + m[4];
      });
    });
    console.info('[Saúde+] Demonstração: datas da reserva deslocadas em ' + dias + ' dia(s) para parecerem atuais.');
  }

  // Lista de unidades (busca só na primeira vez)
  function listar() {
    if (unidades) return Promise.resolve(unidades);
    if (!pedido) {
      pedido = carregar().finally(function () { pedido = null; });
    }
    return pedido;
  }

  async function porId(id) {
    const lista = await listar();
    return lista.find(function (u) { return String(u.id) === String(id); }) || null;
  }

  return {
    listar: listar,
    porId: porId,
    get fonte() { return fonte; }
  };
})();
