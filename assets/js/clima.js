/* =========================================================
   Saúde+ — ALERTA DE SAÚDE DO CLIMA (cartão no topo de #/inicio)

   >>> Arquivo de configuração para REVISÃO DA SECRETARIA DE SAÚDE <<<
   Os limites (REGRAS) e a ordem de importância das orientações
   (ORIENTACOES) ficam aqui, separados do resto do código.
   Os textos das orientações estão em i18n/*.json, seção "clima.orientacoes".

   De onde vem a previsão:
   - API gratuita Open-Meteo (https://open-meteo.com), sem chave, chamada
     pelo próprio navegador com as coordenadas da CIDADE (cidades.js) —
     nunca a localização da pessoa.
   - O resultado fica guardado no navegador por 1 hora.
   - Se a API falhar ou não houver internet: o cartão simplesmente não aparece.

   Modo demonstração (para a apresentação): acrescente ao endereço
     ?demo-clima=calor   (ou chuva, frio, seco)
   ex.: https://seudominio.com/?demo-clima=calor#/inicio
     ou https://seudominio.com/#/inicio?demo-clima=chuva
   Usa dados simulados (não chama a API) e o cartão mostra "Demonstração".
   ========================================================= */
const CLIMA = (function () {
  'use strict';

  // ---------- Limites (°C, índice UV, %, mm) ----------
  const REGRAS = {
    calor:            { maximaMinima: 32 },  // máxima do dia ≥ 32 °C
    calorForte:       { maximaMinima: 35 },  // máxima do dia ≥ 35 °C (alerta forte)
    uv:               { indiceMinimo: 8 },   // índice UV máximo ≥ 8
    arSeco:           { umidadeAbaixoDe: 30 },  // umidade mínima do dia < 30 %
    chuva:            { milimetros: 10, probabilidade: 70 }, // ≥ 10 mm OU ≥ 70 % de chance
    chuvaForte:       { milimetros: 30 },    // ≥ 30 mm (alerta forte)
    frio:             { minimaMaxima: 10 }   // mínima do dia ≤ 10 °C
  };

  // ---------- Orientações ----------
  // nivel: 'forte' (vermelho) ou 'atencao' (amarelo) — sempre com texto, não só cor.
  // prioridade: 1 = mais importante. O cartão mostra as 2 primeiras; "Ver todas" mostra o resto.
  const ORIENTACOES = [
    { id: 'calor_forte', icone: '🥵', nivel: 'forte',   prioridade: 1, quando: function (d) { return d.max >= REGRAS.calorForte.maximaMinima; } },
    { id: 'chuva_forte', icone: '⛈️', nivel: 'forte',   prioridade: 1, quando: function (d) { return d.chuvaMm >= REGRAS.chuvaForte.milimetros; } },
    { id: 'calor',       icone: '💧', nivel: 'atencao', prioridade: 2, quando: function (d) { return d.max >= REGRAS.calor.maximaMinima; } },
    { id: 'frio',        icone: '🧥', nivel: 'atencao', prioridade: 2, quando: function (d) { return d.min <= REGRAS.frio.minimaMaxima; } },
    { id: 'insolacao',   icone: '🩺', nivel: 'atencao', prioridade: 3, quando: function (d) { return d.max >= REGRAS.calor.maximaMinima; } },
    { id: 'dengue',      icone: '🦟', nivel: 'atencao', prioridade: 3, quando: function (d) {
      return d.chuvaMm >= REGRAS.chuva.milimetros || d.chuvaProb >= REGRAS.chuva.probabilidade; } },
    { id: 'uv',          icone: '🧴', nivel: 'atencao', prioridade: 4, quando: function (d) { return d.uv >= REGRAS.uv.indiceMinimo; } },
    { id: 'seco',        icone: '🌵', nivel: 'atencao', prioridade: 4, quando: function (d) { return d.umidadeMin < REGRAS.arSeco.umidadeAbaixoDe; } },
    { id: 'rua',         icone: '🤝', nivel: 'atencao', prioridade: 5, quando: function (d) { return d.min <= REGRAS.frio.minimaMaxima; } }
  ];
  const MAX_NO_CARTAO = 2;

  // ---------- Dados simulados do modo demonstração ----------
  const DEMOS = {
    calor: { atual: 33, max: 36, min: 22, uv: 11, umidadeMin: 35, chuvaMm: 0,  chuvaProb: 5,  codigo: 0 },
    chuva: { atual: 22, max: 26, min: 18, uv: 5,  umidadeMin: 70, chuvaMm: 42, chuvaProb: 95, codigo: 65 },
    frio:  { atual: 9,  max: 16, min: 6,  uv: 4,  umidadeMin: 55, chuvaMm: 0,  chuvaProb: 10, codigo: 2 },
    seco:  { atual: 28, max: 30, min: 14, uv: 9,  umidadeMin: 18, chuvaMm: 0,  chuvaProb: 0,  codigo: 0 }
  };

  const URL_API = 'https://api.open-meteo.com/v1/forecast';
  const CHAVE_CACHE = 'saudemais.clima';
  const VALIDADE_CACHE = 60 * 60 * 1000; // 1 hora
  const TEMPO_LIMITE = 6000;             // ms esperando a API

  const t = function (c, v) { return I18N.t(c, v); };

  // ==================================================================
  // Avaliação das regras (sem tela; usada também nos testes)
  // ==================================================================
  // Devolve as orientações que valem para os dados, da mais importante para a menos
  function avaliar(d) {
    return ORIENTACOES
      .map(function (o, i) { return { o: o, i: i }; })
      .filter(function (x) { return x.o.quando(d); })
      .sort(function (a, b) { return a.o.prioridade - b.o.prioridade || a.i - b.i; })
      .map(function (x) { return x.o; });
  }
  function nivelGeral(lista) {
    if (lista.some(function (o) { return o.nivel === 'forte'; })) return 'forte';
    return lista.length ? 'atencao' : 'ok';
  }

  // ==================================================================
  // Busca na Open-Meteo (com cache de 1 hora)
  // ==================================================================
  function coordenadas(cidade) {
    const lista = (LOCAIS.cidades[cidade.uf] || []);
    const c = lista.find(function (x) { return x.id === cidade.id; });
    return c && typeof c.lat === 'number' && typeof c.lon === 'number' ? c : null;
  }

  function numero(v) { return typeof v === 'number' && isFinite(v) ? v : null; }

  // Resposta da Open-Meteo -> { atual, max, min, uv, umidadeMin, chuvaMm, chuvaProb, codigo }
  function normalizar(json) {
    const dia = json && json.daily, agora = json && json.current, hora = json && json.hourly;
    if (!dia || !agora) return null;
    const umidades = (hora && Array.isArray(hora.relative_humidity_2m) ? hora.relative_humidity_2m : []).filter(function (v) { return numero(v) !== null; });
    const d = {
      atual: numero(agora.temperature_2m),
      max: numero((dia.temperature_2m_max || [])[0]),
      min: numero((dia.temperature_2m_min || [])[0]),
      uv: numero((dia.uv_index_max || [])[0]),
      umidadeMin: umidades.length ? Math.min.apply(null, umidades) : null,
      chuvaMm: numero((dia.precipitation_sum || [])[0]),
      chuvaProb: numero((dia.precipitation_probability_max || [])[0]),
      codigo: numero((dia.weather_code || [])[0])
    };
    // sem temperatura não há cartão
    return d.atual === null || d.max === null || d.min === null ? null : d;
  }

  function lerCache(cidadeId) {
    try {
      const c = JSON.parse(localStorage.getItem(CHAVE_CACHE) || 'null');
      if (c && c.cidade === cidadeId && Date.now() - c.salvoEm < VALIDADE_CACHE && c.dados) return c.dados;
    } catch (e) { /* ignora */ }
    return null;
  }
  function salvarCache(cidadeId, dados) {
    try { localStorage.setItem(CHAVE_CACHE, JSON.stringify({ cidade: cidadeId, salvoEm: Date.now(), dados: dados })); } catch (e) { /* ignora */ }
  }

  async function buscar(cidade) {
    const c = coordenadas(cidade);
    if (!c) return null;
    const guardado = lerCache(cidade.id);
    if (guardado) return guardado;

    const params = new URLSearchParams({
      latitude: String(c.lat),
      longitude: String(c.lon),
      current: 'temperature_2m,weather_code',
      hourly: 'relative_humidity_2m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,precipitation_sum,precipitation_probability_max',
      timezone: 'America/Sao_Paulo',
      forecast_days: '1'
    });
    const controle = new AbortController();
    const timer = setTimeout(function () { controle.abort(); }, TEMPO_LIMITE);
    try {
      const r = await fetch(URL_API + '?' + params.toString(), { signal: controle.signal, credentials: 'omit' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const dados = normalizar(await r.json());
      if (!dados) throw new Error('resposta sem temperatura');
      salvarCache(cidade.id, dados);
      return dados;
    } catch (e) {
      console.info('[Saúde+] Previsão do tempo indisponível (' + e.message + '): o cartão do clima não será mostrado.');
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  // ?demo-clima=calor no endereço (antes ou depois do #)
  function demoPedida() {
    const doHash = location.hash.indexOf('?') >= 0 ? new URLSearchParams(location.hash.split('?')[1]).get('demo-clima') : null;
    const v = doHash || new URLSearchParams(location.search).get('demo-clima');
    return v && Object.prototype.hasOwnProperty.call(DEMOS, v) ? v : null;
  }

  // ==================================================================
  // Cartão
  // ==================================================================
  function iconeTempo(codigo, lista) {
    if (lista.length && lista[0].id === 'calor_forte') return '🔥';
    const c = codigo;
    if (c === 0 || c === 1) return '☀️';
    if (c === 2) return '🌤️';
    if (c === 3) return '☁️';
    if (c === 45 || c === 48) return '🌫️';
    if (c >= 51 && c <= 57) return '🌦️';
    if ((c >= 61 && c <= 67) || (c >= 80 && c <= 82)) return '🌧️';
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return '❄️';
    if (c >= 95) return '⛈️';
    return '🌡️';
  }
  function graus(v) { return Math.round(v) + '°C'; }

  function el(tag, props, filhos) { return ACESSIBILIDADE.el(tag, props, filhos); }

  function montarCartao(d, demo) {
    const lista = avaliar(d);
    const nivel = nivelGeral(lista);
    const vars = {
      max: Math.round(d.max), min: Math.round(d.min),
      uv: d.uv === null ? '' : Math.round(d.uv),
      umidade: d.umidadeMin === null ? '' : Math.round(d.umidadeMin),
      mm: d.chuvaMm === null ? '' : Math.round(d.chuvaMm)
    };

    const itens = lista.map(function (o, i) {
      const li = el('li', { class: 'clima-item clima-item-' + o.nivel }, [
        el('span', { class: 'clima-item-icone', 'aria-hidden': 'true', text: o.icone }),
        el('span', { text: t('clima.orientacoes.' + o.id, vars) })
      ]);
      if (i >= MAX_NO_CARTAO) li.hidden = true;
      return li;
    });
    const ul = el('ul', { class: 'clima-orientacoes', id: 'clima-orientacoes' }, itens);
    if (!itens.length) ul.append(el('li', { class: 'clima-item', text: t('clima.nenhum') }));

    let verTodas = null;
    if (itens.length > MAX_NO_CARTAO) {
      verTodas = el('button', { type: 'button', class: 'botao-link clima-ver-todas', 'aria-expanded': 'false', 'aria-controls': 'clima-orientacoes',
        text: t('clima.ver_todas', { n: itens.length }) });
      verTodas.addEventListener('click', function () {
        const abrir = verTodas.getAttribute('aria-expanded') !== 'true';
        itens.forEach(function (li, i) { if (i >= MAX_NO_CARTAO) li.hidden = !abrir; });
        verTodas.setAttribute('aria-expanded', String(abrir));
        verTodas.textContent = abrir ? t('clima.ver_menos') : t('clima.ver_todas', { n: itens.length });
      });
    }

    return el('section', { class: 'cartao-clima clima-' + nivel, 'aria-label': t('clima.rotulo') }, [
      el('div', { class: 'clima-topo' }, [
        el('span', { class: 'clima-icone', 'aria-hidden': 'true', text: iconeTempo(d.codigo, lista) }),
        el('div', { class: 'clima-resumo' }, [
          el('p', { class: 'clima-titulo', text: t('clima.titulo_' + nivel) }),
          el('p', { class: 'clima-temp' }, [
            el('span', { class: 'clima-agora', text: graus(d.atual) }),
            el('span', { class: 'sr', text: ' ' + t('clima.agora') + '. ' }),
            el('span', { class: 'clima-maxmin', text: t('clima.maxima', { t: Math.round(d.max) }) + ' · ' + t('clima.minima', { t: Math.round(d.min) }) })
          ])
        ])
      ]),
      ul,
      verTodas,
      el('p', { class: 'clima-fonte' }, [
        el('span', { text: t('clima.fonte') + ' ' }),
        el('a', { href: 'https://open-meteo.com/', target: '_blank', rel: 'noopener', text: 'Open-Meteo' }),
        demo ? el('span', { class: 'clima-demo', text: ' · ' + t('clima.demo') }) : null
      ])
    ]);
  }

  // Coloca o cartão em "caixa" (se houver previsão). "ativo()" = a pessoa ainda está na tela.
  async function mostrar(caixa, cidade, ativo) {
    if (!caixa || !cidade) return;
    const demo = demoPedida();
    const dados = demo ? DEMOS[demo] : await buscar(cidade);
    if (!dados || (ativo && !ativo()) || !caixa.isConnected) return;
    caixa.innerHTML = '';
    caixa.append(montarCartao(dados, !!demo));
  }

  return {
    REGRAS: REGRAS,
    ORIENTACOES: ORIENTACOES,
    DEMOS: DEMOS,
    avaliar: avaliar,
    normalizar: normalizar,
    mostrar: mostrar
  };
})();
