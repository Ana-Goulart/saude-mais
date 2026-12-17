/* =====================================================================
   Saúde+ — CRITÉRIOS DA TRIAGEM "Onde devo ir?"
   =====================================================================

   ESTE ARQUIVO É PARA REVISÃO POR PROFISSIONAL DE SAÚDE.

   Objetivo: ORIENTAR a pessoa para o TIPO de serviço (192/SAMU, UPA ou UBS).
   A ferramenta NUNCA dá diagnóstico, não sugere remédios e não substitui
   avaliação profissional.

   Como funciona:
   1. As perguntas são feitas UMA POR TELA, na ordem abaixo:
      primeiro todos os "sinais de perigo", depois os "sinais de urgência".
   2. Botões em cada pergunta: "Sim", "Não" e "Não tenho certeza".
   3. "Sim" em QUALQUER sinal encerra a triagem com o resultado da etapa
      (perigo -> 192; urgência -> UPA). Por isso os sinais mais graves vêm antes.
   4. "Não tenho certeza" em QUALQUER pergunta -> resultado "seNaoTemCerteza"
      (UPA, a opção mais segura que ainda leva a uma avaliação presencial).
   5. "Não" em todas as perguntas -> resultado "seNenhumSinal" (UBS).

   Privacidade: as respostas ficam só na memória da página enquanto ela está
   aberta. Nada é salvo (nem no navegador, nem no servidor), e o endereço
   da página não muda a cada pergunta (para não ficar no histórico).

   O TEXTO de cada pergunta está nos arquivos de idioma (i18n/*.json),
   na seção "triagem.sinais.<id>" — revise também as traduções.

   Para MUDAR os critérios: edite as listas abaixo (adicionar, remover ou
   reordenar sinais) e, se criar um sinal novo, adicione o texto dele nos
   5 arquivos de idioma. Depois, troque CACHE_VERSION no sw.js.
   ===================================================================== */
const TRIAGEM = Object.freeze({

  versao: '2026-12-17',
  // Preencher quando um profissional revisar (nome/registro/data):
  revisao: null,

  etapas: [
    {
      // ---------------- ETAPA 1: SINAIS DE PERIGO ----------------
      // Qualquer "Sim" -> ligar 192 (SAMU) imediatamente.
      id: 'perigo',
      seSim: '192',
      sinais: [
        { id: 'dor_peito',    icone: '💔' }, // dor forte ou aperto no peito
        { id: 'falta_ar',     icone: '🫁' }, // falta de ar forte / dificuldade para respirar
        { id: 'desmaio',      icone: '😵' }, // desmaio ou dificuldade para acordar
        { id: 'convulsao',    icone: '⚡' }, // convulsão
        { id: 'avc',          icone: '🧠' }, // rosto torto, fraqueza/dormência de um lado, fala enrolada
        { id: 'sangramento',  icone: '🩸' }, // sangramento intenso que não para
        { id: 'acidente',     icone: '🚑' }, // acidente grave, queda de altura ou queimadura grande
        // pensamentos de se machucar ou tirar a própria vida:
        // além do 192, mostra o CVV (188). O CVV também aparece se a pessoa
        // responder "Não tenho certeza" nesta pergunta.
        { id: 'autolesao',    icone: '💜', mostrarCVV: true }
      ]
    },
    {
      // ---------------- ETAPA 2: SINAIS DE URGÊNCIA ----------------
      // Qualquer "Sim" -> procurar uma UPA.
      id: 'urgencia',
      seSim: 'upa',
      sinais: [
        { id: 'febre',        icone: '🌡️' }, // febre alta que não baixa com remédio
        { id: 'dor_forte',    icone: '😣' }, // dor forte que não passa
        { id: 'desidratacao', icone: '🤢' }, // vômito ou diarreia sem conseguir beber líquidos
        { id: 'corte',        icone: '🩹' }, // corte que pode precisar de pontos
        { id: 'fratura',      icone: '🦴' }, // suspeita de osso quebrado
        { id: 'asma',         icone: '💨' }  // crise de asma/chiado que não melhora com a bombinha
      ]
    }
  ],

  // ETAPA 3: nenhum sinal acima -> UBS
  // (consultas, vacinas, receitas, pré-natal, exames, sintomas leves)
  seNenhumSinal: 'ubs',

  // "Não tenho certeza" em qualquer pergunta -> opção mais segura
  seNaoTemCerteza: 'upa',

  // Resultados possíveis
  resultados: {
    '192': { telefone: '192' },                         // SAMU
    upa:   { tipoUnidade: 'UPA', observacaoPublicoSensivel: true },
    ubs:   { tipoUnidade: 'UBS', observacaoPublicoSensivel: true, botaoVerTodas: true }
  },
  // observacaoPublicoSensivel: mostra "Bebês, idosos e gestantes: em caso de
  // dúvida, procure atendimento mais cedo."

  // CVV — Centro de Valorização da Vida (apoio emocional, 24h, gratuito)
  cvv: { telefone: '188' }
});
