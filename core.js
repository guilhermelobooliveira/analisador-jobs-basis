(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.JobBasis = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';
  const STATUSES = ['SUCCESS', 'FAILED', 'RUNNING', 'CANCELLED'];
  const REQUIRED = ['job_name', 'status', 'start_time', 'end_time', 'duration_minutes', 'host'];
  function parseCSV(text) {
    if (typeof text !== 'string') throw new Error('O conteúdo do arquivo não é texto.');
    const input = text.replace(/^\uFEFF/, '');
    const rows = []; let row = [], cell = '', quoted = false, afterQuote = false;
    for (let i = 0; i < input.length; i++) {
      const ch = input[i];
      if (quoted) {
        if (ch === '"') { if (input[i + 1] === '"') { cell += '"'; i++; } else { quoted = false; afterQuote = true; } }
        else cell += ch;
        continue;
      }
      if (afterQuote && ch !== ',' && ch !== '\r' && ch !== '\n' && ch !== ' ' && ch !== '\t') throw new Error(`CSV inválido: caractere inesperado após aspas (posição ${i + 1}).`);
      if (ch === '"') { if (cell.length || afterQuote) throw new Error(`CSV inválido: aspas em campo não citado (posição ${i + 1}).`); quoted = true; afterQuote = false; }
      else if (ch === ',') { row.push(cell.trim()); cell = ''; afterQuote = false; }
      else if (ch === '\r' || ch === '\n') { if (ch === '\r' && input[i + 1] === '\n') i++; row.push(cell.trim()); rows.push(row); row = []; cell = ''; afterQuote = false; }
      else { cell += ch; if (ch !== ' ' && ch !== '\t') afterQuote = false; }
    }
    if (quoted) throw new Error('CSV inválido: campo entre aspas não foi fechado.');
    if (cell.length || row.length || afterQuote) { row.push(cell.trim()); rows.push(row); }
    return rows.filter(r => !(r.length === 1 && r[0] === ''));
  }
  function parseJobsCSV(text) {
    const rows = parseCSV(text);
    if (rows.length < 2) throw new Error('O CSV precisa ter um cabeçalho e ao menos uma linha de job.');
    const headers = rows[0].map(h => h.trim().toLowerCase());
    const duplicates = headers.filter((h, i) => headers.indexOf(h) !== i);
    if (duplicates.length) throw new Error(`Cabeçalho duplicado: ${[...new Set(duplicates)].join(', ')}.`);
    const missing = REQUIRED.filter(h => !headers.includes(h));
    if (missing.length) throw new Error(`Colunas obrigatórias ausentes: ${missing.join(', ')}.`);
    const index = Object.fromEntries(headers.map((h, i) => [h, i]));
    return rows.slice(1).map((cells, n) => {
      const line = n + 2;
      if (cells.length !== headers.length) throw new Error(`Linha ${line}: esperadas ${headers.length} colunas, recebidas ${cells.length}.`);
      const get = key => (cells[index[key]] || '').trim();
      const job_name = get('job_name'), status = get('status').toUpperCase(), start_time = get('start_time'), end_time = get('end_time'), duration_minutes = get('duration_minutes'), host = get('host');
      if (!job_name) throw new Error(`Linha ${line}: job_name não pode ficar vazio.`);
      if (!STATUSES.includes(status)) throw new Error(`Linha ${line}: status inválido. Use ${STATUSES.join(', ')}.`);
      if (!start_time || Number.isNaN(Date.parse(start_time))) throw new Error(`Linha ${line}: start_time deve ser uma data/hora válida.`);
      if (end_time && Number.isNaN(Date.parse(end_time))) throw new Error(`Linha ${line}: end_time deve ser uma data/hora válida ou vazio.`);
      if (status === 'RUNNING' && end_time) throw new Error(`Linha ${line}: job RUNNING deve ter end_time vazio.`);
      if (status !== 'RUNNING' && !end_time) throw new Error(`Linha ${line}: end_time é obrigatório para jobs finalizados.`);
      const duration = Number(duration_minutes);
      if (!duration_minutes || !Number.isFinite(duration) || duration < 0) throw new Error(`Linha ${line}: duration_minutes deve ser um número maior ou igual a zero.`);
      if (!host) throw new Error(`Linha ${line}: host não pode ficar vazio.`);
      return { job_name, status, start_time, end_time, duration_minutes: duration, host };
    });
  }
  function summarize(jobs) {
    const counts = Object.fromEntries(STATUSES.map(status => [status, 0])); let totalMinutes = 0;
    for (const job of jobs) { counts[job.status] = (counts[job.status] || 0) + 1; totalMinutes += job.duration_minutes; }
    return { total: jobs.length, counts, averageMinutes: jobs.length ? totalMinutes / jobs.length : 0 };
  }
  return { STATUSES, REQUIRED, parseCSV, parseJobsCSV, summarize };
});
