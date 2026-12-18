/* =========================================================
   Saúde+ — NOTÍCIAS DE SAÚDE (site do cidadão)

   - #/noticias       lista da cidade, da mais recente para a mais antiga
   - #/noticia/ID     notícia completa + "Esta notícia em outros idiomas"
   - Tela inicial     a notícia mais recente, abaixo do cartão do clima

   Dados: api/noticias.php?cidade=... (só as PUBLICADAS). Sem PHP ou sem
   conexão, usa a reserva data/noticias.json (mesmos dados do seed.sql)
   e mostra "Dados de demonstração (sem conexão com o servidor)".

   Idiomas: cada tradução é um item; as traduções da mesma notícia têm o
   mesmo grupo_id. Mostramos a versão no idioma da pessoa; se não houver,
   a versão em português com o aviso "Disponível apenas em português".
   ========================================================= */
const NOTICIAS = (function () {
  'use strict';

  const URL_API = 'api/noticias.php';
  const URL_RESERVA = 'data/noticias.json';
  const TEMPO_LIMITE = 10000;
  const VALIDADE_MEMORIA = 60 * 1000; // 1 minuto
  const CATEGORIAS = ['vacinacao', 'campanhas', 'dengue', 'avisos', 'horarios'];
  const ICONE = { vacinacao: '💉', campanhas: '📣', dengue: '🦟', avisos: 'ℹ️', horarios: '🕒' };

  let memoria = null; // { cidade, em, fonte, noticias }
  let pedido = null;

  // ---------- Ajudantes ----------
  function el(tag, props, filhos) {
    const e = document.createElement(tag);
    Object.keys(props || {}).forEach(function (k) {
      const v = props[k];
      if (v === null || v === undefined || v === false) return;
      if (k === 'text') e.textContent = v;
      else if (k === 'class') e.className = v;
      else e.setAttribute(k, v);
    });
    (filhos || []).forEach(function (f) { if (f) e.append(f); });
    return e;
  }
  const t = function (chave, vars) { return I18N.t(chave, vars); };

  function cidadeSalva() {
    try {
      const c = JSON.parse(localStorage.getItem('saudemais.cidade') || 'null');
      return c && c.id ? c : null;
    } catch (e) {
      return null;
    }
  }

  // "2026-12-17" -> "17 de dezembro de 2026" (formato de cada idioma)
  function formatarData(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    if (!m) return '';
    return t('noticias.data', { dia: String(+m[3]), mes: t('noticias.mes_' + (+m[2])), ano: m[1] });
  }

  // ---------- Dados ----------
  async function buscarJson(url) {
    const controle = new AbortController();
    const timer = setTimeout(function () { controle.abort(); }, TEMPO_LIMITE);
    try {
      const r = await fetch(url, { cache: 'no-store', credentials: 'same-origin', signal: controle.signal });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const json = await r.json(); // sem PHP, vem o código-fonte e isto falha
      if (!json || json.ok !== true || !Array.isArray(json.noticias)) throw new Error('resposta inválida');
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  function ordenar(lista) {
    // mais recente primeiro; no mesmo dia, a notícia (grupo) mais nova primeiro
    return lista.slice().sort(function (a, b) {
      if (a.data !== b.data) return a.data < b.data ? 1 : -1;
      if (a.grupo_id !== b.grupo_id) return b.grupo_id - a.grupo_id;
      return a.id - b.id;
    });
  }

  async function carregar(cidadeId) {
    let fonte, lista;
    try {
      lista = (await buscarJson(URL_API + '?cidade=' + encodeURIComponent(cidadeId))).noticias;
      fonte = 'api';
    } catch (erroApi) {
      console.warn('[Saúde+] API de notícias indisponível (' + erroApi.message + '). Usando a reserva ' + URL_RESERVA + '.');
      const reserva = await buscarJson(URL_RESERVA);
      lista = reserva.noticias.filter(function (n) { return n.cidade_id === cidadeId; });
      fonte = 'reserva';
    }
    memoria = { cidade: cidadeId, em: Date.now(), fonte: fonte, noticias: ordenar(lista) };
    return memoria;
  }

  function listar(cidadeId) {
    if (memoria && memoria.cidade === cidadeId && Date.now() - memoria.em < VALIDADE_MEMORIA) return Promise.resolve(memoria);
    if (!pedido) {
      pedido = carregar(cidadeId)
        .catch(function (e) { if (memoria && memoria.cidade === cidadeId) return memoria; throw e; })
        .finally(function () { pedido = null; });
    }
    return pedido;
  }

  // Versões (traduções) de cada notícia, na ordem da lista
  function agrupar(lista) {
    const grupos = [];
    const porId = {};
    lista.forEach(function (n) {
      if (!porId[n.grupo_id]) {
        porId[n.grupo_id] = { grupo_id: n.grupo_id, versoes: [] };
        grupos.push(porId[n.grupo_id]);
      }
      porId[n.grupo_id].versoes.push(n);
    });
    return grupos;
  }

  // Qual versão mostrar para quem usa o idioma "meu":
  //   { noticia, situacao: 'idioma' (no idioma da pessoa) | 'so_pt' (só em português) | 'outro' }
  function escolher(versoes, meu) {
    const no = function (cod) { return versoes.find(function (v) { return v.idioma === cod; }); };
    if (no(meu)) return { noticia: no(meu), situacao: 'idioma' };
    if (no('pt')) return { noticia: no('pt'), situacao: 'so_pt' };
    return { noticia: versoes[0], situacao: 'outro' };
  }

  // Notícias no idioma da pessoa, uma por grupo, da mais recente para a mais antiga
  function paraOIdioma(lista, meu) {
    return agrupar(lista).map(function (g) { return escolher(g.versoes, meu); });
  }

  // ---------- Pedaços de tela ----------
  function chipCategoria(cat) {
    return el('span', { class: 'chip-categoria cat-' + cat }, [
      el('span', { 'aria-hidden': 'true', text: ICONE[cat] || '📰' }),
      el('span', { text: ' ' + t('noticias.cat_' + cat) })
    ]);
  }

  function avisoSoPt() {
    return el('span', { class: 'aviso-idioma' }, [
      el('span', { 'aria-hidden': 'true', text: '🌐 ' }),
      el('span', { text: t('noticias.so_pt') })
    ]);
  }

  // Cartão de uma notícia (link para a tela da notícia)
  function cartao(escolha, nivelTitulo) {
    const n = escolha.noticia;
    return el('a', { class: 'cartao-noticia', href: '#/noticia/' + n.id }, [
      el('span', { class: 'noticia-icone cat-' + n.categoria, 'aria-hidden': 'true', text: ICONE[n.categoria] || '📰' }),
      el('span', { class: 'noticia-textos' }, [
        el('span', { class: 'noticia-meta' }, [
          chipCategoria(n.categoria),
          el('time', { class: 'noticia-data', datetime: n.data, text: formatarData(n.data) })
        ]),
        el(nivelTitulo || 'h2', { class: 'noticia-titulo', lang: n.idioma, text: n.titulo }),
        el('span', { class: 'noticia-resumo', lang: n.idioma, text: n.resumo }),
        escolha.situacao === 'so_pt' ? avisoSoPt() : null
      ])
    ]);
  }

  function avisoSaude() {
    return el('p', { class: 'aviso-saude' }, [
      el('span', { 'aria-hidden': 'true', text: 'ⓘ ' }),
      el('span', { text: t('aviso.sintomas') })
    ]);
  }

  // ==================================================================
  // #/noticias
  // ==================================================================
  async function lista(main, rota, ativo) {
    const c = cidadeSalva();
    const sec = el('section', { class: 'tela tela-noticias' }, [
      COMUM.cabecalhoTela('#/inicio', t('noticias.titulo')),
      el('p', { class: 'subtitulo', text: t('noticias.subtitulo', { cidade: c.nome }) })
    ]);
    const caixa = el('div', { class: 'lista-noticias-caixa' }, [el('p', { class: 'carregando', text: t('noticias.carregando') })]);
    sec.append(caixa);
    main.append(sec);

    let dados;
    try {
      dados = await listar(c.id);
    } catch (e) {
      console.error(e);
      if (!ativo()) return;
      caixa.innerHTML = '';
      caixa.append(el('p', { class: 'vazio', role: 'alert', text: t('noticias.erro') }));
      return;
    }
    if (!ativo()) return;
    caixa.innerHTML = '';
    const aviso = DADOS.aviso(dados.fonte);
    if (aviso) caixa.append(aviso);

    const escolhas = paraOIdioma(dados.noticias, I18N.atual);
    if (!escolhas.length) {
      caixa.append(el('p', { class: 'vazio', text: t('noticias.vazio') }));
      return;
    }
    const ul = el('ul', { class: 'lista-noticias' });
    escolhas.forEach(function (e) { ul.append(el('li', {}, [cartao(e)])); });
    caixa.append(ul);
  }

  // ==================================================================
  // #/noticia/ID
  // ==================================================================
  async function detalhe(main, rota, ativo) {
    const c = cidadeSalva();
    const voltar = el('a', { class: 'link-voltar', href: '#/noticias' }, [
      el('span', { 'aria-hidden': 'true', text: '← ' }), el('span', { text: t('noticias.voltar') })
    ]);
    const sec = el('section', { class: 'tela tela-noticia' }, [voltar]);
    const caixa = el('div', {}, [el('p', { class: 'carregando', text: t('noticias.carregando') })]);
    sec.append(caixa);
    main.append(sec);

    let dados;
    try {
      dados = await listar(c.id);
    } catch (e) {
      console.error(e);
      if (!ativo()) return;
      caixa.innerHTML = '';
      caixa.append(el('p', { class: 'vazio', role: 'alert', text: t('noticias.erro') }));
      return;
    }
    if (!ativo()) return;
    caixa.innerHTML = '';

    const id = Number(rota.partes[1]);
    const n = dados.noticias.find(function (x) { return x.id === id; });
    if (!n) {
      caixa.append(el('h1', { text: t('noticias.nao_encontrada') }));
      return;
    }
    const versoes = dados.noticias.filter(function (x) { return x.grupo_id === n.grupo_id; });
    const meu = I18N.atual;
    const temMeu = versoes.some(function (v) { return v.idioma === meu; });

    const aviso = DADOS.aviso(dados.fonte);
    if (aviso) caixa.append(aviso);

    const corpo = el('div', { class: 'noticia-texto', lang: n.idioma });
    String(n.texto || '').split(/\n{2,}/).forEach(function (par) {
      const p = el('p');
      par.split('\n').forEach(function (linha, i) {
        if (i) p.append(el('br'));
        p.append(document.createTextNode(linha));
      });
      corpo.append(p);
    });

    const artigo = el('article', { class: 'noticia' }, [
      el('p', { class: 'noticia-meta' }, [
        chipCategoria(n.categoria),
        el('time', { class: 'noticia-data', datetime: n.data, text: formatarData(n.data) })
      ]),
      // Sem a versão no idioma da pessoa: avisa que está em português
      n.idioma === 'pt' && meu !== 'pt' && !temMeu ? el('p', { class: 'aviso-idioma-bloco' }, [avisoSoPt()]) : null,
      el('h1', { lang: n.idioma, text: n.titulo }),
      el('p', { class: 'noticia-lide', lang: n.idioma, text: n.resumo }),
      corpo
    ]);
    caixa.append(artigo);

    // Esta notícia em outros idiomas (mesmo grupo_id)
    const outras = versoes.filter(function (v) { return v.id !== n.id; });
    if (outras.length) {
      const ul = el('ul', { class: 'outros-idiomas' });
      I18N.lista.forEach(function (idioma) { // na ordem dos idiomas do site
        const v = outras.find(function (x) { return x.idioma === idioma.codigo; });
        if (!v) return;
        ul.append(el('li', {}, [el('a', {
          href: '#/noticia/' + v.id, lang: v.idioma, hreflang: v.idioma,
          class: v.idioma === meu ? 'botao-idioma destaque' : 'botao-idioma', text: idioma.nome
        })]));
      });
      caixa.append(el('nav', { class: 'caixa-outros-idiomas', 'aria-labelledby': 'titulo-outros-idiomas' }, [
        el('h2', { id: 'titulo-outros-idiomas', text: t('noticias.outros_idiomas') }), ul
      ]));
    }
    caixa.append(avisoSaude());
  }

  // ==================================================================
  // Tela inicial: notícia mais recente (abaixo do cartão do clima)
  // ==================================================================
  async function mostrarRecente(caixa, cidade, ativo) {
    if (!caixa || !cidade) return;
    let dados;
    try {
      dados = await listar(cidade.id);
    } catch (e) {
      return; // sem notícias: a tela inicial continua normal
    }
    if ((ativo && !ativo()) || !caixa.isConnected) return;
    const escolhas = paraOIdioma(dados.noticias, I18N.atual);
    if (!escolhas.length) return;
    caixa.innerHTML = '';
    caixa.append(el('section', { class: 'noticia-recente', 'aria-labelledby': 'titulo-noticia-recente' }, [
      el('h2', { id: 'titulo-noticia-recente', class: 'noticia-recente-titulo', text: t('noticias.recente') }),
      cartao(escolhas[0], 'h3'),
      DADOS.aviso(dados.fonte),
      el('a', { class: 'link-ver-todas', href: '#/noticias', text: t('noticias.ver_todas') })
    ]));
  }

  return {
    CATEGORIAS: CATEGORIAS,
    ICONE: ICONE,
    lista: lista,
    detalhe: detalhe,
    mostrarRecente: mostrarRecente,
    escolher: escolher,
    formatarData: formatarData,
    esquecer: function () { memoria = null; }
  };
})();
