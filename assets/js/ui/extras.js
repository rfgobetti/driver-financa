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
      if(!obj.nome||!(obj.valor>0)){ html='<p>Sem caixinhas definidas.</p>'; }
      else{
        const guardado=objetivoGuardado(); const pct=Math.min(100,guardado/obj.valor*100), falta=Math.max(0,obj.valor-guardado);
        html='<p style="color:var(--text-muted);margin-bottom:1rem">Base: '+baseTxt+'</p>'
          +'<div style="text-align:center;margin-bottom:1rem"><div style="font-size:2.2rem;font-weight:800">'+pct.toFixed(1)+'%</div>'
          +'<div style="color:var(--text-muted)">concluído do valor total</div></div>'
          +'<div class="progress-bar" style="margin-bottom:1rem"><div class="progress-fill" style="width:'+pct+'%"></div></div>'
          +linhaDetalhe('Já juntou',Math.min(guardado,obj.valor))
          +linhaDetalhe('Valor total do objetivo',obj.valor)
          +(falta>0?linhaDetalhe('Falta',falta):'<p style="margin-top:.75rem">🎉 Objetivo atingido!</p>');
      }
    } else {
      titulo='Metas';
      html='<p style="color:var(--text-muted);margin-bottom:1rem">Base: '+baseTxt+'</p>';
      const cxs=calcularCaixinhas(base).filter(c=>c.nome&&c.nome.trim());
      if(!cxs.length) html+='<p>Sem caixinhas definidas.</p>';
      html+=cxs.length?cxs.map(c=>
        '<div style="margin-bottom:1rem">'
        +'<div style="display:flex;justify-content:space-between;gap:1rem;margin-bottom:.35rem"><span>'+c.nome+' <small style="color:var(--text-muted)">'+(c.alvo>0?Math.min(100,c.valor/c.alvo*100).toFixed(0)+'% do alvo de '+formatarMoeda(c.alvo):'guardado')+'</small></span><strong>'+formatarMoeda(c.valor)+'</strong></div>'
        +'<div class="progress-bar"><div class="progress-fill" style="width:'+(c.alvo>0?Math.min(100,c.valor/c.alvo*100):0)+'%"></div></div></div>'
      ).join('')+linhaDetalhe('Total',cxs.reduce((s,c)=>s+c.valor,0))
      :'<p>Nenhuma caixinha configurada.</p>';
    }
  } else if(tipo==='corridas'){
    titulo='Corridas do mês';
    const uber=dados.receitas.filter(r=>r.tipo==='Uber').reduce((s,r)=>s+r.valor,0);
    const n99=dados.receitas.filter(r=>r.tipo==='99').reduce((s,r)=>s+r.valor,0);
    html=linhaDetalhe('Uber',uber)+linhaDetalhe('99',n99)
      +linhaDetalhe('Bruto Uber/99',totais.ganhosApp)
      +linhaDetalhe('− Despesas de corrida',totais.despesasCorrida)
      +'<div style="display:flex;justify-content:space-between;gap:1rem;padding:.75rem 0 0;margin-top:.25rem;border-top:2px solid var(--border,#e5e7eb);font-size:1.05rem"><span><strong>Líquido das corridas</strong></span><strong>'+formatarMoeda(totais.ganhoLiquidoCorridas)+'</strong></div>';
  } else if(tipo==='extras'){
    titulo='Receitas Extras';
    const sal=dados.receitas.filter(r=>r.tipo==='Salário').reduce((s,r)=>s+r.valor,0);
    const out=dados.receitas.filter(r=>r.tipo==='Extra').reduce((s,r)=>s+r.valor,0);
    html=linhaDetalhe('Salário',sal)+linhaDetalhe('Outros (Extra)',out)
      +'<div style="display:flex;justify-content:space-between;gap:1rem;padding:.75rem 0 0;margin-top:.25rem;border-top:2px solid var(--border,#e5e7eb);font-size:1.05rem"><span><strong>Total (Salário + Outros)</strong></span><strong>'+formatarMoeda(totais.receitasExtras)+'</strong></div>';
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
      if(!cxs.length) html+='<p>Sem caixinhas definidas.</p>';
  if(!cxs.length){card.style.display='none';return;}
  document.getElementById('progressoMetasTitulo').textContent='Progresso das Caixinhas';
  body.innerHTML=cxs.map(c=>linha(c.nome,c.valor,c.alvo>0?Math.min(100,c.valor/c.alvo*100):0,c.alvo>0?Math.min(100,c.valor/c.alvo*100).toFixed(0)+'% do alvo':'guardado')).join('');
  card.style.display='block';
}

