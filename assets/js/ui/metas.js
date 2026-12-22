// ====== CONFIGURAÇÃO ======
function salvarConfiguracao(e) {
  e.preventDefault();
  const rows=[...document.querySelectorAll('.caixinha-config-row')];
  const caixinhas=rows.map(r=>({nome:r.querySelector('.cx-nome').value.trim(),percentual:parseFloat(r.querySelector('.cx-percent').value)||0,valorManual:parseFloat(r.querySelector('.cx-manual')?.value)||0}));
  const distribuicao=document.querySelector('input[name="distribuicao"]:checked')?.value||'automatico';
  const errorDiv=document.getElementById('configError');
  const mostrarErro=m=>{errorDiv.textContent=m;errorDiv.style.display='block';};
  const modoSel=document.querySelector('input[name="modoMetas"]:checked')?.value||'caixinhas';
  if(modoSel==='caixinhas' && caixinhas.some(c=>!c.nome)) return mostrarErro('Dê um nome para cada caixinha, ou remova a linha vazia.');
  if(modoSel==='caixinhas' && distribuicao==='automatico' && caixinhas.some(c=>c.percentual<=0)) return mostrarErro('Cada caixinha precisa de uma porcentagem maior que 0%.');
  const modo=document.querySelector('input[name="modoMetas"]:checked')?.value||'caixinhas';
  const objetivo={nome:document.getElementById('objetivoNome').value.trim(),valor:parseFloat(document.getElementById('objetivoValor').value)||0,valorManual:parseFloat(document.getElementById('objetivoManual').value)||0};
  if(modo==='objetivo'){
    if(!objetivo.nome) return mostrarErro('Dê um nome ao objetivo.');
    if(!(objetivo.valor>0)) return mostrarErro('Informe o valor alvo do objetivo.');
  } else {
    const total=caixinhas.reduce((s,c)=>s+c.percentual,0);
    if(distribuicao==='automatico' && caixinhas.length && Math.abs(total-100)>0.01) return mostrarErro(`O total deve ser 100%. Atual: ${total.toFixed(1)}%`);
  }
  errorDiv.style.display='none';
  state.config.modoMetas=modo;
  state.config.distribuicao=distribuicao;
  state.config.objetivo=objetivo;
  state.config.viradaMes=document.querySelector('input[name="viradaMes"]:checked')?.value||'continuar';
  state.config.caixinhas=caixinhas;
  salvarDados();
  closeModal('modalConfig');
  showToast('Configuração Salva', caixinhas.length?'Caixinhas atualizadas com sucesso':'Sem caixinhas configuradas');
  verificarAjusteAutomatico();
  atualizarUI();
}

// ====== BASE METAS TOGGLE ======
function setBaseMetas(tipo) {
  state.config.baseMetas = tipo;
  salvarDados();
  atualizarToggleBase();
  verificarAjusteAutomatico();
  atualizarUI();
}

function atualizarToggleBase() {
  const lucro = document.getElementById('btnBaseLucro');
  const total = document.getElementById('btnBaseTotal');
  
  if (state.config.baseMetas === 'total') {
    lucro.classList.remove('active');
    total.classList.add('active');
  } else {
    lucro.classList.add('active');
    total.classList.remove('active');
  }
}

