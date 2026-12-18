/* =========================================================
   Saúde+ — PAINEL DAS UNIDADES (#/painel e #/painel/login)

   Usado pelas equipes das unidades (o cidadão não tem login).
   - #/painel/login          entrar
   - #/painel  (= /equipe)   Equipe de hoje: presente / não atende
   - #/painel/movimento      Movimento agora (só UPAs)
   - #/painel/profissionais  cadastrar, editar, remover
   - #/painel/unidade        horário, telefone e serviços

   Segurança: quem decide tudo é o servidor (api/). Aqui só mostramos
   as telas e mandamos o token CSRF no cabeçalho X-CSRF-Token.

   Idioma: o painel fica em português (equipe da unidade), mas os textos
   estão em i18n/pt.json, seção "painel". Para traduzir, copie a seção para
   os outros arquivos e troque I18N.tPt por I18N.t na linha "tp" abaixo.
   ========================================================= */
const TELA_PAINEL = (function () {
  'use strict';

  const tp = I18N.tPt; // textos do painel (sempre em português, por enquanto)

  const API = {
    sessao: 'api/sessao.php',
    login: 'api/login.php',
    logout: 'api/logout.php',
    profissionais: 'api/painel/profissionais.php',
    presenca: 'api/painel/presenca.php',
    movimento: 'api/painel/movimento.php',
    unidade: 'api/painel/unidade.php'
  };
  const FUNCOES = ['medico', 'enfermeiro', 'tecnico_enfermagem', 'dentista', 'auxiliar_saude_bucal',
    'psicologo', 'agente_saude', 'farmaceutico', 'recepcao', 'interprete'];
  const TURNOS = ['manha', 'tarde', 'noite', 'integral'];
  const DIAS = ['seg_sex', 'seg_sab', 'todos'];
  const TROCAS_DE_TURNO = [7 * 60, 13 * 60, 19 * 60]; // 7h, 13h, 19h (em minutos do dia)
  const ABAS = [
    { id: 'equipe', chave: 'painel.aba_equipe' },
    { id: 'movimento', chave: 'painel.aba_movimento', soUpa: true },
    { id: 'profissionais', chave: 'painel.aba_profissionais' },
    { id: 'unidade', chave: 'painel.aba_unidade' }
  ];

  let sessao = null; // { csrf, logado, usuario, unidade }

  // ---------- Pequenos ajudantes ----------
  function el(tag, props, filhos) {
    const e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      const v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') e.textContent = v;
      else if (k === 'class') e.className = v;
      else if (v === true) e.setAttribute(k, '');
      else e.setAttribute(k, v);
    });
    (filhos || []).forEach(function (f) { if (f) e.append(f); });
    return e;
  }
  function dois(n) { return String(n).padStart(2, '0'); }
  function horaDe(txt) { // "2026-12-17 07:05:00" -> "07:05"
    const m = /[ T](\d{2}):(\d{2})/.exec(txt || '');
    return m ? m[1] + ':' + m[2] : '';
  }
  function dataDe(txt) { // "2026-12-17 07:05:00" -> "17/12"
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(txt || '');
    return m ? m[3] + '/' + m[2] : '';
  }
  function nomeIdioma(cod) {
    const i = I18N.lista.find(function (x) { return x.codigo === cod; });
    return i ? i.nome : cod;
  }
  function rotuloServico(s) {
    const r = tp('servicos.' + s.codigo);
    return r && r !== 'servicos.' + s.codigo ? r : s.nome;
  }
  function descricaoPessoa(p) {
    return tp('funcoes.' + p.funcao) + (p.nome ? ' — ' + p.nome : '');
  }
  function mensagem(alvo, texto, tipo) {
    alvo.textContent = texto || '';
    alvo.classList.remove('msg-ok', 'msg-erro', 'msg-aviso');
    if (tipo) alvo.classList.add('msg-' + tipo);
  }

  // ---------- Conversa com a API ----------
  function ErroApi(codigo, texto) {
    this.codigo = codigo;
    this.message = texto;
  }
  ErroApi.prototype = Object.create(Error.prototype);

  async function api(url, corpo, repetindo) {
    const op = { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } };
    if (corpo !== undefined) {
      op.method = 'POST';
      op.headers['Content-Type'] = 'application/json';
      op.headers['X-CSRF-Token'] = (sessao && sessao.csrf) || '';
      op.body = JSON.stringify(corpo);
    }
    let r, json = null;
    try {
      r = await fetch(url, op);
      json = await r.json(); // sem PHP (Live Server) vem o código-fonte e isto falha
    } catch (e) {
      throw new ErroApi('sem_api', tp('painel.sem_api'));
    }
    if (!json || typeof json !== 'object') throw new ErroApi('sem_api', tp('painel.sem_api'));

    // Token CSRF venceu (ex.: sessão expirou): pega um novo e tenta UMA vez de novo
    if (r.status === 403 && json.codigo === 'csrf' && !repetindo && corpo !== undefined) {
      await carregarSessao();
      return api(url, corpo, true);
    }
    if (r.status === 401 && json.codigo === 'login') {
      sessao = null;
      if (url !== API.login) location.hash = '#/painel/login';
    }
    if (!r.ok || json.ok !== true) throw new ErroApi(json.codigo || 'erro', json.erro || tp('painel.erro'));
    return json;
  }

  async function carregarSessao() {
    sessao = await api(API.sessao);
    if (sessao.unidade) prepararMovimento(sessao.unidade.movimento);
    return sessao;
  }

  // ---------- Movimento (só UPAs) ----------
  // O servidor manda há quantos minutos foi o último registro; guardamos o instante
  // para saber, minuto a minuto, quando passa de 1 hora (lembrete) ou vence no site.
  const LEMBRETE_MOVIMENTO_MIN = 60; // atualizar de hora em hora
  function prepararMovimento(m) {
    if (m && typeof m.minutos_atras === 'number') m.registrado_ms = Date.now() - m.minutos_atras * 60000;
  }
  function idadeMovimento() { // minutos desde o último registro (Infinity se nunca)
    const m = sessao && sessao.unidade && sessao.unidade.movimento;
    return m && typeof m.registrado_ms === 'number' ? (Date.now() - m.registrado_ms) / 60000 : Infinity;
  }
  function textoTempo(min) {
    const n = Math.max(0, Math.floor(min));
    return n < 60 ? tp('painel.tempo_min', { n: n }) : tp('painel.tempo_h', { h: Math.floor(n / 60), n: n % 60 });
  }
  async function salvarMovimento(nivel) {
    const r = await api(API.movimento, { nivel: nivel });
    sessao.unidade.movimento = r.movimento;
    prepararMovimento(r.movimento);
    return r.movimento;
  }
  // Os três botões grandes (usados na aba Movimento e no lembrete do topo)
  function botoesMovimento(depois, classe) {
    const grupo = el('div', { class: 'botoes-movimento' + (classe ? ' ' + classe : ''), role: 'group', 'aria-label': tp('painel.movimento_titulo') });
    ['baixo', 'medio', 'alto'].forEach(function (nivel) {
      const b = el('button', { type: 'button', class: 'botao-movimento mov-' + nivel, 'data-nivel': nivel, 'aria-pressed': 'false' }, [
        el('span', { class: 'movimento-icone', 'aria-hidden': 'true', text: MOVIMENTO.ICONE[nivel] }),
        el('span', { text: tp('painel.nivel_' + nivel) })
      ]);
      b.addEventListener('click', async function () {
        grupo.querySelectorAll('button').forEach(function (x) { x.disabled = true; });
        try {
          depois(null, await salvarMovimento(nivel));
        } catch (e) {
          depois(e);
        } finally {
          grupo.querySelectorAll('button').forEach(function (x) { x.disabled = false; });
        }
      });
      grupo.append(b);
    });
    return grupo;
  }

  // ---------- Lembrete na troca de turno (7h, 13h, 19h) ----------
  // Aparece de 30 minutos antes até 1 hora depois de cada troca.
  function emTrocaDeTurno(agora) {
    const min = agora.getHours() * 60 + agora.getMinutes();
    return TROCAS_DE_TURNO.some(function (t) { return min >= t - 30 && min < t + 60; });
  }

  // ==================================================================
  // Entrada da tela
  // ==================================================================
  async function mostrar(main, rota, ativo) {
    const secao = rota.partes[1] || 'equipe';
    const raiz = el('div', { class: 'painel', lang: 'pt' });
    main.append(raiz);
    raiz.append(el('p', { class: 'carregando', text: tp('painel.carregando') }));

    try {
      await carregarSessao();
    } catch (e) {
      if (!ativo()) return;
      telaSemApi(raiz, e);
      return;
    }
    if (!ativo()) return;
    raiz.innerHTML = '';

    if (secao === 'login') {
      if (sessao.logado) { location.replace('#/painel'); return; }
      telaLogin(raiz);
      return;
    }
    if (!sessao.logado) { location.replace('#/painel/login'); return; }

    const ehUpa = sessao.unidade.tipo === 'upa';
    const aba = ABAS.find(function (a) { return a.id === secao; });
    if (!aba) { location.replace('#/painel'); return; }

    moldura(raiz, aba, ehUpa, ativo);
    const conteudo = el('section', { class: 'painel-conteudo', 'aria-labelledby': 'painel-titulo-secao' });
    raiz.append(conteudo);

    if (aba.soUpa && !ehUpa) {
      conteudo.append(el('h2', { id: 'painel-titulo-secao', text: tp(aba.chave) }),
        el('p', { class: 'vazio', text: tp('painel.so_upa') }));
      return;
    }
    const telas = { equipe: telaEquipe, movimento: telaMovimento, profissionais: telaProfissionais, unidade: telaUnidade };
    await telas[aba.id](conteudo, ativo);
  }

  function telaSemApi(raiz, erro) {
    raiz.innerHTML = '';
    raiz.append(
      el('h1', { text: tp('painel.titulo_login') }),
      el('div', { class: 'vazio', role: 'alert' }, [el('p', { text: erro.message || tp('painel.sem_api') })]),
      el('a', { class: 'botao botao-secundario', href: '#/inicio', text: tp('painel.voltar_site') })
    );
  }

  // Cabeçalho do painel: unidade, sair, lembrete e abas
  function moldura(raiz, abaAtual, ehUpa, ativo) {
    const sair = el('button', { type: 'button', class: 'botao-link', text: tp('painel.sair') });
    sair.addEventListener('click', async function () {
      sair.disabled = true;
      try { await api(API.logout, {}); } catch (e) { /* sai mesmo assim */ }
      sessao = null;
      location.hash = '#/painel/login';
    });
    raiz.append(
      el('p', { class: 'painel-sobre', text: tp('painel.titulo') }),
      el('h1', { text: sessao.unidade.nome }),
      el('p', { class: 'painel-conta' }, [
        el('span', { text: tp('painel.entrou_como', { usuario: sessao.usuario.usuario }) + ' · ' }), sair
      ])
    );

    const lembrete = el('p', { class: 'lembrete-turno', role: 'status' }, [
      el('span', { 'aria-hidden': 'true', text: '⏰ ' }),
      el('strong', { text: tp('painel.troca_turno') + ' ' }),
      el('span', { text: tp(ehUpa ? 'painel.lembrete_upa' : 'painel.lembrete') })
    ]);
    lembrete.hidden = !emTrocaDeTurno(new Date());
    raiz.append(lembrete);

    // UPAs: lembrete DE HORA EM HORA (fora da aba Movimento, que já tem os botões)
    let lembreteMov = null;
    if (ehUpa && abaAtual.id !== 'movimento') {
      const ultima = el('span', { class: 'lembrete-mov-ultima' });
      const msgMov = el('p', { class: 'painel-msg', role: 'status', 'aria-live': 'polite' });
      lembreteMov = el('div', { class: 'lembrete-movimento', role: 'region', 'aria-label': tp('painel.lembrete_movimento') }, [
        el('p', {}, [el('span', { 'aria-hidden': 'true', text: '⏱️ ' }), el('strong', { text: tp('painel.lembrete_movimento') }), el('br'), ultima]),
        botoesMovimento(function (erro, m) {
          if (erro) { mensagem(msgMov, erro.message, 'erro'); return; }
          atualizarLembretes();
          mensagem(raiz.querySelector('.painel-msg-topo'), tp('painel.movimento_atualizado', { nivel: tp('painel.nivel_' + m.nivel), hora: horaDe(m.em) }), 'ok');
        }, 'botoes-movimento-compactos'),
        msgMov
      ]);
      raiz.append(lembreteMov, el('p', { class: 'painel-msg painel-msg-topo', role: 'status', 'aria-live': 'polite' }));
      lembreteMov._ultima = ultima;
    }
    function atualizarLembretes() {
      lembrete.hidden = !emTrocaDeTurno(new Date());
      if (!lembreteMov) return;
      const idade = idadeMovimento();
      lembreteMov.hidden = idade <= LEMBRETE_MOVIMENTO_MIN;
      const m = sessao.unidade.movimento;
      lembreteMov._ultima.textContent = m ? tp('painel.lembrete_movimento_ultima', { hora: horaDe(m.em), tempo: textoTempo(idade) })
        : tp('painel.lembrete_movimento_nunca');
    }
    atualizarLembretes();
    const timer = setInterval(function () {
      if (!ativo()) { clearInterval(timer); return; }
      atualizarLembretes();
    }, 60000);

    const nav = el('nav', { class: 'abas-painel', 'aria-label': tp('painel.secoes') });
    ABAS.forEach(function (a) {
      if (a.soUpa && !ehUpa) return;
      nav.append(el('a', {
        href: '#/painel/' + a.id,
        class: 'aba' + (a === abaAtual ? ' aba-atual' : ''),
        'aria-current': a === abaAtual ? 'page' : null,
        text: tp(a.chave)
      }));
    });
    raiz.append(nav);
  }

  // ==================================================================
  // Login
  // ==================================================================
  function telaLogin(raiz) {
    const usuario = el('input', { id: 'painel-usuario', name: 'usuario', type: 'text', autocomplete: 'username',
      autocapitalize: 'none', spellcheck: 'false', maxlength: '60', required: true });
    const senha = el('input', { id: 'painel-senha', name: 'senha', type: 'password', autocomplete: 'current-password',
      maxlength: '200', required: true });
    const erro = el('p', { class: 'painel-msg', role: 'alert' });
    const entrar = el('button', { type: 'submit', class: 'botao', text: tp('painel.entrar') });
    const form = el('form', { class: 'form-painel', novalidate: true }, [
      el('label', { for: 'painel-usuario', text: tp('painel.usuario') }), usuario,
      el('label', { for: 'painel-senha', text: tp('painel.senha') }), senha,
      erro, entrar
    ]);
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      if (!usuario.value.trim() || !senha.value) { mensagem(erro, tp('painel.preencha_login'), 'erro'); return; }
      entrar.disabled = true;
      mensagem(erro, '');
      try {
        await api(API.login, { usuario: usuario.value.trim(), senha: senha.value });
        senha.value = '';
        location.hash = '#/painel';
      } catch (e) {
        mensagem(erro, e.message, 'erro');
        senha.value = '';
        senha.focus();
      } finally {
        entrar.disabled = false;
      }
    });
    raiz.append(
      el('h1', { text: tp('painel.titulo_login') }),
      el('p', { class: 'subtitulo', text: tp('painel.login_desc') }),
      form,
      el('p', {}, [el('a', { href: '#/inicio', text: tp('painel.voltar_site') })])
    );
  }

  // ==================================================================
  // 1. Equipe de hoje
  // ==================================================================
  async function telaEquipe(caixa, ativo) {
    caixa.append(el('h2', { id: 'painel-titulo-secao', text: tp('painel.equipe_titulo') }),
      el('p', { class: 'subtitulo', text: tp('painel.equipe_desc') }));
    const carregando = el('p', { class: 'carregando', text: tp('painel.carregando') });
    caixa.append(carregando);

    let equipe;
    try {
      equipe = (await api(API.profissionais)).profissionais;
    } catch (e) {
      if (ativo()) { carregando.remove(); caixa.append(el('p', { class: 'painel-msg msg-erro', role: 'alert', text: e.message })); }
      return;
    }
    if (!ativo()) return;
    carregando.remove();

    if (!equipe.length) {
      caixa.append(el('p', { class: 'vazio' }, [
        el('span', { text: tp('painel.equipe_vazia') + ' ' }),
        el('a', { href: '#/painel/profissionais', text: tp('painel.prof_novo') })
      ]));
      return;
    }

    const msg = el('p', { class: 'painel-msg', role: 'status', 'aria-live': 'polite' });
    // Escolha de cada pessoa: a de hoje (se já confirmada) ou a última registrada, como sugestão
    equipe.forEach(function (p) { p.escolha = p.atualizado_em ? p.presente_hoje : null; });

    const ul = el('ul', { class: 'lista-equipe' });
    const linhas = new Map();
    equipe.forEach(function (p) {
      const li = el('li', { class: 'membro-equipe' });
      linhas.set(p, li);
      desenharMembro(p);
      ul.append(li);
    });

    function desenharMembro(p) {
      const li = linhas.get(p);
      li.innerHTML = '';
      li.classList.toggle('membro-confirmado', !!p.confirmado_hoje);
      const situacao = p.confirmado_hoje
        ? tp('painel.confirmado_as', { hora: horaDe(p.atualizado_em) })
        : (p.atualizado_em ? tp('painel.nao_confirmado_ultimo', { data: dataDe(p.atualizado_em) }) : tp('painel.nunca_confirmado'));
      const presente = el('button', { type: 'button', class: 'botao-presenca botao-presente' + (p.confirmado_hoje ? '' : ' sugestao'),
        'aria-pressed': String(p.escolha === true) }, [el('span', { 'aria-hidden': 'true', text: '✔ ' }), el('span', { text: tp('painel.presente') })]);
      const ausente = el('button', { type: 'button', class: 'botao-presenca botao-ausente' + (p.confirmado_hoje ? '' : ' sugestao'),
        'aria-pressed': String(p.escolha === false) }, [el('span', { 'aria-hidden': 'true', text: '✖ ' }), el('span', { text: tp('painel.ausente') })]);
      presente.addEventListener('click', function () { marcar(p, true, presente); });
      ausente.addEventListener('click', function () { marcar(p, false, ausente); });

      li.append(
        el('div', { class: 'membro-info' }, [
          el('strong', { class: 'membro-funcao', text: descricaoPessoa(p) }),
          el('span', { text: tp('painel.turno') + ': ' + tp('turnos.' + p.turno) }),
          el('span', { text: tp('painel.idiomas') + ': ' + p.idiomas.map(nomeIdioma).join(', ') })
        ]),
        el('p', { class: 'membro-situacao ' + (p.confirmado_hoje ? 'sit-ok' : 'sit-pendente'), text: situacao }),
        el('div', { class: 'botoes-presenca', role: 'group', 'aria-label': descricaoPessoa(p) }, [presente, ausente])
      );
    }

    function aplicarSalvos(lista, quando) {
      lista.forEach(function (p) {
        p.presente_hoje = p.escolha;
        p.atualizado_em = quando;
        p.confirmado_hoje = true;
        desenharMembro(p);
      });
    }

    // Cada toque já grava
    async function marcar(p, presente, botao) {
      const anterior = p.escolha;
      p.escolha = presente;
      botao.disabled = true;
      try {
        const r = await api(API.presenca, { profissionais: [{ id: p.id, presente: presente }] });
        aplicarSalvos([p], r.atualizado_em);
        mensagem(msg, tp(presente ? 'painel.salvo_presente' : 'painel.salvo_ausente', { pessoa: descricaoPessoa(p) }), 'ok');
        const novo = linhas.get(p).querySelector(presente ? '.botao-presente' : '.botao-ausente');
        if (novo) novo.focus();
      } catch (e) {
        p.escolha = anterior;
        desenharMembro(p);
        mensagem(msg, e.message, 'erro');
      }
    }

    // "Confirmar equipe de hoje": grava todo mundo de uma vez, com a escolha que está na tela
    const confirmar = el('button', { type: 'button', class: 'botao botao-confirmar' }, [
      el('span', { 'aria-hidden': 'true', text: '✔ ' }), el('span', { text: tp('painel.confirmar_equipe') })
    ]);
    confirmar.addEventListener('click', async function () {
      const semEscolha = equipe.filter(function (p) { return p.escolha === null; });
      if (semEscolha.length) {
        mensagem(msg, tp('painel.falta_marcar', { pessoas: semEscolha.map(descricaoPessoa).join('; ') }), 'erro');
        return;
      }
      confirmar.disabled = true;
      try {
        const r = await api(API.presenca, { profissionais: equipe.map(function (p) { return { id: p.id, presente: p.escolha }; }) });
        aplicarSalvos(equipe, r.atualizado_em);
        mensagem(msg, tp('painel.equipe_confirmada', { hora: horaDe(r.atualizado_em) }), 'ok');
      } catch (e) {
        mensagem(msg, e.message, 'erro');
      } finally {
        confirmar.disabled = false;
      }
    });

    caixa.append(ul, el('div', { class: 'barra-confirmar' }, [msg, confirmar]));
  }

  // ==================================================================
  // 2. Movimento agora (só UPAs)
  // ==================================================================
  function telaMovimento(caixa) {
    caixa.append(el('h2', { id: 'painel-titulo-secao', text: tp('painel.movimento_titulo') }),
      el('p', { class: 'subtitulo', text: tp('painel.movimento_desc') }));
    const atual = el('p', { class: 'movimento-atual', role: 'status', 'aria-live': 'polite' });
    const msg = el('p', { class: 'painel-msg', role: 'alert' });
    const grupo = botoesMovimento(function (erro) {
      if (erro) { mensagem(msg, erro.message, 'erro'); return; }
      mensagem(msg, '');
      desenharAtual();
    });

    // "14:20" + 60 min -> "15:20"
    function somarMinutos(hhmm, min) {
      const p = hhmm.split(':').map(Number);
      const total = (p[0] * 60 + p[1] + min) % (24 * 60);
      return dois(Math.floor(total / 60)) + ':' + dois(total % 60);
    }

    function desenharAtual() {
      const m = sessao.unidade.movimento;
      grupo.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      if (!m) { atual.textContent = tp('painel.movimento_nenhum'); return; }
      const validade = MOVIMENTO.VALIDADE_MINUTOS[m.nivel];
      const idade = idadeMovimento();
      const vale = idade <= validade;
      const texto = MOVIMENTO.ICONE[m.nivel] + ' ' + tp('painel.nivel_' + m.nivel) + ' — ' +
        tp('painel.registrado_as', { hora: horaDe(m.em), data: dataDe(m.em) });
      atual.textContent = tp('painel.ultimo_registro') + ': ' + texto + '. ' +
        (vale ? tp('painel.aparece_ate', { hora: somarMinutos(horaDe(m.em), validade) }) : tp('painel.movimento_vencido')) +
        (idade > LEMBRETE_MOVIMENTO_MIN ? ' ' + tp('painel.movimento_atrasado') : '');
      if (vale) grupo.querySelector('[data-nivel="' + m.nivel + '"]').setAttribute('aria-pressed', 'true');
    }

    caixa.append(grupo, atual, msg, el('p', { class: 'nota', text: tp('painel.movimento_nota') }));
    desenharAtual();
  }

  // ==================================================================
  // 3. Profissionais
  // ==================================================================
  async function telaProfissionais(caixa, ativo) {
    caixa.append(el('h2', { id: 'painel-titulo-secao', text: tp('painel.prof_titulo') }));
    const msg = el('p', { class: 'painel-msg', role: 'status', 'aria-live': 'polite' });
    const novo = el('button', { type: 'button', class: 'botao' }, [el('span', { 'aria-hidden': 'true', text: '+ ' }), el('span', { text: tp('painel.prof_novo') })]);
    const lista = el('ul', { class: 'lista-prof-painel' });
    caixa.append(novo, msg);

    // ---------- Formulário (o mesmo para cadastrar e editar) ----------
    let editando = null;
    const titulo = el('h3', { id: 'form-prof-titulo' });
    const nome = el('input', { id: 'prof-nome', type: 'text', maxlength: '120', autocomplete: 'off' });
    const funcao = el('select', { id: 'prof-funcao', required: true });
    FUNCOES.forEach(function (f) { funcao.append(el('option', { value: f, text: tp('funcoes.' + f) })); });
    const turno = el('select', { id: 'prof-turno', required: true });
    TURNOS.forEach(function (t) { turno.append(el('option', { value: t, text: tp('turnos.' + t) })); });
    const idiomas = el('fieldset', { class: 'grupo-marcar' }, [el('legend', { text: tp('painel.prof_idiomas') })]);
    I18N.lista.forEach(function (i) {
      idiomas.append(el('label', { class: 'marcar' }, [el('input', { type: 'checkbox', name: 'idioma', value: i.codigo }), el('span', { lang: i.codigo, text: i.nome })]));
    });
    const erroForm = el('p', { class: 'painel-msg', role: 'alert' });
    const salvar = el('button', { type: 'submit', class: 'botao', text: tp('painel.salvar') });
    const cancelar = el('button', { type: 'button', class: 'botao botao-secundario', text: tp('painel.cancelar') });
    const form = el('form', { class: 'form-painel form-profissional', 'aria-labelledby': 'form-prof-titulo', novalidate: true }, [
      titulo,
      el('label', { for: 'prof-nome', text: tp('painel.prof_nome') }), nome,
      el('p', { class: 'nota', text: tp('painel.prof_nome_nota') }),
      el('label', { for: 'prof-funcao', text: tp('painel.prof_funcao') }), funcao,
      el('label', { for: 'prof-turno', text: tp('painel.turno') }), turno,
      idiomas, erroForm,
      el('div', { class: 'botoes-form' }, [salvar, cancelar])
    ]);
    form.hidden = true;
    caixa.append(form, lista);

    function abrirForm(p) {
      editando = p;
      titulo.textContent = tp(p ? 'painel.prof_editar_titulo' : 'painel.prof_novo');
      nome.value = p ? (p.nome || '') : '';
      funcao.value = p ? p.funcao : FUNCOES[0];
      turno.value = p ? p.turno : TURNOS[0];
      idiomas.querySelectorAll('input').forEach(function (c) { c.checked = p ? p.idiomas.includes(c.value) : c.value === 'pt'; });
      mensagem(erroForm, '');
      form.hidden = false;
      novo.hidden = true;
      nome.focus();
    }
    function fecharForm() {
      form.hidden = true;
      novo.hidden = false;
      editando = null;
      novo.focus();
    }
    novo.addEventListener('click', function () { abrirForm(null); });
    cancelar.addEventListener('click', fecharForm);

    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      const marcados = [...idiomas.querySelectorAll('input:checked')].map(function (c) { return c.value; });
      if (!marcados.length) { mensagem(erroForm, tp('painel.prof_sem_idioma'), 'erro'); return; }
      const dados = { acao: editando ? 'editar' : 'criar', nome: nome.value.trim(), funcao: funcao.value, turno: turno.value, idiomas: marcados };
      if (editando) dados.id = editando.id;
      salvar.disabled = true;
      try {
        const r = await api(API.profissionais, dados);
        const eraEdicao = !!editando;
        desenharLista(r.profissionais);
        fecharForm();
        mensagem(msg, tp(eraEdicao ? 'painel.prof_editado' : 'painel.prof_criado'), 'ok');
      } catch (e) {
        mensagem(erroForm, e.message, 'erro');
      } finally {
        salvar.disabled = false;
      }
    });

    // ---------- Lista ----------
    function desenharLista(equipe) {
      lista.innerHTML = '';
      if (!equipe.length) { lista.append(el('li', { class: 'vazio', text: tp('painel.equipe_vazia') })); return; }
      equipe.forEach(function (p) {
        const editar = el('button', { type: 'button', class: 'botao botao-secundario botao-pequeno', text: tp('painel.editar'),
          'aria-label': tp('painel.editar') + ': ' + descricaoPessoa(p) });
        const remover = el('button', { type: 'button', class: 'botao botao-perigo botao-pequeno', text: tp('painel.remover'),
          'aria-label': tp('painel.remover') + ': ' + descricaoPessoa(p) });
        editar.addEventListener('click', function () { abrirForm(p); });
        remover.addEventListener('click', async function () {
          if (!window.confirm(tp('painel.prof_confirmar_remover', { pessoa: descricaoPessoa(p) }))) return;
          remover.disabled = true;
          try {
            const r = await api(API.profissionais, { acao: 'remover', id: p.id });
            desenharLista(r.profissionais);
            mensagem(msg, tp('painel.prof_removido', { pessoa: descricaoPessoa(p) }), 'ok');
            novo.focus();
          } catch (e) {
            remover.disabled = false;
            mensagem(msg, e.message, 'erro');
          }
        });
        lista.append(el('li', { class: 'prof-painel' }, [
          el('div', { class: 'membro-info' }, [
            el('strong', { class: 'membro-funcao', text: descricaoPessoa(p) }),
            el('span', { text: tp('painel.turno') + ': ' + tp('turnos.' + p.turno) }),
            el('span', { text: tp('painel.idiomas') + ': ' + p.idiomas.map(nomeIdioma).join(', ') })
          ]),
          el('div', { class: 'botoes-form' }, [editar, remover])
        ]));
      });
    }

    try {
      const r = await api(API.profissionais);
      if (!ativo()) return;
      desenharLista(r.profissionais);
    } catch (e) {
      if (ativo()) mensagem(msg, e.message, 'erro');
    }
  }

  // ==================================================================
  // 4. Dados da unidade
  // ==================================================================
  async function telaUnidade(caixa, ativo) {
    caixa.append(el('h2', { id: 'painel-titulo-secao', text: tp('painel.unidade_titulo') }),
      el('p', { class: 'subtitulo', text: tp('painel.unidade_desc') }));
    const msg = el('p', { class: 'painel-msg', role: 'status', 'aria-live': 'polite' });
    caixa.append(msg);

    let u;
    try {
      u = (await api(API.unidade)).unidade;
    } catch (e) {
      if (ativo()) mensagem(msg, e.message, 'erro');
      return;
    }
    if (!ativo()) return;

    const telefone = el('input', { id: 'uni-telefone', type: 'tel', maxlength: '20', autocomplete: 'off', value: u.telefone || '' });
    const dias = el('select', { id: 'uni-dias' });
    DIAS.forEach(function (d) { dias.append(el('option', { value: d, text: tp('dias.' + d) })); });
    dias.value = u.dias;
    const h24 = el('input', { id: 'uni-24h', type: 'checkbox' });
    h24.checked = u.funciona_24h;
    const abre = el('input', { id: 'uni-abre', type: 'time', value: u.abre || '07:00' });
    const fecha = el('input', { id: 'uni-fecha', type: 'time', value: u.fecha || '17:00' });
    const horas = el('div', { class: 'linha-horas' }, [
      el('label', { for: 'uni-abre', text: tp('painel.abre') }), abre,
      el('label', { for: 'uni-fecha', text: tp('painel.fecha') }), fecha
    ]);
    function atualizarHoras() { horas.hidden = h24.checked; }
    h24.addEventListener('change', atualizarHoras);
    atualizarHoras();

    const servicos = el('fieldset', { class: 'grupo-servicos' }, [el('legend', { text: tp('painel.servicos_oferecidos') })]);
    ['especialidade', 'servico', 'exame'].forEach(function (tipo) {
      const doTipo = u.catalogo.filter(function (s) { return s.tipo === tipo; });
      if (!doTipo.length) return;
      const grupo = el('div', { class: 'grupo-marcar' }, [el('h3', { text: tp('painel.grupo_' + tipo) })]);
      doTipo.forEach(function (s) {
        const c = el('input', { type: 'checkbox', name: 'servico', value: String(s.id) });
        c.checked = u.servicos.includes(s.id);
        grupo.append(el('label', { class: 'marcar' }, [c, el('span', { text: rotuloServico(s) })]));
      });
      servicos.append(grupo);
    });

    const salvar = el('button', { type: 'submit', class: 'botao', text: tp('painel.salvar') });
    const erro = el('p', { class: 'painel-msg', role: 'alert' });
    const form = el('form', { class: 'form-painel', novalidate: true }, [
      el('label', { for: 'uni-telefone', text: tp('painel.telefone') }), telefone,
      el('fieldset', {}, [
        el('legend', { text: tp('painel.horario') }),
        el('label', { for: 'uni-dias', text: tp('painel.dias') }), dias,
        el('label', { class: 'marcar' }, [h24, el('span', { text: tp('painel.funciona_24h') })]),
        horas
      ]),
      servicos, erro, salvar
    ]);
    form.addEventListener('submit', async function (ev) {
      ev.preventDefault();
      mensagem(erro, '');
      if (!h24.checked && (!abre.value || !fecha.value || abre.value >= fecha.value)) {
        mensagem(erro, tp('painel.horario_invalido'), 'erro');
        return;
      }
      salvar.disabled = true;
      try {
        const r = await api(API.unidade, {
          telefone: telefone.value.trim(),
          dias: dias.value,
          funciona_24h: h24.checked,
          abre: h24.checked ? null : abre.value,
          fecha: h24.checked ? null : fecha.value,
          servicos: [...servicos.querySelectorAll('input:checked')].map(function (c) { return Number(c.value); })
        });
        u = r.unidade;
        mensagem(erro, tp('painel.unidade_salva'), 'ok');
      } catch (e) {
        mensagem(erro, e.message, 'erro');
      } finally {
        salvar.disabled = false;
      }
    });
    caixa.append(form);
  }

  return {
    mostrar: mostrar,
    emTrocaDeTurno: emTrocaDeTurno // usado nos testes
  };
})();
