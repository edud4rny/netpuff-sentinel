/* ===== NETPUFF SENTINEL — REPORTS MODULE ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {
const Store = () => window.NPS.Store;
const toast = (msg, type) => window.NPS.App && window.NPS.App.toast(msg, type);

function renderReports(container) {
  const analysis = Store().getState('sentinelAnalysis');
  const experiments = Store().getState('experiments') || [];

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item">NetPuff Sentinel</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Reportes</span></div>
        <h1 class="page-title">Reportes y Exportaciones</h1>
      </div>
    </div>
    <div class="page-body">
      <!-- Current analysis report -->
      <div class="report-card mb-5">
        <div class="report-card-header">
          <div>
            <div class="card-title">Resumen del análisis actual</div>
            <div class="text-xs text-muted mt-1">${analysis ? `Análisis del ${new Date(analysis.timestamp).toLocaleString('es-PE')}` : 'Sin análisis disponible'}</div>
          </div>
          <div class="report-actions">
            <button class="btn btn-secondary btn-sm" onclick="NPS.Reports.exportCurrentCSV()" ${!analysis?'disabled':''}>↓ CSV</button>
            <button class="btn btn-secondary btn-sm" onclick="NPS.Reports.exportCurrentJSON()" ${!analysis?'disabled':''}>↓ JSON</button>
            <button class="btn btn-secondary btn-sm" onclick="NPS.Reports.printReport()" ${!analysis?'disabled':''}>🖨 Imprimir</button>
          </div>
        </div>
        <div class="report-card-body">
          ${analysis ? `
          <div class="report-watermark mb-4">DATOS DE DEMOSTRACIÓN — PROTOTIPO DE INVESTIGACIÓN — NetPuff Sentinel 2026</div>
          <div class="kpi-grid">
            <div><div class="text-xs text-muted">Total sesiones</div><div class="font-bold text-lg">${analysis.totalSessions}</div></div>
            <div><div class="text-xs text-muted">Humanas simuladas</div><div class="font-bold text-lg text-green">${analysis.humanSessions}</div></div>
            <div><div class="text-xs text-muted">Artificiales</div><div class="font-bold text-lg text-red">${analysis.botSessions}</div></div>
            <div><div class="text-xs text-muted">Modelo</div><div class="font-bold text-lg">${analysis.modelKey}</div></div>
          </div>` : '<div class="empty-state"><div class="empty-title">Sin análisis</div><div class="empty-desc">Ejecute un análisis en el motor de detección</div></div>'}
        </div>
      </div>

      <!-- Experiment history -->
      <div class="report-card mb-5">
        <div class="report-card-header">
          <div class="card-title">Histórico de experimentos</div>
          <div class="report-actions">
            <button class="btn btn-secondary btn-sm" onclick="NPS.Reports.exportExperimentsCSV()">↓ CSV</button>
          </div>
        </div>
        <div class="report-card-body">
          ${experiments.length === 0 ? '<div class="empty-state"><div class="empty-title">Sin experimentos</div></div>' : `
          <div class="table-container">
            <table>
              <thead><tr><th>Nombre</th><th>Fecha</th><th>Total sesiones</th><th>% Humana</th><th>Escenario</th><th>Registros</th></tr></thead>
              <tbody>
                ${experiments.map(e=>`<tr>
                  <td>${e.name}</td>
                  <td class="text-xs">${new Date(e.date).toLocaleString('es-PE')}</td>
                  <td>${e.total}</td>
                  <td>${Math.round(e.humanRatio*100)}%</td>
                  <td><span class="badge badge-teal">${e.scenario}</span></td>
                  <td>${(e.logCount||0).toLocaleString('es-PE')}</td>
                </tr>`).join('')}
              </tbody>
            </table>
          </div>`}
        </div>
      </div>

      <!-- Sessions export -->
      <div class="report-card">
        <div class="report-card-header">
          <div class="card-title">Exportar sesiones clasificadas</div>
          <div class="report-actions">
            <button class="btn btn-secondary btn-sm" onclick="NPS.Reports.exportSessionsCSV()" ${!analysis?'disabled':''}>↓ Sesiones CSV</button>
            <button class="btn btn-secondary btn-sm" onclick="NPS.Reports.exportSessionsJSON()" ${!analysis?'disabled':''}>↓ Sesiones JSON</button>
          </div>
        </div>
        <div class="report-card-body">
          <div class="text-sm text-muted">Incluye todas las sesiones con sus características extraídas y predicciones simuladas de los tres modelos.</div>
          <div class="report-watermark mt-4">DATOS SINTÉTICOS — GENERADOS CON SEMILLA REPRODUCIBLE — USO ACADÉMICO</div>
        </div>
      </div>
    </div>`;
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportCurrentCSV() {
  const analysis = Store().getState('sentinelAnalysis');
  if (!analysis) { toast('Sin análisis disponible','warning'); return; }
  const headers = 'session_id,start_time,type_label,requests,duration_s,prediction_rf,confidence_rf,prediction_if,confidence_if,prediction_clstm,confidence_clstm\n';
  const rows = analysis.sessions.map(s => {
    const pRF = s.predictions?.randomForest || {};
    const pIF = s.predictions?.isolationForest || {};
    const pCL = s.predictions?.cLstm || {};
    return `"${s.id}","${new Date(s.startMs).toISOString()}",${s.label},${(s.requests||[]).length},${s.duration?.toFixed(2)||0},${pRF.prediction??0},${pRF.confidence??0},${pIF.prediction??0},${pIF.confidence??0},${pCL.prediction??0},${pCL.confidence??0}`;
  }).join('\n');
  const footer = '\n\n# DATOS DE DEMOSTRACIÓN - PROTOTIPO DE INVESTIGACION - NetPuff Sentinel 2026\n# Universidad Andina del Cusco - Ingenieria de Sistemas\n';
  downloadBlob(headers + rows + footer, 'netpuff-sentinel-analysis.csv', 'text/csv');
  toast('CSV exportado','success');
}

function exportCurrentJSON() {
  const analysis = Store().getState('sentinelAnalysis');
  if (!analysis) { toast('Sin análisis disponible','warning'); return; }
  const data = {
    meta: { type:'DATOS_SIMULADOS', generated: new Date().toISOString(), tool:'NetPuff Sentinel Prototype', note:'Este archivo contiene datos sintéticos generados para demostración académica.' },
    summary: { totalSessions: analysis.totalSessions, humanSessions: analysis.humanSessions, botSessions: analysis.botSessions, humanPct: analysis.humanPct, botPct: analysis.botPct, modelKey: analysis.modelKey, timestamp: analysis.timestamp },
    sessions: analysis.sessions.map(s => ({
      id:s.id, label:s.label, startMs:s.startMs, duration:s.duration,
      requestCount:(s.requests||[]).length, features:s.features, predictions:s.predictions,
    })),
  };
  downloadBlob(JSON.stringify(data, null, 2), 'netpuff-sentinel-analysis.json', 'application/json');
  toast('JSON exportado','success');
}

function exportSessionsCSV() { exportCurrentCSV(); }
function exportSessionsJSON() { exportCurrentJSON(); }

function exportExperimentsCSV() {
  const experiments = Store().getState('experiments') || [];
  if (experiments.length === 0) { toast('Sin experimentos','warning'); return; }
  const headers = 'name,date,total_sessions,human_ratio,scenario,seed,log_count\n';
  const rows = experiments.map(e => `"${e.name}","${e.date}",${e.total},${e.humanRatio},"${e.scenario}",${e.seed},${e.logCount||0}`).join('\n');
  downloadBlob(headers + rows, 'netpuff-experiments.csv', 'text/csv');
  toast('Historial exportado','success');
}

function printReport() {
  const analysis = Store().getState('sentinelAnalysis');
  if (!analysis) return;
  const win = window.open('', '_blank');
  win.document.write(`<html><head><title>Reporte NetPuff Sentinel</title>
    <style>
      body{font-family:sans-serif;padding:40px;color:#333}
      h1{color:#1a3160;border-bottom:2px solid #2563eb;padding-bottom:12px}
      h2{color:#1d4ed8;margin-top:24px}
      .kpi{display:flex;gap:24px;margin:16px 0}
      .kpi-box{padding:16px;border:1px solid #e2e8f0;border-radius:8px;text-align:center}
      .kpi-val{font-size:1.8rem;font-weight:700}
      table{width:100%;border-collapse:collapse;margin-top:12px}
      th,td{padding:8px;border:1px solid #e2e8f0;text-align:left;font-size:12px}
      th{background:#f8fafc}
      .watermark{color:#94a3b8;font-size:11px;text-align:center;margin-top:40px;border-top:1px dashed #e2e8f0;padding-top:12px}
      .badge-green{background:#dcfce7;color:#059669;padding:2px 8px;border-radius:999px;font-size:11px}
      .badge-red{background:#fee2e2;color:#dc2626;padding:2px 8px;border-radius:999px;font-size:11px}
    </style>
  </head><body>
    <h1>NetPuff Sentinel — Reporte de Análisis</h1>
    <p><strong>Fecha:</strong> ${new Date(analysis.timestamp).toLocaleString('es-PE')}</p>
    <p><strong>Modelo utilizado:</strong> ${analysis.modelKey}</p>
    <h2>Resumen ejecutivo</h2>
    <div class="kpi">
      <div class="kpi-box"><div class="kpi-val">${analysis.totalSessions}</div><div>Total sesiones</div></div>
      <div class="kpi-box"><div class="kpi-val" style="color:#059669">${analysis.humanSessions}</div><div>Humanas simuladas</div></div>
      <div class="kpi-box"><div class="kpi-val" style="color:#dc2626">${analysis.botSessions}</div><div>Artificiales</div></div>
      <div class="kpi-box"><div class="kpi-val">${analysis.botPct}%</div><div>% Artificial</div></div>
    </div>
    <h2>Muestra de sesiones clasificadas</h2>
    <table>
      <thead><tr><th>ID</th><th>Solicitudes</th><th>Duración (s)</th><th>Predicción</th><th>Confianza</th></tr></thead>
      <tbody>
        ${analysis.sessions.slice(0,20).map(s=>`<tr>
          <td>${s.id}</td><td>${(s.requests||[]).length}</td><td>${s.duration?.toFixed(1)||0}</td>
          <td><span class="${s.prediction?.prediction===1?'badge-red':'badge-green'}">${s.prediction?.prediction===1?'Bot/Artificial':'Humana simulada'}</span></td>
          <td>${((s.prediction?.confidence||0.5)*100).toFixed(1)}%</td>
        </tr>`).join('')}
      </tbody>
    </table>
    <div class="watermark">DATOS DE DEMOSTRACIÓN — PROTOTIPO DE INVESTIGACIÓN — NetPuff Sentinel 2026<br>Universidad Andina del Cusco · Ingeniería de Sistemas · Este informe contiene datos sintéticos generados para fines académicos.</div>
  </body></html>`);
  win.document.close();
  win.print();
}

window.NPS.Reports = { renderReports, exportCurrentCSV, exportCurrentJSON, exportSessionsCSV, exportSessionsJSON, exportExperimentsCSV, printReport };

})();
