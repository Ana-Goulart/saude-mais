/* =========================================================
   Saúde+ — ALERTA DE SAÚDE DO CLIMA (cartão no topo de #/inicio)

   >>> Arquivo de configuração para REVISÃO DA SECRETARIA DE SAÚDE <<<
   Os limites ficam em REGRAS e a ordem de importância em PRIORIDADE,
   separados do resto do código. As regras estão em avaliar(), abaixo.
   Os textos ficam em i18n/*.json, seção "clima" ("alertas_agora" e
   "alertas_depois").

   O cartão tem duas partes:
   - AGORA: o que vale neste momento (temperatura, sensação, chuva, UV
     da hora atual, umidade). Sem alertas: "Sem alertas de saúde do clima agora."
   - MAIS TARDE HOJE: no máximo 2 alertas das próximas horas (até 12 h,
     só até o fim do dia), sempre com o horário aproximado:
     "Por volta das 13h: 32°C…". Se o alerta já vale agora, não se repete.

   De onde vem a previsão:
   - API gratuita Open-Meteo (https://open-meteo.com), sem chave, chamada
     pelo próprio navegador com as coordenadas da CIDADE (cidades.js) —
     nunca a localização da pessoa.
   - "current" (agora) + "hourly" das últimas 6 h e das próximas 12 h,
     no horário de Brasília (America/Sao_Paulo).
   - O resultado fica guardado no navegador por 15 minutos.
   - Se a API falhar ou não houver internet: o cartão simplesmente não aparece.

   Modo demonstração (para a apresentação): acrescente ao endereço
     ?demo-clima=calor   (ou chuva, pos-chuva, frio, seco)
   ex.: https://seudominio.com/?demo-clima=calor#/inicio
     ou https://seudominio.com/#/inicio?demo-clima=pos-chuva
   Usa dados simulados (não chama a API) e o cartão mostra "Demonstração".
   ========================================================= */
