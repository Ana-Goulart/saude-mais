/* =========================================================
   Saúde+ — acessibilidade (cabeçalho de todas as telas)
   - "A+": aumenta letras e botões (2 níveis), salvo no navegador
   - "Ouvir esta tela": lê o texto principal no idioma escolhido
   - "Preciso de ajuda": 192, ligar para a unidade, ou WhatsApp de um familiar
   Também oferece a "sobreposição" (janela por cima da tela) usada pelos cartões.
   ========================================================= */
const ACESSIBILIDADE = (function () {
  'use strict';

  const t = I18N.t;
  const CHAVE_TAMANHO = 'saudemais.tamanho';
  const NIVEL_MAXIMO = 2;

  // ---------- Ajudantes ----------
  function el(tag, props, filhos) {
    const e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      const v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'class') e.className = v;
      else if (k === 'text') e.textContent = v;
      else e.setAttribute(k, v === true ? '' : v);
    });
    (filhos || []).forEach(function (f) { if (f) e.append(f); });
    return e;
  }

  const ICONES = {
    fechar: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4Z',
    telefone: 'M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z',
    seta: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z',
    relogio: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.4 3.5 2.1-.8 1.3L11 13V7h2v5.4Z'
  };
  function icone(nome, tamanho) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', tamanho || 24);
    svg.setAttribute('height', tamanho || 24);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', ICONES[nome]);
    svg.appendChild(p);
    return svg;
  }

  // =========================================================
  // Sobreposição (janela por cima da tela, sem cobrir o botão do 192)
  // =========================================================
  let sobreposicaoAberta = null;

  // Trava a rolagem da página de trás enquanto a janela está aberta.
  // (No iPhone, overflow: hidden não basta: fixamos o body na posição atual.)
  let rolagemGuardada = 0;
  function travarRolagem() {
    rolagemGuardada = window.scrollY || window.pageYOffset || 0;
    const b = document.body.style;
    b.position = 'fixed';
    b.top = -rolagemGuardada + 'px';
    b.left = '0';
    b.right = '0';
    b.width = '100%';
    document.documentElement.classList.add('com-sobreposicao');
    document.body.classList.add('com-sobreposicao');
  }
  function liberarRolagem() {
    const b = document.body.style;
    b.position = b.top = b.left = b.right = b.width = '';
    document.documentElement.classList.remove('com-sobreposicao');
    document.body.classList.remove('com-sobreposicao');
    window.scrollTo(0, rolagemGuardada);
  }

  function abrirSobreposicao(opcoes) {
    fecharSobreposicao();
    // para onde o foco volta ao fechar (o Safari não foca botões ao clicar,
    // por isso quem abre a janela informa o botão de origem)
    const anterior = opcoes.origem || document.activeElement;
    const fundo = el('div', {
      class: 'sobreposicao ' + (opcoes.classe || ''),
      role: 'dialog',
      'aria-modal': 'true',
      'aria-label': opcoes.rotulo
    });
    const caixa = el('div', { class: 'sobreposicao-caixa' });
    const fechar = el('button', { type: 'button', class: 'botao-fechar' }, [
      icone('fechar'), el('span', { text: t('comum.fechar') })
    ]);
    fechar.addEventListener('click', fecharSobreposicao);
    caixa.append(fechar);
    fundo.append(caixa);

    function tecla(e) {
      if (e.key === 'Escape') { fecharSobreposicao(); return; }
      if (e.key !== 'Tab') return;
      // mantém o foco dentro da janela
      const focaveis = [...fundo.querySelectorAll('a[href], button:not([disabled]), [tabindex="0"]')];
      if (!focaveis.length) return;
      const primeiro = focaveis[0], ultimo = focaveis[focaveis.length - 1];
      if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
      else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
    }

    sobreposicaoAberta = {
      elemento: fundo,
      fechar: function () {
        VOZ.parar();
        fundo.remove();
        document.removeEventListener('keydown', tecla);
        liberarRolagem();
        if (anterior && anterior.focus && document.contains(anterior)) anterior.focus();
      }
    };

    opcoes.montar(caixa, fecharSobreposicao);
    travarRolagem();
    document.body.append(fundo);
    document.addEventListener('keydown', tecla);
    fechar.focus();
    return sobreposicaoAberta;
  }

  function fecharSobreposicao() {
    if (!sobreposicaoAberta) return;
    const s = sobreposicaoAberta;
    sobreposicaoAberta = null;
    s.fechar();
  }

  // =========================================================
  // A+ — tamanho das letras
  // =========================================================
  function nivelSalvo() {
    try {
      const n = parseInt(localStorage.getItem(CHAVE_TAMANHO), 10);
      return n >= 0 && n <= NIVEL_MAXIMO ? n : 0;
    } catch (e) { return 0; }
  }
  function aplicarTamanho(n) {
    if (n > 0) document.documentElement.setAttribute('data-tamanho', String(n));
    else document.documentElement.removeAttribute('data-tamanho');
    // O botão mostra o que o PRÓXIMO toque faz: "A+" (normal), "A++" (nível 1)
    // e "A" (nível 2: voltar ao normal). Fica destacado enquanto o aumento está ativo.
    const b = document.getElementById('btn-tamanho');
    if (b) {
      b.querySelector('.ferramenta-a').textContent = ['A+', 'A++', 'A'][n];
      b.classList.toggle('ativo', n > 0);
      b.setAttribute('aria-label', t('acess.tamanho_' + n));
    }
  }
  function trocarTamanho() {
    const n = (nivelSalvo() + 1) % (NIVEL_MAXIMO + 1); // 0 -> 1 -> 2 -> 0
    try { localStorage.setItem(CHAVE_TAMANHO, String(n)); } catch (e) { /* ignora */ }
    aplicarTamanho(n);
  }
  // aplica já, antes de desenhar a tela (evita "piscar")
  aplicarTamanho(nivelSalvo());

  // =========================================================
  // Ouvir esta tela
  // =========================================================
  let lendo = false;

  // Junta os textos visíveis do conteúdo principal, em ordem, sem repetir
  function textosDaTela() {
    const main = document.getElementById('conteudo');
    const seletor = 'h1, h2, h3, p, li, dt, dd, a, button, label > span, .unidade-linha, .selo-fala, .tipo-unidade, .sr';
    const escolhidos = [];
    main.querySelectorAll(seletor).forEach(function (e) {
      if (e.closest('[aria-hidden="true"], [hidden], template')) return;
      if (escolhidos.some(function (x) { return x.contains(e); })) return;
      escolhidos.push(e);
    });
    return escolhidos
      .map(function (e) {
        // sem emojis (o leitor diria "alfinete", "dente"…)
        return e.textContent.replace(/\p{Extended_Pictographic}|\uFE0F/gu, '').replace(/\s+/g, ' ').trim();
      })
      .filter(Boolean)
      .map(function (s) { return /[.!?…:]$/.test(s) ? s : s + '.'; });
  }

  function atualizarBotaoOuvir() {
    const b = document.getElementById('btn-ouvir');
    if (!b) return;
    // Na tela: texto curto ("Ouvir" / "Parar"); para leitores de tela: o texto completo
    b.querySelector('.rotulo').textContent = lendo ? t('acess.parar_curto') : t('acess.ouvir_curto');
    b.setAttribute('aria-label', lendo ? t('acess.parar') : t('acess.ouvir'));
    b.setAttribute('aria-pressed', String(lendo));
  }

  function alternarLeitura() {
    if (lendo) { pararLeitura(); return; }
    const frases = textosDaTela();
    if (!frases.length) return;
    lendo = true;
    atualizarBotaoOuvir();
    // frases curtas, uma por vez (o Chrome corta falas muito longas)
    VOZ.falarVarias(frases, I18N.atual, function () { lendo = false; atualizarBotaoOuvir(); });
  }

  function pararLeitura() {
    if (!lendo) return;
    lendo = false;
    VOZ.parar();
    atualizarBotaoOuvir();
  }

  // Mostra o botão só se houver voz para o idioma; senão, um aviso discreto
  let avisoFechado = {};
  function avaliarVoz() {
    const b = document.getElementById('btn-ouvir');
    const aviso = document.getElementById('aviso-voz');
    if (!b || !aviso) return;
    const cod = I18N.atual;
    const temVoz = VOZ.temVoz(cod);
    b.hidden = !temVoz;
    // sem suporte, ou vozes já carregadas e nenhuma para este idioma -> aviso
    const semVoz = !VOZ.suportado || (VOZ.vozesCarregadas() && !temVoz);
    aviso.hidden = !semVoz || !!avisoFechado[cod];
    if (semVoz) {
      const nome = t('idiomas.' + cod);
      aviso.querySelector('.texto').textContent =
        t('acess.sem_voz', { idioma: cod === 'en' ? nome : nome.toLocaleLowerCase(cod) });
    }
    if (!temVoz) pararLeitura();
  }

  // =========================================================
  // Preciso de ajuda
  // =========================================================
  function linkWhatsApp() {
    return 'https://wa.me/?text=' + encodeURIComponent(t('ajuda.mensagem_whatsapp'));
  }

  function abrirAjuda() {
    abrirSobreposicao({
      origem: document.getElementById('btn-ajuda'),
      rotulo: t('ajuda.titulo'),
      classe: 'janela-ajuda',
      montar: function (caixa) {
        const area = el('div', { class: 'ajuda-area' });
        caixa.append(area);
        mostrarOpcoes(area);
      }
    });
  }

  function mostrarOpcoes(area) {
    area.innerHTML = '';
    function opcao(tag, attrs, emoji, titulo, desc) {
      return el(tag, attrs, [
        el('span', { class: 'opcao-emoji', 'aria-hidden': 'true', text: emoji }),
        el('span', { class: 'opcao-textos' }, [
          el('span', { class: 'opcao-titulo', text: titulo }),
          el('span', { class: 'opcao-desc', text: desc })
        ])
      ]);
    }
    const unidade = opcao('button', { type: 'button', class: 'opcao-ajuda opcao-unidade' }, '🏥',
      t('ajuda.unidade'), t('ajuda.unidade_desc'));
    unidade.addEventListener('click', function () { mostrarUnidades(area); });

    area.append(
      el('h2', { id: 'ajuda-titulo', text: t('ajuda.titulo') }),
      opcao('a', { class: 'opcao-ajuda opcao-emergencia', href: 'tel:192' }, '🚨',
        t('ajuda.emergencia'), t('ajuda.emergencia_desc')),
      unidade,
      opcao('a', { class: 'opcao-ajuda opcao-familiar', href: linkWhatsApp(), target: '_blank', rel: 'noopener' }, '💬',
        t('ajuda.familiar'), t('ajuda.familiar_desc'))
    );
    area.querySelector('h2').setAttribute('tabindex', '-1');
  }

  async function mostrarUnidades(area) {
    area.innerHTML = '';
    const voltar = el('button', { type: 'button', class: 'botao-texto' }, [icone('seta', 20), el('span', { text: t('comum.voltar') })]);
    voltar.addEventListener('click', function () { mostrarOpcoes(area); area.querySelector('.opcao-unidade').focus(); });
    const titulo = el('h2', { tabindex: '-1', text: t('ajuda.escolha_unidade') });
    const lista = el('div', { class: 'ajuda-unidades' }, [el('p', { class: 'carregando', text: t('unidades.carregando') })]);
    area.append(voltar, titulo, el('p', { class: 'subtitulo', text: t('ajuda.escolha_unidade_desc') }), lista);
    titulo.focus();

    let unidades;
    try {
      unidades = await DADOS.listar();
    } catch (e) {
      lista.innerHTML = '';
      lista.append(el('p', { class: 'vazio', role: 'alert', text: t('unidades.erro') }));
      return;
    }
    const meu = I18N.atual;
    lista.innerHTML = '';
    TELAS_UNIDADES.ordenarParaUsuario(unidades.filter(function (u) { return u.telefone; }), meu)
      .forEach(function (u) {
        const aberta = TELAS_UNIDADES.estaAberta(u);
        lista.append(el('div', { class: 'ajuda-unidade' }, [
          el('h3', { text: u.nome }),
          el('p', { class: 'ajuda-horario' }, [icone('relogio', 20), el('span', { text: TELAS_UNIDADES.textoHorario(u) })]),
          el('p', { class: 'estado-abertura ' + (aberta ? 'aberta' : 'fechada'),
            text: aberta ? t('ajuda.aberta_agora') : t('ajuda.fechada_agora') }),
          el('a', { class: 'botao botao-ligar', href: 'tel:' + u.telefone.replace(/\D/g, '') }, [
            icone('telefone'), el('span', { text: t('unidade.ligar', { telefone: u.telefone }) })
          ])
        ]));
      });
  }

  // =========================================================
  // Cabeçalho compacto: ao rolar para baixo, a linha 2 (A+, Ouvir, Ajuda)
  // se esconde atrás da linha 1; ao rolar para cima, volta.
  // O botão do 192 é outro elemento e continua sempre visível.
  // =========================================================
  const LIMIAR_ROLAGEM = 8;   // px de movimento antes de reagir (evita "tremer")
  let ultimoY = 0;
  let agendado = false;

  function recolherLinha2(recolher) {
    const topo = document.getElementById('topo');
    const linha2 = document.getElementById('topo-linha2');
    if (!topo || !linha2) return;
    // não esconde enquanto o foco do teclado estiver nos botões da linha 2
    if (recolher && linha2.contains(document.activeElement)) recolher = false;
    topo.classList.toggle('topo-recolhido', recolher);
    linha2.inert = recolher; // escondida: fora do Tab e dos leitores de tela
  }

  function aoRolar() {
    agendado = false;
    const y = Math.max(0, window.scrollY || window.pageYOffset || 0);
    const linha2 = document.getElementById('topo-linha2');
    const alturaLinha2 = linha2 ? linha2.offsetHeight : 0;
    if (y <= alturaLinha2) recolherLinha2(false);                 // perto do topo: sempre aparece
    else if (y > ultimoY + LIMIAR_ROLAGEM) recolherLinha2(true);  // descendo
    else if (y < ultimoY - LIMIAR_ROLAGEM) recolherLinha2(false); // subindo
    else return;
    ultimoY = y;
  }

  function iniciarRolagem() {
    window.addEventListener('scroll', function () {
      if (agendado) return;
      agendado = true;
      window.requestAnimationFrame(aoRolar);
    }, { passive: true });
    document.getElementById('topo-linha2').addEventListener('focusin', function () { recolherLinha2(false); });
  }

  // =========================================================
  // Início e atualização (troca de idioma / de tela)
  // =========================================================
  function iniciar() {
    document.getElementById('btn-tamanho').addEventListener('click', trocarTamanho);
    document.getElementById('btn-ouvir').addEventListener('click', alternarLeitura);
    document.getElementById('btn-ajuda').addEventListener('click', abrirAjuda);
    document.querySelector('#aviso-voz .fechar-aviso').addEventListener('click', function () {
      avisoFechado[I18N.atual] = true;
      document.getElementById('aviso-voz').hidden = true;
    });
    aplicarTamanho(nivelSalvo());
    VOZ.aoCarregarVozes(avaliarVoz);
    iniciarRolagem();
    atualizar();
  }

  // Chamado ao trocar o idioma
  function atualizar() {
    pararLeitura();
    aplicarTamanho(nivelSalvo());
    atualizarBotaoOuvir();
    avaliarVoz();
  }

  // Chamado ao trocar de tela
  function aoTrocarTela() {
    pararLeitura();
    fecharSobreposicao();
    ultimoY = 0;
    recolherLinha2(false); // tela nova começa com o cabeçalho completo
  }

  return {
    iniciar: iniciar,
    atualizar: atualizar,
    aoTrocarTela: aoTrocarTela,
    aoRolar: aoRolar, // usado nos testes
    abrirSobreposicao: abrirSobreposicao,
    fecharSobreposicao: fecharSobreposicao,
    el: el,
    linkWhatsApp: linkWhatsApp
  };
})();
