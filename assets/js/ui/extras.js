(function(){document.addEventListener("click",function(e){var a=e.target.closest("[data-product-id]");if(!a)return;e.preventDefault();var pid=a.getAttribute("data-product-id");if(pid)parent.postMessage({type:"ecto-artifact-link-click",productId:pid},"*")})})();
(function(){document.addEventListener("click",function(e){var a=e.target.closest("[data-product-id]");if(!a)return;e.preventDefault();var pid=a.getAttribute("data-product-id");if(pid)parent.postMessage({type:"ecto-artifact-link-click",productId:pid},"*")})})();

if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));}
let deferredPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;});
async function instalarPWA(){if(deferredPrompt){deferredPrompt.prompt();await deferredPrompt.userChoice;deferredPrompt=null;}else{alert('No Chrome: menu ⋮ > Instalar app / Adicionar à tela inicial');}}


let _editHome=null;
function abrirModalEdicao(formId,titleId){
  const form=document.getElementById(formId), title=document.getElementById(titleId);
  if(!form||!title) return;
  if(!_editHome){
    _editHome={formId:formId,titleId:titleId,parent:form.parentNode,next:form.nextSibling};
    const body=document.getElementById('modalEditarBody');
    body.appendChild(title); body.appendChild(form);
  }
  document.getElementById('modalEditar').classList.add('show');
  document.body.style.overflow='hidden';
}
function fecharModalEdicao(){
  const m=document.getElementById('modalEditar');
  if(m) m.classList.remove('show');
  document.body.style.overflow='';
  if(_editHome){
    const form=document.getElementById(_editHome.formId), title=document.getElementById(_editHome.titleId);
    _editHome.parent.insertBefore(title,_editHome.next);
    _editHome.parent.insertBefore(form,_editHome.next);
    _editHome=null;
  }
}
function cancelarEdicaoModal(){
  if(state.editingType==='receita') cancelarEdicaoReceita();
  else if(state.editingType==='despesa') cancelarEdicaoDespesa();
  else fecharModalEdicao();
}
document.addEventListener('keydown',function(e){var m=document.getElementById('modalEditar');if(e.key==='Escape'&&m&&m.classList.contains('show'))cancelarEdicaoModal();});


