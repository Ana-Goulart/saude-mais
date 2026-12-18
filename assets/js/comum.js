/* =========================================================
   Saúde+ — pedaços de tela usados em vários lugares

   Cabeçalho das telas internas: "← Título" numa linha só.
   A seta é um link de 44px (área de toque) com o nome "Voltar"
   para leitores de tela; o título é o <h1> da tela.
   ========================================================= */
const COMUM = (function () {
  'use strict';

  const SETA = 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z';

  function seta() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', SETA);
    svg.append(p);
    return svg;
  }

  // href: para onde a seta leva; titulo: texto do <h1> (ou um <h1> pronto)
  // classeLink: classes extras do link (ex.: 'voltar-lista')
  function cabecalhoTela(href, titulo, classeLink) {
    const a = document.createElement('a');
    a.className = 'link-voltar seta-voltar' + (classeLink ? ' ' + classeLink : '');
    a.href = href;
    const sr = document.createElement('span');
    sr.className = 'sr';
    sr.textContent = I18N.t('comum.voltar');
    a.append(seta(), sr);

    let h1 = titulo;
    if (typeof titulo === 'string') {
      h1 = document.createElement('h1');
      h1.textContent = titulo;
    }
    const div = document.createElement('div');
    div.className = 'cabecalho-tela';
    div.append(a, h1);
    return div;
  }

  return { cabecalhoTela: cabecalhoTela };
})();
