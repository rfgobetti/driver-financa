// ====== STATE ======
let state = {
  receitas: [],
  despesas: [],
  config: {
    caixinhas: [],
    baseMetas: 'liquido',
    modoMetas: 'caixinhas',
    viradaMes: 'continuar',
    objetivo: { nome: '', valor: 0 }
  },
  fabOpen: false,
  ajusteHistorico: [],
  ultimoAjuste: null,
  editingId: null,
  editingType: null
};

// ====== INIT ======
document.addEventListener('DOMContentLoaded', () => {
  carregarDados();
  verificarPrimeiraVez();
  
  const hoje = new Date().toISOString().split('T')[0];
  document.getElementById('receitaData').value = hoje;
  document.getElementById('despesaData').value = hoje;
  
  document.documentElement.setAttribute('data-theme',
    localStorage.getItem('theme') === 'dark' ? 'dark' : 'light');
  atualizarIconeTema();
  
  preencherSeletoresMes();
  atualizarLabelMesAtual();
  atualizarUI();
});

function verificarPrimeiraVez() {
  switchTab('dashboard', document.querySelector('.fab-item'));
}

function carregarDados() {
  const receitas = localStorage.getItem('financeFlow_receitas');
  const despesas = localStorage.getItem('financeFlow_despesas');
  const config = localStorage.getItem('financeFlow_config');
  const historico = localStorage.getItem('financeFlow_ajuste_historico');
  
  if (receitas) state.receitas = JSON.parse(receitas);
  if (despesas) state.despesas = JSON.parse(despesas);
  if (config) state.config = JSON.parse(config);
  if (historico) state.ajusteHistorico = JSON.parse(historico);
  
  atualizarToggleBase();
}

function salvarDados() {
  localStorage.setItem('financeFlow_receitas', JSON.stringify(state.receitas));
  localStorage.setItem('financeFlow_despesas', JSON.stringify(state.despesas));
  localStorage.setItem('financeFlow_config', JSON.stringify(state.config));
  localStorage.setItem('financeFlow_ajuste_historico', JSON.stringify(state.ajusteHistorico));
}

