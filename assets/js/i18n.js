/* =========================================================
   Saúde+ — sistema de tradução (i18n)
   Todos os textos ficam em i18n/<idioma>.json.
   O idioma escolhido fica salvo no navegador (localStorage).
   ========================================================= */
const I18N = (function () {
  'use strict';

  const CHAVE = 'saudemais.idioma'; // nome do "espaço" no localStorage
  const PADRAO = 'pt';              // idioma reserva quando falta uma tradução

  let lista = [];    // idiomas disponíveis (i18n/idiomas.json)
  let textos = {};   // textos do idioma atual
  let reserva = {};  // textos em português (usados se faltar algo)
  let atual = PADRAO;

  async function buscar(url) {
    const resposta = await fetch(url, { cache: 'no-cache' });
    if (!resposta.ok) throw new Error('Não foi possível carregar ' + url);
    return resposta.json();
  }

  function codigos() {
    return lista.map(function (i) { return i.codigo; });
  }

  // Idioma que a pessoa já escolheu antes (ou null)
  function salvo() {
    try {
      const v = localStorage.getItem(CHAVE);
      return codigos().includes(v) ? v : null;
    } catch (e) {
      return null; // navegador bloqueou o localStorage
    }
  }

  // Primeira visita: tenta usar o idioma do celular
  function detectar() {
    const preferidos = navigator.languages || [navigator.language || ''];
    for (const l of preferidos) {
      const c = String(l).toLowerCase().split('-')[0];
      if (codigos().includes(c)) return c;
    }
    return PADRAO;
  }

  async function carregar(cod) {
    textos = cod === PADRAO ? reserva : await buscar('i18n/' + cod + '.json');
    atual = cod;
    document.documentElement.lang = cod;
    avisarFaltando();
  }

  // Verificação automática: chaves que existem em pt.json e faltam no idioma atual.
  // (A seção "painel" é só em português de propósito.) Aparece no console (F12).
  function chavesFaltando() {
    const faltam = [];
    (function andar(obj, prefixo) {
      Object.keys(obj).forEach(function (k) {
        const chave = prefixo + k;
        if (chave === 'painel') return;
        if (obj[k] && typeof obj[k] === 'object') andar(obj[k], chave + '.');
        else if (typeof procurar(textos, chave) !== 'string') faltam.push(chave);
      });
    })(reserva, '');
    return faltam;
  }
  function avisarFaltando() {
    if (atual === PADRAO) return;
    const faltam = chavesFaltando();
    if (faltam.length) console.warn('[Saúde+] Faltam ' + faltam.length + ' tradução(ões) em i18n/' + atual + '.json: ' + faltam.join(', '));
  }

  async function iniciar() {
    lista = await buscar('i18n/idiomas.json');
    reserva = await buscar('i18n/' + PADRAO + '.json');
    await carregar(salvo() || detectar());
  }

  // Troca o idioma e salva a escolha
  async function definir(cod) {
    if (!codigos().includes(cod)) return;
    await carregar(cod);
    try { localStorage.setItem(CHAVE, cod); } catch (e) { /* ignora */ }
  }

  function procurar(obj, chave) {
    return chave.split('.').reduce(function (o, k) {
      return o && typeof o === 'object' ? o[k] : undefined;
    }, obj);
  }

  // t('inicio.ola', { cidade: 'X' }) -> texto traduzido
  function t(chave, vars) {
    let s = procurar(textos, chave);
    if (typeof s !== 'string') s = procurar(reserva, chave);
    return preencher(s, chave, vars);
  }

  // Só no idioma atual, SEM usar o português como reserva: devolve null se faltar.
  // Usado onde mostrar o texto errado seria pior que não mostrar nada (cartões).
  function tAtual(chave, vars) {
    const s = procurar(textos, chave);
    return typeof s === 'string' ? preencher(s, chave, vars) : null;
  }

  // Sempre em português (ex.: cartões de comunicação, para o profissional ler)
  function tPt(chave, vars) {
    return preencher(procurar(reserva, chave), chave, vars);
  }

  function preencher(s, chave, vars) {
    if (typeof s !== 'string') return chave;
    if (vars) {
      s = s.replace(/\{(\w+)\}/g, function (m, k) {
        return Object.prototype.hasOwnProperty.call(vars, k) ? vars[k] : m;
      });
    }
    return s;
  }

  // Preenche os elementos marcados com data-i18n / data-i18n-aria
  function aplicar(raiz) {
    raiz = raiz || document;
    raiz.querySelectorAll('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.dataset.i18n);
    });
    raiz.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
  }

  return {
    iniciar: iniciar,
    definir: definir,
    salvo: salvo,
    t: t,
    tPt: tPt,
    tAtual: tAtual,
    chavesFaltando: chavesFaltando,
    aplicar: aplicar,
    get atual() { return atual; },
    get lista() { return lista; }
  };
})();
