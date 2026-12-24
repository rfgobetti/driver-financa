// ====== UI UPDATE ======
function atualizarLabelMesAtual() {
  const hoje = new Date();
  const mesNome = hoje.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  document.getElementById('mesAtualLabel').textContent = mesNome.charAt(0).toUpperCase() + mesNome.slice(1);
}

function atualizarUI() {
  if(typeof renderMetaMensalDash==='function') renderMetaMensalDash();
  const totais = calcularTotaisMes(getDadosMesAtual());
  const basePositiva = baseMetasValor();
  const caixinhas = calcularCaixinhas(basePositiva);
  const caixinhasTotal = caixinhas.reduce((sum, c) => sum + c.valor, 0);
  
  const saldoEl = document.getElementById('saldoTotal');
  saldoEl.textContent = formatarMoeda(totais.saldoTotal);
  saldoEl.className = 'card-value' + (totais.saldoTotal < 0 ? ' negative' : '');
  
  const saldoTotal = totais.saldoTotal;
  const divEl=document.getElementById('dividaCarregadaInfo');
  if(divEl){const rest=dividaRestante();
    divEl.style.display=rest>0.01?'block':'none';
    divEl.textContent=rest>0.01?('⚠️ Dívida carregada: '+formatarMoeda(rest)+' — abatida dos próximos ganhos antes das metas'):'';}
  const saldoDevedorInfo = document.getElementById('saldoDevedorInfo');
  if (saldoTotal < 0) {
    const baseCaixinhas = state.config.baseMetas === 'total' ? saldoTotal : totais.ganhoLiquidoCorridas;
    const caixinhasAntes = Math.max(0, state.config.caixinhas.reduce((sum, c) => sum + (baseCaixinhas * c.percentual / 100), 0));
    const saldoDevedor = Math.abs(saldoTotal) - caixinhasAntes;
    
    if (saldoDevedor > 0.01) {
      saldoDevedorInfo.style.display = 'block';
      saldoDevedorInfo.textContent = `Saldo Devedor: ${formatarMoeda(saldoDevedor)}`;
    } else {
      saldoDevedorInfo.style.display = 'none';
    }
  } else {
    saldoDevedorInfo.style.display = 'none';
  }
  
  const _objMode = state.config.modoMetas==='objetivo';
  document.getElementById('caixinhasCardTitle').textContent = 'Metas';
  document.getElementById('caixinhasTotal').textContent = formatarMoeda(caixinhasTotal);
  
  const ajusteInfo = document.getElementById('ajusteInfo');
  const alertAjuste = document.getElementById('alertAjuste');
  const ajustado = caixinhas.some(c => c.ajustado);
  
  if (ajustado && saldoTotal < 0) {
    const valorAjuste = Math.abs(saldoTotal);
    ajusteInfo.style.display = 'block';
    ajusteInfo.textContent = `⚠️ ${formatarMoeda(valorAjuste)} usado das metas`;
    
    alertAjuste.style.display = 'flex';
    document.getElementById('alertAjusteText').textContent = 
      `${formatarMoeda(valorAjuste)} foi retirado das metas para cobrir despesas`;
  } else {
    ajusteInfo.style.display = 'none';
    alertAjuste.style.display = 'none';
  }
  
  document.getElementById('ganhosApp').textContent = formatarMoeda(totais.ganhosApp);
  const _rd=document.getElementById('resultadoDetalhe');if(_rd)_rd.textContent='Receita total − Despesas total';
  const _rt=document.getElementById('receitasMesTotal');if(_rt){_rt.textContent=formatarMoeda(totais.totalReceitas);
   document.getElementById('receitasMesDetalhe').textContent='toque p/ detalhar';}
  const _gd=document.getElementById('ganhosAppDetalhe');if(_gd)atualizarFaturamentoCard();
  const despEl=document.getElementById('despesasTotalDash');
  if(despEl){despEl.textContent=formatarMoeda(totais.totalDespesas);
    document.getElementById('despesasDetalheDash').textContent='toque p/ detalhar';}
  if(typeof renderProgressoDash==='function') renderProgressoDash();
  
  if (totais.kmTotal > 0) {
    document.getElementById('ganhoKm').textContent = formatarMoeda(totais.ganhoKm) + ' por km';
  } else {
    document.getElementById('ganhoKm').textContent = 'R$ 0,00';
  }
  document.getElementById('kmTotal').textContent = `Total: ${totais.kmTotal.toFixed(1)} km rodados`;
  
  const _gl=document.getElementById('ganhoLiquidoCorridas');if(_gl)_gl.textContent=formatarMoeda(totais.ganhoLiquidoCorridas);
  document.getElementById('receitasExtras').textContent = formatarMoeda(totais.receitasExtras);
  
  renderizarTabelaReceitas();
  renderizarTabelaDespesas();
  renderizarMetas();
  
  atualizarToggleBase();
}

