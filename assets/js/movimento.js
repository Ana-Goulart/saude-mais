/* =========================================================
   Saúde+ — indicador "Movimento agora" das UPAs (site do cidadão)

   A UPA informa no painel: Baixo, Médio ou Alto. Aqui decidimos
   se a informação ainda vale e como mostrar:
   - Baixo e Médio valem 2 horas; Alto vale 1 hora.
   - Vencido (ou nunca informado): "⚪ Sem informação recente sobre o movimento".
   - O texto fica sempre no passado ("Movimento alto às 14h20").
   - Sempre cor + ícone + palavra (quem não distingue cores lê a palavra).
   - Alto: aviso fixo para a pessoa vir mesmo assim.
   Aparece SÓ para UPAs: na lista, no detalhe e nos resultados UPA e
   "Urgente" do "Onde devo ir?" — nunca no resultado 192.
   ========================================================= */
const MOVIMENTO = (function () {
  'use strict';

  const VALIDADE_MINUTOS = { baixo: 120, medio: 120, alto: 60 };
  const ICONE = { baixo: '🟢', medio: '🟡', alto: '🔴', sem_info: '⚪' };

  // Para ordenar UPAs empatadas no idioma: movimento mais baixo primeiro.
  // "Sem informação" fica no meio (pode ser qualquer um).
  const PESO = { baixo: 0, medio: 1, sem_info: 1, alto: 2 };

  // Nível que vale AGORA: 'baixo' | 'medio' | 'alto' | 'sem_info'; null se não for UPA
  function nivelAtual(u, agora) {
    if (!u || u.tipo !== 'upa') return null;
    const m = u.movimento;
    if (!m || !VALIDADE_MINUTOS[m.nivel] || typeof m.registrado_ms !== 'number') return 'sem_info';
    const idade = ((agora || Date.now()) - m.registrado_ms) / 60000;
    if (idade < -5 || idade > VALIDADE_MINUTOS[m.nivel]) return 'sem_info'; // vencido (ou relógio estranho)
    return m.nivel;
  }

  function peso(u, agora) {
    const n = nivelAtual(u, agora);
    return n ? PESO[n] : 0;
  }

  // "2026-12-17 14:20:00" -> "14h20" (pt, fr, ht) ou "14:20" (en, es)
  function hora(em) {
    const m = /[ T](\d{2}):(\d{2})/.exec(em || '');
    if (!m) return '';
    return ['en', 'es'].includes(I18N.atual) ? m[1] + ':' + m[2] : m[1] + 'h' + m[2];
  }

  // Elemento do indicador (ou null se não for UPA).
  // Usa só <span> para poder ficar dentro do cartão (que é um link).
  function indicador(u, agora) {
    const nivel = nivelAtual(u, agora);
    if (!nivel) return null;
    const texto = nivel === 'sem_info'
      ? I18N.t('movimento.sem_info')
      : I18N.t('movimento.' + nivel, { hora: hora(u.movimento.em) });
    const caixa = document.createElement('span');
    caixa.className = 'movimento mov-' + nivel;

    const linha = document.createElement('span');
    linha.className = 'movimento-linha';
    const ic = document.createElement('span');
    ic.className = 'movimento-icone';
    ic.setAttribute('aria-hidden', 'true');
    ic.textContent = ICONE[nivel];
    const tx = document.createElement('span');
    tx.className = 'movimento-texto';
    tx.textContent = texto;
    linha.append(ic, tx);
    caixa.append(linha);

    if (nivel === 'alto') {
      const aviso = document.createElement('span');
      aviso.className = 'movimento-aviso';
      aviso.textContent = I18N.t('movimento.aviso_alto');
      caixa.append(aviso);
    }
    return caixa;
  }

  return {
    VALIDADE_MINUTOS: VALIDADE_MINUTOS,
    ICONE: ICONE,
    nivelAtual: nivelAtual,
    peso: peso,
    hora: hora,
    indicador: indicador
  };
})();
