// ====== RELATÓRIO ======
function preencherSeletoresMes() {
  const meses = getMesesDisponiveis();
  const select = document.getElementById('relatorioMes');
  select.innerHTML = '<option value="">Selecione o mês</option>' + 
    meses.map(m => `<option value="${m.valor}">${m.label}</option>`).join('');
}

function gerarRelatorio() {
  const mes = document.getElementById('relatorioMes').value;
  
  if (!mes) {
    showToast('Atenção', 'Selecione um mês para gerar o relatório');
    return;
  }
  
  const { receitas, despesas } = getDadosMes(mes);
  
  if (receitas.length === 0 && despesas.length === 0) {
    document.getElementById('relatorioConteudo').innerHTML = `
      <div class="empty-state">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
        </svg>
        <div>Nenhum dado encontrado para este mês</div>
      </div>
    `;
    return;
  }
  
  const totais = calcularTotaisMes({ receitas, despesas });
  const [ano, m] = mes.split('-');
  const data = new Date(parseInt(ano), parseInt(m) - 1);
  const mesNome = data.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  const mesFormatado = mesNome.charAt(0).toUpperCase() + mesNome.slice(1);
  
  const conteudo = document.getElementById('relatorioConteudo');

  // Ganho por KM: média do mês + por dia (só Uber/99, valor bruto)
  const porDia = {};
  receitas.filter(r => r.tipo === 'Uber' || r.tipo === '99').forEach(r => {
    if (!porDia[r.data]) porDia[r.data] = { ganhos: 0, km: 0 };
    porDia[r.data].ganhos += r.valor;
    porDia[r.data].km += (r.km || 0);
  });
  const diasKm = Object.keys(porDia).sort();
  const ganhoKmHtml = `
    <h4 style="margin: 2rem 0 1rem 0;">Ganho por KM</h4>
    <div class="grid grid-4" style="margin-bottom: 1rem;">
      <div style="padding: 1rem; background: var(--bg); border-radius: 8px;">
        <div style="font-size: 0.875rem; color: var(--text-muted);">Média do Mês</div>
        <div style="font-size: 1.5rem; font-weight: 700;">${totais.kmTotal > 0 ? formatarMoeda(totais.ganhoKm) + '/km' : '-'}</div>
        <div style="font-size: 0.875rem; color: var(--text-muted);">${formatarMoeda(totais.ganhosApp)} em ${totais.kmTotal.toFixed(1)} km</div>
      </div>
    </div>
    <div class="table-wrapper" style="margin-bottom: 2rem;">
      <table>
        <thead><tr><th>Dia</th><th>Ganhos Uber/99</th><th>KM</th><th>Média R$/KM</th></tr></thead>
        <tbody>
          ${diasKm.length > 0 ? diasKm.map(dia => `
            <tr>
              <td>${formatarData(dia)}</td>
              <td style="font-weight: 600; color: var(--success);">${formatarMoeda(porDia[dia].ganhos)}</td>
              <td>${porDia[dia].km.toFixed(1)}</td>
              <td style="font-weight: 600;">${porDia[dia].km > 0 ? formatarMoeda(porDia[dia].ganhos / porDia[dia].km) + '/km' : 'sem KM lançado'}</td>
            </tr>`).join('') : '<tr><td colspan="4" style="text-align: center; padding: 2rem;">Sem ganhos Uber/99 no mês</td></tr>'}
        </tbody>
      </table>
    </div>
  `;
  
  conteudo.innerHTML = `
    <div style="margin-bottom: 2rem;">
      <h4 style="margin-bottom: 1rem;">Relatório de ${mesFormatado}</h4>
      <div class="grid grid-4">
        <div style="padding: 1rem; background: var(--bg); border-radius: 8px;">
          <div style="font-size: 0.875rem; color: var(--text-muted);">Total Receitas</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: var(--success);">${formatarMoeda(totais.totalReceitas)}</div>
        </div>
        <div style="padding: 1rem; background: var(--bg); border-radius: 8px;">
          <div style="font-size: 0.875rem; color: var(--text-muted);">Total Despesas</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: var(--danger);">${formatarMoeda(totais.totalDespesas)}</div>${totais.usoReserva>0?'<div style="font-size:.8rem;color:var(--text-muted)">Uso de reserva (caixinha): '+formatarMoeda(totais.usoReserva)+'</div>':''}
        </div>
        <div style="padding: 1rem; background: var(--bg); border-radius: 8px;">
          <div style="font-size: 0.875rem; color: var(--text-muted);">Saldo</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: ${totais.saldoTotal >= 0 ? 'var(--success)' : 'var(--danger)'};">${formatarMoeda(totais.saldoTotal)}</div>
        </div>
        <div style="padding: 1rem; background: var(--bg); border-radius: 8px;">
          <div style="font-size: 0.875rem; color: var(--text-muted);">Desp. de Corrida</div>
          <div style="font-size: 1.5rem; font-weight: 700; color: var(--warning);">${formatarMoeda(totais.despesasCorrida)}</div>
        </div>
      </div>
    </div>
    
    ${ganhoKmHtml}
    <h4 style="margin: 2rem 0 1rem 0;">Receitas (${receitas.length})</h4>
    <div class="table-wrapper" style="margin-bottom: 2rem;">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Tipo</th>
            <th>Valor</th>
            <th>KM</th>
            <th>Descrição</th>
          </tr>
        </thead>
        <tbody>
          ${receitas.length > 0 ? receitas.sort((a, b) => new Date(b.data) - new Date(a.data)).map(r => `
            <tr>
              <td>${formatarData(r.data)}</td>
              <td><span class="badge badge-info">${escapeHtml(r.tipo)}</span></td>
              <td style="font-weight: 600; color: var(--success);">${formatarMoeda(r.valor)}</td>
              <td>${r.km || 0}</td>
              <td style="color: var(--text-muted);">${escapeHtml(r.descricao || '-')}</td>
            </tr>
          `).join('') : '<tr><td colspan="5" style="text-align: center; padding: 2rem;">Nenhuma receita no mês</td></tr>'}
        </tbody>
      </table>
    </div>
    
    <h4 style="margin: 2rem 0 1rem 0;">Despesas (${despesas.length})</h4>
    <div class="table-wrapper">
      <table>
        <thead>
          <tr>
            <th>Data</th>
            <th>Categoria</th>
            <th>Valor</th>
            <th>Tipo</th>
            <th>Descrição</th>
          </tr>
        </thead>
        <tbody>
          ${despesas.length > 0 ? despesas.sort((a, b) => new Date(b.data) - new Date(a.data)).map(d => `
            <tr>
              <td>${formatarData(d.data)}</td>
              <td><span class="badge badge-danger">${escapeHtml(d.categoria)}</span></td>
              <td style="font-weight: 600; color: var(--danger);">${formatarMoeda(d.valor)}</td>
              <td>${d.despesaCorrida ? '<span class="badge badge-warning">Corrida</span>' : 'Normal'}</td>
              <td style="color: var(--text-muted);">${escapeHtml(d.descricao || '-')}</td>
            </tr>
          `).join('') : '<tr><td colspan="5" style="text-align: center; padding: 2rem;">Nenhuma despesa no mês</td></tr>'}
        </tbody>
      </table>
    </div>
  `;
}