function renderizarTabelaReceitas() {
  const { receitas } = historicoDados('receitas');
  const tbody = document.getElementById('tbodyReceitas');
  
  if (receitas.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>Nenhuma receita registrada</div>
        </td>
      </tr>
    `;
    return;
  }
  
  tbody.innerHTML = receitas.sort((a, b) => new Date(b.data) - new Date(a.data)).map(r => `
    <tr>
      <td>${formatarData(r.data)}</td>
      <td><span class="badge badge-info">${escapeHtml(r.tipo)}</span></td>
      <td style="font-weight: 600; color: var(--success);">${formatarMoeda(r.valor)}</td>
      <td>${r.km || 0} km</td>
      <td style="color: var(--text-muted);">${escapeHtml(r.descricao || '-')}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-icon" data-action="editarReceita" data-arg="${r.id}" title="Editar lançamento" style="color: var(--text);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="btn-icon" data-action="excluirReceita" data-arg="${r.id}" title="Excluir" style="color: var(--danger);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function renderizarTabelaDespesas() {
  const { despesas } = historicoDados('despesas');
  const tbody = document.getElementById('tbodyDespesas');
  
  if (despesas.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="6" class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <line x1="12" y1="8" x2="12" y2="12"/>
            <line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div>Nenhuma despesa registrada</div>
        </td>
      </tr>
    `;
    return;
  }
  
  tbody.innerHTML = despesas.sort((a, b) => new Date(b.data) - new Date(a.data)).map(d => `
    <tr>
      <td>${formatarData(d.data)}</td>
      <td><span class="badge badge-danger">${escapeHtml(d.categoria)}</span></td>
      <td style="font-weight: 600; color: var(--danger);">${formatarMoeda(d.valor)}</td>
      <td>${d.despesaCorrida ? '<span class="badge badge-warning">Corrida</span>' : '<span class="badge" style="background: var(--bg);">Normal</span>'}</td>
      <td style="color: var(--text-muted);">${escapeHtml(d.descricao || '-')}</td>
      <td>
        <div class="action-buttons">
          <button class="btn-icon" data-action="editarDespesa" data-arg="${d.id}" title="Editar lançamento" style="color: var(--text);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button class="btn-icon" data-action="excluirDespesa" data-arg="${d.id}" title="Excluir" style="color: var(--danger);">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
            </svg>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}



function coberturaMetasMes(totais){return (state.config.caixinhas||[]).reduce((s,c)=>s+(c.saldo!=null?c.saldo:(c.valorManual||0)),0);}
function dividaCarregada(){
  const hoje=new Date(), atual=hoje.getFullYear()+'-'+String(hoje.getMonth()+1).padStart(2,'0');
  const meses=[...new Set([...state.receitas,...state.despesas].map(x=>(x.data||'').slice(0,7)).filter(m=>m&&m<atual))].sort();
  let divida=0;
  meses.forEach(m=>{
    const t=calcularTotaisMes(getDadosMes(m));
    if(t.saldoTotal>=0) divida=Math.max(0,divida-t.saldoTotal);
    else divida+=Math.max(0,Math.abs(t.saldoTotal)-coberturaMetasMes(t));
  });
  return divida;
}
function dividaRestante(){
  const t=calcularTotaisMes(getDadosMesAtual());
  return Math.max(0,dividaCarregada()-Math.max(0,t.saldoTotal));
}
function baseMetasValor(){
  const t=calcularTotaisMes(getDadosMesAtual());
  const base=state.config.baseMetas==='total'?t.saldoTotal:t.ganhoLiquidoCorridas;
  return Math.max(0,base-dividaCarregada());
}
function alternarModoConfig(){
  const modo=document.querySelector('input[name="modoMetas"]:checked')?.value||'caixinhas';
  document.getElementById('blocoObjetivo').style.display=modo==='objetivo'?'block':'none';
  document.getElementById('blocoCaixinhas').style.display=modo==='objetivo'?'none':'block';
}
function renderizarMetas() {
  if(typeof renderMetaMensal==='function') renderMetaMensal(); if(typeof renderObjetivos==='function') renderObjetivos(); if(typeof renderCaixinhas==='function') renderCaixinhas();
  const totais = calcularTotaisMes(getDadosMesAtual());
  const base = baseMetasValor();
  const basePositiva = base >= 0 ? base : 0;
  const baseLabel = state.config.baseMetas === 'total' ? '💰 Saldo Total' : '🚗 Lucro Uber/99';
  const caixinhas = calcularCaixinhas(basePositiva);
  
  document.getElementById('baseValorGrande').textContent = formatarMoeda(basePositiva);
  
  const grid = document.getElementById('metasGrid'); if(!grid) return;

  if (state.config.modoMetas === 'objetivo') {
    const obj = state.config.objetivo || { nome: '', valor: 0 };
    if (!obj.nome || !(obj.valor > 0)) {
      grid.innerHTML = `<div class="card" style="width:100%"><div class="empty-state">
        <div style="margin-bottom:1rem">Nenhum objetivo configurado (opcional)</div>
        <button class="btn btn-primary" data-action="openConfigModal">Configurar Agora</button></div></div>`;
      return;
    }
    const pct = Math.min(100, basePositiva / obj.valor * 100);
    const falta = Math.max(0, obj.valor - basePositiva);
    grid.innerHTML = `
      <div class="meta-card" style="width:100%">
        <div class="meta-header"><div class="meta-title">🎯 ${escapeHtml(obj.nome)}</div><div class="meta-percent">${pct.toFixed(1)}%</div></div>
        <div style="font-size:2rem;font-weight:700;margin:1rem 0">${formatarMoeda(Math.min(basePositiva,obj.valor))} <span style="font-size:1rem;color:var(--text-muted)">de ${formatarMoeda(obj.valor)}</span></div>
        <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
        <div style="font-size:.875rem;color:var(--text-muted);margin-top:.5rem">
          ${falta>0 ? 'Faltam '+formatarMoeda(falta) : '🎉 Objetivo atingido!'} ·
          Base: ${baseLabel} · ${state.config.viradaMes!=='reset'?'acumulando mês a mês':'reseta todo mês'}
        </div>
      </div>`;
    return;
  }
  
  if (!state.config.caixinhas.length || !state.config.caixinhas.some(c=>c.nome && c.nome.trim())) {
    grid.innerHTML = `
      <div class="card" style="width: 100%;">
        <div class="empty-state">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2v20m-8-8h16M4 6h16M4 16h16"/>
          </svg>
          <div style="margin-bottom: 1rem;">Nenhuma caixinha configurada (opcional)</div>
          <button class="btn btn-primary" data-action="openConfigModal">Configurar Agora</button>
        </div>
      </div>
    `;
    return;
  }
  
  grid.innerHTML = caixinhas.map((caixa, i) => {
    return `
      <div class="meta-card ${caixa.ajustado ? 'adjusted' : ''}">
        <div class="meta-header">
          <div class="meta-title">${escapeHtml(caixa.nome)}</div>
          <div class="meta-percent">${caixa.percentual}%</div>
        </div>
        <div style="font-size: 2rem; font-weight: 700; margin: 1rem 0;">
          ${formatarMoeda(caixa.valor)}
        </div>
        ${caixa.ajustado ? `
          <div style="font-size: 0.75rem; color: var(--text-muted); text-decoration: line-through; margin-bottom: 0.5rem;">
            Valor original: ${formatarMoeda(caixa.valorOriginal)}
          </div>
          <div style="font-size: 0.875rem; color: var(--warning); font-weight: 600;">
            ⚠️ Ajustado automaticamente
          </div>
        ` : ''}
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${Math.min((caixa.valor / caixa.valorOriginal) * 100 || 0, 100)}%"></div>
        </div>
        <div style="font-size: 0.875rem; color: var(--text-muted); margin-top: 0.5rem;">
          Base: ${baseLabel} (${formatarMoeda(basePositiva)}) · ${state.config.viradaMes!=='reset'?'acumulando mês a mês':'reseta todo mês'}
        </div>
      </div>
    `;
  }).join('');
}

function renderizarHistoricoAjustes() {
  const container = document.getElementById('historicoAjustes');
  const btnLimpar = document.getElementById('btnLimparHistorico');
  
  if (state.ajusteHistorico.length === 0) {
    container.innerHTML = `
      <div class="empty-state" style="padding: 2rem 1rem;">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
        </svg>
        <div>Nenhum ajuste automático registrado</div>
      </div>
    `;
    btnLimpar.style.display = 'none';
    return;
  }
  
  btnLimpar.style.display = 'inline-flex';
  
  container.innerHTML = state.ajusteHistorico.slice(0, 5).map(ajuste => `
    <div class="historico-item">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
        <div style="font-weight: 600;">Ajuste Automático</div>
        <span class="badge badge-warning">${formatarData(ajuste.data)}</span>
      </div>
      <div style="font-size: 0.875rem; color: var(--text-muted);">
        <div>Valor retirado: ${formatarMoeda(ajuste.valorAjuste)}</div>
        <div>Caixinhas: ${formatarMoeda(ajuste.totalCaixinhasAntes)} → ${formatarMoeda(ajuste.totalCaixinhasDepois)}</div>
        ${ajuste.saldoDevedor > 0 ? `<div style="color: var(--danger); font-weight: 600; margin-top: 0.25rem;">Saldo Devedor: ${formatarMoeda(ajuste.saldoDevedor)}</div>` : ''}
      </div>
    </div>
  `).join('');
}

function limparHistoricoAjustes() {
  showConfirm(
    'Limpar Histórico',
    'Remover registro de ajustes automáticos? Esta ação não pode ser desfeita.',
    () => {
      state.ajusteHistorico = [];
      state.ultimoAjuste = null;
      salvarDados();
      showToast('Histórico Limpo', 'Todos os registros de ajuste foram removidos');
      atualizarUI();
    }
  );
}

// ====== COMPARAÇÃO MENSAL ======
function preencherSeletoresComparacao() {
  const meses = getMesesDisponiveis();
  const select1 = document.getElementById('comparacaoMes1');
  const select2 = document.getElementById('comparacaoMes2');
  
  const options = meses.map(m => `<option value="${m.valor}">${m.label}</option>`).join('');
  
  select1.innerHTML = '<option value="">Selecione</option>' + options;
  select2.innerHTML = '<option value="">Selecione</option>' + options;
}

function getMesesDisponiveis() {
  const mesesSet = new Set();
  
  [...state.receitas, ...state.despesas].forEach(item => {
    const [ano, mes] = item.data.split('-');
    mesesSet.add(`${ano}-${mes}`);
  });
  
  const meses = Array.from(mesesSet).sort().reverse();
  
  return meses.map(am => {
    const [ano, mes] = am.split('-');
    const data = new Date(parseInt(ano), parseInt(mes) - 1);
    const label = data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return {
      valor: am,
      label: label.charAt(0).toUpperCase() + label.slice(1)
    };
  });
}

function atualizarComparacao() {
  const mes1 = document.getElementById('comparacaoMes1').value;
  const mes2 = document.getElementById('comparacaoMes2').value;
  
  const conteudo = document.getElementById('comparacaoConteudo');
  const vazio = document.getElementById('comparacaoVazia');
  
  if (!mes1 || !mes2) {
    conteudo.style.display = 'none';
    vazio.style.display = 'block';
    return;
  }
  
  conteudo.style.display = 'block';
  vazio.style.display = 'none';
  
  const dados1 = calcularTotaisMes(getDadosMes(mes1));
  const dados2 = calcularTotaisMes(getDadosMes(mes2));
  
  const [ano1, m1] = mes1.split('-');
  const [ano2, m2] = mes2.split('-');
  const data1 = new Date(parseInt(ano1), parseInt(m1) - 1);
  const data2 = new Date(parseInt(ano2), parseInt(m2) - 1);
  const label1 = data1.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
  const label2 = data2.toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' });
  
  document.getElementById('comp1GanhosLabel').textContent = label1;
  document.getElementById('comp2GanhosLabel').textContent = label2;
  
  document.getElementById('comp1Ganhos').textContent = formatarMoeda(dados1.totalReceitas);
  document.getElementById('comp2Ganhos').textContent = formatarMoeda(dados2.totalReceitas);
  
  const diffGanhos = calcularDiferenca(dados1.totalReceitas, dados2.totalReceitas);
  const diffGanhosEl = document.getElementById('compDiffGanhos');
  diffGanhosEl.textContent = diffGanhos.text;
  diffGanhosEl.className = 'comparison-diff ' + diffGanhos.classe;
  
  document.getElementById('comp1Despesas').textContent = formatarMoeda(dados1.totalDespesas);
  document.getElementById('comp2Despesas').textContent = formatarMoeda(dados2.totalDespesas);
  
  const diffDespesas = calcularDiferenca(dados1.totalDespesas, dados2.totalDespesas);
  const diffDespesasEl = document.getElementById('compDiffDespesas');
  diffDespesasEl.textContent = diffDespesas.text;
  diffDespesasEl.className = 'comparison-diff ' + (diffDespesas.valor > 0 ? 'negative' : 'positive');
  
  document.getElementById('comp1Lucro').textContent = formatarMoeda(dados1.saldoTotal);
  document.getElementById('comp2Lucro').textContent = formatarMoeda(dados2.saldoTotal);
  
  const diffLucro = calcularDiferenca(dados1.saldoTotal, dados2.saldoTotal);
  const diffLucroEl = document.getElementById('compDiffLucro');
  diffLucroEl.textContent = diffLucro.text;
  diffLucroEl.className = 'comparison-diff ' + diffLucro.classe;
  
  document.getElementById('comp1GanhoKm').textContent = formatarMoeda(dados1.ganhoKm);
  document.getElementById('comp2GanhoKm').textContent = formatarMoeda(dados2.ganhoKm);
  const _k1=document.getElementById('comp1Km');if(_k1){_k1.textContent=dados1.kmTotal.toFixed(1).replace('.',',')+' km';
   document.getElementById('comp2Km').textContent=dados2.kmTotal.toFixed(1).replace('.',',')+' km';
   const diffKm=calcularDiferenca(dados1.kmTotal,dados2.kmTotal);
   const dk=document.getElementById('compDiffKm');dk.textContent=diffKm.text;dk.className='comparison-diff '+diffKm.classe;}
  
  atualizarGraficoBarras(dados1, dados2);
}

function calcularDiferenca(valor1, valor2) {
  if (valor1 === 0) {
    return { valor: 0, text: 'N/A', classe: '' };
  }
  
  const diferenca = ((valor2 - valor1) / Math.abs(valor1)) * 100;
  const sinal = diferenca >= 0 ? '+' : '';
  
  return {
    valor: diferenca,
    text: `${sinal}${diferenca.toFixed(1)}%`,
    classe: diferenca >= 0 ? 'positive' : 'negative'
  };
}

function atualizarGraficoBarras(dados1, dados2) {
  const maxGanhos = Math.max(dados1.totalReceitas, dados2.totalReceitas) || 1;
  const maxDespesas = Math.max(dados1.totalDespesas, dados2.totalDespesas) || 1;
  const maxLucro = Math.max(Math.abs(dados1.saldoTotal), Math.abs(dados2.saldoTotal)) || 1;
  
  const bar1Ganhos = document.getElementById('bar1Ganhos');
  const bar2Ganhos = document.getElementById('bar2Ganhos');
  bar1Ganhos.style.height = `${(dados1.totalReceitas / maxGanhos) * 100}%`;
  bar2Ganhos.style.height = `${(dados2.totalReceitas / maxGanhos) * 100}%`;
  bar1Ganhos.innerHTML = dados1.totalReceitas > 0 ? '<span class="bar-value" title="'+formatarMoeda(dados1.totalReceitas)+'">'+formatarCompacto(dados1.totalReceitas)+'</span>' : '';
  bar2Ganhos.innerHTML = dados2.totalReceitas > 0 ? '<span class="bar-value" title="'+formatarMoeda(dados2.totalReceitas)+'">'+formatarCompacto(dados2.totalReceitas)+'</span>' : '';
  
  const bar1Despesas = document.getElementById('bar1Despesas');
  const bar2Despesas = document.getElementById('bar2Despesas');
  bar1Despesas.style.height = `${(dados1.totalDespesas / maxDespesas) * 100}%`;
  bar2Despesas.style.height = `${(dados2.totalDespesas / maxDespesas) * 100}%`;
  bar1Despesas.innerHTML = dados1.totalDespesas > 0 ? '<span class="bar-value" title="'+formatarMoeda(dados1.totalDespesas)+'">'+formatarCompacto(dados1.totalDespesas)+'</span>' : '';
  bar2Despesas.innerHTML = dados2.totalDespesas > 0 ? '<span class="bar-value" title="'+formatarMoeda(dados2.totalDespesas)+'">'+formatarCompacto(dados2.totalDespesas)+'</span>' : '';
  
  const bar1Lucro = document.getElementById('bar1Lucro');
  const bar2Lucro = document.getElementById('bar2Lucro');
  const altura1Lucro = (Math.abs(dados1.saldoTotal) / maxLucro) * 100;
  const altura2Lucro = (Math.abs(dados2.saldoTotal) / maxLucro) * 100;
  bar1Lucro.style.height = `${altura1Lucro}%`;
  bar2Lucro.style.height = `${altura2Lucro}%`;
  bar1Lucro.style.background = dados1.saldoTotal >= 0 ? '#10b981' : 'linear-gradient(180deg, var(--danger), #f87171)';
  bar2Lucro.style.background = dados2.saldoTotal >= 0 ? '#047857' : 'linear-gradient(180deg, var(--danger), #f87171)';
  bar1Lucro.innerHTML = dados1.saldoTotal !== 0 ? '<span class="bar-value" title="'+formatarMoeda(dados1.saldoTotal)+'">'+formatarCompacto(dados1.saldoTotal)+'</span>' : '';
  bar2Lucro.innerHTML = dados2.saldoTotal !== 0 ? '<span class="bar-value" title="'+formatarMoeda(dados2.saldoTotal)+'">'+formatarCompacto(dados2.saldoTotal)+'</span>' : '';
}


// v40: seletor de mes e busca por observacao no historico (so exibicao)
function historicoDados(tipo){
 const mesEl=document.getElementById(tipo==='receitas'?'histMesReceitas':'histMesDespesas');
 const buscaEl=document.getElementById(tipo==='receitas'?'histBuscaReceitas':'histBuscaDespesas');
 if(mesEl&&!mesEl.dataset.iniciado){mesEl.dataset.iniciado='1';mesEl.value=mesAtualStr();}
 const mes=mesEl?mesEl.value:'';
 const termo=(buscaEl?buscaEl.value:'').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const lista=(tipo==='receitas'?state.receitas:state.despesas).filter(x=>{
  if(mes&&(x.data||'').slice(0,7)!==mes)return false;
  if(!termo)return true;
  const texto=((x.descricao||'')+' '+(x.tipo||'')+' '+(x.categoria||''))
   .toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
  return texto.includes(termo);
 });
 return tipo==='receitas'?{receitas:lista}:{despesas:lista};
}
function limparFiltroHistorico(tipo){
 const mesEl=document.getElementById(tipo==='receitas'?'histMesReceitas':'histMesDespesas');
 const buscaEl=document.getElementById(tipo==='receitas'?'histBuscaReceitas':'histBuscaDespesas');
 if(mesEl)mesEl.value=mesAtualStr();
 if(buscaEl)buscaEl.value='';
 if(tipo==='receitas')renderizarTabelaReceitas();else renderizarTabelaDespesas();
}
document.addEventListener('input',e=>{
 if(e.target.id==='histMesReceitas'||e.target.id==='histBuscaReceitas')renderizarTabelaReceitas();
 if(e.target.id==='histMesDespesas'||e.target.id==='histBuscaDespesas')renderizarTabelaDespesas();
});

// v42: Faturamento do Motorista configuravel
const TIPOS_MOTORISTA=['Uber','99','Entregas','Corrida Particular'];
function configFaturamento(){
 state.config.faturamentoVisivel=state.config.faturamentoVisivel||{dia:false,ontem:false};
 return state.config.faturamentoVisivel;
}
function resumoCorridasPeriodo(pred){
 const lista=state.receitas.filter(r=>TIPOS_MOTORISTA.includes(r.tipo)&&pred(r.data||''));
 return {qtd:lista.length,valor:lista.reduce((s,r)=>s+r.valor,0),km:lista.reduce((s,r)=>s+(r.km||0),0)};
}
function atualizarFaturamentoCard(){
 const el=document.getElementById('ganhosAppDetalhe');if(!el)return;
 const cfg=configFaturamento(),hoje=new Date();
 const iso=d=>d.toISOString().split('T')[0];
 const ontem=new Date(hoje);ontem.setDate(hoje.getDate()-1);
 const mes=mesAtualStr();
 const linhas=[];
 if(cfg.dia){const r=resumoCorridasPeriodo(d=>d===iso(hoje));
  linhas.push('Hoje: '+formatarMoeda(r.valor)+' · '+r.km.toFixed(0)+' km'+(r.km>0?' · '+formatarMoeda(r.valor/r.km)+'/km':''));}
 if(cfg.ontem){const r=resumoCorridasPeriodo(d=>d===iso(ontem));
  linhas.push('Ontem: '+formatarMoeda(r.valor)+' · '+r.km.toFixed(0)+' km'+(r.km>0?' · '+formatarMoeda(r.valor/r.km)+'/km':''));}
 el.innerHTML=(linhas.length?linhas.join('<br>')+'<br>':'')+'toque p/ detalhar';
}
function abrirConfigFaturamento(){
 const cfg=configFaturamento();
 document.getElementById('fatVisDia').checked=!!cfg.dia;
 document.getElementById('fatVisOntem').checked=!!cfg.ontem;
 openModal('modalConfigFaturamento');
}
function salvarConfigFaturamento(){
 state.config.faturamentoVisivel={
  dia:document.getElementById('fatVisDia').checked,
  ontem:document.getElementById('fatVisOntem').checked};
 salvarDados();closeModal('modalConfigFaturamento');atualizarFaturamentoCard();
 showToast('Faturamento do Motorista','Configuração salva.');
}
