/* =========================================================
   Saúde+ — leitura em voz alta (Web Speech API: speechSynthesis)
   Funciona sem internet quando o celular tem a voz instalada.
   ========================================================= */
const VOZ = (function () {
  'use strict';

  const suportado = typeof window !== 'undefined' &&
    'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

  // código do site -> idioma da voz
  const LOCALE = { pt: 'pt-BR', en: 'en-US', es: 'es-ES', fr: 'fr-FR', ht: 'ht-HT' };

  function vozes() {
    return suportado ? window.speechSynthesis.getVoices() : [];
  }

  // Melhor voz para o idioma (pt: prefere pt-BR)
  function vozPara(cod) {
    const lista = vozes();
    const alvo = (LOCALE[cod] || cod).toLowerCase();
    return lista.find(function (v) { return v.lang.replace('_', '-').toLowerCase() === alvo; }) ||
      lista.find(function (v) { return v.lang.toLowerCase().startsWith(cod + '-') || v.lang.toLowerCase() === cod; }) ||
      null;
  }

  // As vozes já foram carregadas? (no Chrome elas chegam um pouco depois)
  function vozesCarregadas() { return vozes().length > 0; }

  function temVoz(cod) { return suportado && !!vozPara(cod); }

  function criarFala(texto, cod) {
    const u = new window.SpeechSynthesisUtterance(texto);
    u.lang = LOCALE[cod] || cod;
    const v = vozPara(cod);
    if (v) u.voice = v;
    u.rate = 0.9; // um pouco mais devagar, para entender melhor
    return u;
  }

  function falar(texto, cod, aoTerminar) {
    return falarVarias([texto], cod, aoTerminar);
  }

  // Várias frases em fila (o Chrome interrompe falas muito longas)
  function falarVarias(frases, cod, aoTerminar) {
    frases = (frases || []).filter(Boolean);
    if (!suportado || !frases.length) return false;
    const s = window.speechSynthesis;
    s.cancel();
    frases.forEach(function (f, i) {
      const u = criarFala(f, cod);
      if (i === frases.length - 1 && aoTerminar) { u.onend = aoTerminar; u.onerror = aoTerminar; }
      s.speak(u);
    });
    return true;
  }

  function parar() { if (suportado) window.speechSynthesis.cancel(); }

  function falando() { return suportado && window.speechSynthesis.speaking; }

  // Avisa quando a lista de vozes mudar (ou depois de um tempo, se nunca mudar)
  function aoCarregarVozes(fn) {
    if (!suportado) { fn(); return; }
    if (vozesCarregadas()) fn();
    const s = window.speechSynthesis;
    if (s.addEventListener) s.addEventListener('voiceschanged', fn);
    else s.onvoiceschanged = fn;
    setTimeout(fn, 2000);
  }

  return {
    suportado: suportado,
    temVoz: temVoz,
    vozesCarregadas: vozesCarregadas,
    falar: falar,
    falarVarias: falarVarias,
    parar: parar,
    falando: falando,
    aoCarregarVozes: aoCarregarVozes
  };
})();