function linhaDetalhe(nome,valor,extra){
  return '<div style="display:flex;justify-content:space-between;gap:1rem;padding:.65rem 0;border-bottom:1px solid var(--border,#e5e7eb)"><span>'+nome+(extra?' <small style="color:var(--text-muted)">'+extra+'</small>':'')+'</span><strong>'+formatarMoeda(valor)+'</strong></div>';
}
function abrirDetalheDash(tipo){
  const dados=getDadosMesAtual(), totais=calcularTotaisMes(dados);
  let titulo='', html='';
  if(tipo==='caixinhas'){
    const base=baseMetasValor();
    const baseTxt=(state.config.baseMetas==='total'?'💰 Saldo Total':'🚗 Lucro Uber/99')+' · '+formatarMoeda(base)
      +' · '+(state.config.viradaMes!=='reset'?'acumulando mês a mês':'reseta todo mês');
    if(state.config.modoMetas==='objetivo'){
      const obj=state.config.objetivo||{nome:'',valor:0};
      titulo='🎯 '+(obj.nome||'Objetivo');
      if(!obj.nome||!(obj.valor>0)){ html='<p>Nenhum objetivo configurado.</p>'; }
      else{
        const pct=Math.min(100,base/obj.valor*100), falta=Math.max(0,obj.valor-base);
        html='<p style="color:var(--text-muted);margin-bottom:1rem">Base: '+baseTxt+'</p>'
          +'<div style="text-align:center;margin-bottom:1rem"><div style="font-size:2.2rem;font-weight:800">'+pct.toFixed(1)+'%</div>'
          +'<div style="color:var(--text-muted)">concluído do valor total</div></div>'
          +'<div class="progress-bar" style="margin-bottom:1rem"><div class="progress-fill" style="width:'+pct+'%"></div></div>'
          +linhaDetalhe('Já juntou',Math.min(base,obj.valor))
          +linhaDetalhe('Valor total do objetivo',obj.valor)
          +(falta>0?linhaDetalhe('Falta',falta):'<p style="margin-top:.75rem">🎉 Objetivo atingido!</p>');
      }
    } else {
      titulo='Caixinhas';
      html='<p style="color:var(--text-muted);margin-bottom:1rem">Base: '+baseTxt+'</p>';
      const cxs=calcularCaixinhas(base).filter(c=>c.nome&&c.nome.trim());
      html+=cxs.length?cxs.map(c=>
        '<div style="margin-bottom:1rem">'
        +'<div style="display:flex;justify-content:space-between;gap:1rem;margin-bottom:.35rem"><span>'+c.nome+' <small style="color:var(--text-muted)">'+c.percentual+'% da divisão'+(c.ajustado?' · ajustada':'')+'</small></span><strong>'+formatarMoeda(c.valor)+'</strong></div>'
        +'<div class="progress-bar"><div class="progress-fill" style="width:'+Math.min(100,c.percentual)+'%"></div></div></div>'
      ).join('')+linhaDetalhe('Total',cxs.reduce((s,c)=>s+c.valor,0))
      :'<p>Nenhuma caixinha configurada.</p>';
    }
  } else if(tipo==='ganhos'){
    titulo='Ganhos por categoria';
    const tipos=['Uber','99','Salário','Extra'];
    const linhas=tipos.map(t=>[t,dados.receitas.filter(r=>r.tipo===t).reduce((s,r)=>s+r.valor,0)]).filter(x=>x[1]>0);
    html=linhas.length?linhas.map(x=>linhaDetalhe(x[0],x[1])).join('')+linhaDetalhe('Total receitas',totais.totalReceitas):'<p>Sem ganhos no mês.</p>';
  } else {
    titulo='Despesas por categoria';
    const cats={};
    dados.despesas.forEach(d=>{const c=d.categoria||'Outros';cats[c]=(cats[c]||0)+d.valor;});
    const linhas=Object.entries(cats).sort((a,b)=>b[1]-a[1]);
    const pct=v=>totais.totalDespesas>0?Math.round(v/totais.totalDespesas*100)+'% do total':'';
    html=linhas.length
      ? '<div style="font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--text-muted);margin-bottom:.25rem">Por categoria</div>'
        +linhas.map(x=>linhaDetalhe(x[0],x[1],pct(x[1]))).join('')
        +'<div style="font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--text-muted);margin:1rem 0 .25rem">Resumo</div>'
        +linhaDetalhe('🚗 De corrida',totais.despesasCorrida,'desconta do ganho Uber/99')
        +linhaDetalhe('🏠 Pessoais',totais.totalDespesas-totais.despesasCorrida)
        +'<div style="display:flex;justify-content:space-between;gap:1rem;padding:.75rem 0 0;margin-top:.25rem;border-top:2px solid var(--border,#e5e7eb);font-size:1.05rem"><span><strong>Total de despesas</strong></span><strong>'+formatarMoeda(totais.totalDespesas)+'</strong></div>'
      : '<p>Sem despesas no mês.</p>';
  }
  document.getElementById('detalheDashTitulo').textContent=titulo;
  document.getElementById('detalheDashBody').innerHTML=html;
  openModal('modalDetalheDash');
}


function renderProgressoDash(){
  const card=document.getElementById('cardProgressoMetas'), body=document.getElementById('progressoMetasBody');
  if(!card||!body) return;
  const base=baseMetasValor();
  const linha=(nome,valor,pct,extra)=>`
    <div style="margin-bottom:1rem">
      <div style="display:flex;justify-content:space-between;gap:1rem;margin-bottom:.35rem">
        <span>${nome} <small style="color:var(--text-muted)">${extra||''}</small></span>
        <strong>${formatarMoeda(valor)}</strong>
      </div>
      <div class="progress-bar"><div class="progress-fill" style="width:${Math.min(100,Math.max(0,pct))}%"></div></div>
    </div>`;
  if(state.config.modoMetas==='objetivo'){
    const obj=state.config.objetivo||{nome:'',valor:0};
    if(!obj.nome||!(obj.valor>0)){card.style.display='none';return;}
    const pct=Math.min(100,base/obj.valor*100);
    document.getElementById('progressoMetasTitulo').textContent='Progresso do Objetivo';
    body.innerHTML=linha('🎯 '+obj.nome,Math.min(base,obj.valor),pct,pct.toFixed(1)+'% de '+formatarMoeda(obj.valor));
    card.style.display='block'; return;
  }
  const cxs=calcularCaixinhas(base).filter(c=>c.nome&&c.nome.trim());
  if(!cxs.length){card.style.display='none';return;}
  document.getElementById('progressoMetasTitulo').textContent='Progresso das Caixinhas';
  body.innerHTML=cxs.map(c=>linha(c.nome,c.valor,c.percentual,c.percentual+'%'+(c.ajustado?' · ajustada':''))).join('');
  card.style.display='block';
}
