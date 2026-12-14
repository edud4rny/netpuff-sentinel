/* ===== NETPUFF SENTINEL — SIMULATOR ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {

/* Seeded PRNG (mulberry32) */
function makePRNG(seed) {
  let s = seed >>> 0;
  return function() {
    s += 0x6D2B79F5;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const USER_AGENTS_HUMAN = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_2_1) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:121.0) Gecko/20100101 Firefox/121.0',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 14_2) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148',
];

const USER_AGENTS_BOT = {
  jmeter: ['Apache-HttpClient/4.5.14 (Java/17)', 'Apache-HttpClient/5.3 (Java/21)', 'JMeter/5.6.3'],
  scrapy: ['Scrapy/2.11.0 (+https://scrapy.org)', 'python-requests/2.31.0', 'Scrapy/2.11.1 (+scrapy.org)'],
  curl: ['curl/8.5.0', 'curl/8.4.0', 'curl/7.88.1'],
};

const PATHS_STATIC = ['/static/css/main.css','/static/js/app.js','/static/img/logo.png','/favicon.ico','/static/fonts/inter.woff2','/static/js/vendor.js','/static/css/theme.css'];
const PATHS_DYNAMIC = ['/','/?page=1','/?page=2','/products/','/products/laptops/','/products/monitors/','/products/phones/','/product/NXR-LAP-001/','/product/NXR-LAP-002/','/product/NXR-MON-001/','/product/NXR-GPU-001/','/cart/','/checkout/','/account/','/account/orders/','/about/','/contact/','/search/?q=laptop','/search/?q=monitor','/api/products/','/api/cart/add'];
const STATUS_WEIGHTS = [[200, 70],[304, 10],[301, 5],[404, 8],[500, 2],[403, 5]];

function weightedChoice(rng, weights) {
  const total = weights.reduce((a,[,w]) => a + w, 0);
  let r = rng() * total;
  for (const [val, w] of weights) { r -= w; if (r <= 0) return val; }
  return weights[0][0];
}

function randIP(rng, prefix) {
  return `${prefix}.${Math.floor(rng()*254)+1}.${Math.floor(rng()*254)+1}`;
}

function formatTimestamp(date) {
  const pad = n => String(n).padStart(2,'0');
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return `${pad(date.getDate())}/${months[date.getMonth()]}/${date.getFullYear()}:${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())} +0000`;
}

function generateHumanSession(id, rng, startMs) {
  const ua = USER_AGENTS_HUMAN[Math.floor(rng() * USER_AGENTS_HUMAN.length)];
  const ip = randIP(rng, '192.168.100');
  const numRequests = Math.floor(rng() * 20) + 5;
  const requests = [];
  let t = startMs;

  // Visit static assets once at session start
  const staticCount = Math.floor(rng() * 4) + 2;
  for (let i = 0; i < staticCount; i++) {
    const path = PATHS_STATIC[Math.floor(rng() * PATHS_STATIC.length)];
    requests.push({ t, method:'GET', path, status:weightedChoice(rng, STATUS_WEIGHTS), bytes:Math.floor(rng()*50000)+1000, ua, ip });
    t += Math.floor(rng() * 500) + 100;
  }
  // Visit dynamic pages with realistic timing (1–8 seconds between)
  const visitedDynamic = new Set();
  for (let i = 0; i < numRequests; i++) {
    let path = PATHS_DYNAMIC[Math.floor(rng() * PATHS_DYNAMIC.length)];
    visitedDynamic.add(path);
    const method = rng() < 0.1 ? 'POST' : 'GET';
    requests.push({ t, method, path, status:weightedChoice(rng, STATUS_WEIGHTS), bytes:Math.floor(rng()*80000)+5000, ua, ip });
    // Human: variable intervals, 1–8 seconds
    t += Math.floor(rng() * 7000) + 1000;
  }

  const duration = (t - startMs) / 1000;
  return {
    id: `SES-H-${String(id).padStart(5,'0')}`,
    type: 'human',
    label: 0,
    ip,
    ua,
    startMs,
    duration,
    requests: requests.sort((a,b) => a.t - b.t),
    tool: 'selenium',
  };
}

