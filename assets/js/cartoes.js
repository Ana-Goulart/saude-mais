/* =========================================================
   Saúde+ — Tela 9: cartões de comunicação (#/cartoes)
   A pessoa mostra o celular ao profissional quando ninguém fala a língua dela.
   - Frases FIXAS, revisadas, nos arquivos i18n (seção "cartoes.frases").
     Nada de tradução automática.
   - Funciona sem internet (todos os arquivos estão no cache do service worker).
   - Cada cartão: PORTUGUÊS em letras grandes (para o profissional) e, menor,
     a língua do usuário. Nas "Respostas do profissional" é o contrário.
   ========================================================= */
const TELA_CARTOES = (function () {
  'use strict';

  const t = I18N.t;
  const el = ACESSIBILIDADE.el;

  // Categorias e frases (o texto de cada id está em i18n: cartoes.frases.<id>)
  const CATEGORIAS = [
    { id: 'basico', icone: '💬', frases: ['preciso_atendimento', 'nao_falo_pt', 'eu_falo', 'pode_escrever', 'alguem_fala'] },
    { id: 'como_estou', icone: '🤒', frases: ['dor', 'febre', 'falta_ar', 'vomito', 'tonto', 'gravida', 'dor_dente', 'gengiva', 'dente_quebrado'] },
    { id: 'onde_doi', icone: '🧍', tipo: 'corpo' },
    { id: 'intensidade', icone: '📊', tipo: 'escala' },
    { id: 'info', icone: '📋', frases: ['alergia', 'diabetes', 'pressao', 'remedio_diario', 'filho'] },
    { id: 'direitos', icone: '⚖️', frases: ['direito_sus'] },
    // O profissional toca para mostrar ao paciente: língua do paciente em destaque
    { id: 'profissional', icone: '🩺', frases: ['aguarde', 'exame', 'va_upa', 'volte_amanha', 'tome_remedio'], paraPaciente: true }
  ];

  const PARTES = ['cabeca', 'garganta', 'peito', 'barriga', 'costas', 'bracos', 'pernas'];
  const CARINHAS = ['😀', '🙂', '🙂', '😐', '😐', '😕', '😟', '😣', '😖', '😫', '😭'];

  // Nome de idioma no meio da frase (minúsculo, exceto em inglês)
  function idiomaNaFrase(nome, lang) {
    return lang === 'en' ? nome : nome.toLocaleLowerCase(lang);
  }

  function avisarSemTraducao(chave) {
    console.warn('[Saúde+] Tradução faltando em i18n/' + I18N.atual + '.json: ' + chave + ' (o cartão mostra só o português)');
  }

  // Textos de uma frase: "pt" (sempre) e "trad" (língua do usuário).
  // trad = null quando o site está em português OU quando falta a tradução
  // (nesse caso não aparece nada — nunca "null" ou a chave — e fica um aviso no console).
  // varsTrad com algum valor null (ex.: nome da parte do corpo sem tradução) também = sem tradução.
  function textos(id, varsPt, varsTrad) {
    const chave = 'cartoes.frases.' + id;
    let trad = null;
    if (I18N.atual !== 'pt') {
      const vars = varsTrad || varsPt;
      const faltaVar = vars && Object.keys(vars).find(function (k) { return vars[k] === null; });
      if (faltaVar) avisarSemTraducao(vars[faltaVar + '_chave'] || chave);
      else {
        trad = I18N.tAtual(chave, vars);
        if (trad === null) avisarSemTraducao(chave);
      }
    }
    return { pt: I18N.tPt(chave, varsPt), trad: trad };
  }

  // Texto de apoio (nome de idioma, parte do corpo) só no idioma atual, ou null
  function varTraduzida(chave, transformar) {
    const s = I18N.tAtual(chave);
    return s === null ? null : (transformar ? transformar(s) : s);
  }

  function textosFrase(id) {
    const meu = I18N.atual;
    if (id === 'eu_falo' || id === 'alguem_fala') {
      return textos(id,
        { idioma: idiomaNaFrase(I18N.tPt('idiomas.' + meu), 'pt') },
        { idioma: varTraduzida('idiomas.' + meu, function (s) { return idiomaNaFrase(s, meu); }), idioma_chave: 'idiomas.' + meu });
    }
    return textos(id);
  }

  // ---------- Cartão em tela cheia ----------
  function mostrarTelaCheia(tx, paraPaciente, origem) {
    const meu = I18N.atual;
    const temTraducao = !!tx.trad; // falso em português ou se faltar a tradução
    ACESSIBILIDADE.abrirSobreposicao({
      origem: origem,
      rotulo: tx.pt,
      classe: 'tela-cheia',
      montar: function (caixa) {
        const principal = paraPaciente && temTraducao
          ? el('p', { class: 'tc-principal', lang: meu, text: tx.trad })
          : el('p', { class: 'tc-principal', lang: 'pt-BR', text: tx.pt });
        const secundario = !temTraducao ? null : (paraPaciente
          ? el('p', { class: 'tc-secundario', lang: 'pt-BR', text: tx.pt })
          : el('p', { class: 'tc-secundario', lang: meu, text: tx.trad }));
        // el() ignora o "null" (append(null) escreveria a palavra "null" na tela)
        caixa.append(el('div', { class: 'tc-frase' }, [principal, secundario]), acoesFala(tx, paraPaciente));
      }
    });
  }

  // Botões de fala: português (sempre que houver suporte) e, nas respostas
  // do profissional, também a língua do paciente (se o celular tiver essa voz)
  function acoesFala(tx, paraPaciente) {
    const meu = I18N.atual;
    const caixa = el('div', { class: 'com-falas' });
    if (VOZ.suportado) {
      const b = el('button', { type: 'button', class: 'botao botao-secundario botao-falar' }, [
        el('span', { 'aria-hidden': 'true', text: '🔊' }), el('span', { text: t('cartoes.falar_pt') })
      ]);
      b.addEventListener('click', function () { VOZ.falar(tx.pt, 'pt'); });
      caixa.append(b);
      if (paraPaciente && tx.trad && VOZ.temVoz(meu)) {
        const b2 = el('button', { type: 'button', class: 'botao botao-secundario botao-falar' }, [
          el('span', { 'aria-hidden': 'true', text: '🔊' }),
          el('span', { text: t('cartoes.falar_idioma', { idioma: idiomaNaFrase(t('idiomas.' + meu), meu) }) })
        ]);
        b2.addEventListener('click', function () { VOZ.falar(tx.trad, meu); });
        caixa.append(b2);
      }
    }
    return caixa;
  }

  // ---------- Um cartão na lista ----------
  function cartaoFrase(tx, paraPaciente) {
    const meu = I18N.atual;
    const temTraducao = !!tx.trad;
    const mostrar = el('button', { type: 'button', class: 'botao botao-mostrar' }, [
      el('span', { 'aria-hidden': 'true', text: '⛶' }),
      el('span', { text: paraPaciente ? t('cartoes.mostrar_paciente') : t('cartoes.mostrar') })
    ]);
    mostrar.addEventListener('click', function () { mostrarTelaCheia(tx, paraPaciente, mostrar); });

    const linhaPt = el('p', { class: 'com-pt', lang: 'pt-BR', text: tx.pt });
    const linhaTrad = temTraducao ? el('p', { class: 'com-trad', lang: meu, text: tx.trad }) : null;

    return el('div', { class: 'com-cartao' + (paraPaciente ? ' para-paciente' : '') }, [
      paraPaciente ? linhaTrad : linhaPt,
      paraPaciente ? (temTraducao ? el('p', { class: 'com-trad', lang: 'pt-BR', text: tx.pt }) : linhaPt) : linhaTrad,
      el('div', { class: 'com-acoes' }, [mostrar, acoesFala(tx, paraPaciente)])
    ]);
  }

  // ---------- Onde dói: corpo em SVG ----------
  const SVG_CORPO =
    '<svg class="corpo" viewBox="0 0 300 380" role="group">' +
    // frente
    '<g class="parte" data-parte="bracos"><rect x="34" y="98" width="30" height="128" rx="15"/><rect x="156" y="98" width="30" height="128" rx="15"/></g>' +
    '<g class="parte" data-parte="pernas"><rect x="72" y="222" width="34" height="148" rx="17"/><rect x="114" y="222" width="34" height="148" rx="17"/></g>' +
    '<g class="parte" data-parte="barriga"><rect x="70" y="158" width="80" height="64" rx="16"/></g>' +
    '<g class="parte" data-parte="peito"><rect x="66" y="94" width="88" height="64" rx="18"/></g>' +
    '<g class="parte" data-parte="garganta"><rect x="95" y="70" width="30" height="26" rx="8"/></g>' +
    '<g class="parte" data-parte="cabeca"><circle cx="110" cy="40" r="32"/></g>' +
    // costas (figura pequena, vista de trás)
    '<g class="decorativo" aria-hidden="true"><circle cx="248" cy="110" r="20"/></g>' +
    '<g class="parte" data-parte="costas"><rect x="218" y="134" width="60" height="92" rx="18"/>' +
    '<line x1="248" y1="142" x2="248" y2="218" class="coluna" aria-hidden="true"/></g>' +
    '<text x="248" y="252" text-anchor="middle" class="rotulo-costas" aria-hidden="true"></text>' +
    '</svg>';

  function blocoCorpo() {
    const resultado = el('div', { class: 'com-resultado', 'aria-live': 'polite' });
    const figura = el('div', { class: 'figura-corpo' });
    figura.innerHTML = SVG_CORPO;
    const svg = figura.querySelector('svg');
    svg.setAttribute('aria-label', t('cartoes.categorias.onde_doi'));
    svg.querySelector('.rotulo-costas').textContent = t('cartoes.partes.costas');

    svg.querySelectorAll('.parte').forEach(function (g) {
      const parte = g.getAttribute('data-parte');
      g.setAttribute('role', 'button');
      g.setAttribute('tabindex', '0');
      g.setAttribute('aria-label', t('cartoes.partes.' + parte));
      function escolher() {
        svg.querySelectorAll('.parte').forEach(function (x) { x.classList.remove('selecionada'); x.setAttribute('aria-pressed', 'false'); });
        g.classList.add('selecionada');
        g.setAttribute('aria-pressed', 'true');
        const tx = textos('doi_aqui', { parte: I18N.tPt('cartoes.partes.' + parte) },
          { parte: varTraduzida('cartoes.partes.' + parte), parte_chave: 'cartoes.partes.' + parte });
        resultado.innerHTML = '';
        resultado.append(cartaoFrase(tx, false));
      }
      g.addEventListener('click', escolher);
      g.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); escolher(); }
      });
    });

    return el('div', {}, [el('p', { class: 'subtitulo', text: t('cartoes.onde_doi_desc') }), figura, resultado]);
  }

  // ---------- Intensidade: escala 0 a 10 ----------
  function blocoEscala() {
    const resultado = el('div', { class: 'com-resultado', 'aria-live': 'polite' });
    const escala = el('div', { class: 'escala-dor', role: 'group', 'aria-label': t('cartoes.categorias.intensidade') });
    for (let n = 0; n <= 10; n++) {
      const tx = textos('dor_nivel', { n: n });
      const b = el('button', { type: 'button', class: 'nivel-dor nivel-' + n, 'aria-label': tx.trad || tx.pt, 'aria-pressed': 'false' }, [
        el('span', { class: 'carinha', 'aria-hidden': 'true', text: CARINHAS[n] }),
        el('span', { class: 'numero', 'aria-hidden': 'true', text: String(n) })
      ]);
      b.addEventListener('click', function () {
        escala.querySelectorAll('.nivel-dor').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        resultado.innerHTML = '';
        resultado.append(cartaoFrase(tx, false));
      });
      escala.append(b);
    }
    return el('div', {}, [
      el('p', { class: 'subtitulo', text: t('cartoes.intensidade_desc') }),
      escala,
      el('div', { class: 'escala-legenda', 'aria-hidden': 'true' }, [
        el('span', { text: t('cartoes.sem_dor') }), el('span', { text: t('cartoes.pior_dor') })
      ]),
      resultado
    ]);
  }

  // ---------- Tela ----------
  function mostrar(main) {
    const secao = el('section', { class: 'tela tela-cartoes' }, [
      COMUM.cabecalhoTela('#/inicio', t('cartoes.titulo')),
      el('p', { class: 'subtitulo', text: t('cartoes.intro') })
    ]);

    CATEGORIAS.forEach(function (cat, i) {
      const conteudo = el('div', { class: 'categoria-conteudo' });
      if (cat.tipo === 'corpo') conteudo.append(blocoCorpo());
      else if (cat.tipo === 'escala') conteudo.append(blocoEscala());
      else {
        if (cat.paraPaciente) {
          // instrução para o profissional: em português (e na língua do usuário)
          conteudo.append(el('div', { class: 'caixa-info caixa-profissional' }, [
            el('p', { lang: 'pt-BR', text: I18N.tPt('cartoes.profissional_desc') }),
            I18N.atual !== 'pt' ? el('p', { class: 'menor', text: t('cartoes.profissional_desc') }) : null
          ]));
        }
        cat.frases.forEach(function (id) { conteudo.append(cartaoFrase(textosFrase(id), !!cat.paraPaciente)); });
      }
      const det = el('details', { class: 'categoria categoria-' + cat.id, open: i === 0 ? true : null }, [
        el('summary', {}, [
          el('span', { class: 'categoria-icone', 'aria-hidden': 'true', text: cat.icone }),
          el('span', { text: t('cartoes.categorias.' + cat.id) })
        ]),
        conteudo
      ]);
      secao.append(det);
    });

    main.append(secao);
  }

  return { mostrar: mostrar, CATEGORIAS: CATEGORIAS, PARTES: PARTES };
})();
