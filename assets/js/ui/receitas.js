// ====== RECEITAS ======
function salvarReceita(e) {
  e.preventDefault();
  
  const dados = {
    tipo: document.getElementById('receitaTipo').value,
    valor: parseFloat(document.getElementById('receitaValor').value),
    km: parseFloat(document.getElementById('receitaKm').value) || 0,
    data: document.getElementById('receitaData').value,
    descricao: document.getElementById('receitaDescricao').value
  };
  
  console.log('Salvando receita:', dados);
  
  if (state.editingId && state.editingType === 'receita') {
    atualizarLancamento('receita', state.editingId, dados);
  } else {
    const receita = {
      id: Date.now(),
      ...dados
    };
    state.receitas.push(receita);
    salvarDados();
    console.log('Receita salva. Total receitas:', state.receitas.length);
    showToast('Receita Adicionada', `R$ ${receita.valor.toFixed(2)} registrada`);
  }
  
  resetarFormReceita();
  verificarAjusteAutomatico();
  atualizarUI();
}

function editarReceita(id) {
  const receita = state.receitas.find(r => r.id === id);
  if (!receita) return;
  
  state.editingId = id;
  state.editingType = 'receita';
  
  document.getElementById('receitaFormTitle').textContent = 'Editar Receita';
  document.getElementById('receitaBtnText').textContent = 'Atualizar';
  document.getElementById('receitaBtnCancel').style.display = 'inline-flex';
  
  document.getElementById('receitaTipo').value = receita.tipo;
  document.getElementById('receitaValor').value = receita.valor;
  document.getElementById('receitaKm').value = receita.km || '';
  document.getElementById('receitaData').value = receita.data;
  document.getElementById('receitaDescricao').value = receita.descricao || '';
  
  abrirModalEdicao('formReceita','receitaFormTitle');
}

function cancelarEdicaoReceita() {
  resetarFormReceita();
}

function resetarFormReceita() {
  fecharModalEdicao();
  state.editingId = null;
  state.editingType = null;
  
  document.getElementById('formReceita').reset();
  document.getElementById('receitaData').value = new Date().toISOString().split('T')[0];
  document.getElementById('receitaFormTitle').textContent = 'Nova Receita';
  document.getElementById('receitaBtnText').textContent = 'Adicionar Receita';
  document.getElementById('receitaBtnCancel').style.display = 'none';
}

function excluirReceita(id) {
  showConfirm('Excluir Receita', 'Tem certeza que deseja excluir esta receita?', () => {
    state.receitas = state.receitas.filter(r => r.id !== id);
    salvarDados();
    showToast('Operação concluída', 'Receita excluída com sucesso');
    verificarAjusteAutomatico();
    atualizarUI();
  });
}

