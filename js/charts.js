/* ===== NETPUFF SENTINEL — CHARTS ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {

function getTextColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--text-muted').trim() || '#64748b';
}
function getBorderColor() {
  return getComputedStyle(document.documentElement).getPropertyValue('--border-color').trim() || 'rgba(255,255,255,0.08)';
}
function getColor(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

const PALETTE = {
  blue: '#3b82f6', teal: '#14b8a6', purple: '#8b5cf6',
  green: '#10b981', orange: '#f59e0b', red: '#ef4444',
  gray: '#64748b', cyan: '#06b6d4', pink: '#ec4899',
};
const PALETTE_ARRAY = Object.values(PALETTE);

/* ===== LINE CHART (SVG) ===== */
function LineChart(container, data, options = {}) {
  const { width: W = container.clientWidth || 400, height: H = 200, colors = [PALETTE.blue, PALETTE.teal], labels = [], xLabels = [], showArea = true, showDots = false, title = '' } = options;
  const PAD = { top: 20, right: 20, bottom: 36, left: 44 };
  const cW = W - PAD.left - PAD.right;
  const cH = H - PAD.top - PAD.bottom;

  const series = Array.isArray(data[0]) ? data : [data];
  const allValues = series.flat();
  const minV = Math.min(0, ...allValues);
  const maxV = Math.max(...allValues);
  const range = maxV - minV || 1;

  const toX = i => PAD.left + (i / (Math.max(...series.map(s => s.length)) - 1 || 1)) * cW;
  const toY = v => PAD.top + cH - ((v - minV) / range) * cH;

  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;
  const textCol = getTextColor();
  const borderCol = getBorderColor();

  // Grid lines
  const ticks = 5;
  for (let i = 0; i <= ticks; i++) {
    const y = PAD.top + (i / ticks) * cH;
    const val = maxV - (i / ticks) * range;
    svg += `<line x1="${PAD.left}" y1="${y}" x2="${PAD.left + cW}" y2="${y}" stroke="${borderCol}" stroke-width="1"/>`;
    svg += `<text x="${PAD.left - 6}" y="${y + 4}" font-size="10" fill="${textCol}" text-anchor="end">${val >= 1000 ? (val/1000).toFixed(1)+'k' : Math.round(val)}</text>`;
  }

  // X labels
  if (xLabels.length > 0) {
    const step = Math.max(1, Math.floor(xLabels.length / 8));
    xLabels.forEach((label, i) => {
      if (i % step === 0) {
        const x = toX(i);
        svg += `<text x="${x}" y="${H - 8}" font-size="9" fill="${textCol}" text-anchor="middle">${label}</text>`;
      }
    });
  }

  // Series
  series.forEach((s, si) => {
    const color = colors[si % colors.length];
    if (s.length < 2) return;

    if (showArea) {
      let areaPath = `M ${toX(0)} ${toY(s[0])}`;
      s.forEach((v, i) => { if (i > 0) areaPath += ` L ${toX(i)} ${toY(v)}`; });
      areaPath += ` L ${toX(s.length-1)} ${PAD.top + cH} L ${toX(0)} ${PAD.top + cH} Z`;
      const gradId = `grad_${si}_${Math.random().toString(36).substr(2,6)}`;
      svg += `<defs><linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${color}" stop-opacity="0.3"/><stop offset="100%" stop-color="${color}" stop-opacity="0.02"/></linearGradient></defs>`;
      svg += `<path d="${areaPath}" fill="url(#${gradId})"/>`;
    }

    let linePath = `M ${toX(0)} ${toY(s[0])}`;
    s.forEach((v, i) => { if (i > 0) linePath += ` L ${toX(i)} ${toY(v)}`; });
    svg += `<path d="${linePath}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`;

    if (showDots) {
      s.forEach((v, i) => {
        svg += `<circle cx="${toX(i)}" cy="${toY(v)}" r="3" fill="${color}" stroke="var(--bg-card,#0f2044)" stroke-width="2"/>`;
      });
    }
  });

  // Legend
  if (labels.length > 0) {
    labels.forEach((label, i) => {
      const x = PAD.left + i * 100;
      const y = H - 2;
      svg += `<rect x="${x}" y="${y - 10}" width="10" height="4" rx="2" fill="${colors[i % colors.length]}"/>`;
      svg += `<text x="${x + 14}" y="${y - 2}" font-size="10" fill="${textCol}">${label}</text>`;
    });
  }

  svg += '</svg>';
  container.innerHTML = svg;
}

