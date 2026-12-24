// ====== FAB MENU ======
function toggleFab() {
  state.fabOpen = !state.fabOpen;
  const fabMenu = document.getElementById('fabMenu');
  const fabMain = document.getElementById('fabMain');
  
  if (state.fabOpen) {
    fabMenu.classList.add('show');
    fabMain.classList.add('active');
  } else {
    fabMenu.classList.remove('show');
    fabMain.classList.remove('active');
  }
}

function switchTab(tabName, element) {
  document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
  document.getElementById(tabName).classList.add('active');
  
  document.querySelectorAll('.fab-item').forEach(item => item.classList.remove('active'));
  if (element && element.classList.contains('fab-item')) {
    element.classList.add('active');
  }
  
  if (state.fabOpen) {
    toggleFab();
  }
  
  if (tabName === 'metas') renderizarMetas();
  if (tabName === 'relatorio') preencherSeletoresMes();
  if (tabName === 'dashboard') {
    atualizarLabelMesAtual();
    preencherSeletoresComparacao();
  }
}

// ====== MODAIS ======
function openModal(id) {
  document.getElementById(id).classList.add('show');
}

function closeModal(id) {
  document.getElementById(id).classList.remove('show');
}

function linhaCaixinhaConfig(nome='',percentual='',valorManual=''){
  const div=document.createElement('div');
  div.className='caixinha-config-row';
  div.style.cssText='display:flex;gap:.5rem;align-items:end;margin-bottom:.75rem';
  div.innerHTML=`<div class="form-group" style="flex:2;margin:0"><label class="form-label">Nome</label><input type="text" class="form-input cx-nome" placeholder="Ex: Manutenção" value="${nome.replace(/"/g,'&quot;')}"></div>
  <div class="form-group" style="flex:1;margin:0"><label class="form-label">%</label><input type="number" class="form-input cx-percent" min="0" max="100" step="0.1" value="${percentual}" data-oninput="atualizarTotalConfig"></div>
  <div class="form-group" style="flex:1;margin:0"><label class="form-label">R$ manual</label><input type="number" class="form-input cx-manual" min="0" step="0.01" value="${valorManual}"></div>
  <button type="button" class="btn btn-secondary" title="Remover caixinha" data-action="removerCaixinhaConfig">🗑️</button>`;
  return div;
}
function adicionarCaixinhaConfig(nome='',percentual='',valorManual=''){
  document.getElementById('listaCaixinhasConfig').appendChild(linhaCaixinhaConfig(nome,percentual,valorManual));
  atualizarTotalConfig();
}
function atualizarTotalConfig(){
  const total=[...document.querySelectorAll('.cx-percent')].reduce((s,i)=>s+(parseFloat(i.value)||0),0);
  const el=document.getElementById('configTotal');
  if(el) el.textContent=document.querySelectorAll('.cx-percent').length?`Total: ${total.toFixed(1)}% de 100%`:'Sem caixinhas';
}
function openConfigModal() {
  const lista=document.getElementById('listaCaixinhasConfig');
  lista.innerHTML='';
  const atuais=(state.config.caixinhas||[]).filter(c=>c.nome&&c.nome.trim());
  atuais.forEach(c=>adicionarCaixinhaConfig(c.nome,c.percentual,c.valorManual||''));
  atualizarTotalConfig();
  const modo=state.config.modoMetas||'caixinhas';
  document.querySelectorAll('input[name="modoMetas"]').forEach(r=>r.checked=r.value===modo);
  document.querySelectorAll('input[name="viradaMes"]').forEach(r=>r.checked=r.value===(state.config.viradaMes||'continuar'));
  document.getElementById('objetivoNome').value=(state.config.objetivo||{}).nome||'';
  document.getElementById('objetivoValor').value=(state.config.objetivo||{}).valor||'';
  document.getElementById('objetivoManual').value=(state.config.objetivo||{}).valorManual||'';
  document.querySelectorAll('input[name="distribuicao"]').forEach(r=>r.checked=r.value===(state.config.distribuicao||'automatico'));
  alternarModoConfig();
  document.getElementById('btnCancelarConfig').style.display='inline-flex';
  openModal('modalConfig');
}

