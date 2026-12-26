(function () {
  'use strict';
  const sampleJobs = [
    { job_name: 'Z_BASIS_DAILY_HEALTH', status: 'SUCCESS', start_time: '2026-12-26T03:00:00Z', end_time: '2026-12-26T03:04:12Z', duration_minutes: 4.2, host: 'app-sim-01' },
    { job_name: 'Z_FI_POSTING_BATCH', status: 'FAILED', start_time: '2026-12-26T02:45:00Z', end_time: '2026-12-26T02:51:36Z', duration_minutes: 6.6, host: 'app-sim-02' },
    { job_name: 'Z_BW_DELTA_LOAD', status: 'RUNNING', start_time: '2026-12-26T04:10:00Z', end_time: '', duration_minutes: 18.4, host: 'bw-sim-01' },
    { job_name: 'Z_IDOC_REPROCESS', status: 'SUCCESS', start_time: '2026-12-26T01:20:00Z', end_time: '2026-12-26T01:26:48Z', duration_minutes: 6.8, host: 'app-sim-01' },
    { job_name: 'Z_ARCHIVE_CLEANUP', status: 'CANCELLED', start_time: '2026-12-26T00:30:00Z', end_time: '2026-12-26T00:31:00Z', duration_minutes: 1, host: 'app-sim-03' },
    { job_name: 'Z_MM_STOCK_SYNC', status: 'SUCCESS', start_time: '2026-12-25T23:55:00Z', end_time: '2026-12-26T00:01:42Z', duration_minutes: 6.7, host: 'app-sim-02' }
  ];
  const labels = { SUCCESS: 'Sucesso', FAILED: 'Falha', RUNNING: 'Em execução', CANCELLED: 'Cancelado' };
  const els = { body: document.getElementById('jobs-body'), filter: document.getElementById('status-filter'), file: document.getElementById('csv-file'), status: document.getElementById('file-status'), error: document.getElementById('error-box'), empty: document.getElementById('empty-state'), reset: document.getElementById('reset-button') };
  let jobs = sampleJobs;
  function displayTime(value) {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return value;
    return new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false, timeZoneName: 'short' }).format(date);
  }
  function addCell(row, value, className) {
    const cell = document.createElement('td'); if (className) cell.className = className; cell.textContent = value; row.appendChild(cell); return cell;
  }
  function render() {
    const filter = els.filter.value, visible = filter === 'ALL' ? jobs : jobs.filter(job => job.status === filter), summary = JobBasis.summarize(visible);
    document.getElementById('metric-total').textContent = summary.total;
    document.getElementById('metric-success').textContent = summary.counts.SUCCESS;
    document.getElementById('metric-failed').textContent = summary.counts.FAILED;
    document.getElementById('metric-average').textContent = summary.averageMinutes.toFixed(1);
    els.body.replaceChildren();
    for (const job of visible) {
      const row = document.createElement('tr'); addCell(row, job.job_name, 'job-name');
      const statusCell = document.createElement('td'), badge = document.createElement('span');
      badge.className = `badge badge-${job.status.toLowerCase()}`; badge.textContent = labels[job.status] || job.status; statusCell.appendChild(badge); row.appendChild(statusCell);
      addCell(row, displayTime(job.start_time)); addCell(row, displayTime(job.end_time)); addCell(row, `${Number(job.duration_minutes).toFixed(1)} min`); addCell(row, job.host); els.body.appendChild(row);
    }
    els.empty.hidden = visible.length !== 0;
  }
  els.filter.addEventListener('change', render);
  els.file.addEventListener('change', async () => {
    const file = els.file.files && els.file.files[0]; if (!file) return;
    els.error.hidden = true;
    try {
      const parsed = JobBasis.parseJobsCSV(await file.text()); jobs = parsed;
      els.status.textContent = `${file.name} carregado localmente · ${parsed.length} job(s). Nenhum dado foi enviado.`; render();
    } catch (error) {
      els.error.textContent = `Não foi possível carregar o CSV: ${error.message}`; els.error.hidden = false; els.status.textContent = 'A amostra anterior foi mantida.';
    } finally { els.file.value = ''; }
  });
  els.reset.addEventListener('click', () => { jobs = sampleJobs; els.filter.value = 'ALL'; els.error.hidden = true; els.status.textContent = 'Exibindo amostra fictícia incorporada.'; render(); });
  render();
})();
