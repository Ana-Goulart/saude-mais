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
      return json.unidades;
    } finally {
      clearTimeout(timer);
    }
  }

  async function carregar() {
    try {
      unidades = await buscarJson(URL_API, TEMPO_LIMITE);
      fonte = 'api';
      console.info('[Saúde+] Unidades carregadas da API (' + URL_API + '): ' + unidades.length);
    } catch (erroApi) {
      console.warn('[Saúde+] API indisponível (' + erroApi.message + '). Usando a reserva ' + URL_RESERVA + '.');
      unidades = await buscarJson(URL_RESERVA, TEMPO_LIMITE * 2);
      fonte = 'reserva';
      console.info('[Saúde+] Unidades carregadas da reserva (' + URL_RESERVA + '): ' + unidades.length);
    }
    return unidades;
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
