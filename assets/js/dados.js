/* =========================================================
   Saúde+ — carregamento dos dados das unidades
   1º tenta a API (api/unidades.php, que lê o MySQL na HostGator).
   Se a API não responder (ex.: Live Server, sem PHP), usa a
   reserva data/unidades.json, que tem os mesmos dados do seed.sql,
   e as telas mostram "Dados de demonstração (sem conexão com o servidor)".

   Dados sempre frescos: presença e movimento mudam a qualquer momento.
   Cada vez que a pessoa abre (ou volta para) a lista ou o detalhe,
   os dados são buscados de novo. A memória só evita repetir a busca
   em poucos segundos (ex.: ao trocar um filtro).
   A API nunca vem de cache: o pedido usa cache 'no-store', o PHP manda
   Cache-Control: no-store e o service worker não mexe na pasta api/.
   ========================================================= */
const DADOS = (function () {
  'use strict';

  const URL_API = 'api/unidades.php';
  const URL_RESERVA = 'data/unidades.json';
  const TEMPO_LIMITE = 10000; // ms esperando a API antes de desistir (hospedagem compartilhada pode demorar)
  const VALIDADE_MEMORIA = 15 * 1000; // até 15 s usa a memória; depois, busca de novo
  const FUSO_CIDADE = 'America/Sao_Paulo';

  let unidades = null; // guardadas na memória depois da 1ª busca
  let carregadoEm = 0;
  let fonte = null;
  let motivoReserva = null; // por que a API falhou (aparece no console, ajuda a achar o erro)
  let pedido = null;   // evita buscar duas vezes ao mesmo tempo

  async function buscarJson(url, limite) {
    const controle = new AbortController();
    const timer = setTimeout(function () { controle.abort(); }, limite);
    try {
      let r;
      try {
        r = await fetch(url, { cache: 'no-store', credentials: 'same-origin', signal: controle.signal });
      } catch (e) {
        throw new Error(controle.signal.aborted ? 'demorou mais de ' + limite / 1000 + ' s' : 'sem conexão (' + e.message + ')');
      }
      let json = null;
      try {
        json = await r.json(); // sem PHP, o servidor devolve o código-fonte e isto falha
      } catch (e) {
        throw new Error((r.ok ? '' : 'HTTP ' + r.status + ', ') + 'a resposta não é JSON (o PHP está rodando? há aviso do PHP na resposta?)');
      }
      if (!r.ok) throw new Error('HTTP ' + r.status + (json && json.erro ? ': ' + json.erro + (json.detalhe ? ' — ' + json.detalhe : '') : ''));
      if (!json || json.ok !== true || !Array.isArray(json.unidades)) throw new Error('resposta em formato inesperado');
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  async function carregar() {
    try {
      unidades = (await buscarJson(URL_API, TEMPO_LIMITE)).unidades;
      fonte = 'api';
      motivoReserva = null;
      console.info('[Saúde+] Unidades carregadas da API (' + URL_API + '): ' + unidades.length);
    } catch (erroApi) {
      motivoReserva = erroApi.message;
      console.warn('[Saúde+] API indisponível (' + erroApi.message + '). Usando a reserva ' + URL_RESERVA +
        ' — os dados NÃO são os do banco. Para ver o erro, abra ' + URL_API + ' no navegador.');
      const reserva = await buscarJson(URL_RESERVA, TEMPO_LIMITE * 2);
      ajustarDatasDemonstracao(reserva);
      unidades = reserva.unidades;
      fonte = 'reserva';
      console.info('[Saúde+] Unidades carregadas da reserva (' + URL_RESERVA + '): ' + unidades.length);
    }
    prepararMovimento(unidades);
    carregadoEm = Date.now();
    return unidades;
  }

  // Movimento das UPAs: "minutos_atras" vem calculado pelo servidor (não depende do
  // relógio do celular). Aqui vira o instante do registro, para o site saber,
  // mesmo minutos depois, se a informação ainda vale (veja movimento.js).
  // Na reserva (demonstração), "em" vem vazio e é calculado agora.
  function prepararMovimento(lista) {
    const agora = Date.now();
    lista.forEach(function (u) {
      const m = u.movimento;
      if (!m || typeof m.minutos_atras !== 'number') return;
      m.registrado_ms = agora - m.minutos_atras * 60000;
      if (!m.em) {
        const d = new Date(m.registrado_ms);
        m.em = d.getFullYear() + '-' + dois(d.getMonth() + 1) + '-' + dois(d.getDate()) + ' ' +
          dois(d.getHours()) + ':' + dois(d.getMinutes()) + ':00';
      }
    });
  }
  function dois(n) { return String(n).padStart(2, '0'); }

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

  // ---------- Horário da cidade (Brasília) ----------
  // Devolve um Date com o "relógio de parede" de Brasília, para comparar com as datas
  // da API ("2026-12-18T14:20:00-03:00" -> 18/12, 14:20), mesmo que o celular
  // esteja em outro fuso. Se o navegador não souber fusos, usa o relógio do celular.
  function agoraNaCidade(base) {
    const d = base || new Date();
    try {
      const p = {};
      new Intl.DateTimeFormat('en-CA', {
        timeZone: FUSO_CIDADE, year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
      }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
      return new Date(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second);
    } catch (e) {
      return d;
    }
  }

  // Aviso discreto quando os dados vêm da reserva (null quando vêm da API)
  function aviso(qualFonte) {
    if ((qualFonte === undefined ? fonte : qualFonte) !== 'reserva') return null;
    const p = document.createElement('p');
    p.className = 'aviso-reserva';
    p.setAttribute('role', 'note');
    const ic = document.createElement('span');
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = 'ⓘ ';
    const tx = document.createElement('span');
    tx.textContent = I18N.t('dados.reserva');
    p.append(ic, tx);
    return p;
  }

  // Lista de unidades. A memória vale só alguns segundos: ao abrir a lista
  // ou o detalhe de novo, os dados (movimento, presença) são buscados na hora.
  function listar() {
    if (unidades && Date.now() - carregadoEm < VALIDADE_MEMORIA) return Promise.resolve(unidades);
    if (!pedido) {
      pedido = carregar()
        .catch(function (e) { if (unidades) return unidades; throw e; }) // falhou de novo: fica com o que já tinha
        .finally(function () { pedido = null; });
    }
    return pedido;
  }

  // Esquece os dados da memória (o painel chama depois de gravar movimento ou presença)
  function esquecer() { carregadoEm = 0; }

  async function porId(id) {
    const lista = await listar();
    return lista.find(function (u) { return String(u.id) === String(id); }) || null;
  }

  return {
    listar: listar,
    porId: porId,
    aviso: aviso,
    esquecer: esquecer,
    agoraNaCidade: agoraNaCidade,
    get fonte() { return fonte; },
    get motivoReserva() { return motivoReserva; }
  };
})();