const CLIMA = (function () {
  'use strict';

  // ---------- Limites (°C, índice UV, %, mm) ----------
  const REGRAS = {
    calor:        32,  // temperatura ou sensação ≥ 32 °C
    calorForte:   35,  // ≥ 35 °C: alerta forte
    uv:           8,   // índice UV ≥ 8 (só de dia)
    chuvaProb:    70,  // chance de chuva ≥ 70 % numa das próximas horas
    chuvaForteMm: 30,  // chuva de agora + próximas horas somando ≥ 30 mm: alerta forte
    dengueMm:     2,   // choveu ≥ 2 mm nas últimas 6 h (e parou): água parada
    dengueHoras:  6,
    frio:         10,  // temperatura ou sensação ≤ 10 °C
    secoAbaixoDe: 30,  // umidade < 30 %
    horasAFrente: 12   // "Mais tarde hoje": até 12 h à frente, sem passar da meia-noite
  };

  // ---------- Ordem de importância (1 = mais importante) e ícones ----------
  const PRIORIDADE = {
    calor_forte: 1, chuva_forte: 1,
    calor: 2, chuva: 2, frio: 2,
    insolacao: 3, uv: 3, dengue: 3, seco: 3,
    rua: 4
  };
  const ICONES = {
    calor_forte: '🥵', calor: '💧', insolacao: '🩺', uv: '🧴', chuva: '🌧️',
    chuva_forte: '⛈️', dengue: '🦟', frio: '🧥', rua: '🤝', seco: '🌵'
  };
  const FORTES = { calor_forte: true, chuva_forte: true };
  const MAX_MAIS_TARDE = 2;

  // ---------- Modo demonstração: cenários coerentes ----------
  // Mesmo formato de normalizar(): agora + próximas horas + chuva das últimas 6 h.
  function hora(h, temp, uv, chuva, prob, umidade) {
    return { h: h, temp: temp, uv: uv, chuva: chuva, prob: prob, umidade: umidade };
  }
  const DEMOS = {
    // 13h, 34°C com sensação de 37°C e UV 11: calor forte e sol forte AGORA
    calor: {
      agora: { hora: '13:00', temp: 34, sensacao: 37, umidade: 38, chuva: 0, codigo: 0, dia: true, uv: 11 },
      proximas: [hora(14, 35, 11, 0, 5, 34), hora(15, 36, 9, 0, 5, 31), hora(16, 35, 6, 0, 10, 32),
        hora(17, 33, 3, 0, 10, 36), hora(18, 31, 1, 0, 10, 42), hora(19, 29, 0, 0, 5, 48)],
      chuvaPassadaMm: 0
    },
    // 16h, chovendo forte agora: alerta de chuva (Defesa Civil). Sem dengue: ainda está chovendo.
    chuva: {
      agora: { hora: '16:00', temp: 21, sensacao: 21, umidade: 95, chuva: 12, codigo: 65, dia: true, uv: 1 },
      proximas: [hora(17, 21, 0, 10, 95, 96), hora(18, 20, 0, 6, 90, 96), hora(19, 20, 0, 3, 80, 95),
        hora(20, 19, 0, 1, 60, 94), hora(21, 19, 0, 0, 40, 93)],
      chuvaPassadaMm: 18
    },
    // 15h: choveu 12 mm e parou. Água parada (dengue) AGORA; sem chuva prevista.
    'pos-chuva': {
      agora: { hora: '15:00', temp: 24, sensacao: 25, umidade: 80, chuva: 0, codigo: 3, dia: true, uv: 3 },
      proximas: [hora(16, 25, 2, 0, 20, 76), hora(17, 24, 1, 0, 15, 78), hora(18, 23, 0, 0, 10, 82),
        hora(19, 22, 0, 0, 10, 85), hora(20, 21, 0, 0, 5, 87)],
      chuvaPassadaMm: 12
    },
    // 19h, 14°C: ainda não está frio, mas por volta das 23h faz 8°C (MAIS TARDE: frio + situação de rua)
    frio: {
      agora: { hora: '19:00', temp: 14, sensacao: 13, umidade: 60, chuva: 0, codigo: 0, dia: false, uv: 0 },
      proximas: [hora(20, 13, 0, 0, 5, 63), hora(21, 11, 0, 0, 5, 66), hora(22, 9, 0, 0, 5, 70), hora(23, 8, 0, 0, 5, 72)],
      chuvaPassadaMm: 0
    },
    // 9h, 22°C: nada agora. MAIS TARDE: sol muito forte por volta das 12h e ar seco por volta das 15h
    seco: {
      agora: { hora: '09:00', temp: 22, sensacao: 22, umidade: 45, chuva: 0, codigo: 0, dia: true, uv: 5 },
      proximas: [hora(10, 24, 6, 0, 0, 38), hora(11, 26, 7, 0, 0, 33), hora(12, 27, 9, 0, 0, 27),
        hora(13, 28, 9, 0, 0, 22), hora(14, 29, 8, 0, 0, 19), hora(15, 29, 6, 0, 0, 18),
        hora(16, 28, 4, 0, 0, 20), hora(17, 26, 2, 0, 0, 24), hora(18, 24, 0, 0, 0, 30)],
      chuvaPassadaMm: 0
    }
  };

  const URL_API = 'https://api.open-meteo.com/v1/forecast';
  const CHAVE_CACHE = 'saudemais.clima.v2';
  const CHAVE_ANTIGA = 'saudemais.clima';    // formato antigo (só o dia inteiro): é apagada
  const VALIDADE_CACHE = 15 * 60 * 1000;     // 15 minutos
  const TEMPO_LIMITE = 6000;                 // ms esperando a API

  const t = function (c, v) { return I18N.t(c, v); };

  // ==================================================================
  // Regras (sem tela; usadas também nos testes)
  // d = { agora: {...}, proximas: [{h, temp, uv, chuva, prob, umidade}], chuvaPassadaMm }
  // Devolve { agora: [alertas], depois: [no máximo 2 alertas], nivel }
  // ==================================================================
  function avaliar(d) {
    const a = d.agora, P = d.proximas || [];
    const agora = [], depois = [];
    const r = Math.round;
    const num = function (v) { return typeof v === 'number' && isFinite(v); };
    const soma = function (lista, campo) { return lista.reduce(function (s, p) { return s + (num(p[campo]) ? p[campo] : 0); }, 0); };
    const maior = function (lista, campo) { return lista.reduce(function (m, p) { return !m || p[campo] > m[campo] ? p : m; }, null); };
    const menor = function (lista, campo) { return lista.reduce(function (m, p) { return !m || p[campo] < m[campo] ? p : m; }, null); };
    const sensacao = num(a.sensacao) ? a.sensacao : a.temp;

    // Calor: agora pela temperatura OU sensação; senão, o pico das próximas horas
    const calorAgora = Math.max(a.temp, sensacao);
    if (calorAgora >= REGRAS.calor) {
      agora.push({ id: calorAgora >= REGRAS.calorForte ? 'calor_forte' : 'calor', vars: { t: r(calorAgora) } });
      agora.push({ id: 'insolacao', vars: {} });
    } else {
      const pico = maior(P.filter(function (p) { return num(p.temp) && p.temp >= REGRAS.calor; }), 'temp');
      if (pico) depois.push({ id: pico.temp >= REGRAS.calorForte ? 'calor_forte' : 'calor', vars: { h: pico.h, t: r(pico.temp) } });
    }

    // Sol (UV): só de dia. À noite, nenhum alerta de sol.
    if (a.dia) {
      if (num(a.uv) && a.uv >= REGRAS.uv) {
        agora.push({ id: 'uv', vars: { uv: r(a.uv) } });
      } else {
        const sol = P.find(function (p) { return num(p.uv) && p.uv >= REGRAS.uv; });
        if (sol) depois.push({ id: 'uv', vars: { h: sol.h, uv: r(sol.uv) } });
      }
    }

    // Chuva: chovendo agora; senão, a primeira hora com chance ≥ 70 %
    const chovendoAgora = num(a.chuva) && a.chuva > 0;
    const chuvaFutura = soma(P, 'chuva');
    if (chovendoAgora) {
      agora.push({ id: a.chuva + chuvaFutura >= REGRAS.chuvaForteMm ? 'chuva_forte' : 'chuva', vars: {} });
    } else {
      const prevista = P.find(function (p) { return num(p.prob) && p.prob >= REGRAS.chuvaProb; });
      if (prevista) depois.push({ id: chuvaFutura >= REGRAS.chuvaForteMm ? 'chuva_forte' : 'chuva', vars: { h: prevista.h, mm: r(chuvaFutura) } });
    }

    // Água parada (dengue): SOMENTE se choveu nas últimas 6 h e não está chovendo agora.
    // Chuva só prevista NÃO gera este alerta.
    if (!chovendoAgora && num(d.chuvaPassadaMm) && d.chuvaPassadaMm >= REGRAS.dengueMm) {
      agora.push({ id: 'dengue', vars: {} });
    }

    // Frio: agora pela temperatura OU sensação; senão, a hora mais fria das próximas
    const frioAgora = Math.min(a.temp, sensacao);
    if (frioAgora <= REGRAS.frio) {
      agora.push({ id: 'frio', vars: { t: r(frioAgora) } });
      agora.push({ id: 'rua', vars: {} });
    } else {
      const vale = menor(P.filter(function (p) { return num(p.temp) && p.temp <= REGRAS.frio; }), 'temp');
      if (vale) {
        depois.push({ id: 'frio', vars: { h: vale.h, t: r(vale.temp) } });
        depois.push({ id: 'rua', vars: {} });
      }
    }

    // Ar seco: agora; senão, a hora mais seca das próximas
    if (num(a.umidade) && a.umidade < REGRAS.secoAbaixoDe) {
      agora.push({ id: 'seco', vars: { u: r(a.umidade) } });
    } else {
      const seca = menor(P.filter(function (p) { return num(p.umidade) && p.umidade < REGRAS.secoAbaixoDe; }), 'umidade');
      if (seca) depois.push({ id: 'seco', vars: { h: seca.h, u: r(seca.umidade) } });
    }

    const ordenar = function (lista) {
      return lista.map(function (x, i) { return { x: x, i: i }; })
        .sort(function (p, q) { return PRIORIDADE[p.x.id] - PRIORIDADE[q.x.id] || p.i - q.i; })
        .map(function (p) {
          return { id: p.x.id, vars: p.x.vars, icone: ICONES[p.x.id], nivel: FORTES[p.x.id] ? 'forte' : 'atencao' };
        });
    };
    const resultado = { agora: ordenar(agora), depois: ordenar(depois).slice(0, MAX_MAIS_TARDE) };
    const todos = resultado.agora.concat(resultado.depois);
    resultado.nivel = todos.some(function (o) { return o.nivel === 'forte'; }) ? 'forte' : (todos.length ? 'atencao' : 'ok');
    return resultado;
  }

  // ==================================================================
  // Busca na Open-Meteo (com cache de 15 minutos)
  // ==================================================================
  function coordenadas(cidade) {
    const lista = (LOCAIS.cidades[cidade.uf] || []);
    const c = lista.find(function (x) { return x.id === cidade.id; });
    return c && typeof c.lat === 'number' && typeof c.lon === 'number' ? c : null;
  }

  function numero(v) { return typeof v === 'number' && isFinite(v) ? v : null; }
  // "2026-12-21T11:15" (hora local da cidade) -> minutos, para comparar horários
  function minutos(iso) {
    const m = /^(\d{4})-(\d\d)-(\d\d)T(\d\d):(\d\d)/.exec(String(iso || ''));
    return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) / 60000 : null;
  }

  // Resposta da Open-Meteo -> { agora, proximas, chuvaPassadaMm }
  function normalizar(json) {
    const cur = json && json.current, hr = json && json.hourly;
    if (!cur || !hr || !Array.isArray(hr.time)) return null;
    const temp = numero(cur.temperature_2m);
    const agoraMin = minutos(cur.time);
    if (temp === null || agoraMin === null) return null; // sem temperatura não há cartão

    const col = function (nome, i) { return Array.isArray(hr[nome]) ? numero(hr[nome][i]) : null; };
    const dataHoje = String(cur.time).slice(0, 10);
    const horaAtual = String(cur.time).slice(0, 13) + ':00';
    let uvAgora = null, chuvaPassada = 0;
    const proximas = [];

    hr.time.forEach(function (tempo, i) {
      const m = minutos(tempo);
      if (m === null) return;
      const dif = m - agoraMin; // > 0: futuro
      if (tempo === horaAtual) uvAgora = col('uv_index', i);
      // Últimas 6 h: cada valor horário é a chuva da hora anterior a ele
      if (dif <= 0 && dif > -REGRAS.dengueHoras * 60) chuvaPassada += col('precipitation', i) || 0;
      // Próximas horas: até 12 h, sem passar para amanhã ("Mais tarde hoje")
      if (dif > 0 && dif <= REGRAS.horasAFrente * 60 && String(tempo).slice(0, 10) === dataHoje) {
        proximas.push({
          h: parseInt(String(tempo).slice(11, 13), 10),
          temp: col('temperature_2m', i), uv: col('uv_index', i),
          chuva: col('precipitation', i), prob: col('precipitation_probability', i),
          umidade: col('relative_humidity_2m', i)
        });
      }
    });

    return {
      agora: {
        hora: String(cur.time).slice(11, 16),
        temp: temp,
        sensacao: numero(cur.apparent_temperature),
        umidade: numero(cur.relative_humidity_2m),
        chuva: numero(cur.precipitation) || 0,
        codigo: numero(cur.weather_code),
        dia: cur.is_day !== 0,
        uv: uvAgora
      },
      proximas: proximas,
      chuvaPassadaMm: Math.round(chuvaPassada * 10) / 10
    };
  }

  function lerCache(cidadeId) {
    try {
      localStorage.removeItem(CHAVE_ANTIGA);
      const c = JSON.parse(localStorage.getItem(CHAVE_CACHE) || 'null');
      if (c && c.cidade === cidadeId && Date.now() - c.salvoEm < VALIDADE_CACHE && c.dados && c.dados.agora) return c.dados;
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
      current: 'temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,is_day',
      // relative_humidity_2m também por hora: para o "ar seco mais tarde"
      hourly: 'temperature_2m,uv_index,precipitation,precipitation_probability,relative_humidity_2m',
      timezone: 'America/Sao_Paulo',
      past_hours: String(REGRAS.dengueHoras),
      forecast_hours: String(REGRAS.horasAFrente + 1)  // a hora atual + as 12 seguintes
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
  // Código do tempo (WMO) -> [ícone, chave do texto em clima.tempo]
  function tempo(codigo, dia) {
    const c = codigo;
    if (c === 0 || c === 1) return dia ? ['☀️', 'limpo'] : ['🌙', 'limpo_noite'];
    if (c === 2) return [dia ? '🌤️' : '☁️', 'poucas_nuvens'];
    if (c === 3) return ['☁️', 'nublado'];
    if (c === 45 || c === 48) return ['🌫️', 'neblina'];
    if (c >= 51 && c <= 57) return ['🌦️', 'garoa'];
    if (c >= 61 && c <= 67) return ['🌧️', 'chuva'];
    if (c >= 80 && c <= 82) return ['🌧️', 'pancadas'];
    if ((c >= 71 && c <= 77) || c === 85 || c === 86) return ['❄️', 'neve'];
    if (c >= 95) return ['⛈️', 'trovoada'];
    return ['🌡️', 'desconhecido'];
  }
  function graus(v) { return Math.round(v) + '°C'; }

  function el(tag, props, filhos) { return ACESSIBILIDADE.el(tag, props, filhos); }

  function lista(alertas, secao, id) {
    return el('ul', { class: 'clima-orientacoes', id: id }, alertas.map(function (o) {
      return el('li', { class: 'clima-item clima-item-' + o.nivel }, [
        el('span', { class: 'clima-item-icone', 'aria-hidden': 'true', text: o.icone }),
        el('span', { text: t('clima.' + secao + '.' + o.id, o.vars) })
      ]);
    }));
  }

  function montarCartao(d, demo) {
    const res = avaliar(d);
    const a = d.agora;
    const tp = tempo(a.codigo, a.dia);
    const sensacao = typeof a.sensacao === 'number' ? a.sensacao : null;

    const blocoAgora = el('div', { class: 'clima-bloco clima-bloco-agora' }, [
      el('h3', { class: 'clima-secao', text: t('clima.secao_agora') }),
      el('div', { class: 'clima-topo' }, [
        el('span', { class: 'clima-icone', 'aria-hidden': 'true', text: res.agora.length && res.agora[0].id === 'calor_forte' ? '🔥' : tp[0] }),
        el('div', { class: 'clima-resumo' }, [
          el('p', { class: 'clima-temp' }, [
            el('span', { class: 'clima-agora', text: graus(a.temp) }),
            sensacao === null ? null : el('span', { class: 'clima-sensacao', text: t('clima.sensacao', { t: Math.round(sensacao) }) })
          ]),
          el('p', { class: 'clima-descricao' }, [
            el('span', { text: t('clima.tempo.' + tp[1]) }),
            el('span', { class: 'clima-atualizado', text: ' · ' + t('clima.atualizado', { hora: a.hora }) })
          ])
        ])
      ]),
      res.agora.length ? lista(res.agora, 'alertas_agora', 'clima-agora-lista')
        : el('p', { class: 'clima-nenhum', text: t('clima.nenhum') })
    ]);

    const blocoDepois = res.depois.length ? el('div', { class: 'clima-bloco clima-bloco-depois' }, [
      el('h3', { class: 'clima-secao', text: t('clima.secao_depois') }),
      lista(res.depois, 'alertas_depois', 'clima-depois-lista')
    ]) : null;

    return el('section', { class: 'cartao-clima clima-' + res.nivel, 'aria-label': t('clima.rotulo') }, [
      el('p', { class: 'clima-titulo', text: t('clima.titulo_' + res.nivel) }),
      blocoAgora,
      blocoDepois,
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
    DEMOS: DEMOS,
    avaliar: avaliar,
    normalizar: normalizar,
    mostrar: mostrar
  };
})();
