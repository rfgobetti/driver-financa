
// ====== META MENSAL COM CALENDARIO ======
function metaMensalAtual(){
  const hoje=new Date(), mes=hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0');
  state.config.metasMensais=state.config.metasMensais||{};
  if(!state.config.metasMensais[mes]) state.config.metasMensais[mes]={valor:0,base:'lucro',dias:[],definida:false};
  return {mes,cfg:state.config.metasMensais[mes],hoje};
}
function metaMensalFeito(base){
  const t=calcularTotaisMes(getDadosMesAtual());
  return base==='faturamento'?t.ganhosApp:base==='total'?t.saldoTotal:t.ganhoLiquidoCorridas;
}
function metaMensalResumo(){
  const {cfg,hoje}=metaMensalAtual();
  const feito=metaMensalFeito(cfg.base);
  const restantes=cfg.dias.filter(d=>d>=hoje.getDate()).length;
  const falta=Math.max(0,cfg.valor-feito);
  const porDia=restantes>0?falta/restantes:0;
  const pct=cfg.valor>0?Math.min(100,feito/cfg.valor*100):0;
  return {cfg,feito,restantes,falta,porDia,pct};
}
function renderMetaMensal(){
  const el=document.getElementById('metaMensalCard'); if(!el) return;
  const {mes,cfg,hoje}=metaMensalAtual();
  const ano=hoje.getFullYear(), m=hoje.getMonth();
  const diasNoMes=new Date(ano,m+1,0).getDate();
  const primeiroDia=new Date(ano,m,1).getDay();
  const r=metaMensalResumo();
  let cal='';
  ['D','S','T','Q','Q','S','S'].forEach(d=>cal+='<div class="cal-semana">'+d+'</div>');
  for(let i=0;i<primeiroDia;i++) cal+='<div></div>';
  for(let d=1;d<=diasNoMes;d++){
    const sel=cfg.dias.includes(d), passado=d<hoje.getDate(), hojeDia=d===hoje.getDate();
    cal+='<button type="button" class="cal-dia'+(sel?' sel':'')+(passado?' passado':'')+(hojeDia?' hoje':'')+'" data-action="toggleDiaMeta" data-arg="'+d+'" aria-pressed="'+sel+'" aria-label="Dia '+d+'">'+d+'</button>';
  }
  const baseLbl={faturamento:'Faturamento Uber/99',lucro:'Lucro Uber/99',total:'Saldo Total'}[cfg.base];
  const mesesAnt=Object.keys(state.config.metasMensais).filter(k=>k<mes&&state.config.metasMensais[k].definida).sort();
  const ant=mesesAnt.length?state.config.metasMensais[mesesAnt[mesesAnt.length-1]]:null;
  const banner=(!cfg.definida&&ant)?'<div style="background:var(--bg-secondary,#f3f4f6);border-radius:.8rem;padding:1rem;margin-bottom:1rem">Novo mês! Manter a meta anterior de <strong>'+formatarMoeda(ant.valor)+'</strong> ('+({faturamento:'Faturamento',lucro:'Lucro',total:'Saldo Total'}[ant.base])+') com os mesmos dias da semana, ou definir uma nova?<div style="display:flex;gap:.5rem;margin-top:.75rem;flex-wrap:wrap"><button type="button" class="btn btn-primary" data-action="manterMetaAnterior">Manter a mesma</button><button type="button" class="btn btn-secondary" data-action="novaMetaMensal">Definir nova</button></div></div>':'';
  const nomeMes=hoje.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});
  el.innerHTML='<button type="button" data-action="toggleMetaExpandida" aria-expanded="'+(!!window._metaExpandida)+'" style="display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:none;padding:0;cursor:pointer;color:inherit;text-align:left"><h3 style="margin:0">📅 Meta do mês</h3><span style="color:var(--text-muted);font-size:.9rem">'+(window._metaExpandida?'▲ recolher':'▼ toque p/ expandir')+'</span></button>'+banner
   +(window._metaExpandida?'<div style="margin-top:1rem"><p style="color:var(--text-muted);margin-bottom:1rem">Marque os dias que vai trabalhar e quanto quer fazer. O app divide pelos dias restantes e recalcula conforme você lança.</p>'
   +'<div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem">'
   +'<label>Valor da meta (R$)<br><input type="number" min="0" step="0.01" class="form-input" id="metaMensalValor" value="'+(cfg.valor||'')+'" "></label>'
   +'<label>Base<br><select class="form-select" id="metaMensalBase">'
   +['faturamento','lucro','total'].map(b=>'<option value="'+b+'"'+(cfg.base===b?' selected':'')+'>'+({faturamento:'Faturamento Uber/99',lucro:'Lucro Uber/99',total:'Saldo Total'}[b])+'</option>').join('')
   +'</select></label>'
   +'<button type="button" class="btn btn-primary" data-action="salvarMetaMensal" style="align-self:flex-end">Salvar meta</button></div>'
   +'<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:.75rem">'
   +'<button type="button" class="btn '+(cfg.dias.length===diasNoMes?'btn-primary':'btn-secondary')+'" data-action="presetDiasMeta" data-arg="todos">'+(cfg.dias.length===diasNoMes?'✓ '+nomeMes+' selecionado':'Mês todo')+'</button>'
   +'<button type="button" class="btn btn-secondary" data-action="presetDiasMeta" data-arg="limpar">Limpar</button></div>'
   +'<div style="text-transform:capitalize;font-weight:700;margin-bottom:.5rem">'+nomeMes+'</div><div class="cal-grid">'+cal+'</div></div>':'')
   +(cfg.valor>0?'<div style="margin-top:1rem"><strong>'+formatarMoeda(r.feito)+'</strong> de '+formatarMoeda(cfg.valor)+' ('+r.pct.toFixed(1)+'%) · '+baseLbl+'<br>'
     +(r.falta<=0?'🎉 Meta atingida! Passou '+formatarMoeda(r.feito-cfg.valor)+'.'
       :'Faltam <strong>'+formatarMoeda(r.falta)+'</strong> em <strong>'+r.restantes+' dia(s)</strong> marcado(s)'+(r.restantes?' → <strong>'+formatarMoeda(r.porDia)+' por dia</strong>':' — marque dias restantes pra dividir')+'.')
     +'<div style="height:10px;background:var(--bg-secondary,#f3f4f6);border-radius:99px;margin-top:.5rem"><div style="height:100%;width:'+r.pct+'%;background:var(--primary,#7c3aed);border-radius:99px"></div></div></div>':'');
  renderMetaMensalDash();
}
function renderMetaMensalDash(){
  const el=document.getElementById('metaMensalDash'); if(!el) return;
  const r=metaMensalResumo();
  const sub=document.getElementById('metasCardSub');
  if(sub){
    const temCx=(state.config.caixinhas||[]).some(c=>c.nome&&c.nome.trim());
    const obj=state.config.objetivo||{};
    let txt=state.config.modoMetas==='objetivo'&&obj.nome?('🎯 '+obj.nome):temCx?'Caixinhas definidas':'Sem caixinhas definidas';
    sub.textContent=txt;
  }
  if(!(r.cfg.valor>0)){ el.style.display='none'; return; }
  el.style.display='';
  el.innerHTML='<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem"><strong>📅 Meta do mês</strong><span>'+formatarMoeda(r.feito)+' / '+formatarMoeda(r.cfg.valor)+' ('+r.pct.toFixed(1)+'%)</span></div>'
   +'<div style="margin-top:.4rem;color:var(--text-muted)">'+(r.falta<=0?'🎉 Meta atingida!':'Faltam '+formatarMoeda(r.falta)+' em '+r.restantes+' dia(s) → <strong style="color:inherit">'+formatarMoeda(r.porDia)+' por dia</strong>')+'</div>'
   +'<div style="height:10px;background:var(--bg-secondary,#f3f4f6);border-radius:99px;margin-top:.5rem"><div style="height:100%;width:'+r.pct+'%;background:var(--primary,#7c3aed);border-radius:99px"></div></div>';
}
function toggleDiaMeta(d){
  const {cfg}=metaMensalAtual(); d=Number(d);
  cfg.dias=cfg.dias.includes(d)?cfg.dias.filter(x=>x!==d):[...cfg.dias,d].sort((a,b)=>a-b);
  salvarDados(); renderMetaMensal();
}
function presetDiasMeta(tipo){
  const {cfg,hoje}=metaMensalAtual();
  const diasNoMes=new Date(hoje.getFullYear(),hoje.getMonth()+1,0).getDate();
  if(tipo==='limpar'){ cfg.dias=[]; }
  else if(tipo==='todos'&&cfg.dias.length===diasNoMes){ cfg.dias=[]; }
  else{ cfg.dias=[]; for(let d=1;d<=diasNoMes;d++) cfg.dias.push(d); }
  salvarDados(); renderMetaMensal();
}
function salvarMetaMensal(){
  const {cfg}=metaMensalAtual();
  cfg.valor=parseFloat(document.getElementById('metaMensalValor').value)||0;
  cfg.base=document.getElementById('metaMensalBase').value; cfg.definida=true;
  salvarDados(); renderMetaMensal(); showToast('Meta do mês','Meta salva.');
}

function manterMetaAnterior(){
  const {mes,cfg,hoje}=metaMensalAtual();
  const mesesAnt=Object.keys(state.config.metasMensais).filter(k=>k<mes&&state.config.metasMensais[k].definida).sort();
  if(!mesesAnt.length) return;
  const antMes=mesesAnt[mesesAnt.length-1], ant=state.config.metasMensais[antMes];
  const [aA,aM]=antMes.split('-').map(Number);
  const diasSemana=new Set(ant.dias.map(d=>new Date(aA,aM-1,d).getDay()));
  cfg.valor=ant.valor; cfg.base=ant.base; cfg.definida=true; cfg.dias=[];
  const diasNoMes=new Date(hoje.getFullYear(),hoje.getMonth()+1,0).getDate();
  for(let d=1;d<=diasNoMes;d++) if(diasSemana.has(new Date(hoje.getFullYear(),hoje.getMonth(),d).getDay())) cfg.dias.push(d);
  salvarDados(); renderMetaMensal(); showToast('Meta do mês','Meta anterior mantida neste mês.');
}
function novaMetaMensal(){
  const {cfg}=metaMensalAtual();
  cfg.valor=0; cfg.dias=[]; cfg.definida=true;
  salvarDados(); renderMetaMensal();
}

