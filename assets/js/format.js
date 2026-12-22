function escapeHtml(v){return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
// ====== UTILS ======
function formatarMoeda(valor) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(valor || 0);
}

function formatarData(data) {
  if (!data) return '-';
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano}`;
}

function toggleTheme() {
  const html = document.documentElement;
  const current = html.getAttribute('data-theme');
  const newTheme = current === 'dark' ? 'light' : 'dark';
  html.setAttribute('data-theme', newTheme);
  localStorage.setItem('theme', newTheme); atualizarIconeTema();
}

// Fechar modais ao clicar fora
document.querySelectorAll('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      overlay.classList.remove('show');
    }
  });
});

// Fechar FAB ao clicar fora
document.addEventListener('click', (e) => {
  if (!e.target.closest('.fab-container') && state.fabOpen) {
    toggleFab();
  }
});

function formatarCompacto(v){
 const s=v<0?'-':'',a=Math.abs(v);
 if(a>=1000)return s+'R$ '+(a/1000).toFixed(1).replace('.',',').replace(',0','')+'k';
 return formatarMoeda(v);
}

function atualizarIconeTema(){
 const dark=document.documentElement.getAttribute('data-theme')==='dark';
 const el=document.getElementById('themeIcon');
 if(el)el.innerHTML=dark
   ?'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4" fill="#fbbf24" stroke="#fbbf24"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>'
   :'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" fill="rgba(255,255,255,.25)"/></svg>';
 const btn=document.querySelector('[data-action="toggleTheme"]');
 if(btn){btn.title=dark?'Alternar para tema claro':'Alternar para tema escuro';
  btn.setAttribute('aria-label',btn.title);}
}
atualizarIconeTema();
