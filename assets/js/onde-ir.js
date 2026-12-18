/* =========================================================
   Saúde+ — Tela 4: "Onde devo ir?" (#/onde-ir)
   Mostra as perguntas e os resultados. Os CRITÉRIOS ficam em
   assets/js/triagem.js — não altere critérios aqui.

   Privacidade: as respostas ficam só nesta variável "estado", na memória.
   Nada vai para localStorage, sessionStorage, servidor ou endereço da página.
   ========================================================= */
const TELA_ONDE_IR = (function () {
  'use strict';

  const t = I18N.t;

  // Todas as perguntas em sequência: [{ sinal, etapa }, ...]
  const PERGUNTAS = [];
  TRIAGEM.etapas.forEach(function (etapa) {
    etapa.sinais.forEach(function (sinal) { PERGUNTAS.push({ sinal: sinal, etapa: etapa }); });
  });

  function estadoInicial() { return { fase: 'intro', indice: 0, resultado: null }; }
  let estado = estadoInicial();
  let voltandoDeUnidade = false; // a pessoa abriu uma unidade a partir do resultado
  let main = null;
  let telaAtiva = function () { return false; };
  let versao = 0;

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
  // Como pai.append(...), mas ignora itens vazios: append(null) escreveria "null" na tela
  function anexar(pai) {
    for (let i = 1; i < arguments.length; i++) if (arguments[i]) pai.append(arguments[i]);
  }


  const ICONES = {
    sim: 'M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2Z',
    nao: 'M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12 19 6.4Z',
    incerto: 'M11 18h2v-2h-2v2Zm1-16a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16Zm0-14a4 4 0 0 0-4 4h2a2 2 0 1 1 4 0c0 2-3 1.8-3 5h2c0-2.3 3-2.5 3-5a4 4 0 0 0-4-4Z',
    info: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm1 15h-2v-6h2v6Zm0-8h-2V7h2v2Z',
    telefone: 'M6.6 10.8a15.2 15.2 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2Z',
    cadeado: 'M18 8h-1V6a5 5 0 0 0-10 0v2H6a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2Zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4Zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0v2Z',
    seta: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20v-2Z'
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

  // Aviso obrigatório em toda tela que fala de sintomas
  function avisoSaude() {
    return el('p', { class: 'aviso-saude' }, [icone('info'), el('span', { text: t('aviso.sintomas') })]);
  }

  function nomeCidade() {
    try {
      const c = JSON.parse(localStorage.getItem('saudemais.cidade') || 'null'); // só leitura
      return c ? c.nome : '';
    } catch (e) { return ''; }
  }

  // ---------- Fluxo ----------
  function irPara(novoEstado) {
    estado = novoEstado;
    desenhar(true);
  }

  function responder(resposta) {
    const q = PERGUNTAS[estado.indice];
    if (resposta === 'sim') {
      finalizar(q.sinal.seSim || q.etapa.seSim, { cvv: !!q.sinal.mostrarCVV });
    } else if (resposta === 'incerto') {
      finalizar(q.etapa.seNaoTemCerteza || TRIAGEM.seNaoTemCerteza, { incerto: true, cvv: !!q.sinal.mostrarCVV });
    } else if (estado.indice + 1 >= PERGUNTAS.length) {
      finalizar(TRIAGEM.seNenhumSinal, {});
    } else {
      irPara({ fase: 'pergunta', indice: estado.indice + 1, resultado: null });
    }
  }

  function finalizar(tipo, extra) {
    irPara({ fase: 'resultado', indice: estado.indice, resultado: Object.assign({ tipo: tipo }, extra) });
  }

  // ---------- Telas ----------
  function telaIntro() {
    const comecar = el('button', { type: 'button', class: 'botao', text: t('triagem.comecar') });
    comecar.addEventListener('click', function () { irPara({ fase: 'pergunta', indice: 0, resultado: null }); });

    return el('section', { class: 'tela tela-triagem' }, [
      COMUM.cabecalhoTela('#/inicio', t('inicio.onde_ir')),
      avisoSaude(),
      el('p', { class: 'subtitulo', text: t('triagem.intro') }),
      el('p', { class: 'caixa-alerta' }, [icone('telefone'), el('span', { text: t('triagem.intro_emergencia') })]),
      el('p', { class: 'privacidade' }, [icone('cadeado', 20), el('span', { text: t('triagem.privacidade') })]),
      comecar
    ]);
  }

  function telaPergunta() {
    const q = PERGUNTAS[estado.indice];
    const n = estado.indice + 1;
    const total = PERGUNTAS.length;

    function botao(resposta, classe, icn, chave) {
      const b = el('button', { type: 'button', class: 'resposta ' + classe }, [
        icone(icn, 32), el('span', { text: t(chave) })
      ]);
      b.addEventListener('click', function () { responder(resposta); });
      return b;
    }

    const voltar = el('button', { type: 'button', class: 'botao-texto link-anterior' }, [
      icone('seta', 20),
      el('span', { text: estado.indice > 0 ? t('triagem.anterior') : t('comum.voltar') })
    ]);
    voltar.addEventListener('click', function () {
      irPara(estado.indice > 0
        ? { fase: 'pergunta', indice: estado.indice - 1, resultado: null }
        : estadoInicial());
    });

    const barra = el('div', { class: 'barra-progresso', 'aria-hidden': 'true' }, [
      el('div', { class: 'barra-progresso-preenchida', style: 'width:' + Math.round(n / total * 100) + '%' })
    ]);

    return el('section', { class: 'tela tela-triagem etapa-' + q.etapa.id }, [
      el('div', { class: 'progresso' }, [
        el('span', { class: 'etapa-nome', text: t('triagem.etapa_' + q.etapa.id) }),
        el('span', { class: 'etapa-contagem', text: t('triagem.progresso', { n: n, total: total }) }),
        barra
      ]),
      el('p', { class: 'pergunta-contexto', text: t('triagem.contexto') }),
      el('div', { class: 'pergunta-icone', 'aria-hidden': 'true', text: q.sinal.icone }),
      el('h1', { class: 'pergunta-texto', text: t('triagem.sinais.' + q.sinal.id) }),
      el('div', { class: 'respostas' }, [
        botao('sim', 'resposta-sim', 'sim', 'triagem.sim'),
        botao('nao', 'resposta-nao', 'nao', 'triagem.nao'),
        botao('incerto', 'resposta-incerto', 'incerto', 'triagem.nao_sei')
      ]),
      voltar,
      avisoSaude()
    ]);
  }

  function caixaCVV() {
    return el('div', { class: 'caixa-cvv' }, [
      el('h2', { text: t('triagem.cvv_titulo') }),
      el('p', { text: t('triagem.cvv_texto') }),
      el('p', { class: 'menor', text: t('triagem.cvv_idioma') }),
      el('a', { class: 'botao botao-cvv', href: 'tel:' + TRIAGEM.cvv.telefone }, [
        icone('telefone'), el('span', { text: t('triagem.cvv_botao') })
      ])
    ]);
  }

  // Retorna { secao, carregar } — "carregar" preenche a lista de unidades depois
  function telaResultado() {
    const r = estado.resultado;
    const config = TRIAGEM.resultados[r.tipo];
    const recomecar = el('button', { type: 'button', class: 'botao botao-secundario', text: t('triagem.recomecar') });
    recomecar.addEventListener('click', function () { irPara(estadoInicial()); });

    const secao = el('section', { class: 'tela tela-triagem resultado resultado-' + r.tipo });
    let carregar = null;

    if (r.tipo === '192') {
      anexar(secao,
        el('div', { class: 'resultado-icone', 'aria-hidden': 'true', text: '🚨' }),
        el('h1', { text: t('triagem.r192_titulo') }),
        el('p', { class: 'resultado-texto', text: t('triagem.r192_texto') }),
        el('a', { class: 'botao botao-emergencia', href: 'tel:' + config.telefone }, [
          icone('telefone', 32), el('span', { text: t('triagem.r192_botao') })
        ]),
        el('p', { class: 'subtitulo', text: t('triagem.r192_extra') }),
        r.cvv ? caixaCVV() : null
      );
    } else {
      const chave = { upa: 'rupa', ubs: 'rubs', upa_odonto: 'rupa_odonto', ubs_bucal: 'rubs_bucal' }[r.tipo];
      const lista = el('div', { class: 'lista-unidades' }, [
        el('p', { class: 'carregando', text: t('unidades.carregando') })
      ]);
      if (r.tipo === 'urgente') {
        // Dúvida num sinal de PERIGO: ligar 192; se não conseguir, ir à UPA
        anexar(secao,
          el('div', { class: 'resultado-icone', 'aria-hidden': 'true', text: '⚠️' }),
          el('h1', { text: t('triagem.rurgente_titulo') }),
          el('p', { class: 'resultado-texto', text: t('triagem.rurgente_texto') }),
          el('a', { class: 'botao botao-emergencia', href: 'tel:' + config.telefone }, [
            icone('telefone', 32), el('span', { text: t('triagem.rurgente_botao') })
          ]),
          r.cvv ? caixaCVV() : null,
          el('h2', { class: 'titulo-plano-b', text: t('triagem.rurgente_upa') }),
          lista
        );
      } else {
        anexar(secao,
        el('div', { class: 'resultado-icone', 'aria-hidden': 'true',
          text: { upa: '🏥', ubs: '🩺', upa_odonto: '🦷', ubs_bucal: '🦷' }[r.tipo] }),
        el('h1', { text: t('triagem.' + chave + '_titulo') }),
        el('p', { class: 'resultado-texto', text: t('triagem.' + chave + '_texto') }),
        r.incerto ? el('p', { class: 'caixa-info' }, [icone('info'), el('span', { text: t('triagem.incerto') })]) : null,
        r.cvv ? caixaCVV() : null,
        config.observacaoPublicoSensivel
          ? el('p', { class: 'caixa-info' }, [icone('info'), el('span', { text: t('triagem.publico_sensivel') })])
          : null,
        el('p', { class: 'caixa-alerta' }, [icone('telefone'), el('span', { text: t('triagem.se_piorar') })]),
        el('h2', { text: t('triagem.lista_' + config.tipoUnidade, { cidade: nomeCidade() }) }),
        el('p', { class: 'subtitulo', text: t('triagem.lista_dica') }),
        lista,
        config.botaoVerTodas
          ? el('a', { class: 'botao botao-secundario', href: '#/unidades?idioma=todos', text: t('unidades.ver_todas') })
          : null
        );
      }

      carregar = async function (aindaAqui) {
        let unidades;
        try {
          unidades = await DADOS.listar();
        } catch (e) {
          console.error(e);
          if (!aindaAqui()) return;
          lista.innerHTML = '';
          lista.append(el('p', { class: 'vazio', role: 'alert', text: t('unidades.erro') }));
          return;
        }
        if (!aindaAqui()) return;
        const meu = I18N.atual;
        let doTipo = unidades.filter(function (u) {
          return u.tipo === config.tipoUnidade &&
            (!config.servicoObrigatorio || TELAS_UNIDADES.temServico(u, [config.servicoObrigatorio]));
        });
        let ordenadas = TELAS_UNIDADES.ordenarParaUsuario(doTipo, meu, config.funcoes);
        if (config.servicoPreferido) {
          // primeiro as que têm o serviço (ex.: urgência odontológica); depois, as outras
          const com = ordenadas.filter(function (u) { return TELAS_UNIDADES.temServico(u, [config.servicoPreferido]); });
          ordenadas = com.concat(ordenadas.filter(function (u) { return !com.includes(u); }));
        }
        lista.innerHTML = '';
        TELAS_UNIDADES.definirRetorno('#/onde-ir'); // "voltar" do detalhe traz de volta ao resultado
        const avisoReserva = DADOS.aviso(); // dados de demonstração (sem conexão com o servidor)
        if (avisoReserva) lista.append(avisoReserva);
        ordenadas.forEach(function (u) {
          const cartao = TELAS_UNIDADES.cartaoUnidade(u, meu, config.funcoes);
          if (config.servicoPreferido && TELAS_UNIDADES.temServico(u, [config.servicoPreferido])) {
            cartao.querySelector('.cartao-unidade-selos').prepend(
              el('span', { class: 'selo-servico', text: t('servicos.' + config.servicoPreferido) }));
          }
          cartao.addEventListener('click', function () { voltandoDeUnidade = true; });
          lista.append(cartao);
        });
      };
    }

    secao.append(avisoSaude(), recomecar);
    return { secao: secao, carregar: carregar };
  }

  // ---------- Desenho ----------
  async function desenhar(focar) {
    const minha = ++versao;
    function aindaAqui() { return minha === versao && telaAtiva(); }

    let carregar = null;
    main.innerHTML = '';
    if (estado.fase === 'intro') {
      main.append(telaIntro());
    } else if (estado.fase === 'pergunta') {
      main.append(telaPergunta());
    } else {
      const r = telaResultado();
      main.append(r.secao);
      carregar = r.carregar;
    }

    if (focar) {
      const h1 = main.querySelector('h1');
      h1.setAttribute('tabindex', '-1');
      document.title = h1.textContent + ' · ' + t('app.nome');
      window.scrollTo(0, 0);
      h1.focus();
    }
    if (carregar) await carregar(aindaAqui);
  }

  // Chamado pelo roteador (app.js)
  async function mostrar(elementoMain, rota, ativo) {
    main = elementoMain;
    telaAtiva = ativo;
    // Mantém a triagem só se a tela está sendo redesenhada (troca de idioma)
    // ou se a pessoa voltou de uma unidade aberta pelo resultado.
    const continuar = rota.anterior === 'onde-ir' || (rota.anterior === 'unidade' && voltandoDeUnidade);
    if (!continuar) estado = estadoInicial();
    voltandoDeUnidade = false;
    await desenhar(false);
  }

  return { mostrar: mostrar, PERGUNTAS: PERGUNTAS };
})();
