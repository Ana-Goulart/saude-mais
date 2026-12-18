/* =========================================================
   Saúde+ — telas de unidades de saúde
   Tela 5: lista com filtros  (#/unidades?idioma=ht&tipo=UPA)
   Tela 6: detalhe da unidade (#/unidade/3)
   ========================================================= */
const TELAS_UNIDADES = (function () {
  'use strict';

  const t = I18N.t;
  const TIPOS = ['ubs', 'upa', 'hospital', 'ceo', 'consultorio_rua'];

  // Filtro "Serviço": cada opção diz quais serviços contam e quais
  // profissionais contam para o filtro de idioma ("dentista que fala espanhol").
  const FILTROS_SERVICO = {
    odontologia: {
      servicos: ['saude_bucal', 'urgencia_odontologica', 'endodontia', 'periodontia',
                 'protese_dentaria', 'cirurgia_oral', 'odonto_pcd'],
      funcoes: ['dentista', 'auxiliar_saude_bucal']
    }
  };
  function temServico(u, codigos) {
    return ['especialidades', 'servicos', 'exames'].some(function (g) {
      return u[g].some(function (s) { return codigos.includes(s.codigo); });
    });
  }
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
    seta: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z',
    x: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4Z',
    duvida: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 17h-2v-2h2v2Zm2.1-7.7-.9.9c-.7.7-1.2 1.3-1.2 2.8h-2v-.5c0-1.1.4-2.1 1.2-2.8l1.2-1.3c.4-.4.6-.9.6-1.4a2 2 0 0 0-4 0H8a4 4 0 0 1 8 0c0 .9-.4 1.7-.9 2.3Z'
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

  // ---------- Disponibilidade do dia ----------
  // "2026-12-17 07:05:00" -> Date (hora local)
  function lerData(txt) {
    const m = /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})/.exec(txt || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
  }
  // "Hoje" é o dia em Brasília (horário da cidade), mesmo com o celular em outro fuso
  function ehHoje(d) {
    const h = DADOS.agoraNaCidade();
    return !!d && d.getFullYear() === h.getFullYear() && d.getMonth() === h.getMonth() && d.getDate() === h.getDate();
  }
  function dois(n) { return String(n).padStart(2, '0'); }

  // Situação de um profissional HOJE:
  //   'presente'       -> atualizado hoje e presente_hoje = sim
  //   'ausente'        -> atualizado hoje e presente_hoje = não
  //   'nao_confirmado' -> sem atualização hoje (presente_hoje é ignorado)
  function situacaoProfissional(p) {
    if (!ehHoje(lerData(p.atualizado_em))) return 'nao_confirmado';
    return p.presente_hoje ? 'presente' : 'ausente';
  }

  // Situação de um idioma na unidade:
  //   'confirmado' (alguém que fala está presente hoje), 'ausente' (todos confirmaram ausência),
  //   'nao_confirmado' (sem confirmação hoje) ou null (ninguém fala esse idioma)
  // "funcoes" (opcional): considera só profissionais dessas funções (ex.: dentistas)
  function situacaoIdioma(u, cod, funcoes) {
    const sit = u.profissionais
      .filter(function (p) { return p.idiomas.includes(cod) && (!funcoes || funcoes.includes(p.funcao)); })
      .map(situacaoProfissional);
    if (!sit.length) return null;
    if (sit.includes('presente')) return 'confirmado';
    if (sit.every(function (x) { return x === 'ausente'; })) return 'ausente';
    return 'nao_confirmado';
  }

  function textoAtualizado(p) {
    const d = lerData(p.atualizado_em);
    if (!d) return t('unidade.sem_atualizacao');
    return t('unidade.atualizado', {
      data: dois(d.getDate()) + '/' + dois(d.getMonth() + 1),
      hora: dois(d.getHours()) + ':' + dois(d.getMinutes())
    });
  }

  // No meio da frase, nome de idioma vai em minúscula (exceto em inglês)
  function idiomaNaFrase(cod) {
    const nome = nomeIdioma(cod);
    return I18N.atual === 'en' ? nome : nome.toLocaleLowerCase(I18N.atual);
  }

  // Selo "Fala [idioma]" + situação de hoje
  const ICONE_SITUACAO = { confirmado: 'check', nao_confirmado: 'duvida', ausente: 'x' };
  function selo(situacao) {
    return el('span', { class: 'selo-fala selo-' + situacao }, [
      icone(ICONE_SITUACAO[situacao], 18),
      el('span', { class: 'selo-idioma', text: t('unidades.fala') }),
      el('span', { class: 'selo-status', text: t('unidades.selo_' + situacao) })
    ]);
  }

  // Ordem: confirmado hoje > fala mas não confirmado > fala mas ausente > não fala.
  // Empate no idioma (UPAs): movimento mais baixo primeiro (veja movimento.js).
  // Nenhuma unidade é escondida por causa do movimento.
  const PESO_SITUACAO = { confirmado: 0, nao_confirmado: 1, ausente: 2 };
  function ordenarParaUsuario(unidades, meu, funcoes) {
    const agora = Date.now();
    return unidades
      .map(function (u, i) {
        const sit = situacaoIdioma(u, meu, funcoes);
        return { u: u, i: i, peso: sit ? PESO_SITUACAO[sit] : 3, mov: MOVIMENTO.peso(u, agora) };
      })
      .sort(function (a, b) { return a.peso - b.peso || a.mov - b.mov || a.i - b.i; })
      .map(function (x) { return x.u; });
  }

  // curto = só o nome, sem a explicação entre parênteses ("UPA (pronto atendimento 24h)" -> "UPA")
  function semParenteses(texto) { return String(texto).replace(/\s*\(.*\)\s*$/, ''); }
  function chipTipo(tipo, curto) {
    const nome = t('tipos.' + tipo);
    return el('span', { class: 'tipo-unidade tipo-' + tipo.toLowerCase(), text: curto ? semParenteses(nome) : nome,
      title: curto ? nome : null });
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
  // Linha de "onde fica": endereço/bairro, ou "atende nas ruas" (sem endereço fixo)
  function textoLocal(u) {
    return u.sem_endereco_fixo ? t('unidade.na_rua', { bairro: u.bairro }) : u.bairro;
  }

  // Unidade aberta agora? (pelo horário de funcionamento)
  const DIAS_SEMANA = { seg_sex: [1, 2, 3, 4, 5], seg_sab: [1, 2, 3, 4, 5, 6], todos: [0, 1, 2, 3, 4, 5, 6] };
  function estaAberta(u, agora) {
    agora = agora || DADOS.agoraNaCidade(); // horário da cidade
    const h = u.horario;
    if (h['24h']) return true;
    if (!(DIAS_SEMANA[h.dias] || []).includes(agora.getDay()) || !h.abre || !h.fecha) return false;
    const hhmm = dois(agora.getHours()) + ':' + dois(agora.getMinutes());
    return hhmm >= h.abre && hhmm < h.fecha;
  }

  // "funcoes" (opcional): selo considera só esses profissionais (ex.: filtro Odontologia)
  function cartaoUnidade(u, meu, funcoes) {
    const situacao = situacaoIdioma(u, meu, funcoes);
    const a = el('a', {
      class: 'cartao-unidade' + (situacao ? ' fala fala-' + situacao : ''),
      href: '#/unidade/' + u.id
    });

    // Linha 1: nome e tipo
    a.append(el('span', { class: 'cartao-unidade-linha1' }, [
      el('h2', { class: 'unidade-nome', text: u.nome }),
      chipTipo(u.tipo, true)
    ]));
    // Linha 2: bairro e horário
    a.append(el('span', { class: 'unidade-linha unidade-linha2' }, [
      icone('local', 18), el('span', { text: textoLocal(u) }),
      el('span', { class: 'unidade-linha-horario' }, [icone('relogio', 18), el('span', { text: textoHorario(u) })])
    ]));

    // Linha 3: selos — idioma (fala sua língua), movimento (só UPAs) e siglas dos idiomas da equipe
    const idiomas = ordenarIdiomas(u.idiomas, meu);
    const chips = el('span', { class: 'chips', 'aria-hidden': 'true' });
    idiomas.forEach(function (c) {
      chips.append(el('span', {
        class: 'chip-idioma' + (c === meu ? ' chip-destaque' : ''),
        title: nomeNativo(c),
        text: c.toUpperCase()
      }));
    });
    a.append(el('span', { class: 'cartao-unidade-selos' }, [
      situacao ? selo(situacao) : null,
      MOVIMENTO.indicador(u), // só UPAs (null nas outras)
      el('span', { class: 'idiomas-equipe' }, [
        chips,
        el('span', { class: 'sr', text: t('unidades.idiomas_equipe') + ': ' + idiomas.map(nomeIdioma).join(', ') + '.' })
      ])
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
    const selServico = main.querySelector('#filtro-servico');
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
    const avisoReserva = DADOS.aviso(); // "Dados de demonstração (sem conexão com o servidor)"
    if (avisoReserva) contagem.before(avisoReserva);

    // Opções dos filtros
    selIdioma.append(el('option', { value: 'todos', text: t('unidades.todos_idiomas') }));
    I18N.lista.forEach(function (i) {
      const rotulo = i.nome === nomeIdioma(i.codigo) ? i.nome : i.nome + ' — ' + nomeIdioma(i.codigo);
      selIdioma.append(el('option', { value: i.codigo, text: rotulo }));
    });
    selTipo.append(el('option', { value: 'todos', text: t('unidades.todos_tipos') }));
    TIPOS.forEach(function (tp) { selTipo.append(el('option', { value: tp, text: t('tipos.' + tp) })); });
    selServico.append(el('option', { value: 'todos', text: t('unidades.todos_servicos') }));
    Object.keys(FILTROS_SERVICO).forEach(function (sv) {
      selServico.append(el('option', { value: sv, text: t('unidades.servico_' + sv) }));
    });

    // Filtros vindos do endereço (padrão: idioma atual do site, todos os tipos)
    const pIdioma = rota.params.get('idioma');
    const pTipo = (rota.params.get('tipo') || '').toLowerCase();
    const pServico = rota.params.get('servico');
    selIdioma.value = pIdioma === 'todos' || codigosIdioma().includes(pIdioma) ? pIdioma : meu;
    selTipo.value = TIPOS.includes(pTipo) ? pTipo : 'todos';
    selServico.value = FILTROS_SERVICO[pServico] ? pServico : 'todos';

    function desenhar() {
      const fi = selIdioma.value;
      const ft = selTipo.value;
      const fs = selServico.value;
      const filtroServico = FILTROS_SERVICO[fs] || null;
      const funcoes = filtroServico ? filtroServico.funcoes : null;

      // Guarda os filtros no endereço (sem recarregar a tela), para o "voltar" funcionar
      const q = new URLSearchParams();
      if (fi !== meu) q.set('idioma', fi);
      if (ft !== 'todos') q.set('tipo', ft);
      if (fs !== 'todos') q.set('servico', fs);
      const consulta = q.toString();
      ultimaLista = '#/unidades' + (consulta ? '?' + consulta : '');
      if (location.hash !== ultimaLista) history.replaceState(null, '', ultimaLista);

      atualizarPilulas(fi, ft, fs);

      // Filtra e ordena: quem fala o idioma do usuário (confirmado hoje) vem primeiro
      // Com filtro de serviço, o idioma vale para os profissionais DESSE serviço
      // (ex.: Odontologia + Español = unidade com dentista que fala espanhol).
      const filtradas = ordenarParaUsuario(unidades.filter(function (u) {
        if (ft !== 'todos' && u.tipo !== ft) return false;
        if (filtroServico && !temServico(u, filtroServico.servicos)) return false;
        if (fi === 'todos') return true;
        return u.profissionais.some(function (p) {
          return p.idiomas.includes(fi) && (!funcoes || funcoes.includes(p.funcao));
        });
      }), meu, funcoes);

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
      filtradas.forEach(function (u) { caixa.append(cartaoUnidade(u, meu, funcoes)); });
    }

    // Pílulas: mostram o valor escolhido e ficam destacadas quando o filtro está ativo
    function pilula(id, ativa, texto) {
      const p = main.querySelector('#' + id);
      p.classList.toggle('ativa', ativa);
      p.querySelector('.pilula-texto').textContent = texto;
    }
    function atualizarPilulas(fi, ft, fs) {
      const idioma = I18N.lista.find(function (i) { return i.codigo === fi; });
      pilula('pilula-idioma', fi !== 'todos', '🌐 ' + (idioma ? idioma.nome : t('unidades.todos_idiomas')));
      pilula('pilula-tipo', ft !== 'todos', ft !== 'todos' ? semParenteses(t('tipos.' + ft)) : t('unidades.pilula_tipo'));
      pilula('pilula-servico', fs !== 'todos', fs !== 'todos' ? semParenteses(t('unidades.servico_' + fs)) : t('unidades.pilula_servico'));
      // "Limpar" só aparece quando há algum filtro ativo
      limpar.hidden = fi === 'todos' && ft === 'todos' && fs === 'todos';
    }

    function limparFiltros() {
      selIdioma.value = 'todos';
      selTipo.value = 'todos';
      selServico.value = 'todos';
      desenhar();
      selIdioma.focus();
    }

    selIdioma.addEventListener('change', desenhar);
    selTipo.addEventListener('change', desenhar);
    selServico.addEventListener('change', desenhar);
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
      el('p', { class: 'subtitulo', text: t('unidade.quem_fala_desc') })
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
        grupo.append(el('p', { class: 'vazio', text: t('unidade.ninguem_fala', { idioma: idiomaNaFrase(c) }) }));
      } else {
        const ordem = { presente: 0, nao_confirmado: 1, ausente: 2 };
        const ul = el('ul', { class: 'lista-profissionais' });
        pessoas
          .map(function (p) { return { p: p, sit: situacaoProfissional(p) }; })
          .sort(function (a, b) { return ordem[a.sit] - ordem[b.sit]; })
          .forEach(function (x) {
            const p = x.p;
            const funcao = t('funcoes.' + p.funcao) + (p.especialidade ? ' · ' + t('servicos.' + p.especialidade) : '');
            const turno = t('turnos.' + p.turno);
            let situacao;
            if (x.sit === 'presente') {
              situacao = el('span', { class: 'prof-situacao sit-presente' }, [icone('check', 18),
                el('span', { text: t('unidade.hoje_atende', { idioma: idiomaNaFrase(c), turno: turno.toLocaleLowerCase(I18N.atual) }) })]);
            } else if (x.sit === 'ausente') {
              situacao = el('span', { class: 'prof-situacao sit-ausente' }, [icone('x', 18),
                el('span', { text: t('unidade.ausente_hoje') })]);
            } else {
              situacao = el('span', { class: 'prof-situacao sit-nao-confirmado' }, [icone('duvida', 18),
                el('span', { text: t('unidade.nao_confirmado') })]);
            }
            ul.append(el('li', { class: 'prof-' + x.sit }, [
              el('span', { class: 'prof-funcao', text: funcao }),
              situacao,
              // turno habitual (no "presente" ele já aparece na frase)
              x.sit !== 'presente'
                ? el('span', { class: 'prof-turno' }, [icone('relogio', 18), el('span', { text: turno })])
                : null,
              el('span', { class: 'prof-atualizado', text: textoAtualizado(p) })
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
      caixa.append(COMUM.cabecalhoTela(voltar, t('unidade.nao_encontrada'), 'voltar-lista'));
      return;
    }

    const meu = I18N.atual;
    const situacao = situacaoIdioma(u, meu);

    caixa.append(el('div', { class: 'cabecalho-unidade' }, [
      COMUM.cabecalhoTela(voltar, u.nome, 'voltar-lista'),
      el('div', { class: 'cartao-unidade-topo' }, [chipTipo(u.tipo), situacao ? selo(situacao) : null])
    ]));

    const avisoReserva = DADOS.aviso();
    if (avisoReserva) caixa.append(avisoReserva);

    // Movimento agora (só UPAs)
    const mov = MOVIMENTO.indicador(u);
    if (mov) caixa.append(el('div', { class: 'bloco-movimento' }, [mov]));

    // Ninguém fala a língua da pessoa (ou não está confirmado hoje): oferecer os cartões
    if (meu !== 'pt' && situacao !== 'confirmado') {
      caixa.append(el('div', { class: 'caixa-cartoes' }, [
        el('p', { text: t('cartoes.sugestao') }),
        el('a', { class: 'botao', href: '#/cartoes' }, [el('span', { 'aria-hidden': 'true', text: '💬' }), el('span', { text: t('cartoes.usar') })])
      ]));
    }

    // Endereço, telefone e horário
    const endereco = u.sem_endereco_fixo
      ? t('unidade.sem_endereco_fixo', { bairro: u.bairro })
      : u.endereco + ' — ' + u.bairro;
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

  return {
    lista: lista,
    detalhe: detalhe,
    // usados pela tela "Onde devo ir?"
    cartaoUnidade: cartaoUnidade,
    ordenarParaUsuario: ordenarParaUsuario,
    temServico: temServico,
    estaAberta: estaAberta,
    textoHorario: textoHorario,
    textoLocal: textoLocal,
    FILTROS_SERVICO: FILTROS_SERVICO,
    definirRetorno: function (hash) { ultimaLista = hash; }
  };
})();