function showConfirm(title, message, callback) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmMessage').textContent = message;
  const btn = document.getElementById('confirmButton');
  btn.onclick = () => {
    callback();
    closeModal('modalConfirm');
  };
  openModal('modalConfirm');
}

function showToast(title, message, tipo) {
  const toastEl=document.getElementById('toast');
  const erro=tipo==='erro'||/sem saldo|atenção|informe|dê um|selecione|precisa|passa do|não há|erro/i.test(title+' '+message);
  toastEl.classList.toggle('toast-erro',!!erro);
  const ic=toastEl.querySelector('.toast-icon');
  if(ic)ic.innerHTML=erro?'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>':'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>';
  document.getElementById('toastTitle').textContent = title;
  document.getElementById('toastMessage').textContent = message;
  const toast = document.getElementById('toast');
  toast.style.display = 'flex';
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => {
      toast.style.display = 'none';
    }, 300);
  }, 3000);
}


// delegacao de acoes (sem onclick inline)
document.addEventListener('click',e=>{
  const el=e.target.closest('[data-action]'); if(!el) return;
  const a=el.dataset.action, arg=el.dataset.arg;
  const num=v=>/^-?\d+$/.test(v||'')?Number(v):v;
  if(a==='switchTab') switchTab(arg,el);
  else if(a==='closeModal') closeModal(arg);
  else if(a==='abrirDetalheDash') abrirDetalheDash(arg);
  else if(a==='setBaseMetas') setBaseMetas(arg);
  else if(a==='editarReceita') editarReceita(num(arg));
  else if(a==='excluirReceita') excluirReceita(num(arg));
  else if(a==='editarDespesa') editarDespesa(num(arg));
  else if(a==='excluirDespesa') excluirDespesa(num(arg));
  else if(a==='removerCaixinhaConfig'){el.parentElement.remove();atualizarTotalConfig();}
  else if(a==='importarDados') document.getElementById('importFile').click();
  else if(a==='fecharModalEditarFora'){if(e.target===el)cancelarEdicaoModal();}
  else if(a==='fecharDetalheFora'){if(e.target===el)closeModal('modalDetalheDash');}
  else if(a==='toggleDiaMeta') toggleDiaMeta(arg);
  else if(a==='abrirConfigFaturamento') abrirConfigFaturamento();
  else if(a==='salvarConfigFaturamento') salvarConfigFaturamento();
  else if(a==='presetDiasMeta') presetDiasMeta(arg);
  else if(['editarObjetivo','excluirObjetivo','concluirObjetivo','guardarObjetivo','editarCaixinha','excluirCaixinha','guardarCaixinha','setDistCaixinhas','setDistObjetivos','setViradaObjetivos','setTipoCriarCaixinha','abrirResgatar','confirmarExcluirCaixinha','abrirRebalancear','rebalancearIgual','confirmarRebalancear','setGuardarModoTotal','setGuardarModoDist'].includes(a)) window[a](arg);
  else if(typeof window[a]==='function') window[a]();
});
document.addEventListener('keydown',e=>{
  if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-action][role="button"]')){e.preventDefault();e.target.click();}
  if(e.key==='Escape')document.querySelectorAll('.modal-overlay.show').forEach(m=>{if(m.id==='modalEditar')cancelarEdicaoModal();else closeModal(m.id);});
},true);

// eventos de formulario (sem on* inline, compativel com CSP)
['change','input','submit'].forEach(tipo=>{
  document.addEventListener(tipo,e=>{
    const fn=e.target.dataset&&e.target.dataset['on'+tipo];
    if(fn&&typeof window[fn]==='function') window[fn](e);
  });
});