function imprimirRelatorio() {
  document.querySelectorAll('.toast').forEach(t => {
    t.style.display = 'none';
  });
  
  setTimeout(() => {
    window.print();
  }, 100);
}

// ====== EXPORTAR/IMPORTAR DADOS ======
function exportarDados() {
  const backup = {
    receitas: state.receitas,
    despesas: state.despesas,
    config: state.config,
    ajusteHistorico: state.ajusteHistorico,
    data: new Date().toISOString(),
    versao: '1.0'
  };
  
  const json = JSON.stringify(backup, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const dataStr = new Date().toISOString().split('T')[0];
  const a = document.createElement('a');
  a.href = url;
  a.download = `financeflow-backup-${dataStr}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
  showToast('Exportado', 'Dados salvos com sucesso');
}

function importarDados(event) {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const backup = JSON.parse(e.target.result);
      
      if (!backup.receitas || !backup.despesas || !backup.config) {
        showToast('Erro', 'Arquivo inválido ou corrompido');
        return;
      }
      
      showConfirm(
        'Importar Dados',
        'Importar vai substituir todos os dados atuais. Deseja continuar?',
        () => {
          state.receitas = backup.receitas || [];
          state.despesas = backup.despesas || [];
          state.config = backup.config || state.config;
          state.ajusteHistorico = backup.ajusteHistorico || [];
          
          salvarDados();
          showToast('Importado', 'Dados restaurados. Recarregando...');
          
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
      );
    } catch (err) {
      showToast('Erro', 'Não foi possível ler o arquivo');
      console.error(err);
    }
  };
  
  reader.readAsText(file);
  event.target.value = '';
}