/* ===== BAR CHART (SVG) ===== */
function BarChart(container, data, options = {}) {
  const { width: W = container.clientWidth || 400, height: H = 200, color = PALETTE.blue, horizontal = false, labels = [], showValues = true } = options;
  const PAD = horizontal ? { top: 10, right: 60, bottom: 20, left: 120 } : { top: 20, right: 20, bottom: 50, left: 44 };
  const cW = W - PAD.left - PAD.right;
  const cH = H - PAD.top - PAD.bottom;
  const textCol = getTextColor();
  const borderCol = getBorderColor();

  const values = data.map(d => typeof d === 'object' ? d.value : d);
  const names = data.map(d => typeof d === 'object' ? d.label : '');
  const maxV = Math.max(...values, 1);

  let svg = `<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">`;

  if (horizontal) {
    const barH = Math.max(14, (cH / values.length) - 6);
    values.forEach((v, i) => {
      const y = PAD.top + i * (barH + 6);
      const barW = (v / maxV) * cW;
      const col = Array.isArray(color) ? color[i % color.length] : color;
      svg += `<text x="${PAD.left - 6}" y="${y + barH/2 + 4}" font-size="11" fill="${textCol}" text-anchor="end">${names[i]}</text>`;
      svg += `<rect x="${PAD.left}" y="${y}" width="${Math.max(2, barW)}" height="${barH}" rx="3" fill="${col}" opacity="0.9"/>`;
      if (showValues) svg += `<text x="${PAD.left + barW + 6}" y="${y + barH/2 + 4}" font-size="10" fill="${textCol}">${v >= 1000 ? (v/1000).toFixed(1)+'k' : v}</text>`;
    });
  } else {
    const barW = Math.max(8, (cW / values.length) - 4);
    const ticks = 5;
    for (let i = 0; i <= ticks; i++) {
      const y = PAD.top + (i / ticks) * cH;
      svg += `<line x1="${PAD.left}" y1="${y}" x2="${PAD.left + cW}" y2="${y}" stroke="${borderCol}" stroke-width="1"/>`;
      const val = maxV - (i / ticks) * maxV;
      svg += `<text x="${PAD.left - 6}" y="${y + 4}" font-size="10" fill="${textCol}" text-anchor="end">${val >= 1000 ? (val/1000).toFixed(1)+'k' : Math.round(val)}</text>`;
    }
    values.forEach((v, i) => {
      const x = PAD.left + i * (barW + 4);
      const bH = (v / maxV) * cH;
      const y = PAD.top + cH - bH;
      const col = Array.isArray(color) ? color[i % color.length] : color;
      svg += `<rect x="${x}" y="${y}" width="${barW}" height="${Math.max(2,bH)}" rx="3" fill="${col}" opacity="0.9"/>`;
      const name = names[i] || (labels[i] || '');
      if (name) {
        const truncated = name.length > 10 ? name.substring(0,8)+'…' : name;
        svg += `<text x="${x + barW/2}" y="${PAD.top + cH + 16}" font-size="9" fill="${textCol}" text-anchor="middle" transform="rotate(-30 ${x + barW/2} ${PAD.top + cH + 16})">${truncated}</text>`;
      }
    });
  }

  svg += '</svg>';
  container.innerHTML = svg;
}

/* ===== DONUT CHART (SVG) ===== */
function DonutChart(container, data, options = {}) {
  const { size = 180, centerLabel = '', centerValue = '', colors = PALETTE_ARRAY, title = '' } = options;
  const cx = size / 2, cy = size / 2;
  const outerR = size * 0.42, innerR = size * 0.26;
  const textCol = getTextColor();

  const total = data.reduce((a, d) => a + (d.value || 0), 0) || 1;
  let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">`;

  let startAngle = -Math.PI / 2;
  data.forEach((d, i) => {
    const angle = (d.value / total) * 2 * Math.PI;
    const endAngle = startAngle + angle;
    const x1 = cx + outerR * Math.cos(startAngle);
    const y1 = cy + outerR * Math.sin(startAngle);
    const x2 = cx + outerR * Math.cos(endAngle);
    const y2 = cy + outerR * Math.sin(endAngle);
    const ix1 = cx + innerR * Math.cos(endAngle);
    const iy1 = cy + innerR * Math.sin(endAngle);
    const ix2 = cx + innerR * Math.cos(startAngle);
    const iy2 = cy + innerR * Math.sin(startAngle);
    const largeArc = angle > Math.PI ? 1 : 0;
    const col = d.color || colors[i % colors.length];
    svg += `<path d="M ${x1} ${y1} A ${outerR} ${outerR} 0 ${largeArc} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${innerR} ${innerR} 0 ${largeArc} 0 ${ix2} ${iy2} Z" fill="${col}" opacity="0.9">
      <title>${d.label}: ${d.value} (${Math.round(d.value/total*100)}%)</title></path>`;
    startAngle = endAngle;
  });

  if (centerValue) {
    svg += `<text x="${cx}" y="${cy - 4}" font-size="22" font-weight="700" fill="var(--text-primary,#f1f5f9)" text-anchor="middle">${centerValue}</text>`;
    svg += `<text x="${cx}" y="${cy + 16}" font-size="11" fill="${textCol}" text-anchor="middle">${centerLabel}</text>`;
  }

  svg += '</svg>';
  container.innerHTML = svg;
}

