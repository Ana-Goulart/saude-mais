/* =========================================================
   Saúde+ — navegação entre telas
   As telas usam "hash" no endereço (#/boas-vindas, #/cidade, #/inicio...).
   Assim a página é sempre o mesmo index.html e atualizar (F5)
   ou abrir um link direto nunca dá erro 404 na hospedagem.
   ========================================================= */
(function () {
  'use strict';

  const CHAVE_CIDADE = 'saudemais.cidade';
  const main = document.getElementById('conteudo');
  let primeiraTela = true;

  // ---------- Cidade salva no navegador ----------
  function cidadeSalva() {
    try {
      const c = JSON.parse(localStorage.getItem(CHAVE_CIDADE) || 'null');
      return c && c.id && c.uf ? c : null;
    } catch (e) {
      return null;
    }
  }
  function salvarCidade(uf, cidade) {
    try {
      localStorage.setItem(CHAVE_CIDADE, JSON.stringify({ uf: uf, id: cidade.id, nome: cidade.nome }));
    } catch (e) { /* ignora */ }
  }

  // ---------- Rotas (telas) ----------
  // Cada tela recebe (main, rota, ativo). "ativo()" diz se a pessoa ainda
  // está nesta tela — importante nas telas que esperam dados carregarem.
  const rotas = {
    'boas-vindas': telaBoasVindas,
    'cidade': telaCidade,
    'inicio': telaInicio,
    'onde-ir': TELA_ONDE_IR.mostrar,        // triagem (critérios em triagem.js)
    'unidades': TELAS_UNIDADES.lista,       // #/unidades?idioma=ht&tipo=upa
    'unidade': TELAS_UNIDADES.detalhe,      // #/unidade/3
    'noticias': NOTICIAS.lista,             // notícias de saúde da cidade
    'noticia': NOTICIAS.detalhe,            // #/noticia/12 (com "esta notícia em outros idiomas")
    'cartoes': TELA_CARTOES.mostrar,        // cartões de comunicação (funcionam sem cidade)
    'painel': TELA_PAINEL.mostrar           // painel das unidades: #/painel, #/painel/login...
  };
  const precisamDeCidade = ['inicio', 'onde-ir', 'unidades', 'unidade', 'noticias', 'noticia'];

  // "#/unidade/3?x=1" -> { nome: 'unidade', partes: ['unidade','3'], params: {x:1} }
  function lerRota() {
    const h = location.hash.replace(/^#\/?/, '');
    const i = h.indexOf('?');
    const caminho = i >= 0 ? h.slice(0, i) : h;
    const partes = caminho.split('/').filter(Boolean).map(decodeURIComponent);
    return {
      nome: partes[0] || '',
      partes: partes,
      params: new URLSearchParams(i >= 0 ? h.slice(i + 1) : '')
    };
  }

  // Para onde mandar quem abre o site "sem tela" (#/ ou sem hash)
  function rotaPadrao() {
    if (!I18N.salvo()) return 'boas-vindas';
    if (!cidadeSalva()) return 'cidade';
    return 'inicio';
  }

  function ir(rota) {
    location.hash = '#/' + rota;
  }

  function copiarModelo(id) {
    return document.getElementById(id).content.cloneNode(true);
  }

  let numeroTela = 0; // muda a cada troca de tela
  let telaAnterior = null;

  async function mostrar() {
    const rota = lerRota();
    const nome = rota.nome;
    if (!nome) { location.replace('#/' + rotaPadrao()); return; }
    if (precisamDeCidade.includes(nome) && !cidadeSalva()) { location.replace('#/cidade'); return; }

    rota.anterior = telaAnterior; // qual tela estava aberta antes (ou a mesma, ao trocar idioma)
    telaAnterior = nome;
    const minhaTela = ++numeroTela;
    function ativo() { return minhaTela === numeroTela; }

    ACESSIBILIDADE.aoTrocarTela(); // para a leitura em voz alta e fecha janelas abertas
    main.innerHTML = '';
    main.setAttribute('aria-busy', 'true');
    const tela = rotas.hasOwnProperty(nome) ? rotas[nome] : tela404;
    await tela(main, rota, ativo);
    if (!ativo()) return; // a pessoa já foi para outra tela enquanto carregava
    main.removeAttribute('aria-busy');
    I18N.aplicar(main);

    // Título da aba e foco no título da tela (ajuda leitores de tela)
    const h1 = main.querySelector('h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      const titulo = h1.textContent.trim();
      const nomeApp = I18N.t('app.nome');
      document.title = titulo && titulo !== nomeApp ? titulo + ' · ' + nomeApp : nomeApp;
      if (!primeiraTela) h1.focus();
    }
    if (!primeiraTela) window.scrollTo(0, 0);
    primeiraTela = false;
  }

  // ---------- Tela 1: boas-vindas / escolha do idioma ----------
  function telaBoasVindas() {
    main.appendChild(copiarModelo('tela-boas-vindas'));
    const lista = main.querySelector('#lista-idiomas');
    const escolhido = I18N.salvo();

    I18N.lista.forEach(function (idioma) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'botao-opcao';
      b.lang = idioma.codigo; // leitor de tela pronuncia no idioma certo
      b.setAttribute('aria-pressed', String(idioma.codigo === escolhido));

      const nome = document.createElement('span');
      nome.textContent = idioma.nome;
      const saudacao = document.createElement('span');
      saudacao.className = 'menor';
      saudacao.textContent = idioma.saudacao;
      b.append(nome, saudacao);

      b.addEventListener('click', async function () {
        await I18N.definir(idioma.codigo);
        atualizarMoldura();
        ir(cidadeSalva() ? 'inicio' : 'cidade');
      });
      lista.appendChild(b);
    });
  }

  // ---------- Tela 2: estado e cidade ----------
  function telaCidade() {
    main.appendChild(copiarModelo('tela-cidade'));
    const seletor = main.querySelector('#seletor-estado');
    const lista = main.querySelector('#lista-cidades');
    const atual = cidadeSalva();

    LOCAIS.estados.forEach(function (e) {
      const op = document.createElement('option');
      op.value = e.uf;
      op.textContent = e.nome + ' (' + e.uf + ')';
      seletor.appendChild(op);
    });
    seletor.value = atual ? atual.uf : LOCAIS.estadoPadrao;

    function desenharCidades() {
      const uf = seletor.value;
      const cidades = LOCAIS.cidades[uf] || [];
      lista.innerHTML = '';

      if (!cidades.length) {
        const p = document.createElement('p');
        p.className = 'vazio';
        p.textContent = I18N.t('cidade.sem_cidades');
        lista.appendChild(p);
        return;
      }

      cidades.forEach(function (c) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'botao-opcao';
        b.disabled = !c.ativo;
        if (atual && atual.id === c.id) b.setAttribute('aria-current', 'true');

        const nome = document.createElement('span');
        nome.textContent = c.nome + ' – ' + uf;
        b.appendChild(nome);
        if (!c.ativo) {
          const breve = document.createElement('span');
          breve.className = 'menor';
          breve.textContent = I18N.t('comum.em_breve');
          b.appendChild(breve);
        }

        b.addEventListener('click', function () {
          salvarCidade(uf, c);
          ir('inicio');
        });
        lista.appendChild(b);
      });

      const mais = document.createElement('p');
      mais.className = 'subtitulo';
      mais.textContent = I18N.t('cidade.mais_em_breve');
      lista.appendChild(mais);
    }

    seletor.addEventListener('change', desenharCidades);
    desenharCidades();
  }

  // ---------- Tela 3: início da cidade ----------
  function telaInicio(main, rota, ativo) {
    main.appendChild(copiarModelo('tela-inicio'));
    const c = cidadeSalva();
    main.querySelector('#nome-cidade').textContent = I18N.t('inicio.local', { cidade: c.nome + ' – ' + c.uf });
    // Alerta de saúde do clima: chega depois (sem atrasar a tela); sem previsão, não aparece
    CLIMA.mostrar(main.querySelector('#cartao-clima'), c, ativo);
    // Notícia mais recente, logo abaixo do clima (se não carregar, não aparece)
    NOTICIAS.mostrarRecente(main.querySelector('#noticia-recente'), c, ativo);
  }

  function tela404() {
    main.appendChild(copiarModelo('tela-404'));
  }

  // ---------- Cabeçalho, rodapé e seletor de idioma ----------
  function montarSeletorIdioma() {
    const sel = document.getElementById('seletor-idioma');
    sel.innerHTML = '';
    I18N.lista.forEach(function (idioma) {
      const op = document.createElement('option');
      op.value = idioma.codigo;
      op.lang = idioma.codigo;
      op.textContent = idioma.nome;
      sel.appendChild(op);
    });
    sel.value = I18N.atual;
    sel.addEventListener('change', async function () {
      await I18N.definir(sel.value);
      atualizarMoldura();
      mostrar(); // redesenha a tela atual no novo idioma
    });
  }

  // Textos fixos fora do <main> (cabeçalho, rodapé, botão SAMU)
  function atualizarMoldura() {
    I18N.aplicar(document.querySelector('.topo'));
    I18N.aplicar(document.querySelector('.rodape'));
    I18N.aplicar(document.querySelector('.samu'));
    document.getElementById('pular').textContent = I18N.t('acess.pular');
    document.getElementById('seletor-idioma').value = I18N.atual;
    document.getElementById('sigla-idioma').textContent = I18N.atual.toUpperCase(); // "PT", "HT"…
    ACESSIBILIDADE.atualizar(); // botões A+, Ouvir (há voz neste idioma?) e Ajuda
  }

  // ---------- Início ----------
  async function iniciar() {
    try {
      await I18N.iniciar();
    } catch (e) {
      // Única mensagem fixa no código: aparece só se os arquivos de idioma não carregarem.
      main.innerHTML = '<p class="vazio">Não foi possível carregar o Saúde+. Abra o site por um servidor (veja o README).<br>' +
        'Unable to load Saúde+. Please open it through a web server (see README).</p>';
      console.error(e);
      return;
    }
    montarSeletorIdioma();
    ACESSIBILIDADE.iniciar();
    atualizarMoldura();

    document.getElementById('pular').addEventListener('click', function () { main.focus(); });
    window.addEventListener('hashchange', mostrar);
    mostrar();
  }

  iniciar();

  // ---------- PWA: registra o service worker e se atualiza sozinho ----------
  if ('serviceWorker' in navigator) {
    // Quando uma versão nova do service worker assume, a página recarrega UMA vez
    // para usar os arquivos novos. Na primeira instalação (sem versão anterior) não recarrega.
    const tinhaVersao = !!navigator.serviceWorker.controller;
    let recarregou = false;
    const recarregar = function () {
      if (recarregou) return;
      recarregou = true;
      location.reload();
    };
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!tinhaVersao || recarregou) return;
      // No painel, não perde o que está sendo digitado: recarrega ao sair da tela atual
      if (location.hash.indexOf('#/painel') === 0) {
        console.info('[Saúde+] Versão nova pronta: a página recarrega na próxima troca de tela.');
        window.addEventListener('hashchange', recarregar, { once: true });
      } else {
        recarregar();
      }
    });

    window.addEventListener('load', function () {
      // updateViaCache 'none': o sw.js nunca vem do cache do navegador
      navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(function (reg) {
        const conferir = function () { reg.update().catch(function () { /* sem internet: tenta depois */ }); };
        conferir(); // a cada abertura do site
        // e quando o app volta para a frente (celular: o app fica aberto em segundo plano)
        document.addEventListener('visibilitychange', function () {
          if (document.visibilityState === 'visible') conferir();
        });
      }).catch(function (e) {
        console.warn('Service worker não registrado:', e);
      });
    });
  }
})();