// ====== OBJETIVOS MULTIPLOS ======
let editandoObjetivoId=null;
function objetivosLista(){
  state.config.objetivos=state.config.objetivos||[];
  const legado=state.config.objetivo||{};
  if(!state.config.objetivos.length&&legado.nome&&legado.valor>0&&!state.config.objetivoMigrado){
    const hoje=new Date();
    state.config.objetivos.push({id:Date.now(),nome:legado.nome,valor:legado.valor,valorManual:legado.valorManual||0,criadoEm:hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0')});
    state.config.objetivoMigrado=true; salvarDados();
  }
  return state.config.objetivos;
}
function poolObjetivo(criadoEm){
  const hoje=new Date(), atual=hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0');
  const baseDe=m=>{const t=calcularTotaisMes(getDadosMes(m));return state.config.baseMetas==='total'?t.saldoTotal:t.ganhoLiquidoCorridas;};
  if((state.config.viradaObjetivos||state.config.viradaMes)==='reset') return Math.max(0,baseDe(atual));
  const meses=new Set();
  [...state.receitas,...state.despesas].forEach(x=>{const m=(x.data||'').slice(0,7);if(m&&m>=criadoEm&&m<=atual)meses.add(m);});
  let soma=0; meses.forEach(m=>soma+=baseDe(m));
  return Math.max(0,soma);
}
function guardadoObjetivo(obj,idx){
  if((state.config.distribuicaoObjetivos||state.config.distribuicao)==='manual') return obj.valorManual||0;
  const anteriores=objetivosLista().slice(0,idx).reduce((s,o)=>s+o.valor,0);
  return Math.max(0,Math.min(obj.valor,poolObjetivo(obj.criadoEm)-anteriores));
}
function renderObjetivos(){
  const el=document.getElementById('objetivosCard'); if(!el) return;
  const lista=objetivosLista();
  const hist=state.config.historicoObjetivos||[];
  let html='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem"><h3>🎯 Objetivos</h3><button type="button" class="btn btn-secondary" data-action="toggleConfigObjetivos" title="Configuração dos objetivos">⚙️</button></div>'
   +'<div id="configObjetivos" style="display:none;margin:1rem 0"><p style="color:var(--text-muted);margin-bottom:.5rem">Na virada do mês:</p><div style="display:flex;gap:.5rem;flex-wrap:wrap">'
   +'<button type="button" class="btn '+(((state.config.viradaObjetivos||state.config.viradaMes)!=='reset')?'btn-primary':'btn-secondary')+'" data-action="setViradaObjetivos" data-arg="continuar">➕ Continua pro mês seguinte</button>'
   +'<button type="button" class="btn '+(((state.config.viradaObjetivos||state.config.viradaMes)==='reset')?'btn-primary':'btn-secondary')+'" data-action="setViradaObjetivos" data-arg="reset">🔄 Reseta</button></div></div>'
   +'<p style="color:var(--text-muted);margin-bottom:1rem">Na ordem de prioridade: o automático enche o primeiro, depois o próximo. Conta só do mês em que foi criado'+(((state.config.viradaObjetivos||state.config.viradaMes)==='reset')?' e reseta todo mês':' e acumula até concluir')+'.</p>'
      +'<div style="display:flex;gap:.75rem;flex-wrap:wrap;margin-bottom:1rem">'
   +'<label>Nome<br><input class="form-input" id="objNome" placeholder="Ex: Notebook"></label>'
   +'<label>Valor alvo (R$)<br><input type="number" min="0" step="0.01" class="form-input" id="objValor"></label>'
   +'<label>Já guardado manual (R$)<br><input type="number" min="0" step="0.01" class="form-input" id="objManual"></label>'
   +'<button type="button" class="btn btn-primary" data-action="salvarObjetivo" style="align-self:flex-end">'+(editandoObjetivoId?'Salvar edição':'+ Adicionar objetivo')+'</button>'
   +(editandoObjetivoId?'<button type="button" class="btn btn-secondary" data-action="cancelarEdicaoObjetivo" style="align-self:flex-end">Cancelar</button>':'')
   +'</div>';
  html+=lista.length?lista.map((o,i)=>{
    const g=guardadoObjetivo(o,i), pct=o.valor>0?Math.min(100,g/o.valor*100):0, atingido=g>=o.valor;
    return '<div style="border:1px solid var(--border);border-radius:.8rem;padding:1rem;margin-bottom:.75rem">'
     +'<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem"><strong>'+(i+1)+'. '+escapeHtml(o.nome)+'</strong><span>'+formatarMoeda(g)+' / '+formatarMoeda(o.valor)+' ('+pct.toFixed(1)+'%)</span></div>'
     +'<div style="height:10px;background:var(--bg-secondary,#f3f4f6);border-radius:99px;margin:.5rem 0"><div style="height:100%;width:'+pct+'%;background:var(--primary);border-radius:99px"></div></div>'
     +'<div style="display:flex;gap:.5rem;flex-wrap:wrap">'
     +'<button type="button" class="btn btn-secondary" data-action="editarObjetivo" data-arg="'+o.id+'">✏️ Editar</button>'
     +'<button type="button" class="btn btn-secondary" data-action="excluirObjetivo" data-arg="'+o.id+'">🗑️ Deletar</button>'
     +(((state.config.distribuicaoObjetivos||state.config.distribuicao)==='manual')?'<button type="button" class="btn btn-secondary" data-action="guardarObjetivo" data-arg="'+o.id+'">💰 Guardar dinheiro</button>':'')
     +(atingido?'<button type="button" class="btn btn-primary" data-action="concluirObjetivo" data-arg="'+o.id+'">🎉 Concluir meta</button>':'<span style="color:var(--text-muted);align-self:center">Faltam '+formatarMoeda(o.valor-g)+'</span>')
     +'</div></div>';
  }).join(''):'<p style="color:var(--text-muted)">Nenhum objetivo ainda.</p>';
  if(hist.length) html+='<h4 style="margin:1rem 0 .5rem">🏆 Concluídos</h4>'+hist.map(x=>'<div style="display:flex;justify-content:space-between;padding:.4rem 0;border-bottom:1px solid var(--border)"><span>'+escapeHtml(x.nome)+' · '+formatarMoeda(x.valor)+'</span><span style="color:var(--text-muted)">'+x.dataConclusao+'</span></div>').join('');
  el.innerHTML=html;
}
function salvarObjetivo(){
  const nome=document.getElementById('objNome').value.trim();
  const valor=parseFloat(document.getElementById('objValor').value)||0;
  const valorManual=parseFloat(document.getElementById('objManual').value)||0;
  if(!nome||!(valor>0)){ showToast('Objetivos','Informe nome e valor alvo.'); return; }
  const lista=objetivosLista(), hoje=new Date();
  if(editandoObjetivoId){
    const o=lista.find(x=>x.id===editandoObjetivoId);
    if(o){o.nome=nome;o.valor=valor;o.valorManual=valorManual;}
    editandoObjetivoId=null;
  }else{
    lista.push({id:Date.now(),nome,valor,valorManual,criadoEm:hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0')});
  }
  salvarDados(); renderObjetivos(); atualizarUI();
}
let editarMetaCtx=null;
function editarObjetivo(id){
  const o=objetivosLista().find(x=>x.id===Number(id)); if(!o) return;
  editarMetaCtx={tipo:'objetivo',id:o.id};
  document.getElementById('editarMetaTitulo').textContent='Editar objetivo';
  document.getElementById('emNome').value=o.nome;
  document.getElementById('emValor').value=o.valor;
  document.getElementById('emManual').value=o.valorManual||'';
  document.getElementById('emValorWrap').style.display='';
  document.getElementById('emPercentWrap').style.display='none';document.getElementById('emManualWrap').style.display='';
  openModal('modalEditarMeta');
}
function cancelarEdicaoObjetivo(){ editandoObjetivoId=null; renderObjetivos(); }
function excluirObjetivo(id){
  showConfirm('Deletar objetivo','Tem certeza que quer deletar este objetivo?',()=>{
    state.config.objetivos=objetivosLista().filter(x=>x.id!==Number(id));
    salvarDados(); renderObjetivos(); atualizarUI();
  });
}
function concluirObjetivo(id){
  const lista=objetivosLista(), o=lista.find(x=>x.id===Number(id)); if(!o) return;
  state.config.historicoObjetivos=state.config.historicoObjetivos||[];
  state.config.historicoObjetivos.unshift({nome:o.nome,valor:o.valor,dataConclusao:new Date().toLocaleDateString('pt-BR')});
  state.config.objetivos=lista.filter(x=>x.id!==o.id);
  salvarDados(); renderObjetivos(); atualizarUI();
  festaObjetivo(o.nome);
}
function festaObjetivo(nome){
  const cores=['#7c3aed','#f59e0b','#10b981','#ef4444','#3b82f6','#ec4899'];
  const wrap=document.createElement('div');
  wrap.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:4000;overflow:hidden';
  for(let i=0;i<90;i++){
    const p=document.createElement('div');
    p.style.cssText='position:absolute;top:-12px;left:'+(Math.random()*100)+'%;width:9px;height:14px;background:'+cores[i%cores.length]+';border-radius:2px;animation:confete '+(2.2+Math.random()*1.6)+'s ease-in '+(Math.random()*.5)+'s forwards;transform:rotate('+(Math.random()*360)+'deg)';
    wrap.appendChild(p);
  }
  const msg=document.createElement('div');
  msg.style.cssText='position:fixed;inset:0;display:flex;align-items:center;justify-content:center;z-index:4001;pointer-events:none';
  msg.innerHTML='<div style="background:var(--bg,#fff);color:var(--text,#111);padding:2rem;border-radius:1.2rem;text-align:center;box-shadow:0 20px 60px rgba(0,0,0,.35);animation:popFesta .45s ease"><div style="font-size:3rem">🎉🏆🎉</div><h2 style="margin:.5rem 0">Parabéns por concluir a meta!</h2><p>'+escapeHtml(nome)+' concluído. Você conseguiu!</p></div>';
  document.body.appendChild(wrap); document.body.appendChild(msg);
  setTimeout(()=>{wrap.remove();msg.remove();},4200);
}

// ====== CAIXINHAS (secao propria) ======
let editandoCaixinhaIdx=null, guardarCtx=null;
function distCaixinhas(){ return state.config.distribuicaoCaixinhas||state.config.distribuicao||'automatico'; }
function renderCaixinhas(){
  const el=document.getElementById('caixinhasCard'); if(!el) return;
  const manual=distCaixinhas()==='manual';
  const cxs=calcularCaixinhas(baseMetasValor()).filter(c=>c.nome&&c.nome.trim());
  let html='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem"><h3>🗂️ Caixinhas</h3>'
   +'<button type="button" class="btn btn-secondary" data-action="toggleConfigCaixinhas">⚙️ Configuração</button></div>'
      +'<div style="display:flex;gap:.75rem;flex-wrap:wrap;margin:1rem 0">'
   +'<label>Nome<br><input class="form-input" id="cxNome" placeholder="Ex: Manutenção"></label>'
   +'<label>% (automático)<br><input type="number" min="0" max="100" step="0.1" class="form-input" id="cxPercent"></label>'
   +'<label>R$ inicial (manual)<br><input type="number" min="0" step="0.01" class="form-input" id="cxManual"></label>'
   +'<button type="button" class="btn btn-primary" data-action="salvarCaixinha" style="align-self:flex-end">'+(editandoCaixinhaIdx!==null?'Salvar edição':'+ Adicionar caixinha')+'</button>'
   +(editandoCaixinhaIdx!==null?'<button type="button" class="btn btn-secondary" data-action="cancelarEdicaoCaixinha" style="align-self:flex-end">Cancelar</button>':'')
   +'</div>';
  html+=cxs.length?cxs.map((c,i)=>{
    const idx=(state.config.caixinhas||[]).findIndex(x=>x.nome===c.nome);
    return '<div style="border:1px solid var(--border);border-radius:.8rem;padding:1rem;margin-bottom:.75rem">'
     +'<div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:.5rem"><strong>'+escapeHtml(c.nome)+'</strong><span>'+formatarMoeda(c.valor)+(manual?'':' · '+(c.percentual||0)+'%')+'</span></div>'
     +'<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:.5rem">'
     +(manual?'<button type="button" class="btn btn-primary" data-action="guardarCaixinha" data-arg="'+idx+'">💰 Guardar dinheiro</button>':'')
     +'<button type="button" class="btn btn-secondary" data-action="editarCaixinha" data-arg="'+idx+'">✏️ Editar</button>'
     +'<button type="button" class="btn btn-secondary" data-action="excluirCaixinha" data-arg="'+idx+'">🗑️ Deletar</button>'
     +'</div></div>';
  }).join(''):'<p style="color:var(--text-muted)">Sem caixinhas definidas.</p>';
  el.innerHTML=html;
}
function toggleConfigCaixinhas(){
  const manual=distCaixinhas()==='manual';
  const cxs=calcularCaixinhas(baseMetasValor()).filter(c=>c.nome&&c.nome.trim());
  document.getElementById('configCaixinhasBody').innerHTML=
   '<p style="color:var(--text-muted);margin-bottom:.75rem">Como preencher as caixinhas?</p>'
   +'<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="btn '+(manual?'btn-secondary':'btn-primary')+'" data-action="setDistCaixinhas" data-arg="automatico">🤖 Distribuir automático</button>'
   +'<button type="button" class="btn '+(manual?'btn-primary':'btn-secondary')+'" data-action="setDistCaixinhas" data-arg="manual">✍️ Preencher manual</button></div>'
   +(!manual&&cxs.length?'<p style="color:var(--text-muted);margin-top:1rem">Pré-visualização (saldo do mês): '+cxs.map(c=>escapeHtml(c.nome)+' '+formatarMoeda(c.valor)).join(' · ')+'</p>':'')
   +(manual?'<p style="color:var(--text-muted);margin-top:1rem">No manual, use o botão Guardar dinheiro em cada caixinha.</p>':'');
  openModal('modalConfigCaixinhas');
}
function setDistCaixinhas(v){ state.config.distribuicaoCaixinhas=v; salvarDados(); renderCaixinhas(); atualizarUI(); toggleConfigCaixinhas(); }
function setDistObjetivos(v){ state.config.distribuicaoObjetivos=v; salvarDados(); renderObjetivos(); atualizarUI(); toggleConfigObjetivos(); }
function salvarCaixinha(){
  const nome=document.getElementById('cxNome').value.trim();
  const percentual=parseFloat(document.getElementById('cxPercent').value)||0;
  const valorManual=parseFloat(document.getElementById('cxManual').value)||0;
  if(!nome){ showToast('Caixinhas','Dê um nome à caixinha.'); return; }
  state.config.caixinhas=state.config.caixinhas||[];
  if(editandoCaixinhaIdx!==null){ state.config.caixinhas[editandoCaixinhaIdx]={nome,percentual,valorManual}; editandoCaixinhaIdx=null; }
  else state.config.caixinhas.push({nome,percentual,valorManual});
  salvarDados(); renderCaixinhas(); atualizarUI();
}
function editarCaixinha(idx){
  const c=(state.config.caixinhas||[])[Number(idx)]; if(!c) return;
  editarMetaCtx={tipo:'caixinha',idx:Number(idx)};
  document.getElementById('editarMetaTitulo').textContent='Editar caixinha';
  document.getElementById('emNome').value=c.nome;
  document.getElementById('emPercent').value=c.percentual||'';
  document.getElementById('emManual').value=c.valorManual||'';
  document.getElementById('emValorWrap').style.display='none';
  document.getElementById('emPercentWrap').style.display='';
  openModal('modalEditarMeta');
}
function salvarEditarMeta(){
  const nome=document.getElementById('emNome').value.trim();
  const manual=parseFloat(document.getElementById('emManual').value)||0;
  if(!nome){ showToast('Editar','Dê um nome.'); return; }
  if(editarMetaCtx.tipo==='objetivo'){
    const o=objetivosLista().find(x=>x.id===editarMetaCtx.id);
    const valor=parseFloat(document.getElementById('emValor').value)||0;
    if(!(valor>0)){ showToast('Editar','Informe o valor alvo.'); return; }
    o.nome=nome; o.valor=valor; o.valorManual=manual;
  }else{
    state.config.caixinhas[editarMetaCtx.idx]={nome,percentual:parseFloat(document.getElementById('emPercent').value)||0,valorManual:manual};
  }
  salvarDados(); closeModal('modalEditarMeta'); renderCaixinhas(); renderObjetivos(); atualizarUI();
}
function toggleConfigObjetivos(){
  const manual=(state.config.distribuicaoObjetivos||state.config.distribuicao)==='manual';
  const reset=(state.config.viradaObjetivos||state.config.viradaMes)==='reset';
  document.getElementById('configObjetivosBody').innerHTML=
   '<p style="color:var(--text-muted);margin-bottom:.5rem">Como preencher?</p>'
   +'<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-bottom:1.25rem"><button type="button" class="btn '+(manual?'btn-secondary':'btn-primary')+'" data-action="setDistObjetivos" data-arg="automatico">🤖 Automático (prioridade)</button>'
   +'<button type="button" class="btn '+(manual?'btn-primary':'btn-secondary')+'" data-action="setDistObjetivos" data-arg="manual">✍️ Manual</button></div>'
   +'<p style="color:var(--text-muted);margin-bottom:.5rem">Na virada do mês:</p>'
   +'<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="btn '+(reset?'btn-secondary':'btn-primary')+'" data-action="setViradaObjetivos" data-arg="continuar">➕ Continua pro mês seguinte</button>'
   +'<button type="button" class="btn '+(reset?'btn-primary':'btn-secondary')+'" data-action="setViradaObjetivos" data-arg="reset">🔄 Reseta</button></div>';
  openModal('modalConfigObjetivos');
}
function setViradaObjetivos(v){ state.config.viradaObjetivos=v; salvarDados(); renderObjetivos(); atualizarUI(); toggleConfigObjetivos(); }
function saldoDisponivelGuardar(){
  const base=baseMetasValor();
  const guardado=(state.config.caixinhas||[]).reduce((s,c)=>s+(c.valorManual||0),0)
    +objetivosLista().reduce((s,o)=>s+(o.valorManual||0),0);
  return {base,guardado,disponivel:Math.max(0,base-guardado),
    rotulo:state.config.baseMetas==='total'?'Saldo do mês':'Lucro do mês (Uber/99)'};
}
function mostrarSaldoGuardar(){
  const s=saldoDisponivelGuardar();
  document.getElementById('guardarSaldo').textContent=s.rotulo+': '+formatarMoeda(s.base)+' · já guardado: '+formatarMoeda(s.guardado)+' · disponível pra guardar: '+formatarMoeda(s.disponivel);
}
function cancelarEdicaoCaixinha(){ editandoCaixinhaIdx=null; renderCaixinhas(); }
function excluirCaixinha(idx){
  showConfirm('Deletar caixinha','Tem certeza que quer deletar esta caixinha?',()=>{
    state.config.caixinhas.splice(Number(idx),1); salvarDados(); renderCaixinhas(); atualizarUI();
  });
}
function guardarCaixinha(idx){
  const c=(state.config.caixinhas||[])[Number(idx)]; if(!c) return;
  guardarCtx={tipo:'caixinha',idx:Number(idx)};
  document.getElementById('guardarTitulo').textContent='Guardar em '+c.nome;
  document.getElementById('guardarValor').value='';
  mostrarSaldoGuardar(); openModal('modalGuardar');
}
function guardarObjetivo(id){
  const o=objetivosLista().find(x=>x.id===Number(id)); if(!o) return;
  guardarCtx={tipo:'objetivo',id:o.id};
  document.getElementById('guardarTitulo').textContent='Guardar em '+o.nome;
  document.getElementById('guardarValor').value='';
  mostrarSaldoGuardar(); openModal('modalGuardar');
}
function confirmarGuardar(){
  const v=parseFloat(document.getElementById('guardarValor').value)||0;
  if(!(v>0)){ showToast('Guardar dinheiro','Informe um valor maior que zero.'); return; }
  const s=saldoDisponivelGuardar();
  if(v>s.disponivel){ showToast('Guardar dinheiro','Sem saldo: disponível '+formatarMoeda(s.disponivel)+' de '+s.rotulo+'.'); mostrarSaldoGuardar(); return; }
  if(guardarCtx.tipo==='caixinha'){ const c=state.config.caixinhas[guardarCtx.idx]; c.valorManual=(c.valorManual||0)+v; }
  else{ const o=objetivosLista().find(x=>x.id===guardarCtx.id); o.valorManual=(o.valorManual||0)+v; }
  salvarDados(); closeModal('modalGuardar'); renderCaixinhas(); renderObjetivos(); atualizarUI();
  showToast('Guardar dinheiro','Guardado '+formatarMoeda(v)+'.');
}


// v20 overrides
let criarMetaCtx=null, tipoCriarCaixinha='automatico';
function baseRotulo(){return state.config.baseMetas==='total'?'Saldo Total':'Lucro Uber/99';}
function saldoDisponivelGuardar(){
 const base=baseMetasValor();
 const auto=calcularCaixinhas(base).filter(c=>c.tipo!=='manual').reduce((s,c)=>s+c.valor,0);
 const guardado=(state.config.caixinhas||[]).filter(c=>tipoCaixinha(c)==='manual').reduce((s,c)=>s+(c.valorManual||0),0)+objetivosLista().reduce((s,o)=>s+(o.valorManual||0),0);
 return {base,guardado,auto,disponivel:Math.max(0,base-auto-guardado),rotulo:state.config.baseMetas==='total'?'Saldo do mês':'Lucro do mês (Uber/99)'};
}
function cardBonito(titulo,pct,valorHtml,footer,botoes){
 return '<div class="meta-card"><div class="meta-header"><div class="meta-title">'+titulo+'</div><div class="meta-percent">'+pct+'</div></div>'
 +'<div style="font-size:1.8rem;font-weight:700;margin:1rem 0">'+valorHtml+'</div>'
 +'<div class="progress-bar"><div class="progress-fill" style="width:'+Math.min(100,parseFloat(pct)||0)+'%"></div></div>'
 +'<div style="font-size:.82rem;color:var(--text-muted);margin-top:.5rem">'+footer+'</div>'
 +'<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">'+botoes+'</div></div>';
}
function renderCaixinhas(){
 const el=document.getElementById('caixinhasCard'); if(!el)return;
 const cxs=calcularCaixinhas(baseMetasValor()).filter(c=>c.nome&&c.nome.trim());
 let html='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem"><h3>🗂️ Caixinhas</h3><button type="button" class="btn btn-primary" data-action="abrirCriarCaixinha">+ Adicionar</button></div>'
 +'<p style="color:var(--text-muted);margin:.5rem 0 1rem">Automática recalcula sobre '+baseRotulo()+' do mês. Manual fica guardada e não muda com o saldo.</p><div class="metas-cards">';
 html+=cxs.length?cxs.map(c=>{
  const idx=(state.config.caixinhas||[]).findIndex(x=>x.nome===c.nome);
  const pct=c.tipo==='manual'?(baseMetasValor()>0?Math.min(100,c.valor/baseMetasValor()*100):0):(c.percentual||0);
  return cardBonito(escapeHtml(c.nome),pct.toFixed(pct%1?1:0)+'%',formatarMoeda(c.valor),
   'Base: '+(state.config.baseMetas==='total'?'💰':'🚗')+' '+baseRotulo()+' ('+formatarMoeda(baseMetasValor())+') · '+(c.tipo==='manual'?'✍️ Manual':'🤖 Automática'),
   (c.tipo==='manual'?'<button type="button" class="btn btn-primary" data-action="guardarCaixinha" data-arg="'+idx+'">💰 Guardar dinheiro</button>':'')
   +'<button type="button" class="btn btn-secondary" data-action="editarCaixinha" data-arg="'+idx+'">✏️ Editar</button><button type="button" class="btn btn-secondary" data-action="excluirCaixinha" data-arg="'+idx+'">🗑️ Deletar</button>');
 }).join(''):'<p style="color:var(--text-muted)">Sem caixinhas definidas.</p>';
 el.innerHTML=html+'</div>';
}
function renderObjetivos(){
 const el=document.getElementById('objetivosCard'); if(!el)return;
 const lista=objetivosLista(),hist=state.config.historicoObjetivos||[];
 let html='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem"><h3>🎯 Objetivos</h3><div style="display:flex;gap:.5rem"><button type="button" class="btn btn-primary" data-action="abrirCriarObjetivo">+ Adicionar</button><button type="button" class="btn btn-secondary" data-action="toggleConfigObjetivos" title="Configuração dos objetivos">⚙️</button></div></div>'
 +'<p style="color:var(--text-muted);margin:.5rem 0 1rem">Na ordem de prioridade: o automático enche o primeiro, depois o próximo. Criação conta dentro do mês'+(((state.config.viradaObjetivos||state.config.viradaMes)==='reset')?' e reseta todo mês':' e acumula até concluir')+'.</p><div class="metas-cards">';
 html+=lista.length?lista.map((o,i)=>{
  const g=guardadoObjetivo(o,i),pct=o.valor>0?Math.min(100,g/o.valor*100):0,atingido=g>=o.valor;
  const manual=(state.config.distribuicaoObjetivos||state.config.distribuicao)==='manual';
  return cardBonito((i+1)+'. '+escapeHtml(o.nome),pct.toFixed(1)+'%',formatarMoeda(g)+' <span style="font-size:1rem;color:var(--text-muted)">de '+formatarMoeda(o.valor)+'</span>',
   'Base: '+(state.config.baseMetas==='total'?'💰':'🚗')+' '+baseRotulo()+' ('+formatarMoeda(baseMetasValor())+') · '+(atingido?'🎉 Atingido!':'Faltam '+formatarMoeda(Math.max(0,o.valor-g))),
   (manual?'<button type="button" class="btn btn-primary" data-action="guardarObjetivo" data-arg="'+o.id+'">💰 Guardar dinheiro</button>':'')
   +'<button type="button" class="btn btn-secondary" data-action="editarObjetivo" data-arg="'+o.id+'">✏️ Editar</button><button type="button" class="btn btn-secondary" data-action="excluirObjetivo" data-arg="'+o.id+'">🗑️ Deletar</button>'
   +(atingido?'<button type="button" class="btn btn-primary" data-action="concluirObjetivo" data-arg="'+o.id+'">🎉 Concluir meta</button>':''));
 }).join(''):'<p style="color:var(--text-muted)">Sem objetivos definidos.</p>';
 html+='</div>';
 if(hist.length)html+='<h4 style="margin-top:1.5rem">🏆 Concluídos</h4>'+hist.map(x=>'<div style="display:flex;justify-content:space-between;padding:.5rem 0;border-bottom:1px solid var(--border)"><span>'+escapeHtml(x.nome)+' · '+formatarMoeda(x.valor)+'</span><span style="color:var(--text-muted)">'+x.dataConclusao+'</span></div>').join('');
 el.innerHTML=html;
}
function abrirCriarCaixinha(){
 criarMetaCtx={tipo:'caixinha'};tipoCriarCaixinha='automatico';
 document.getElementById('criarMetaTitulo').textContent='Adicionar caixinha';
 ['cmNome','cmPercent','cmValor','cmManual'].forEach(id=>document.getElementById(id).value='');
 document.getElementById('cmTipoWrap').style.display='';document.getElementById('cmValorWrap').style.display='none';
 document.getElementById('cmManualLabel').textContent='R$ inicial (manual)';
 const s=saldoDisponivelGuardar();
 document.getElementById('criarMetaSaldo').textContent=s.rotulo+': '+formatarMoeda(s.base)+' · disponível: '+formatarMoeda(s.disponivel);
 atualizarTipoCriar();openModal('modalCriarMeta');
}
function abrirCriarObjetivo(){
 criarMetaCtx={tipo:'objetivo'};
 document.getElementById('criarMetaTitulo').textContent='Adicionar objetivo';
 ['cmNome','cmPercent','cmValor','cmManual'].forEach(id=>document.getElementById(id).value='');
 document.getElementById('cmTipoWrap').style.display='none';document.getElementById('cmPercentWrap').style.display='none';
 document.getElementById('cmValorWrap').style.display='';document.getElementById('cmManualWrap').style.display='';
 document.getElementById('cmValorLabel').textContent='Valor alvo (R$)';
 document.getElementById('cmManualLabel').textContent='R$ que já guardou (manual)';
 const s=saldoDisponivelGuardar();
 document.getElementById('criarMetaSaldo').textContent=s.rotulo+': '+formatarMoeda(s.base)+' · disponível: '+formatarMoeda(s.disponivel)+' · criação considerada neste mês.';
 openModal('modalCriarMeta');
}
function setTipoCriarCaixinha(v){tipoCriarCaixinha=v;atualizarTipoCriar();}
function atualizarTipoCriar(){
 const auto=tipoCriarCaixinha==='automatico';
 document.getElementById('cmPercentWrap').style.display=auto?'':'none';
 document.getElementById('cmManualWrap').style.display=auto?'none':'';
 document.getElementById('cmTipoAuto').className='btn '+(auto?'btn-primary':'btn-secondary');
 document.getElementById('cmTipoManual').className='btn '+(auto?'btn-secondary':'btn-primary');
}
function confirmarCriarMeta(){
 const nome=document.getElementById('cmNome').value.trim();
 if(!nome){showToast('Adicionar','Dê um nome.');return;}
 const s=saldoDisponivelGuardar();
 if(criarMetaCtx.tipo==='caixinha'){
  state.config.caixinhas=state.config.caixinhas||[];
  if(tipoCriarCaixinha==='automatico'){
   const percentual=parseFloat(document.getElementById('cmPercent').value)||0;
   if(!(percentual>0)){showToast('Caixinhas','Informe a %.');return;}
   state.config.caixinhas.push({nome,tipo:'automatico',percentual,valorManual:0});
  }else{
   const valorManual=parseFloat(document.getElementById('cmManual').value)||0;
   if(valorManual>s.disponivel){showToast('Caixinhas','Sem saldo: disponível '+formatarMoeda(s.disponivel)+' de '+s.rotulo+'.');return;}
   state.config.caixinhas.push({nome,tipo:'manual',percentual:0,valorManual});
  }
 }else{
  const valor=parseFloat(document.getElementById('cmValor').value)||0;
  const valorManual=parseFloat(document.getElementById('cmManual').value)||0;
  if(!(valor>0)){showToast('Objetivos','Informe o valor alvo.');return;}
  if(valorManual>s.disponivel){showToast('Objetivos','Sem saldo: disponível '+formatarMoeda(s.disponivel)+' de '+s.rotulo+'.');return;}
  const hoje=new Date();
  objetivosLista().push({id:Date.now(),nome,valor,valorManual,criadoEm:hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0')});
 }
 salvarDados();closeModal('modalCriarMeta');renderCaixinhas();renderObjetivos();atualizarUI();
}
function editarCaixinha(idx){
 const c=(state.config.caixinhas||[])[Number(idx)];if(!c)return;
 const tipo=tipoCaixinha(c);editarMetaCtx={tipo:'caixinha',idx:Number(idx)};
 document.getElementById('editarMetaTitulo').textContent='Editar caixinha ('+(tipo==='manual'?'manual':'automática')+')';
 document.getElementById('emNome').value=c.nome;
 document.getElementById('emPercent').value=c.percentual||'';
 document.getElementById('emManual').value=c.valorManual||'';
 document.getElementById('emValorWrap').style.display='none';
 document.getElementById('emPercentWrap').style.display=tipo==='automatico'?'':'none';
 document.getElementById('emManualWrap').style.display=tipo==='manual'?'':'none';
 openModal('modalEditarMeta');
}
function salvarEditarMeta(){
 const nome=document.getElementById('emNome').value.trim();
 if(!nome){showToast('Editar','Dê um nome.');return;}
 if(editarMetaCtx.tipo==='objetivo'){
  const o=objetivosLista().find(x=>x.id===editarMetaCtx.id);
  const valor=parseFloat(document.getElementById('emValor').value)||0;
  if(!(valor>0)){showToast('Editar','Informe o valor alvo.');return;}
  o.nome=nome;o.valor=valor;o.valorManual=parseFloat(document.getElementById('emManual').value)||0;
 }else{
  const c=state.config.caixinhas[editarMetaCtx.idx],tipo=tipoCaixinha(c);
  c.nome=nome;c.tipo=tipo;
  if(tipo==='manual')c.valorManual=parseFloat(document.getElementById('emManual').value)||0;
  else c.percentual=parseFloat(document.getElementById('emPercent').value)||0;
 }
 salvarDados();closeModal('modalEditarMeta');renderCaixinhas();renderObjetivos();atualizarUI();
}


// ===== v21: caixinha simples, guardar distribuindo, resgate uso de reserva =====
function saldoCaixinha(c){return c.saldo!=null?c.saldo:(c.valorManual||0);}
function migrarV21(){
 if(state.config.v21)return;
 const base=baseMetasValor();
 state.config.caixinhas=(state.config.caixinhas||[]).filter(c=>c.nome&&c.nome.trim()).map(c=>({
  nome:c.nome,alvo:c.alvo||0,
  saldo:Math.round((tipoCaixinha(c)==='manual'?(c.valorManual||0):base*(c.percentual||0)/100)*100)/100}));
 (state.config.objetivos||[]).forEach(o=>{
  if(o.nome)state.config.caixinhas.push({nome:o.nome,alvo:o.valor||0,saldo:o.valorManual||0});});
 state.config.objetivos=[];state.config.v21=true;salvarDados();
}
function totalGuardado(){return (state.config.caixinhas||[]).reduce((s,c)=>s+saldoCaixinha(c),0);}
function saldoDisponivelGuardar(){
 const base=baseMetasValor(),guardado=totalGuardado();
 return {base,guardado,disponivel:Math.max(0,base-guardado),
  rotulo:state.config.baseMetas==='total'?'Saldo do mês':'Lucro do mês (Uber/99)'};
}
function renderObjetivos(){}
function renderCaixinhas(){
 migrarV21();
 const el=document.getElementById('caixinhasCard');if(!el)return;
 const s=saldoDisponivelGuardar();
 let html='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem"><h3>🗂️ Caixinhas</h3>'
 +'<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="btn btn-primary" data-action="abrirGuardar">💰 Guardar</button>'
 +'<button type="button" class="btn btn-secondary" data-action="abrirRebalancear">⚖️ Rebalancear</button>'
 +'<button type="button" class="btn btn-secondary" data-action="abrirResgatar" data-arg="">↩️ Utilizar saldo</button>'
 +'<button type="button" class="btn btn-secondary" data-action="abrirRebalancear">⚖️ Rebalancear</button>'
 +'<button type="button" class="btn btn-secondary" data-action="abrirCriarCaixinha">+ Adicionar</button></div></div>'
 +'<p style="color:var(--text-muted);margin:.5rem 0 1rem">'+s.rotulo+': '+formatarMoeda(s.base)+' · guardado: '+formatarMoeda(s.guardado)+' · disponível: '+formatarMoeda(s.disponivel)+'</p><div class="metas-cards">';
 const cxs=state.config.caixinhas||[];
 html+=cxs.length?cxs.map((c,i)=>{
  const saldo=saldoCaixinha(c),pct=c.alvo>0?Math.min(100,saldo/c.alvo*100):(s.base>0?Math.min(100,saldo/s.base*100):0);
  return cardBonito(escapeHtml(c.nome),pct.toFixed(pct%1?1:0)+'%',
   formatarMoeda(saldo)+(c.alvo>0?' <span style="font-size:1rem;color:var(--text-muted)">de '+formatarMoeda(c.alvo)+'</span>':''),
   c.alvo>0?(saldo>=c.alvo?'🎉 Alvo atingido!':'Faltam '+formatarMoeda(c.alvo-saldo)):'Guardado, não muda com o saldo',
   '<button type="button" class="btn btn-secondary" data-action="abrirResgatar" data-arg="'+i+'">↩️ Utilizar saldo</button>'
   +'<button type="button" class="btn btn-secondary" data-action="editarCaixinha" data-arg="'+i+'">✏️ Editar</button>'
   +'<button type="button" class="btn btn-secondary" data-action="excluirCaixinha" data-arg="'+i+'">🗑️ Deletar</button>');
 }).join(''):'<p style="color:var(--text-muted)">Sem caixinhas. Adicione a primeira.</p>';
 el.innerHTML=html+'</div>';
}
function abrirCriarCaixinha(){
 criarMetaCtx={tipo:'caixinha'};
 document.getElementById('criarMetaTitulo').textContent='Adicionar caixinha';
 ['cmNome','cmPercent','cmValor','cmManual'].forEach(id=>document.getElementById(id).value='');
 document.getElementById('cmTipoWrap').style.display='none';
 document.getElementById('cmPercentWrap').style.display='none';
 document.getElementById('cmValorWrap').style.display='';
 document.getElementById('cmManualWrap').style.display='none';
 document.getElementById('cmValorLabel').textContent='Valor alvo (R$, opcional)';
 const s=saldoDisponivelGuardar();
 document.getElementById('criarMetaSaldo').textContent='Depois use o botão Guardar pra colocar dinheiro nela. Disponível: '+formatarMoeda(s.disponivel);
 openModal('modalCriarMeta');
}
function confirmarCriarMeta(){
 const nome=document.getElementById('cmNome').value.trim();
 if(!nome){showToast('Caixinhas','Dê um nome.');return;}
 state.config.caixinhas=state.config.caixinhas||[];
 state.config.caixinhas.push({nome,alvo:parseFloat(document.getElementById('cmValor').value)||0,saldo:0});
 salvarDados();closeModal('modalCriarMeta');renderCaixinhas();atualizarUI();
}
function editarCaixinha(idx){
 const c=(state.config.caixinhas||[])[Number(idx)];if(!c)return;
 editarMetaCtx={tipo:'caixinha',idx:Number(idx)};
 document.getElementById('editarMetaTitulo').textContent='Editar caixinha';
 document.getElementById('emNome').value=c.nome;
 document.getElementById('emValor').value=c.alvo||'';
 document.getElementById('emManual').value=saldoCaixinha(c)||'';
 document.getElementById('emValorWrap').style.display='';
 document.getElementById('emPercentWrap').style.display='none';
 document.getElementById('emManualWrap').style.display='';
 document.querySelector('#emValorWrap .form-label').textContent='Valor alvo (R$, opcional)';
 document.querySelector('#emManualWrap .form-label').textContent='Saldo guardado (R$, ajuste)';
 openModal('modalEditarMeta');
}
function salvarEditarMeta(){
 const nome=document.getElementById('emNome').value.trim();
 if(!nome){showToast('Editar','Dê um nome.');return;}
 const c=state.config.caixinhas[editarMetaCtx.idx];
 c.nome=nome;c.alvo=parseFloat(document.getElementById('emValor').value)||0;
 c.saldo=parseFloat(document.getElementById('emManual').value)||0;delete c.valorManual;delete c.tipo;delete c.percentual;
 salvarDados();closeModal('modalEditarMeta');renderCaixinhas();atualizarUI();
}
// ----- Guardar distribuindo -----
let guardarModoTotal='valor',guardarModoDist='percent';
function abrirGuardar(){
 migrarV21();
 if(!(state.config.caixinhas||[]).length){showToast('Guardar','Adicione uma caixinha primeiro.');return;}
 const s=saldoDisponivelGuardar();
 document.getElementById('guardarInfo').textContent=s.rotulo+': '+formatarMoeda(s.base)+' · já guardado: '+formatarMoeda(s.guardado)+' · disponível: '+formatarMoeda(s.disponivel);
 document.getElementById('guardarTotal').value='';
 const ultima=state.config.ultimaDistribuicao||{};
 document.getElementById('guardarDist').innerHTML=state.config.caixinhas.map((c,i)=>
  '<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:.6rem"><span>'+escapeHtml(c.nome)+' <small style="color:var(--text-muted)">('+formatarMoeda(saldoCaixinha(c))+')</small></span>'
  +'<input type="number" min="0" step="0.01" class="form-input dist-input" data-idx="'+i+'" style="max-width:130px" value="'+(ultima[c.nome]!=null?ultima[c.nome]:'')+'"></div>').join('');
 atualizarGuardarUI();openModal('modalGuardarDist');
}
function setGuardarModoTotal(v){guardarModoTotal=v;atualizarGuardarUI();}
function setGuardarModoDist(v){guardarModoDist=v;atualizarGuardarUI();}
function totalGuardar(){
 const s=saldoDisponivelGuardar(),v=parseFloat(document.getElementById('guardarTotal').value)||0;
 return guardarModoTotal==='percent'?s.disponivel*v/100:v;
}
function valoresDistribuicao(){
 const total=totalGuardar();
 return [...document.querySelectorAll('.dist-input')].map(inp=>{
  const v=parseFloat(inp.value)||0;
  return {idx:Number(inp.dataset.idx),bruto:v,valor:guardarModoDist==='percent'?total*v/100:v};});
}
function atualizarGuardarUI(){
 const s=saldoDisponivelGuardar(),total=totalGuardar(),dist=valoresDistribuicao();
 const soma=dist.reduce((a,d)=>a+d.valor,0);
 document.getElementById('guardarTotalLabel').textContent=guardarModoTotal==='percent'?'Quanto guardar (% do disponível)':'Quanto guardar (R$)';
 document.getElementById('btnGTValor').className='btn '+(guardarModoTotal==='valor'?'btn-primary':'btn-secondary');
 document.getElementById('btnGTPercent').className='btn '+(guardarModoTotal==='percent'?'btn-primary':'btn-secondary');
 document.getElementById('btnGDValor').className='btn '+(guardarModoDist==='valor'?'btn-primary':'btn-secondary');
 document.getElementById('btnGDPercent').className='btn '+(guardarModoDist==='percent'?'btn-primary':'btn-secondary');
 document.getElementById('guardarPreview').textContent=
  'Total: '+formatarMoeda(total)+' · distribuído: '+formatarMoeda(soma)
  +(Math.abs(total-soma)>0.01?' · falta distribuir '+formatarMoeda(total-soma):' · fecha certinho ✓')
  +(total>s.disponivel+0.01?' · ⚠️ sem saldo, disponível '+formatarMoeda(s.disponivel):'');
}
function confirmarGuardarDist(){
 const s=saldoDisponivelGuardar(),total=totalGuardar(),dist=valoresDistribuicao();
 const soma=dist.reduce((a,d)=>a+d.valor,0);
 if(!(total>0)){showToast('Guardar','Informe quanto quer guardar.');return;}
 if(total>s.disponivel+0.01){showToast('Guardar','Sem saldo: disponível '+formatarMoeda(s.disponivel)+' de '+s.rotulo+'.');return;}
 if(Math.abs(total-soma)>0.01){showToast('Guardar','A distribuição precisa fechar o total. Falta '+formatarMoeda(total-soma)+'.');return;}
 const ultima={};
 dist.forEach(d=>{const c=state.config.caixinhas[d.idx];c.saldo=Math.round((saldoCaixinha(c)+d.valor)*100)/100;ultima[c.nome]=d.bruto;});
 state.config.ultimaDistribuicao=ultima;
 salvarDados();closeModal('modalGuardarDist');renderCaixinhas();atualizarUI();
 showToast('Guardar','Guardado '+formatarMoeda(total)+'.');
}
// ----- Resgatar: uso de reserva -----
let resgatarIdx=null;
function abrirResgatar(arg){
 migrarV21();
 if(!(state.config.caixinhas||[]).length){showToast('Utilizar saldo','Sem caixinhas.');return;}
 resgatarIdx=(arg===''||arg==null)?0:Number(arg);
 document.getElementById('resgatarCaixinha').innerHTML=state.config.caixinhas.map((c,i)=>
  '<option value="'+i+'"'+(i===resgatarIdx?' selected':'')+'>'+escapeHtml(c.nome)+' — '+formatarMoeda(saldoCaixinha(c))+'</option>').join('');
 document.getElementById('resgatarValor').value='';
 document.getElementById('resgatarNome').value='';
 document.getElementById('resgatarData').value=new Date().toISOString().split('T')[0];
 atualizarResgateUI();openModal('modalResgatar');
}
function planoResgate(){
 const valor=parseFloat(document.getElementById('resgatarValor').value)||0;
 const inicio=Number(document.getElementById('resgatarCaixinha').value);
 const ordem=[inicio,...state.config.caixinhas.map((c,i)=>i).filter(i=>i!==inicio)];
 let falta=valor;const partes=[];
 ordem.forEach(i=>{if(falta<=0.001)return;
  const tira=Math.min(saldoCaixinha(state.config.caixinhas[i]),falta);
  if(tira>0){partes.push({idx:i,valor:Math.round(tira*100)/100});falta-=tira;}});
 return {valor,partes,excedente:Math.max(0,Math.round(falta*100)/100)};
}
function atualizarResgateUI(){
 const p=planoResgate();
 document.getElementById('resgatarPreview').textContent=p.valor>0
  ?('Sai de: '+p.partes.map(x=>state.config.caixinhas[x.idx].nome+' '+formatarMoeda(x.valor)).join(' · ')
    +(p.excedente>0?' · passa do guardado, reduza o valor':' · tudo pago com caixinha, não pesa no mês'))
  :'Total guardado: '+formatarMoeda(totalGuardado());
}
function confirmarResgate(){
 const p=planoResgate();
 const nome=document.getElementById('resgatarNome').value.trim();
 const data=document.getElementById('resgatarData').value||new Date().toISOString().split('T')[0];
 const semLanc=false;
 if(!(p.valor>0)){showToast('Utilizar saldo','Informe o valor.');return;}
 if(!semLanc&&!nome){showToast('Utilizar saldo','Dê o nome da despesa. Ex: Celular novo.');return;}
 p.partes.forEach(x=>{const c=state.config.caixinhas[x.idx];c.saldo=Math.round((saldoCaixinha(c)-x.valor)*100)/100;});
 if(!semLanc){
  const daReserva=Math.min(p.valor,totalGuardado());
  if(daReserva>0.01)state.despesas.push({id:Date.now(),categoria:'Uso de reserva',descricao:nome,valor:Math.round(daReserva*100)/100,data,despesaCorrida:false,pagoComCaixinha:true});
 }
 salvarDados();closeModal('modalResgatar');renderCaixinhas();atualizarUI();
 showToast('Utilizar saldo','Resgatado '+formatarMoeda(p.valor)+(semLanc?' sem lançamento.':': '+nome));
}
document.addEventListener('input',e=>{
 if(e.target.id==='guardarTotal'||e.target.classList.contains('dist-input'))atualizarGuardarUI();
 if(e.target.id==='resgatarValor')atualizarResgateUI();
});
document.addEventListener('change',e=>{
 if(e.target.id==='resgatarCaixinha')atualizarResgateUI();
});

// v22
function cardBonito(titulo,pct,valorHtml,footer,botoes){
 return '<div class="meta-card"><div class="meta-header"><div class="meta-title">'+titulo+'</div>'+(pct?'<div class="meta-percent">'+pct+'</div>':'')+'</div>'
 +'<div style="font-size:1.8rem;font-weight:700;margin:1rem 0">'+valorHtml+'</div>'
 +(pct?'<div class="progress-bar"><div class="progress-fill" style="width:'+Math.min(100,parseFloat(pct)||0)+'%"></div></div>':'')
 +'<div style="font-size:.82rem;color:var(--text-muted);margin-top:.5rem">'+footer+'</div>'
 +'<div style="display:flex;gap:.5rem;flex-wrap:wrap;margin-top:1rem">'+botoes+'</div></div>';
}
function renderCaixinhas(){
 migrarV21();const el=document.getElementById('caixinhasCard');if(!el)return;
 const s=saldoDisponivelGuardar();
 let html='<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:.5rem"><h3>🗂️ Caixinhas</h3>'
 +'<div style="display:flex;gap:.5rem;flex-wrap:wrap"><button type="button" class="btn btn-primary" data-action="abrirGuardar">💰 Guardar</button>'
 +'<button type="button" class="btn btn-secondary" data-action="abrirResgatar" data-arg="">↩️ Utilizar saldo</button>'
 +'<button type="button" class="btn btn-secondary" data-action="abrirRebalancear">⚖️ Rebalancear</button>'
 +'<button type="button" class="btn btn-secondary" data-action="abrirCriarCaixinha">+ Adicionar</button></div></div>'
 +'<p style="color:var(--text-muted);margin:.5rem 0 1rem">'+s.rotulo+': '+formatarMoeda(s.base)+' · guardado: '+formatarMoeda(s.guardado)+' · disponível: '+formatarMoeda(s.disponivel)+'</p><div class="metas-cards">';
 const cxs=state.config.caixinhas||[];
 html+=cxs.length?cxs.map((c,i)=>{
  const saldo=saldoCaixinha(c),pct=c.alvo>0?Math.min(100,saldo/c.alvo*100):null;
  return cardBonito(escapeHtml(c.nome),pct==null?'':pct.toFixed(pct%1?1:0)+'%',
   formatarMoeda(saldo)+(c.alvo>0?' <span style="font-size:1rem;color:var(--text-muted)">de '+formatarMoeda(c.alvo)+'</span>':''),
   c.alvo>0?(saldo>=c.alvo?'🎉 Alvo atingido!':'Faltam '+formatarMoeda(c.alvo-saldo)):'Guardado, não muda com o saldo',
   '<button type="button" class="btn btn-secondary" data-action="abrirResgatar" data-arg="'+i+'">↩️ Utilizar saldo</button>'
   +'<button type="button" class="btn btn-secondary" data-action="editarCaixinha" data-arg="'+i+'">✏️ Editar</button>'
   +'<button type="button" class="btn btn-secondary" data-action="excluirCaixinha" data-arg="'+i+'">🗑️ Deletar</button>');
 }).join(''):'<p style="color:var(--text-muted)">Sem caixinhas. Adicione a primeira.</p>';
 el.innerHTML=html+'</div>';
}
function abrirGuardar(){
 migrarV21();
 if(!(state.config.caixinhas||[]).length){showToast('Guardar','Adicione uma caixinha primeiro.');return;}
 const s=saldoDisponivelGuardar();
 document.getElementById('guardarInfo').textContent=s.rotulo+': '+formatarMoeda(s.base)+' · já guardado: '+formatarMoeda(s.guardado)+' · disponível pra guardar: '+formatarMoeda(s.disponivel);
 ['btnGTValor','btnGTPercent','btnGDValor','btnGDPercent'].forEach(id=>{const b=document.getElementById(id);if(b)b.parentElement.style.display='none';});
 const gt=document.getElementById('guardarTotal');if(gt)gt.closest('.form-group').style.display='none';
 document.getElementById('guardarDist').innerHTML='<p style="color:var(--text-muted);margin-bottom:.75rem">Quanto guardar em cada caixinha (R$)?</p>'
  +state.config.caixinhas.map((c,i)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:.6rem"><span>'+escapeHtml(c.nome)+' <small style="color:var(--text-muted)">('+formatarMoeda(saldoCaixinha(c))+')</small></span>'
  +'<input type="number" min="0" step="0.01" class="form-input dist-input" data-idx="'+i+'" style="max-width:140px" placeholder="0,00"></div>').join('');
 atualizarGuardarUI();openModal('modalGuardarDist');
}
function atualizarGuardarUI(){
 const s=saldoDisponivelGuardar();
 const soma=[...document.querySelectorAll('.dist-input')].reduce((a,i)=>a+(parseFloat(i.value)||0),0);
 const el=document.getElementById('guardarPreview');
 el.style.color=soma>s.disponivel+0.01?'var(--danger)':'var(--text-muted)';
 el.textContent=soma>0?('Total a guardar: '+formatarMoeda(soma)+' · restante disponível: '+formatarMoeda(s.disponivel-soma)
  +(soma>s.disponivel+0.01?' · ⚠️ passa do disponível':''))
  :'Digite os valores nas caixinhas.';
}
function confirmarGuardarDist(){
 const s=saldoDisponivelGuardar();
 const dist=[...document.querySelectorAll('.dist-input')].map(i=>({idx:Number(i.dataset.idx),valor:parseFloat(i.value)||0}));
 const soma=dist.reduce((a,d)=>a+d.valor,0);
 if(!(soma>0)){showToast('Guardar','Digite um valor em pelo menos uma caixinha.');return;}
 if(soma>s.disponivel+0.01){showToast('Guardar','Sem saldo: disponível '+formatarMoeda(s.disponivel)+' de '+s.rotulo+'.');return;}
 dist.forEach(d=>{const c=state.config.caixinhas[d.idx];c.saldo=Math.round((saldoCaixinha(c)+d.valor)*100)/100;});
 salvarDados();closeModal('modalGuardarDist');renderCaixinhas();atualizarUI();
 showToast('Guardar','Guardado '+formatarMoeda(soma)+'.');
}

// v25
function mesAtualStr(){const h=new Date();return h.getFullYear()+'-'+String(h.getMonth()+1).padStart(2,'0');}
function saldoDisponivelGuardar(){
 const base=baseMetasValor(),guardado=totalGuardado(),mes=mesAtualStr();
 const usoMes=state.despesas.filter(d=>d.pagoComCaixinha&&!d.baixaExclusao&&(d.data||'').slice(0,7)===mes)
  .reduce((s,d)=>s+d.valor,0);
 const baixa=(state.config.reservaBaixadaMes||{})[mes]||0;
 return {base,guardado,usoMes,disponivel:Math.max(0,base-guardado-usoMes-baixa),
  rotulo:state.config.baseMetas==='total'?'Resultado do mês':'Lucro do mês (Uber/99)'};
}
function confirmarResgate(){
 const p=planoResgate();
 const nome=document.getElementById('resgatarNome').value.trim();
 const data=document.getElementById('resgatarData').value||new Date().toISOString().split('T')[0];
 const semLanc=false;
 if(!(p.valor>0)){showToast('Utilizar saldo','Informe o valor.','erro');return;}
 if(!nome){showToast('Utilizar saldo','Informe o motivo do uso do saldo. Ex: Celular novo.','erro');return;}
 p.partes.forEach(x=>{const c=state.config.caixinhas[x.idx];c.saldo=Math.round((saldoCaixinha(c)-x.valor)*100)/100;});
 if(!semLanc){
  const daReserva=Math.min(p.valor,totalGuardado());
  if(daReserva>0.01)state.despesas.push({id:Date.now(),categoria:'Uso de reserva',descricao:nome,valor:Math.round(daReserva*100)/100,data,despesaCorrida:false,pagoComCaixinha:true});
 }
 salvarDados();closeModal('modalResgatar');renderCaixinhas();atualizarUI();
 showToast('Utilizar saldo','Resgatado '+formatarMoeda(p.valor)+' · '+nome+(semLanc?' (voltou pro disponível)':''));
}
// exclusao de caixinha com saldo
let excluirCxIdx=null;
function excluirCaixinha(idx){
 const c=(state.config.caixinhas||[])[Number(idx)];if(!c)return;
 const saldo=saldoCaixinha(c);
 if(!(saldo>0.01)){
  showConfirm('Deletar caixinha','Deletar "'+c.nome+'"? Ela está zerada. Isso não pode ser desfeito.',()=>{
   state.config.caixinhas.splice(Number(idx),1);salvarDados();renderCaixinhas();atualizarUI();});
  return;
 }
 excluirCxIdx=Number(idx);
 document.getElementById('excluirCxInfo').textContent='"'+c.nome+'" tem '+formatarMoeda(saldo)+' guardado, que pode ter vindo de meses anteriores. O que fazer com esse saldo? Essa operação não poderá ser desfeita.';
 const outras=state.config.caixinhas.map((x,i)=>({x,i})).filter(o=>o.i!==excluirCxIdx);
 document.getElementById('excluirCxDestino').innerHTML=
  outras.map(o=>'<option value="'+o.i+'">Transferir pra '+escapeHtml(o.x.nome)+'</option>').join('')
  +'<option value="nova">Transferir pra uma caixinha nova</option>'
  +'<option value="usado">Já foi usado (reserva utilizada)</option>'
  +'<option value="desconsiderar">Desconsiderar o saldo guardado</option>';
 document.getElementById('excluirCxNomeNova').value='';
 document.getElementById('excluirCxDescricao').value='';
 atualizarExcluirCxUI();openModal('modalExcluirCaixinha');
}
function atualizarExcluirCxUI(){
 const v=document.getElementById('excluirCxDestino').value;
 document.getElementById('excluirCxNovaWrap').style.display=v==='nova'?'':'none';
 document.getElementById('excluirCxDescWrap').style.display=v==='usado'?'':'none';
 document.getElementById('excluirCxAviso').textContent=
  v==='usado'?'Lança como uso de reserva com a descrição, sem impactar o resultado do mês e sem voltar pro disponível.'
  :v==='desconsiderar'?'O saldo some do guardado e NÃO volta pro disponível deste mês. Use se esse dinheiro não existe mais.'
  :'O saldo muda de caixinha e continua guardado.';
}
function confirmarExcluirCaixinha(){
 const c=state.config.caixinhas[excluirCxIdx];if(!c)return;
 const saldo=saldoCaixinha(c),v=document.getElementById('excluirCxDestino').value;
 const nomeNova=document.getElementById('excluirCxNomeNova').value.trim();
 const descricao=document.getElementById('excluirCxDescricao').value.trim();
 if(v==='nova'&&!nomeNova){showToast('Deletar caixinha','Dê um nome pra caixinha nova.','erro');return;}
 if(v==='usado'&&!descricao){showToast('Deletar caixinha','Descreva como a reserva foi usada.','erro');return;}
 showConfirm('Confirmar exclusão','Deletar "'+c.nome+'" ('+formatarMoeda(saldo)+')? Não tem volta.',()=>{
  if(v==='nova')state.config.caixinhas.push({nome:nomeNova,alvo:0,saldo});
  else if(v==='usado'){
   state.despesas.push({id:Date.now(),categoria:'Uso de reserva',descricao,valor:saldo,
    data:new Date().toISOString().split('T')[0],despesaCorrida:false,pagoComCaixinha:true,baixaExclusao:true});
   state.config.reservaBaixadaMes=state.config.reservaBaixadaMes||{};
   const mes=mesAtualStr();state.config.reservaBaixadaMes[mes]=(state.config.reservaBaixadaMes[mes]||0)+saldo;
  }else if(v==='desconsiderar'){
   state.config.reservaBaixadaMes=state.config.reservaBaixadaMes||{};
   const mes=mesAtualStr();state.config.reservaBaixadaMes[mes]=(state.config.reservaBaixadaMes[mes]||0)+saldo;
  }else{
   const dest=state.config.caixinhas[Number(v)];
   dest.saldo=Math.round((saldoCaixinha(dest)+saldo)*100)/100;
  }
  state.config.caixinhas.splice(excluirCxIdx,1);
  salvarDados();closeModal('modalExcluirCaixinha');renderCaixinhas();atualizarUI();
  showToast('Deletar caixinha','Caixinha deletada.');
 });
}
document.addEventListener('change',e=>{
 if(e.target.id==='excluirCxDestino')atualizarExcluirCxUI();
});

// v26: excluir bonito (radio cards) + rebalanceador
function excluirCaixinha(idx){
 const c=(state.config.caixinhas||[])[Number(idx)];if(!c)return;
 const saldo=saldoCaixinha(c);
 if(!(saldo>0.01)){
  showConfirm('Deletar caixinha','Deletar "'+c.nome+'"? Ela está zerada. Isso não pode ser desfeito.',()=>{
   state.config.caixinhas.splice(Number(idx),1);salvarDados();renderCaixinhas();atualizarUI();});
  return;
 }
 excluirCxIdx=Number(idx);
 document.getElementById('excluirCxInfo').innerHTML='<strong>'+escapeHtml(c.nome)+'</strong> tem <strong>'+formatarMoeda(saldo)+'</strong> guardado, que pode ter vindo de meses anteriores.<br>O que fazer com esse saldo? <strong>Essa operação não poderá ser desfeita.</strong>';
 const outras=state.config.caixinhas.map((x,i)=>({x,i})).filter(o=>o.i!==excluirCxIdx);
 const opt=(v,icone,titulo,desc,checked)=>'<label class="opcao-card"><input type="radio" name="excluirCxDestino" value="'+v+'"'+(checked?' checked':'')+'><span class="opcao-icone">'+icone+'</span><span><strong>'+titulo+'</strong><small>'+desc+'</small></span></label>';
 document.getElementById('excluirCxOpcoes').innerHTML=
  outras.map((o,k)=>opt(o.i,'↔️','Transferir pra '+escapeHtml(o.x.nome),'Continua guardado, só muda de caixinha',k===0)).join('')
  +opt('nova','🆕','Transferir pra uma caixinha nova','Você dá o nome dela',!outras.length)
  +opt('usado','✅','Já foi usado','Reserva utilizada, com descrição, sem pesar no resultado')
  +opt('desconsiderar','🚫','Desconsiderar o saldo','Some do guardado e não volta pro disponível');
 document.getElementById('excluirCxNomeNova').value='';
 document.getElementById('excluirCxDescricao').value='';
 atualizarExcluirCxUI();openModal('modalExcluirCaixinha');
}
function destinoExcluirCx(){return document.querySelector('input[name="excluirCxDestino"]:checked')?.value;}
function atualizarExcluirCxUI(){
 const v=destinoExcluirCx();
 document.getElementById('excluirCxNovaWrap').style.display=v==='nova'?'':'none';
 document.getElementById('excluirCxDescWrap').style.display=v==='usado'?'':'none';
}
function confirmarExcluirCaixinha(){
 const c=state.config.caixinhas[excluirCxIdx];if(!c)return;
 const saldo=saldoCaixinha(c),v=destinoExcluirCx();
 const nomeNova=document.getElementById('excluirCxNomeNova').value.trim();
 const descricao=document.getElementById('excluirCxDescricao').value.trim();
 if(v==='nova'&&!nomeNova){showToast('Deletar caixinha','Dê um nome pra caixinha nova.','erro');return;}
 if(v==='usado'&&!descricao){showToast('Deletar caixinha','Descreva como a reserva foi usada.','erro');return;}
 showConfirm('Confirmar exclusão','Deletar "'+c.nome+'" ('+formatarMoeda(saldo)+')? Não tem volta.',()=>{
  if(v==='nova')state.config.caixinhas.push({nome:nomeNova,alvo:0,saldo});
  else if(v==='usado'||v==='desconsiderar'){
   if(v==='usado')state.despesas.push({id:Date.now(),categoria:'Uso de reserva',descricao,valor:saldo,
    data:new Date().toISOString().split('T')[0],despesaCorrida:false,pagoComCaixinha:true,baixaExclusao:true});
   state.config.reservaBaixadaMes=state.config.reservaBaixadaMes||{};
   const mes=mesAtualStr();state.config.reservaBaixadaMes[mes]=(state.config.reservaBaixadaMes[mes]||0)+saldo;
  }else{
   const dest=state.config.caixinhas[Number(v)];
   dest.saldo=Math.round((saldoCaixinha(dest)+saldo)*100)/100;
  }
  state.config.caixinhas.splice(excluirCxIdx,1);
  salvarDados();closeModal('modalExcluirCaixinha');renderCaixinhas();atualizarUI();
  showToast('Deletar caixinha','Caixinha deletada.');
 });
}
// rebalanceador
function abrirRebalancear(){
 migrarV21();
 const cxs=state.config.caixinhas||[];
 if(cxs.length<2){showToast('Rebalancear','Precisa de pelo menos 2 caixinhas.','erro');return;}
 document.getElementById('rebalancearInfo').textContent='Total guardado: '+formatarMoeda(totalGuardado())+'. Ajuste quanto fica em cada caixinha, o total precisa continuar o mesmo.';
 document.getElementById('rebalancearLista').innerHTML=cxs.map((c,i)=>
  '<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;margin-bottom:.6rem">'
  +'<span>'+escapeHtml(c.nome)+' <small class="reb-diff" data-idx="'+i+'" style="color:var(--text-muted)"></small></span>'
  +'<input type="number" min="0" step="0.01" class="form-input reb-input" data-idx="'+i+'" style="max-width:140px" value="'+saldoCaixinha(c).toFixed(2)+'"></div>').join('');
 atualizarRebalancearUI();openModal('modalRebalancear');
}
function atualizarRebalancearUI(){
 const total=totalGuardado();
 const soma=[...document.querySelectorAll('.reb-input')].reduce((a,i)=>a+(parseFloat(i.value)||0),0);
 document.querySelectorAll('.reb-input').forEach(inp=>{
  const c=state.config.caixinhas[Number(inp.dataset.idx)];
  const diff=(parseFloat(inp.value)||0)-saldoCaixinha(c);
  const el=document.querySelector('.reb-diff[data-idx="'+inp.dataset.idx+'"]');
  if(el){el.textContent=Math.abs(diff)<0.01?'':(diff>0?'+':'−')+formatarMoeda(Math.abs(diff));
   el.style.color=diff>0?'var(--success)':'var(--danger)';}
 });
 const el=document.getElementById('rebalancearPreview');
 const falta=Math.round((total-soma)*100)/100;
 el.style.color=Math.abs(falta)<0.01?'var(--text-muted)':'var(--danger)';
 el.textContent='Distribuído: '+formatarMoeda(soma)+' de '+formatarMoeda(total)
  +(Math.abs(falta)<0.01?' · fecha certinho':falta>0?' · faltam '+formatarMoeda(falta):' · passou '+formatarMoeda(-falta));
}
function rebalancearIgual(){
 const inputs=[...document.querySelectorAll('.reb-input')];
 const cada=Math.floor(totalGuardado()/inputs.length*100)/100;
 inputs.forEach((inp,i)=>{inp.value=(i===inputs.length-1?Math.round((totalGuardado()-cada*(inputs.length-1))*100)/100:cada).toFixed(2);});
 atualizarRebalancearUI();
}
function confirmarRebalancear(){
 const total=totalGuardado();
 const vals=[...document.querySelectorAll('.reb-input')].map(i=>({idx:Number(i.dataset.idx),valor:parseFloat(i.value)||0}));
 const soma=vals.reduce((a,v)=>a+v.valor,0);
 if(Math.abs(total-soma)>0.01){showToast('Rebalancear','O total precisa continuar '+formatarMoeda(total)+'.','erro');return;}
 vals.forEach(v=>{state.config.caixinhas[v.idx].saldo=Math.round(v.valor*100)/100;});
 salvarDados();closeModal('modalRebalancear');renderCaixinhas();atualizarUI();
 showToast('Rebalancear','Caixinhas rebalanceadas.');
}
document.addEventListener('input',e=>{
 if(e.target.classList.contains('reb-input'))atualizarRebalancearUI();
});
document.addEventListener('change',e=>{
 if(e.target.name==='excluirCxDestino')atualizarExcluirCxUI();
});

// v27: transferir pra outra caixinha (existente ou nova)
function excluirCaixinha(idx){
 const c=(state.config.caixinhas||[])[Number(idx)];if(!c)return;
 const saldo=saldoCaixinha(c);
 if(!(saldo>0.01)){
  showConfirm('Deletar caixinha','Deletar "'+c.nome+'"? Ela está zerada. Isso não pode ser desfeito.',()=>{
   state.config.caixinhas.splice(Number(idx),1);salvarDados();renderCaixinhas();atualizarUI();});
  return;
 }
 excluirCxIdx=Number(idx);
 document.getElementById('excluirCxInfo').innerHTML='<strong>'+escapeHtml(c.nome)+'</strong> tem <strong>'+formatarMoeda(saldo)+'</strong> guardado, que pode ter vindo de meses anteriores.<br>O que fazer com esse saldo? <strong>Essa operação não poderá ser desfeita.</strong>';
 const outras=state.config.caixinhas.map((x,i)=>({x,i})).filter(o=>o.i!==excluirCxIdx);
 const opt=(v,icone,titulo,desc,checked)=>'<label class="opcao-card"><input type="radio" name="excluirCxDestino" value="'+v+'"'+(checked?' checked':'')+'><span class="opcao-icone">'+icone+'</span><span><strong>'+titulo+'</strong><small>'+desc+'</small></span></label>';
 document.getElementById('excluirCxOpcoes').innerHTML=
  opt('transferir','↔️','Transferir pra outra caixinha','Selecione uma existente ou crie uma nova',true)
  +opt('usado','✅','Já foi usado','Reserva utilizada, com descrição, sem pesar no resultado')
  +opt('desconsiderar','🚫','Desconsiderar o saldo','Some do guardado e não volta pro disponível');
 document.getElementById('excluirCxDestinoSelect').innerHTML=
  outras.map(o=>'<option value="'+o.i+'">'+escapeHtml(o.x.nome)+' ('+formatarMoeda(saldoCaixinha(o.x))+')</option>').join('')
  +'<option value="nova">+ Criar caixinha nova</option>';
 document.getElementById('excluirCxNomeNova').value='';
 document.getElementById('excluirCxDescricao').value='';
 atualizarExcluirCxUI();openModal('modalExcluirCaixinha');
}
function atualizarExcluirCxUI(){
 const v=destinoExcluirCx();
 const sel=document.getElementById('excluirCxDestinoSelect').value;
 document.getElementById('excluirCxTransferirWrap').style.display=v==='transferir'?'':'none';
 document.getElementById('excluirCxNovaWrap').style.display=(v==='transferir'&&sel==='nova')?'':'none';
 document.getElementById('excluirCxDescWrap').style.display=v==='usado'?'':'none';
}
function confirmarExcluirCaixinha(){
 const c=state.config.caixinhas[excluirCxIdx];if(!c)return;
 const saldo=saldoCaixinha(c),v=destinoExcluirCx();
 const sel=document.getElementById('excluirCxDestinoSelect').value;
 const nomeNova=document.getElementById('excluirCxNomeNova').value.trim();
 const descricao=document.getElementById('excluirCxDescricao').value.trim();
 if(v==='transferir'&&sel==='nova'&&!nomeNova){showToast('Deletar caixinha','Dê um nome pra caixinha nova.','erro');return;}
 if(v==='usado'&&!descricao){showToast('Deletar caixinha','Descreva como a reserva foi usada.','erro');return;}
 showConfirm('Confirmar exclusão','Deletar "'+c.nome+'" ('+formatarMoeda(saldo)+')? Não tem volta.',()=>{
  if(v==='transferir'){
   if(sel==='nova')state.config.caixinhas.push({nome:nomeNova,alvo:0,saldo});
   else{const dest=state.config.caixinhas[Number(sel)];dest.saldo=Math.round((saldoCaixinha(dest)+saldo)*100)/100;}
  }else{
   if(v==='usado')state.despesas.push({id:Date.now(),categoria:'Uso de reserva',descricao,valor:saldo,
    data:new Date().toISOString().split('T')[0],despesaCorrida:false,pagoComCaixinha:true,baixaExclusao:true});
   state.config.reservaBaixadaMes=state.config.reservaBaixadaMes||{};
   const mes=mesAtualStr();state.config.reservaBaixadaMes[mes]=(state.config.reservaBaixadaMes[mes]||0)+saldo;
  }
  state.config.caixinhas.splice(excluirCxIdx,1);
  salvarDados();closeModal('modalExcluirCaixinha');renderCaixinhas();atualizarUI();
  showToast('Deletar caixinha','Caixinha deletada.');
 });
}
document.addEventListener('change',e=>{
 if(e.target.id==='excluirCxDestinoSelect')atualizarExcluirCxUI();
});

function toggleMetaExpandida(){window._metaExpandida=!window._metaExpandida;renderMetaMensal();}

// v30: guardar com % do disponível, sincronizado com R$
function abrirGuardar(){
 migrarV21();
 if(!(state.config.caixinhas||[]).length){showToast('Guardar','Adicione uma caixinha primeiro.');return;}
 const s=saldoDisponivelGuardar();
 document.getElementById('guardarInfo').textContent=s.rotulo+': '+formatarMoeda(s.base)+' · já guardado: '+formatarMoeda(s.guardado)+' · disponível pra guardar: '+formatarMoeda(s.disponivel);
 ['btnGTValor','btnGTPercent','btnGDValor','btnGDPercent'].forEach(id=>{const b=document.getElementById(id);if(b)b.parentElement.style.display='none';});
 const gt=document.getElementById('guardarTotal');if(gt)gt.closest('.form-group').style.display='none';
 document.getElementById('guardarDist').innerHTML='<p style="color:var(--text-muted);margin-bottom:.75rem">Quanto guardar em cada caixinha? Digite em R$ ou em % do disponível ('+formatarMoeda(s.disponivel)+'), um preenche o outro.</p>'
  +state.config.caixinhas.map((c,i)=>'<div style="display:flex;justify-content:space-between;align-items:center;gap:.6rem;margin-bottom:.6rem;flex-wrap:wrap"><span>'+escapeHtml(c.nome)+' <small style="color:var(--text-muted)">('+formatarMoeda(saldoCaixinha(c))+')</small></span>'
  +'<span style="display:flex;gap:.4rem;align-items:center"><input type="number" min="0" step="0.01" class="form-input dist-input" data-idx="'+i+'" style="max-width:120px" placeholder="R$ 0,00" aria-label="Valor em reais">'
  +'<input type="number" min="0" max="100" step="0.1" class="form-input dist-pct" data-idx="'+i+'" style="max-width:90px" placeholder="%" aria-label="Percentual do disponível"></span></div>').join('');
 atualizarGuardarUI();openModal('modalGuardarDist');
}
document.addEventListener('input',e=>{
 const s=saldoDisponivelGuardar();
 if(e.target.classList.contains('dist-pct')){
  const pct=parseFloat(e.target.value)||0;
  const inp=document.querySelector('.dist-input[data-idx="'+e.target.dataset.idx+'"]');
  if(inp)inp.value=pct>0?(Math.round(s.disponivel*pct)/100).toFixed(2):'';
  atualizarGuardarUI();
 }else if(e.target.classList.contains('dist-input')){
  const v=parseFloat(e.target.value)||0;
  const pct=document.querySelector('.dist-pct[data-idx="'+e.target.dataset.idx+'"]');
  if(pct)pct.value=(v>0&&s.disponivel>0)?(Math.round(v/s.disponivel*1000)/10):'';
 }
});

// v31: selecionar o valor ao focar nos campos numericos dos modais
document.addEventListener('focusin',e=>{
 if(e.target.matches&&e.target.matches('input[type="number"]'))setTimeout(()=>{try{e.target.select();}catch(_){}},0);
});

// v33: utilizar saldo nunca passa do guardado, sem virar despesa
function atualizarResgateUI(){
 const p=planoResgate(),total=totalGuardado();
 const el=document.getElementById('resgatarPreview');
 if(p.valor>total+0.01){
  el.style.color='var(--danger)';
  el.textContent='⚠️ Passa do guardado: você tem '+formatarMoeda(total)+' nas caixinhas. O máximo pra utilizar é esse valor.';
 }else{
  el.style.color='var(--text-muted)';
  el.textContent=p.valor>0
   ?('Sai de: '+p.partes.map(x=>state.config.caixinhas[x.idx].nome+' '+formatarMoeda(x.valor)).join(' · ')
     +' · tudo pago com caixinha, não pesa no mês')
   :'Total guardado: '+formatarMoeda(total);
 }
}
function confirmarResgate(){
 const p=planoResgate(),total=totalGuardado();
 const nome=document.getElementById('resgatarNome').value.trim();
 const data=document.getElementById('resgatarData').value||new Date().toISOString().split('T')[0];
 if(!(p.valor>0)){showToast('Utilizar saldo','Informe o valor.','erro');return;}
 if(p.valor>total+0.01){showToast('Utilizar saldo','Não dá: guardado é '+formatarMoeda(total)+'. Utilizar saldo não pode passar disso.','erro');return;}
 if(!nome){showToast('Utilizar saldo','Informe o motivo do uso do saldo. Ex: Celular novo.','erro');return;}
 p.partes.forEach(x=>{const c=state.config.caixinhas[x.idx];c.saldo=Math.max(0,Math.round((saldoCaixinha(c)-x.valor)*100)/100);});
 state.despesas.push({id:Date.now(),categoria:'Uso de reserva',descricao:nome,valor:Math.round(p.valor*100)/100,data,despesaCorrida:false,pagoComCaixinha:true});
 salvarDados();closeModal('modalResgatar');renderCaixinhas();atualizarUI();
 showToast('Utilizar saldo','Utilizado '+formatarMoeda(p.valor)+' · '+nome);
}

// v35: teto no campo de utilizar saldo
const _abrirResgatarV35=abrirResgatar;
abrirResgatar=function(arg){_abrirResgatarV35(arg);
 const inp=document.getElementById('resgatarValor');if(inp)inp.max=totalGuardado();};

// v45: card Metas bonito, com mini barrinhas das caixinhas
const _renderMetaMensalDashV45=renderMetaMensalDash;
renderMetaMensalDash=function(){
 _renderMetaMensalDashV45();
 const sub=document.getElementById('metasCardSub');
 const totalEl=document.getElementById('caixinhasTotal');
 if(!sub)return;
 migrarV21();
 const cxs=(state.config.caixinhas||[]).filter(c=>c.nome&&c.nome.trim());
 const total=totalGuardado();
 if(totalEl)totalEl.textContent=formatarMoeda(total);
 if(!cxs.length){
  sub.innerHTML='🗂️ Nenhuma caixinha ainda<br><span style="opacity:.85">crie na aba Metas pra guardar</span>';
  return;
 }
 const cores=['#f59e0b','#7c3aed','#10b981','#2563eb','#ec4899'];
 const linhas=cxs.slice(0,3).map((c,i)=>{
  const saldo=saldoCaixinha(c);
  const pct=c.alvo>0?Math.min(100,saldo/c.alvo*100):(total>0?saldo/total*100:0);
  return '<div style="margin-top:.45rem">'
   +'<div style="display:flex;justify-content:space-between;gap:.5rem"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+escapeHtml(c.nome)+'</span><strong>'+formatarMoeda(saldo)+'</strong></div>'
   +'<div style="height:5px;background:var(--bg-secondary,#374151);border-radius:99px;margin-top:.25rem;overflow:hidden"><div style="height:100%;width:'+pct+'%;background:'+cores[i%cores.length]+';border-radius:99px"></div></div></div>';
 }).join('');
 sub.innerHTML='<span style="opacity:.85">guardado em '+cxs.length+' caixinha(s)</span>'+linhas
  +(cxs.length>3?'<div style="margin-top:.35rem;opacity:.85">+'+(cxs.length-3)+' outra(s) · toque p/ detalhar</div>'
                 :'<div style="margin-top:.35rem;opacity:.85">toque p/ detalhar</div>');
};

// v46: Meta do mes como card destaque
const _renderMetaMensalDashV46=renderMetaMensalDash;
renderMetaMensalDash=function(){
 _renderMetaMensalDashV46();
 const el=document.getElementById('metaMensalDash');
 if(!el||el.style.display==='none')return;
 const r=metaMensalResumo();
 const atingida=r.falta<=0;
 const cor=atingida?'#10b981':'#7c3aed';
 el.style.background='linear-gradient(135deg,rgba(124,58,237,.16),rgba(37,99,235,.08))';
 el.style.border='1px solid rgba(124,58,237,.35)';
 el.innerHTML=
  '<div style="display:flex;justify-content:space-between;align-items:center;gap:.5rem">'
  +'<strong style="letter-spacing:.04em;font-size:.8rem;text-transform:uppercase">📅 Meta do mês</strong>'
  +'<span style="background:'+cor+';color:#fff;font-weight:700;font-size:.8rem;padding:.2rem .6rem;border-radius:99px">'+r.pct.toFixed(1).replace('.',',')+'%</span></div>'
  +'<div style="margin-top:.55rem;font-size:1.45rem;font-weight:800;line-height:1.1">'+formatarMoeda(r.feito)
  +' <span style="font-size:.95rem;font-weight:500;color:var(--text-muted)">/ '+formatarMoeda(r.cfg.valor)+'</span></div>'
  +'<div class="meta-barra-trilha">'
  +'<div style="height:100%;width:'+Math.min(100,r.pct)+'%;background:linear-gradient(90deg,#7c3aed,#2563eb);border-radius:99px;transition:width .4s"></div></div>'
  +(atingida
    ?'<div style="margin-top:.65rem;font-weight:700;color:#10b981">🎉 Meta atingida! Tudo acima agora é excedente.</div>'
    :'<div style="display:flex;flex-wrap:wrap;gap:.45rem;margin-top:.65rem;font-size:.82rem">'
     +'<span class="meta-chip">Faltam <strong>'+formatarMoeda(r.falta)+'</strong></span>'
     +'<span class="meta-chip"><strong>'+r.restantes+'</strong> dia(s) restantes</span>'
     +'<span class="meta-chip meta-chip-destaque"><strong>'+formatarMoeda(r.porDia)+'</strong> por dia</span></div>');
};