// v31: detalhes do dashboard elegantes
function detalheLinha(icone,nome,valor,total,cor,extra){
 const pct=total>0?Math.min(100,valor/total*100):0;
 return '<div style="padding:.7rem 0;border-bottom:1px solid var(--border)">'
  +'<div style="display:flex;justify-content:space-between;align-items:baseline;gap:1rem">'
  +'<span style="display:flex;align-items:center;gap:.55rem"><span style="width:2rem;height:2rem;border-radius:.6rem;background:'+cor+'22;display:inline-flex;align-items:center;justify-content:center;font-size:1rem">'+icone+'</span>'
  +'<span><strong>'+nome+'</strong>'+(extra?'<br><small style="color:var(--text-muted)">'+extra+'</small>':'')+'</span></span>'
  +'<span style="text-align:right"><strong>'+formatarMoeda(valor)+'</strong>'
  +(total>0?'<br><small style="color:var(--text-muted)">'+pct.toFixed(pct%1?1:0)+'%</small>':'')+'</span></div>'
  +(total>0?'<div style="height:6px;background:var(--bg-secondary,#f3f4f6);border-radius:99px;margin-top:.5rem;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:'+cor+';border-radius:99px"></div></div>':'')
  +'</div>';
}
function detalheTotal(rotulo,valor,cor){
 return '<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-top:1rem;padding:1rem;border-radius:.9rem;background:'+cor+'18">'
  +'<strong>'+rotulo+'</strong><strong style="font-size:1.25rem;color:'+cor+'">'+formatarMoeda(valor)+'</strong></div>';
}
function abrirDetalheDash(tipo){
 const dados=getDadosMesAtual(),totais=calcularTotaisMes(dados);
 let titulo='',html='';
 const somaRec=t=>dados.receitas.filter(r=>r.tipo===t).reduce((s,r)=>s+r.valor,0);
 if(tipo==='ganhos'){
  titulo='💰 Receitas do mês';
  const linhas=[['🚗','Uber',somaRec('Uber'),'#7c3aed'],['🟡','99',somaRec('99'),'#f59e0b'],
   ['💼','Salário',somaRec('Salário'),'#2563eb'],['✨','Extra',somaRec('Extra'),'#10b981'],['📦','Entregas',somaRec('Entregas'),'#06b6d4'],['🤝','Corrida Particular',somaRec('Corrida Particular'),'#ec4899']].filter(x=>x[2]>0);
  html=linhas.length?linhas.map(x=>detalheLinha(x[0],x[1],x[2],totais.totalReceitas,x[3])).join('')
   +detalheTotal('Total de receitas',totais.totalReceitas,'#7c3aed'):'<p style="color:var(--text-muted)">Sem receitas no mês.</p>';
 }else if(tipo==='corridas'){
  titulo='🚗 Faturamento do Motorista';
  html=detalheLinha('🚗','Uber',somaRec('Uber'),totais.ganhosApp,'#7c3aed')
   +detalheLinha('🟡','99',somaRec('99'),totais.ganhosApp,'#f59e0b')
   +(somaRec('Entregas')>0?detalheLinha('📦','Entregas',somaRec('Entregas'),totais.ganhosApp,'#06b6d4'):'')
   +(somaRec('Corrida Particular')>0?detalheLinha('🤝','Corrida Particular',somaRec('Corrida Particular'),totais.ganhosApp,'#ec4899'):'')
   +detalheLinha('⛽','Despesas de corrida',totais.despesasCorrida,totais.ganhosApp,'#ef4444','desconta do bruto Uber/99')
   +detalheTotal('Líquido das corridas',totais.ganhoLiquidoCorridas,'#10b981');
 }else if(tipo==='extras'){
  titulo='✨ Receitas Extras';
  html=detalheLinha('💼','Salário',somaRec('Salário'),totais.receitasExtras,'#2563eb')
   +detalheLinha('✨','Outros',somaRec('Extra'),totais.receitasExtras,'#10b981')
   +detalheTotal('Total (Salário + Outros)',totais.receitasExtras,'#7c3aed');
 }else if(tipo==='caixinhas'){
  titulo='🗂️ Caixinhas';
  const cxs=state.config.caixinhas||[],total=totalGuardado();
  html=cxs.length?cxs.map(c=>detalheLinha('🗂️',escapeHtml(c.nome),saldoCaixinha(c),total,'#7c3aed',
    c.alvo>0?'alvo '+formatarMoeda(c.alvo):'')).join('')
   +detalheTotal('Total guardado',total,'#7c3aed'):'<p style="color:var(--text-muted)">Sem caixinhas.</p>';
 }else{
  titulo='🧾 Despesas do mês';
  const reais=dados.despesas.filter(d=>!d.pagoComCaixinha);
  const cats={};reais.forEach(d=>{const c=d.categoria||'Outros';cats[c]=(cats[c]||0)+d.valor;});
  const icones={'Combustível':'⛽','Manutenção':'🔧','Alimentação':'🍔','Outros':'📦','Moradia':'🏠','Lazer':'🎬','Saúde':'💊','Transporte':'🚌'};
  const cores=['#ef4444','#f59e0b','#7c3aed','#2563eb','#10b981','#ec4899'];
  const linhas=Object.entries(cats).sort((a,b)=>b[1]-a[1]);
  html=(linhas.length?linhas.map((x,i)=>detalheLinha(icones[x[0]]||'🧾',escapeHtml(x[0]),x[1],totais.totalDespesas,cores[i%cores.length])).join('')
   :'<p style="color:var(--text-muted)">Sem despesas no mês.</p>')
   +'<div style="margin-top:1rem;font-size:.8rem;font-weight:700;text-transform:uppercase;letter-spacing:.05em;color:var(--text-muted)">Resumo</div>'
   +detalheLinha('🚗','De corrida',totais.despesasCorrida,totais.totalDespesas,'#f59e0b','desconta do ganho Uber/99')
   +detalheLinha('🏠','Pessoais',Math.max(0,totais.totalDespesas-totais.despesasCorrida),totais.totalDespesas,'#2563eb')
   +detalheTotal('Total de despesas',totais.totalDespesas,'#ef4444');
 }
 document.getElementById('detalheDashTitulo').textContent=titulo;
 document.getElementById('detalheDashBody').innerHTML=html;
 openModal('modalDetalheDash');
}
