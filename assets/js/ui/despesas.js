// ====== DESPESAS ======
function salvarDespesa(e) {
  e.preventDefault();
  
  const dados = {
    categoria: document.getElementById('despesaCategoria').value,
    valor: parseFloat(document.getElementById('despesaValor').value),
    data: document.getElementById('despesaData').value,
    descricao: document.getElementById('despesaDescricao').value,
    despesaCorrida: document.getElementById('despesaCorrida').checked
  };
  

  if(!window._confNegativo){
    const mesDesp=(dados.data||'').slice(0,7);
    const simDespesas=state.despesas.filter(d=>!(state.editingId&&state.editingType==='despesa'&&d.id===state.editingId)).concat([{...dados,id:-1}]);
    const recMes=state.receitas.filter(r=>(r.data||'').slice(0,7)===mesDesp);
    const despMes=simDespesas.filter(d=>(d.data||'').slice(0,7)===mesDesp);
    const tProj=calcularTotaisMes({receitas:recMes,despesas:despMes});
    const falta=tProj.saldoTotal<0?Math.abs(tProj.saldoTotal)-coberturaMetasMes(tProj):0;
    if(falta>0.01){
      showConfirm('Saldo ficará negativo',
        'Não há caixinha/saldo para cobrir '+formatarMoeda(falta)+'. Essa diferença vira dívida e será abatida dos próximos ganhos, antes das metas. Confirmar lançamento?',
        ()=>{window._confNegativo=true;document.getElementById('formDespesa').requestSubmit();});
      return;
    }
  }
  window._confNegativo=false;
  if (state.editingId && state.editingType === 'despesa') {
    atualizarLancamento('despesa', state.editingId, dados);
  } else {
    const despesa = {
      id: Date.now(),
      ...dados
    };
    state.despesas.push(despesa);
    salvarDados();
    showToast('Despesa Adicionada', `R$ ${despesa.valor.toFixed(2)} registrada`);
  }
  
  resetarFormDespesa();
  verificarAjusteAutomatico();
  atualizarUI();
}

function editarDespesa(id) {
  const despesa = state.despesas.find(d => d.id === id);
  if (!despesa) return;
  
  state.editingId = id;
  state.editingType = 'despesa';
  
  document.getElementById('despesaFormTitle').textContent = 'Editar Despesa';
  document.getElementById('despesaBtnText').textContent = 'Atualizar';
  document.getElementById('despesaBtnCancel').style.display = 'inline-flex';
  
  document.getElementById('despesaCategoria').value = despesa.categoria;
  document.getElementById('despesaValor').value = despesa.valor;
  document.getElementById('despesaData').value = despesa.data;
  document.getElementById('despesaDescricao').value = despesa.descricao || '';
  document.getElementById('despesaCorrida').checked = despesa.despesaCorrida;
  
  abrirModalEdicao('formDespesa','despesaFormTitle');
}

function cancelarEdicaoDespesa() {
  resetarFormDespesa();
}

function resetarFormDespesa() {
  fecharModalEdicao();
  state.editingId = null;
  state.editingType = null;
  
  document.getElementById('formDespesa').reset();
  document.getElementById('despesaData').value = new Date().toISOString().split('T')[0];
  document.getElementById('despesaFormTitle').textContent = 'Nova Despesa';
  document.getElementById('despesaBtnText').textContent = 'Adicionar Despesa';
  document.getElementById('despesaBtnCancel').style.display = 'none';
}

function excluirDespesa(id) {
  showConfirm('Excluir Despesa', 'Tem certeza que deseja excluir esta despesa?', () => {
    state.despesas = state.despesas.filter(d => d.id !== id);
    salvarDados();
    showToast('Operação concluída', 'Despesa excluída com sucesso');
    verificarAjusteAutomatico();
    atualizarUI();
  });
}

// ====== FUNÇÃO DE UPDATE ======
function atualizarLancamento(tipo, id, dados) {
  if (tipo === 'receita') {
    const index = state.receitas.findIndex(r => r.id === id);
    if (index !== -1) {
      state.receitas[index] = { ...state.receitas[index], ...dados };
      salvarDados();
      showToast('Receita Atualizada', `R$ ${dados.valor.toFixed(2)} atualizada com sucesso`);
    }
  } else if (tipo === 'despesa') {
    const index = state.despesas.findIndex(d => d.id === id);
    if (index !== -1) {
      state.despesas[index] = { ...state.despesas[index], ...dados };
      salvarDados();
      showToast('Despesa Atualizada', `R$ ${dados.valor.toFixed(2)} atualizada com sucesso`);
    }
  }
}