/* ===== RADAR CHART (SVG) ===== */
function RadarChart(container, data, options = {}) {
  const { size = 220, labels = [], colors = [PALETTE.blue, PALETTE.teal, PALETTE.purple], series = [] } = options;
  const cx = size / 2, cy = size / 2;
  const R = size * 0.38;
  const n = labels.length || data.length || 6;
  const textCol = getTextColor();
  const borderCol = getBorderColor();

  let svg = `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">`;

  // Grid circles
  for (let g = 1; g <= 4; g++) {
    const r = R * (g / 4);
    let d = '';
    for (let i = 0; i <= n; i++) {
      const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
    }
    svg += `<path d="${d} Z" fill="none" stroke="${borderCol}" stroke-width="1"/>`;
  }
  // Axes
  for (let i = 0; i < n; i++) {
    const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
    svg += `<line x1="${cx}" y1="${cy}" x2="${cx + R * Math.cos(angle)}" y2="${cy + R * Math.sin(angle)}" stroke="${borderCol}" stroke-width="1"/>`;
    const lx = cx + (R + 18) * Math.cos(angle);
    const ly = cy + (R + 18) * Math.sin(angle);
    svg += `<text x="${lx}" y="${ly + 4}" font-size="9" fill="${textCol}" text-anchor="middle">${labels[i] || ''}</text>`;
  }

  // Series
  const allSeries = series.length > 0 ? series : (data.length > 0 ? [{values: data}] : []);
  allSeries.forEach((s, si) => {
    const vals = s.values || s;
    const maxVal = Math.max(...vals, 1);
    let d = '';
    vals.forEach((v, i) => {
      const angle = (i / n) * 2 * Math.PI - Math.PI / 2;
      const r = (v / maxVal) * R;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
    });
    const col = s.color || colors[si % colors.length];
    svg += `<path d="${d} Z" fill="${col}" fill-opacity="0.15" stroke="${col}" stroke-width="2"/>`;
  });

  svg += '</svg>';
  container.innerHTML = svg;
}

/* ===== CONFUSION MATRIX (SVG) ===== */
function ConfusionMatrix(container, data, options = {}) {
  const { tp = 0, fp = 0, tn = 0, fn = 0 } = data;
  const size = options.size || 160;
  const half = size / 2;
  container.innerHTML = `<div class="cm-grid" style="max-width:${size}px;margin:0 auto;">
    <div class="cm-cell tp" title="Verdadero Positivo"><span class="cm-label">TP</span><strong>${tp}</strong></div>
    <div class="cm-cell fp" title="Falso Positivo"><span class="cm-label">FP</span><strong>${fp}</strong></div>
    <div class="cm-cell fn" title="Falso Negativo"><span class="cm-label">FN</span><strong>${fn}</strong></div>
    <div class="cm-cell tn" title="Verdadero Negativo"><span class="cm-label">TN</span><strong>${tn}</strong></div>
  </div>`;
}

/* ===== SPARKLINE (SVG inline) ===== */
function Sparkline(values, color = PALETTE.blue, h = 24, w = 80) {
  if (!values || values.length < 2) return `<svg width="${w}" height="${h}"></svg>`;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const range = max - min || 1;
  const pts = values.map((v, i) => `${(i/(values.length-1))*w},${h - ((v-min)/range) * h}`).join(' ');
  return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${pts}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
}

window.NPS.Charts = { LineChart, BarChart, DonutChart, RadarChart, ConfusionMatrix, Sparkline };

})();
