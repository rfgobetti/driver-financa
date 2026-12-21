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

function linhaCaixinhaConfig(nome='',percentual=''){
  const div=document.createElement('div');
  div.className='caixinha-config-row';
  div.style.cssText='display:flex;gap:.5rem;align-items:end;margin-bottom:.75rem';
  div.innerHTML=`<div class="form-group" style="flex:2;margin:0"><label class="form-label">Nome</label><input type="text" class="form-input cx-nome" placeholder="Ex: Manutenção" value="${nome.replace(/"/g,'&quot;')}"></div>
  <div class="form-group" style="flex:1;margin:0"><label class="form-label">%</label><input type="number" class="form-input cx-percent" min="0" max="100" step="0.1" value="${percentual}" oninput="atualizarTotalConfig()"></div>
  <button type="button" class="btn btn-secondary" title="Remover caixinha" onclick="this.parentElement.remove();atualizarTotalConfig()">🗑️</button>`;
  return div;
}
function adicionarCaixinhaConfig(nome='',percentual=''){
  document.getElementById('listaCaixinhasConfig').appendChild(linhaCaixinhaConfig(nome,percentual));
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
  atuais.forEach(c=>adicionarCaixinhaConfig(c.nome,c.percentual));
  atualizarTotalConfig();
  const modo=state.config.modoMetas||'caixinhas';
  document.querySelectorAll('input[name="modoMetas"]').forEach(r=>r.checked=r.value===modo);
  document.querySelectorAll('input[name="viradaMes"]').forEach(r=>r.checked=r.value===(state.config.viradaMes||'continuar'));
  document.getElementById('objetivoNome').value=(state.config.objetivo||{}).nome||'';
  document.getElementById('objetivoValor').value=(state.config.objetivo||{}).valor||'';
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

function showToast(title, message) {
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