function generateBotSession(id, rng, startMs, tool) {
  const toolAgents = USER_AGENTS_BOT[tool];
  const ua = toolAgents[Math.floor(rng() * toolAgents.length)];
  // Bots often use a fixed IP per session
  const ip = randIP(rng, '192.168.100');
  const numRequests = Math.floor(rng() * 60) + 20;
  const requests = [];
  let t = startMs;
  const isScrapy = tool === 'scrapy';
  const baseInterval = tool === 'curl' ? 500 : (tool === 'jmeter' ? 50 : 200);

  // Bots: systematic, repetitive, uniform timing
  const targetPaths = isScrapy
    ? PATHS_DYNAMIC.slice(0, 10)  // scrapy crawls same paths
    : PATHS_DYNAMIC;

  for (let i = 0; i < numRequests; i++) {
    const path = isScrapy
      ? targetPaths[i % targetPaths.length]
      : PATHS_DYNAMIC[Math.floor(rng() * targetPaths.length)];
    const method = rng() < 0.05 ? 'POST' : 'GET';
    requests.push({ t, method, path, status: rng() < 0.9 ? 200 : (rng() < 0.5 ? 404 : 500), bytes: Math.floor(rng() * 20000) + 500, ua, ip });
    // Bot: very uniform intervals, low variance
    t += baseInterval + Math.floor(rng() * (baseInterval * 0.1));
  }

  const duration = (t - startMs) / 1000;
  return {
    id: `SES-B-${String(id).padStart(5,'0')}`,
    type: 'bot',
    label: 1,
    ip,
    ua,
    startMs,
    duration,
    requests: requests.sort((a,b) => a.t - b.t),
    tool,
  };
}

function computeFeatures(session) {
  const reqs = session.requests;
  const n = reqs.length;
  if (n < 2) return null;

  const duration = session.duration || 1;
  const times = reqs.map(r => r.t);

  // Temporal features
  const request_frequency = n / (duration / 60);
  const intervals = [];
  for (let i = 1; i < times.length; i++) intervals.push((times[i] - times[i-1]) / 1000);
  const avg_interval = intervals.reduce((a,b) => a+b, 0) / intervals.length;
  const mean = avg_interval;
  const std_interval = Math.sqrt(intervals.reduce((a,b) => a + (b-mean)**2, 0) / intervals.length);

  // Temporal entropy
  const bucket = new Array(10).fill(0);
  if (intervals.length > 0) {
    const maxI = Math.max(...intervals);
    intervals.forEach(i => { const b = Math.min(9, Math.floor(i / (maxI + 0.001) * 10)); bucket[b]++; });
  }
  const total = intervals.length;
  let temporal_entropy = 0;
  bucket.forEach(c => { if (c > 0) { const p = c/total; temporal_entropy -= p * Math.log2(p); } });

  // Navigational features
  const dynamicPaths = new Set(reqs.filter(r => !r.path.startsWith('/static') && !r.path.endsWith('.css') && !r.path.endsWith('.js') && !r.path.endsWith('.png') && !r.path.endsWith('.ico') && !r.path.endsWith('.woff2')).map(r => r.path));
  const nav_depth = dynamicPaths.size;
  const staticCount = reqs.filter(r => r.path.startsWith('/static') || r.path.endsWith('.css') || r.path.endsWith('.js') || r.path.endsWith('.png') || r.path.endsWith('.ico')).length;
  const static_dynamic_ratio = staticCount / n;
  const allPaths = new Set(reqs.map(r => r.path));
  const path_diversity = allPaths.size / n;

  // Transition pattern: measure uniqueness of consecutive page transitions
  const transitions = new Set();
  const dynReqs = reqs.filter(r => !r.path.startsWith('/static'));
  for (let i = 1; i < dynReqs.length; i++) transitions.add(`${dynReqs[i-1].path}->${dynReqs[i].path}`);
  const transition_pattern = dynReqs.length > 1 ? transitions.size / (dynReqs.length - 1) : 0;

  // Statistical features
  const avg_response_size = reqs.reduce((a,r) => a+r.bytes, 0) / n;
  const statusCounts = {};
  reqs.forEach(r => { statusCounts[r.status] = (statusCounts[r.status] || 0) + 1; });
  let status_distribution = 0;
  Object.values(statusCounts).forEach(c => { const p = c/n; status_distribution -= p * Math.log2(p); });
  const uniqueUAs = new Set(reqs.map(r => r.ua));
  const useragent_variability = uniqueUAs.size;
  const uniqueIPs = new Set(reqs.map(r => r.ip));
  const ip_persistence = uniqueIPs.size === 1 ? 1 : 0;

  return {
    request_frequency: Math.round(request_frequency * 100) / 100,
    avg_interval: Math.round(avg_interval * 100) / 100,
    std_interval: Math.round(std_interval * 100) / 100,
    temporal_entropy: Math.round(temporal_entropy * 1000) / 1000,
    nav_depth,
    static_dynamic_ratio: Math.round(static_dynamic_ratio * 1000) / 1000,
    path_diversity: Math.round(path_diversity * 1000) / 1000,
    transition_pattern: Math.round(transition_pattern * 1000) / 1000,
    avg_response_size: Math.round(avg_response_size),
    status_distribution: Math.round(status_distribution * 1000) / 1000,
    useragent_variability,
    ip_persistence,
  };
}

