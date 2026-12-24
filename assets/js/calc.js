// ====== CÁLCULOS E AJUSTE AUTOMÁTICO ======
function getDadosMesAtual() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  
  const receitas = state.receitas.filter(r => {
    const [anoR, mesR] = r.data.split('-');
    return anoR === String(ano) && mesR === mes;
  });
  
  const despesas = state.despesas.filter(d => {
    const [anoD, mesD] = d.data.split('-');
    return anoD === String(ano) && mesD === mes;
  });
  
  return { receitas, despesas };
}

function getDadosMes(anoMes) {
  if (!anoMes) return { receitas: [], despesas: [] };
  
  const [ano, mes] = anoMes.split('-');
  
  const receitas = state.receitas.filter(r => {
    const [anoR, mesR] = r.data.split('-');
    return anoR === ano && mesR === mes;
  });
  
  const despesas = state.despesas.filter(d => {
    const [anoD, mesD] = d.data.split('-');
    return anoD === ano && mesD === mes;
  });
  
  return { receitas, despesas };
}

function calcularTotaisMes(dados) {
  const { receitas, despesas } = dados;
  
  const totalReceitas = receitas.reduce((sum, r) => sum + r.valor, 0);
  const totalDespesas = despesas.filter(d=>!d.pagoComCaixinha).reduce((sum, d) => sum + d.valor, 0);
  const usoReserva = despesas.filter(d=>d.pagoComCaixinha).reduce((sum, d) => sum + d.valor, 0);
  const saldoTotal = totalReceitas - totalDespesas;
  
  const receitasApp = receitas.filter(r => ['Uber','99','Entregas','Corrida Particular'].includes(r.tipo));
  const ganhosApp = receitasApp.reduce((sum, r) => sum + r.valor, 0);
  const kmTotal = receitasApp.reduce((sum, r) => sum + (r.km || 0), 0);
  const ganhoKm = kmTotal > 0 ? ganhosApp / kmTotal : 0;
  
  const receitasExtras = receitas
    .filter(r => r.tipo === 'Salário' || r.tipo === 'Extra')
    .reduce((sum, r) => sum + r.valor, 0);
  
  const despesasCorrida = despesas
    .filter(d => d.despesaCorrida === true && !d.pagoComCaixinha)
    .reduce((sum, d) => sum + d.valor, 0);
  
  const ganhoLiquidoCorridas = ganhosApp - despesasCorrida;
  
  return {
    totalReceitas,
    totalDespesas, usoReserva,
    saldoTotal,
    ganhosApp,
    receitasExtras,
    ganhoLiquidoCorridas,
    despesasCorrida,
    kmTotal,
    ganhoKm
  };
}

function objetivoGuardado(){
  const obj=state.config.objetivo||{};
  return (state.config.distribuicaoObjetivos||state.config.distribuicao)==='manual'?(obj.valorManual||0):baseMetasValor();
}
function tipoCaixinha(c){return c.tipo||((state.config.distribuicaoCaixinhas||state.config.distribuicao)==='manual'?'manual':'automatico');}
function calcularCaixinhas(base){return (state.config.caixinhas||[]).map(c=>({...c,valor:(c.saldo!=null?c.saldo:(c.valorManual||0)),valorOriginal:(c.saldo!=null?c.saldo:(c.valorManual||0)),ajustado:false}));}
function verificarAjusteAutomatico() {
  const totais = calcularTotaisMes(getDadosMesAtual());
  const saldoTotal = totais.saldoTotal;
  
  if (saldoTotal < 0) {
    const base = state.config.baseMetas === 'total' ? saldoTotal : totais.ganhoLiquidoCorridas;
    const caixinhas = calcularCaixinhas(base >= 0 ? base : 0);
    const totalCaixinhas = caixinhas.reduce((sum, c) => sum + c.valor, 0);
    const valorAjuste = Math.abs(saldoTotal);
    
    if (!state.ultimoAjuste || Math.abs(state.ultimoAjuste.valor - valorAjuste) > 0.01) {
      const ajuste = {
        id: Date.now(),
        data: new Date().toISOString().split('T')[0],
        valorAjuste,
        totalCaixinhasAntes: caixinhas.reduce((sum, c) => sum + c.valorOriginal, 0),
        totalCaixinhasDepois: totalCaixinhas,
        saldoDevedor: saldoTotal < 0 && totalCaixinhas < Math.abs(saldoTotal) ? Math.abs(saldoTotal) - totalCaixinhas : 0
      };
      
      state.ajusteHistorico.unshift(ajuste);
      if (state.ajusteHistorico.length > 50) state.ajusteHistorico.pop();
      state.ultimoAjuste = ajuste;
      
      mostrarModalAjuste(ajuste);
      salvarDados();
    }
  }
}

function mostrarModalAjuste(ajuste) {
  document.getElementById('ajusteMessage').textContent = 
    `Saldo negativo de ${formatarMoeda(ajuste.valorAjuste)} detectado`;
  
  let detalhes = `
    <div style="margin-bottom: 0.5rem;"><strong>Valor do Ajuste:</strong> ${formatarMoeda(ajuste.valorAjuste)}</div>
    <div style="margin-bottom: 0.5rem;"><strong>Caixinhas Antes:</strong> ${formatarMoeda(ajuste.totalCaixinhasAntes)}</div>
    <div style="margin-bottom: 0.5rem;"><strong>Caixinhas Depois:</strong> ${formatarMoeda(ajuste.totalCaixinhasDepois)}</div>
  `;
  
  if (ajuste.saldoDevedor > 0) {
    detalhes += `<div style="color: var(--danger); font-weight: 700; margin-top: 0.5rem;">Saldo Devedor: ${formatarMoeda(ajuste.saldoDevedor)}</div>`;
  }
  
  document.getElementById('ajusteDetalhes').innerHTML = detalhes;
  openModal('modalAjuste');
}

