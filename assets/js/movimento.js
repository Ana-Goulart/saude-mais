/* =========================================================
   Saúde+ — indicador "Movimento agora" das UPAs (site do cidadão)

   A UPA informa no painel: Baixo, Médio ou Alto. Aqui decidimos
   se a informação ainda vale e como mostrar:
   - A UPA atualiza de hora em hora (o painel lembra). Para cobrir esse ciclo
     com folga, Baixo e Médio valem 1h30; Alto vale no máximo 1 hora.
   - Vencido (ou nunca informado): "⚪ Sem informação recente sobre o movimento".
   - Sempre com o horário ao lado: "Movimento alto · atualizado às 14:20".
   - Sempre cor + ícone + palavra (quem não distingue cores lê a palavra).
   - Alto: aviso fixo para a pessoa vir mesmo assim.
   Aparece SÓ para UPAs: na lista, no detalhe e nos resultados UPA e
   "Urgente" do "Onde devo ir?" — nunca no resultado 192.
   ========================================================= */
const MOVIMENTO = (function () {
  'use strict';

  const VALIDADE_MINUTOS = { baixo: 90, medio: 90, alto: 60 };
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

  // "2026-12-17 14:20:00" -> "14:20" (HH:MM em todos os idiomas)
  function hora(em) {
    const m = /[ T](\d{2}):(\d{2})/.exec(em || '');
    return m ? m[1] + ':' + m[2] : '';
  }

  // Elemento do indicador (ou null se não for UPA).
  // Usa só <span> para poder ficar dentro do cartão (que é um link).
  function indicador(u, agora) {
    const nivel = nivelAtual(u, agora);
    if (!nivel) return null;
    const texto = I18N.t('movimento.' + nivel);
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
    // "atualizado às HH:MM" ao lado do status (só quando a informação vale)
    if (nivel !== 'sem_info') {
      const h = document.createElement('span');
      h.className = 'movimento-hora';
      h.textContent = '· ' + I18N.t('movimento.atualizado', { hora: hora(u.movimento.em) });
      linha.append(h);
    }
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