/* Inference: predict based on feature thresholds, NOT directly from session.label */
function runInference(features, model) {
  if (!features) return { prediction: 0, confidence: 0.5 };
  let botScore = 0;
  const checks = {
    high_freq: features.request_frequency > 15,
    low_avg_interval: features.avg_interval < 1.5,
    low_std: features.std_interval < 0.3,
    low_entropy: features.temporal_entropy < 1.0,
    low_depth: features.nav_depth < 4,
    high_static_ratio: features.static_dynamic_ratio < 0.1,
    low_diversity: features.path_diversity < 0.3,
    low_transition: features.transition_pattern < 0.5,
    low_response: features.avg_response_size < 15000,
    low_status_entropy: features.status_distribution < 0.5,
    single_ua: features.useragent_variability === 1,
    persistent_ip: features.ip_persistence === 1,
  };
  botScore = Object.values(checks).filter(Boolean).length / Object.keys(checks).length;

  // Add model-specific noise/variation
  let noise = 0;
  if (model === 'randomForest') noise = (Math.random() - 0.5) * 0.08;
  else if (model === 'isolationForest') noise = (Math.random() - 0.5) * 0.15;
  else if (model === 'cLstm') noise = (Math.random() - 0.5) * 0.06;

  const finalScore = Math.max(0, Math.min(1, botScore + noise));
  const prediction = finalScore > 0.5 ? 1 : 0;
  const confidence = prediction === 1 ? finalScore : (1 - finalScore);

  return { prediction, confidence: Math.round(confidence * 1000) / 1000, score: Math.round(finalScore * 1000) / 1000 };
}

function generateSessions(count, humanRatio, seed, scenario) {
  const rng = makePRNG(seed);
  const humanCount = Math.round(count * humanRatio);
  const botCount = count - humanCount;
  const sessions = [];
  const baseTime = Date.now() - 3600000; // 1 hour ago

  for (let i = 0; i < humanCount; i++) {
    const startMs = baseTime + Math.floor(rng() * 3600000);
    sessions.push(generateHumanSession(i + 1, rng, startMs));
  }

  const botTools = ['jmeter', 'scrapy', 'curl'];
  for (let i = 0; i < botCount; i++) {
    const tool = botTools[Math.floor(rng() * botTools.length)];
    const startMs = baseTime + Math.floor(rng() * 3600000);
    sessions.push(generateBotSession(i + 1, rng, startMs, tool));
  }

  // Compute features and inference for all sessions
  const models = ['randomForest', 'isolationForest', 'cLstm'];
  sessions.forEach(s => {
    s.features = computeFeatures(s);
    s.predictions = {};
    models.forEach(m => { s.predictions[m] = runInference(s.features, m); });
    // Use preferred model prediction as the display prediction
    s.prediction = s.predictions.randomForest;
  });

  return sessions.sort((a,b) => a.startMs - b.startMs);
}

function generateLogs(sessions) {
  const logs = [];
  sessions.forEach(session => {
    session.requests.forEach(req => {
      const date = new Date(req.t);
      logs.push({
        timestamp: req.t,
        ts_formatted: formatTimestamp(date),
        ip: req.ip,
        method: req.method,
        path: req.path,
        protocol: 'HTTP/1.1',
        status: req.status,
        bytes: req.bytes,
        referer: '-',
        ua: req.ua,
        sessionId: session.id,
        sessionType: session.type,
      });
    });
  });
  return logs.sort((a,b) => a.timestamp - b.timestamp);
}

function computeModelMetrics(sessions, modelName) {
  if (!sessions || sessions.length === 0) return null;
  let tp=0, fp=0, tn=0, fn=0;
  sessions.forEach(s => {
    if (!s.predictions || !s.predictions[modelName]) return;
    const pred = s.predictions[modelName].prediction;
    const truth = s.label;
    if (pred === 1 && truth === 1) tp++;
    else if (pred === 1 && truth === 0) fp++;
    else if (pred === 0 && truth === 0) tn++;
    else if (pred === 0 && truth === 1) fn++;
  });
  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1 = precision + recall > 0 ? 2 * precision * recall / (precision + recall) : 0;
  const fpr = fp + tn > 0 ? fp / (fp + tn) : 0;
  return {
    precision: Math.round(precision * 1000) / 1000,
    recall: Math.round(recall * 1000) / 1000,
    f1: Math.round(f1 * 1000) / 1000,
    fpr: Math.round(fpr * 1000) / 1000,
    tp, fp, tn, fn,
    detectionTime: modelName === 'cLstm' ? 420 : (modelName === 'isolationForest' ? 180 : 95),
  };
}

window.NPS.Simulator = { generateSessions, generateLogs, computeFeatures, runInference, computeModelMetrics };

})();
