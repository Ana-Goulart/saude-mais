/* =========================================================
   Saúde+ — telas de unidades de saúde
   Tela 5: lista com filtros  (#/unidades?idioma=ht&tipo=UPA)
   Tela 6: detalhe da unidade (#/unidade/3)
   ========================================================= */
const TELAS_UNIDADES = (function () {
  'use strict';

  const t = I18N.t;
  const TIPOS = ['UBS', 'UPA', 'HOSPITAL'];
  let ultimaLista = null; // endereço da lista com os filtros usados (para o botão "voltar")

  // ---------- Pequenos ajudantes ----------
  // el('a', { class: 'x', href: '#', text: 'Olá' }, [filhos]) -> cria um elemento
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
    local: 'M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7Zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5Z',
    relogio: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 10.4 3.5 2.1-.8 1.3L11 13V7h2v5.4Z',
    telefone: 'M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z',
    check: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z',
    info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z',
    seta: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z'
  };
  function icone(nome, tamanho) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', tamanho || 20);
    svg.setAttribute('height', tamanho || 20);
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('fill', 'currentColor');
    p.setAttribute('d', ICONES[nome]);
    svg.appendChild(p);
    return svg;
  }

  function copiarModelo(id) {
    return document.getElementById(id).content.cloneNode(true);
  }

  function codigosIdioma() {
    return I18N.lista.map(function (i) { return i.codigo; });
  }
  function nomeNativo(cod) {
    const i = I18N.lista.find(function (x) { return x.codigo === cod; });
    return i ? i.nome : cod;
  }
  function nomeIdioma(cod) { return t('idiomas.' + cod); }

  // Idiomas em ordem: o do usuário primeiro, português por último
  function ordenarIdiomas(lista, meu) {
    const base = codigosIdioma();
    return lista.slice().sort(function (a, b) {
      function peso(c) { return c === meu ? -1 : (c === 'pt' ? 99 : base.indexOf(c)); }
      return peso(a) - peso(b);
    });
  }

  function textoHorario(u) {
    const h = u.horario;
    if (h['24h']) return t('horario.24h');
    return t('horario.intervalo', { dias: t('dias.' + h.dias), abre: h.abre, fecha: h.fecha });
  }

  function selo() {
    return el('span', { class: 'selo-fala' }, [icone('check', 18), el('span', { text: t('unidades.fala') })]);
  }

  function chipTipo(tipo) {
    return el('span', { class: 'tipo-unidade tipo-' + tipo.toLowerCase(), text: t('tipos.' + tipo) });
  }

  function mensagemErro() {
    const caixa = el('div', { class: 'vazio', role: 'alert' }, [el('p', { text: t('unidades.erro') })]);
    const b = el('button', { type: 'button', class: 'botao botao-secundario', text: t('unidades.tentar') });
    b.addEventListener('click', function () { window.dispatchEvent(new Event('hashchange')); });
    caixa.append(b);
    return caixa;
  }

  // ==================================================================
  // Tela 5 — Lista de unidades
  // ==================================================================
  function cartaoUnidade(u, meu) {
    const fala = u.idiomas.includes(meu);
    const a = el('a', { class: 'cartao-unidade' + (fala ? ' fala' : ''), href: '#/unidade/' + u.id });

    const topo = el('span', { class: 'cartao-unidade-topo' }, [chipTipo(u.tipo), fala ? selo() : null]);
    a.append(topo);
    a.append(el('h2', { class: 'unidade-nome', text: u.nome }));
    a.append(el('span', { class: 'unidade-linha' }, [icone('local'), el('span', { text: u.bairro })]));
    a.append(el('span', { class: 'unidade-linha' }, [icone('relogio'), el('span', { text: textoHorario(u) })]));

    // Idiomas da equipe: siglas na tela, nomes completos para leitores de tela
    const idiomas = ordenarIdiomas(u.idiomas, meu);
    const chips = el('span', { class: 'chips', 'aria-hidden': 'true' });
    idiomas.forEach(function (c) {
      chips.append(el('span', {
        class: 'chip-idioma' + (c === meu ? ' chip-destaque' : ''),
        title: nomeNativo(c),
        text: c.toUpperCase()
      }));
    });
    a.append(el('span', { class: 'idiomas-equipe' }, [
      el('span', { class: 'idiomas-rotulo', 'aria-hidden': 'true', text: t('unidades.idiomas_equipe') + ':' }),
      chips,
      el('span', { class: 'sr', text: t('unidades.idiomas_equipe') + ': ' + idiomas.map(nomeIdioma).join(', ') + '.' })
    ]));
    return a;
  }

  async function lista(main, rota, ativo) {
    main.appendChild(copiarModelo('tela-unidades'));
    I18N.aplicar(main); // traduz os rótulos já durante o carregamento
    const caixa = main.querySelector('#lista-unidades');
    const contagem = main.querySelector('#contagem');
    const selIdioma = main.querySelector('#filtro-idioma');
    const selTipo = main.querySelector('#filtro-tipo');
    const limpar = main.querySelector('#limpar-filtros');
    caixa.append(el('p', { class: 'carregando', text: t('unidades.carregando') }));

    let unidades;
    try {
      unidades = await DADOS.listar();
    } catch (e) {
      console.error(e);
      if (!ativo()) return;
      caixa.innerHTML = '';
      caixa.append(mensagemErro());
      return;
    }
    if (!ativo()) return;

    const meu = I18N.atual;

    // Opções dos filtros
    selIdioma.append(el('option', { value: 'todos', text: t('unidades.todos_idiomas') }));
    I18N.lista.forEach(function (i) {
      const rotulo = i.nome === nomeIdioma(i.codigo) ? i.nome : i.nome + ' — ' + nomeIdioma(i.codigo);
      selIdioma.append(el('option', { value: i.codigo, text: rotulo }));
    });
    selTipo.append(el('option', { value: 'todos', text: t('unidades.todos_tipos') }));
    TIPOS.forEach(function (tp) { selTipo.append(el('option', { value: tp, text: t('tipos.' + tp) })); });

    // Filtros vindos do endereço (padrão: idioma atual do site, todos os tipos)
    const pIdioma = rota.params.get('idioma');
    const pTipo = (rota.params.get('tipo') || '').toUpperCase();
    selIdioma.value = pIdioma === 'todos' || codigosIdioma().includes(pIdioma) ? pIdioma : meu;
    selTipo.value = TIPOS.includes(pTipo) ? pTipo : 'todos';

    function desenhar() {
      const fi = selIdioma.value;
      const ft = selTipo.value;

      // Guarda os filtros no endereço (sem recarregar a tela), para o "voltar" funcionar
      const q = new URLSearchParams();
      if (fi !== meu) q.set('idioma', fi);
      if (ft !== 'todos') q.set('tipo', ft);
      const consulta = q.toString();
      ultimaLista = '#/unidades' + (consulta ? '?' + consulta : '');
      if (location.hash !== ultimaLista) history.replaceState(null, '', ultimaLista);

      limpar.disabled = fi === 'todos' && ft === 'todos';

      // Filtra e ordena: quem fala o idioma do usuário vem primeiro
      const filtradas = unidades
        .filter(function (u) {
          return (fi === 'todos' || u.idiomas.includes(fi)) && (ft === 'todos' || u.tipo === ft);
        })
        .map(function (u, i) { return { u: u, i: i, fala: u.idiomas.includes(meu) ? 0 : 1 }; })
        .sort(function (a, b) { return a.fala - b.fala || a.i - b.i; })
        .map(function (x) { return x.u; });

      caixa.innerHTML = '';
      contagem.textContent = filtradas.length === 1
        ? t('unidades.total_um')
        : t('unidades.total_varios', { n: filtradas.length });

      if (!filtradas.length) {
        const verTodas = el('button', { type: 'button', class: 'botao', text: t('unidades.ver_todas') });
        verTodas.addEventListener('click', limparFiltros);
        caixa.append(el('div', { class: 'vazio vazio-grande' }, [
          el('h2', { text: t('unidades.vazio_titulo') }),
          el('p', { text: t('unidades.vazio_texto') }),
          verTodas
        ]));
        return;
      }
      filtradas.forEach(function (u) { caixa.append(cartaoUnidade(u, meu)); });
    }

    function limparFiltros() {
      selIdioma.value = 'todos';
      selTipo.value = 'todos';
      desenhar();
      selIdioma.focus();
    }

    selIdioma.addEventListener('change', desenhar);
    selTipo.addEventListener('change', desenhar);
    limpar.addEventListener('click', limparFiltros);
    desenhar();
  }

  // ==================================================================
  // Tela 6 — Detalhe da unidade
  // ==================================================================
  function secaoLista(tituloChave, itens) {
    if (!itens.length) return null;
    const ul = el('ul', { class: 'lista-servicos' });
    itens.forEach(function (s) {
      ul.append(el('li', {}, [icone('check', 18), el('span', { text: t('servicos.' + s.codigo) })]));
    });
    return el('section', { class: 'bloco' }, [el('h2', { text: t(tituloChave) }), ul]);
  }

  function secaoIdiomas(u, meu) {
    const sec = el('section', { class: 'bloco bloco-idiomas' }, [
      el('h2', { text: t('unidade.quem_fala') }),
      el('p', { class: 'subtitulo', text: t('unidade.quem_fala_desc') }),
      el('p', { class: 'aviso-saude' }, [icone('info', 22), el('span', { text: t('unidade.aviso_horarios') })])
    ]);

    // Garante que o idioma do usuário apareça primeiro, mesmo sem ninguém
    const idiomas = ordenarIdiomas(u.idiomas.includes(meu) ? u.idiomas : [meu].concat(u.idiomas), meu);

    idiomas.forEach(function (c) {
      const pessoas = u.profissionais.filter(function (p) { return p.idiomas.includes(c); });
      const nome = nomeIdioma(c);
      const nativo = nomeNativo(c);
      const titulo = el('h3', { class: 'grupo-idioma-titulo' }, [
        el('span', { class: 'chip-idioma' + (c === meu ? ' chip-destaque' : ''), 'aria-hidden': 'true', text: c.toUpperCase() }),
        el('span', { text: nome }),
        nativo !== nome ? el('span', { class: 'nome-nativo', lang: c, text: '(' + nativo + ')' }) : null,
        c === meu ? el('span', { class: 'selo-sua-lingua', text: t('unidade.sua_lingua') }) : null
      ]);
      const grupo = el('div', { class: 'grupo-idioma' + (c === meu ? ' grupo-meu' : '') }, [titulo]);

      if (!pessoas.length) {
        // no meio da frase, nome de idioma vai em minúscula (exceto em inglês)
        const nomeNaFrase = meu === 'en' ? nome : nome.toLocaleLowerCase(meu);
        grupo.append(el('p', { class: 'vazio', text: t('unidade.ninguem_fala', { idioma: nomeNaFrase }) }));
      } else {
        const ul = el('ul', { class: 'lista-profissionais' });
        pessoas.forEach(function (p) {
          const funcao = t('funcoes.' + p.funcao) + (p.especialidade ? ' · ' + t('servicos.' + p.especialidade) : '');
          ul.append(el('li', {}, [
            el('span', { class: 'prof-funcao', text: funcao }),
            el('span', { class: 'prof-turno' }, [icone('relogio', 18), el('span', { text: t('turnos.' + p.turno) })])
          ]));
        });
        grupo.append(ul);
      }
      sec.append(grupo);
    });
    return sec;
  }

  async function detalhe(main, rota, ativo) {
    main.appendChild(copiarModelo('tela-unidade'));
    I18N.aplicar(main);
    const voltar = ultimaLista || '#/unidades';
    main.querySelectorAll('.voltar-lista').forEach(function (a) { a.setAttribute('href', voltar); });

    const caixa = main.querySelector('#detalhe');
    caixa.append(el('p', { class: 'carregando', text: t('unidades.carregando') }));

    let u;
    try {
      u = await DADOS.porId(rota.partes[1]);
    } catch (e) {
      console.error(e);
      if (!ativo()) return;
      caixa.innerHTML = '';
      caixa.append(mensagemErro());
      return;
    }
    if (!ativo()) return;
    caixa.innerHTML = '';

    if (!u) {
      caixa.append(el('h1', { text: t('unidade.nao_encontrada') }));
      return;
    }

    const meu = I18N.atual;
    const fala = u.idiomas.includes(meu);

    caixa.append(el('div', { class: 'cabecalho-unidade' }, [
      el('div', { class: 'cartao-unidade-topo' }, [chipTipo(u.tipo), fala ? selo() : null]),
      el('h1', { text: u.nome })
    ]));

    // Endereço, telefone e horário
    const endereco = u.endereco + ' — ' + u.bairro;
    const cidade = u.cidade + ' – ' + u.uf + (u.cep ? ' · CEP ' + u.cep : '');
    const info = el('dl', { class: 'info-unidade' }, [
      el('div', {}, [
        el('dt', {}, [icone('local'), el('span', { text: t('unidade.endereco') })]),
        el('dd', {}, [el('span', { text: endereco }), el('br'), el('span', { class: 'menor', text: cidade })])
      ]),
      el('div', {}, [
        el('dt', {}, [icone('relogio'), el('span', { text: t('unidade.horario') })]),
        el('dd', { text: textoHorario(u) })
      ]),
      u.telefone ? el('div', {}, [
        el('dt', {}, [icone('telefone'), el('span', { text: t('unidade.telefone') })]),
        el('dd', {}, [el('a', {
          class: 'botao botao-ligar',
          href: 'tel:' + u.telefone.replace(/\D/g, ''),
          text: t('unidade.ligar', { telefone: u.telefone })
        })])
      ]) : null
    ]);
    caixa.append(info);

    [secaoLista('unidade.especialidades', u.especialidades),
     secaoLista('unidade.exames', u.exames),
     secaoLista('unidade.servicos', u.servicos)].forEach(function (s) { if (s) caixa.append(s); });
    caixa.append(secaoIdiomas(u, meu));
  }

  return { lista: lista, detalhe: detalhe };
})();
