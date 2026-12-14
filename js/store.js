/* ===== NETPUFF SENTINEL — STORE ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {

const STORAGE_KEY = 'nps_state_v1';
const listeners = {};
const eventBus = {};

const INITIAL_PRODUCTS = [
  { id:'NXR-LAP-001', name:'ThinkPad Pro X15', category:'Laptop', price:4299, stock:12, status:'active' },
  { id:'NXR-LAP-002', name:'MacBook Air M3', category:'Laptop', price:5899, stock:8, status:'active' },
  { id:'NXR-LAP-003', name:'Dell XPS 15 OLED', category:'Laptop', price:6499, stock:5, status:'active' },
  { id:'NXR-LAP-004', name:'ASUS ROG Zephyrus G16', category:'Laptop', price:7299, stock:3, status:'active' },
  { id:'NXR-LAP-005', name:'HP EliteBook 840 G10', category:'Laptop', price:3499, stock:15, status:'active' },
  { id:'NXR-MON-001', name:'Dell UltraSharp U2723D 27"', category:'Monitor', price:1299, stock:25, status:'active' },
  { id:'NXR-MON-002', name:'LG UltraWide 34" QHD', category:'Monitor', price:1699, stock:18, status:'active' },
  { id:'NXR-MON-003', name:'ASUS ProArt 32" 4K', category:'Monitor', price:2199, stock:10, status:'active' },
  { id:'NXR-MON-004', name:'Samsung Odyssey G7 32"', category:'Monitor', price:1899, stock:7, status:'active' },
  { id:'NXR-PHN-001', name:'iPhone 16 Pro 256GB', category:'Smartphone', price:5499, stock:20, status:'active' },
  { id:'NXR-PHN-002', name:'Samsung Galaxy S25 Ultra', category:'Smartphone', price:4999, stock:14, status:'active' },
  { id:'NXR-PHN-003', name:'Google Pixel 9 Pro', category:'Smartphone', price:3799, stock:9, status:'active' },
  { id:'NXR-KEY-001', name:'Keychron Q1 Pro Mecánico', category:'Teclado', price:599, stock:30, status:'active' },
  { id:'NXR-KEY-002', name:'Logitech MX Keys S', category:'Teclado', price:449, stock:22, status:'active' },
  { id:'NXR-KEY-003', name:'Corsair K100 RGB Óptico', category:'Teclado', price:799, stock:11, status:'active' },
  { id:'NXR-GPU-001', name:'RTX 4070 Super 12GB', category:'Tarjeta Gráfica', price:2850, stock:5, status:'active' },
  { id:'NXR-GPU-002', name:'RTX 4080 Super 16GB', category:'Tarjeta Gráfica', price:4200, stock:3, status:'active' },
  { id:'NXR-GPU-003', name:'RX 7900 XTX 24GB', category:'Tarjeta Gráfica', price:3650, stock:4, status:'active' },
  { id:'NXR-GPU-004', name:'RTX 4060 Ti 16GB', category:'Tarjeta Gráfica', price:1890, stock:8, status:'active' },
  { id:'NXR-ACC-001', name:'Logitech MX Master 3S', category:'Accesorio', price:349, stock:35, status:'active' },
  { id:'NXR-ACC-002', name:'Jabra Evolve2 85 ANC', category:'Accesorio', price:1299, stock:12, status:'active' },
  { id:'NXR-ACC-003', name:'Elgato Stream Deck MK.2', category:'Accesorio', price:649, stock:8, status:'active' },
  { id:'NXR-ACC-004', name:'CalDigit TS4 Thunderbolt 4 Hub', category:'Accesorio', price:899, stock:6, status:'active' },
  { id:'NXR-ACC-005', name:'Blue Yeti X USB Micrófono', category:'Accesorio', price:479, stock:16, status:'active' },
  { id:'NXR-CMP-001', name:'AMD Ryzen 9 7950X', category:'Componente', price:2499, stock:7, status:'active' },
  { id:'NXR-CMP-002', name:'Intel Core i9-14900K', category:'Componente', price:2199, stock:9, status:'active' },
  { id:'NXR-CMP-003', name:'G.Skill Trident Z5 64GB DDR5', category:'Componente', price:849, stock:14, status:'active' },
  { id:'NXR-CMP-004', name:'Samsung 990 Pro 2TB NVMe', category:'Componente', price:649, stock:20, status:'active' },
  { id:'NXR-CMP-005', name:'ASUS ROG Maximus Z790', category:'Componente', price:1899, stock:4, status:'low' },
  { id:'NXR-CMP-006', name:'Corsair RM1000x 1000W 80+ Gold', category:'Componente', price:449, stock:0, status:'out' },
];

const INITIAL_CUSTOMERS = [
  { id:'CLT-001', name:'María González Huanca', email:'m.gonzalez@empresa.pe', phone:'+51 984 123 456', orders:3, spent:12850, since:'2024-03-15' },
  { id:'CLT-002', name:'Carlos Mamani Quispe', email:'c.mamani@tech.com', phone:'+51 976 234 567', orders:5, spent:28400, since:'2023-11-20' },
  { id:'CLT-003', name:'Ana Flores Ramos', email:'a.flores@gmail.com', phone:'+51 965 345 678', orders:2, spent:7200, since:'2024-07-01' },
  { id:'CLT-004', name:'Pedro Ccallo Mendoza', email:'p.ccallo@uac.edu.pe', phone:'+51 954 456 789', orders:1, spent:4299, since:'2024-09-15' },
  { id:'CLT-005', name:'Rosa Yupanqui Torres', email:'r.yupanqui@outlook.com', phone:'+51 943 567 890', orders:7, spent:45600, since:'2023-05-10' },
  { id:'CLT-006', name:'Juan Condori Apaza', email:'j.condori@empresa.pe', phone:'+51 932 678 901', orders:4, spent:19800, since:'2024-01-22' },
  { id:'CLT-007', name:'Lucía Vargas Pinto', email:'l.vargas@gmail.com', phone:'+51 921 789 012', orders:2, spent:8900, since:'2024-04-05' },
  { id:'CLT-008', name:'Marcos Huanca Quispe', email:'m.huanca@tech.pe', phone:'+51 910 890 123', orders:6, spent:36200, since:'2023-08-30' },
  { id:'CLT-009', name:'Sofía Alarcón Medina', email:'s.alarcon@hotmail.com', phone:'+51 999 901 234', orders:1, spent:5899, since:'2024-11-01' },
  { id:'CLT-010', name:'Roberto Quispe Ccama', email:'r.quispe@empresa.com', phone:'+51 988 012 345', orders:3, spent:14500, since:'2024-02-14' },
  { id:'CLT-011', name:'Carmen Llacho Puma', email:'c.llacho@gmail.com', phone:'+51 977 123 456', orders:2, spent:6700, since:'2024-06-18' },
  { id:'CLT-012', name:'Diego Sacsa Mamani', email:'d.sacsa@outlook.pe', phone:'+51 966 234 567', orders:4, spent:22100, since:'2023-12-05' },
  { id:'CLT-013', name:'Isabel Choquehuanca', email:'i.choquehuanca@uac.pe', phone:'+51 955 345 678', orders:1, spent:3799, since:'2024-10-20' },
  { id:'CLT-014', name:'Alejandro Palomino Cruz', email:'a.palomino@tech.com', phone:'+51 944 456 789', orders:5, spent:31900, since:'2023-09-15' },
  { id:'CLT-015', name:'Valentina Oros Calla', email:'v.oros@gmail.com', phone:'+51 933 567 890', orders:2, spent:9800, since:'2024-05-30' },
  { id:'CLT-016', name:'Ernesto Huallpa Yucra', email:'e.huallpa@empresa.pe', phone:'+51 922 678 901', orders:3, spent:16400, since:'2024-03-01' },
  { id:'CLT-017', name:'Patricia Surco Medina', email:'p.surco@hotmail.com', phone:'+51 911 789 012', orders:1, spent:2850, since:'2024-11-15' },
  { id:'CLT-018', name:'Fernando Ccopa Ticona', email:'f.ccopa@tech.pe', phone:'+51 900 890 123', orders:6, spent:41200, since:'2023-07-20' },
  { id:'CLT-019', name:'Gabriela Pari Flores', email:'g.pari@gmail.com', phone:'+51 998 901 234', orders:2, spent:8100, since:'2024-08-10' },
  { id:'CLT-020', name:'Arturo Chura Vilca', email:'a.chura@empresa.com', phone:'+51 987 012 345', orders:4, spent:25600, since:'2023-10-25' },
];

const INITIAL_ORDERS = [
  { id:'ORD-2024-001', customer:'CLT-005', date:'2024-11-01', items:[{sku:'NXR-LAP-001',qty:1},{sku:'NXR-MON-001',qty:2}], total:6897, status:'Entregado' },
  { id:'ORD-2024-002', customer:'CLT-002', date:'2024-11-05', items:[{sku:'NXR-GPU-001',qty:1},{sku:'NXR-KEY-001',qty:1}], total:3449, status:'Entregado' },
  { id:'ORD-2024-003', customer:'CLT-008', date:'2024-11-10', items:[{sku:'NXR-LAP-002',qty:1}], total:5899, status:'Enviado' },
  { id:'ORD-2024-004', customer:'CLT-014', date:'2024-11-15', items:[{sku:'NXR-MON-002',qty:1},{sku:'NXR-ACC-001',qty:1}], total:2048, status:'Entregado' },
  { id:'ORD-2024-005', customer:'CLT-001', date:'2024-11-18', items:[{sku:'NXR-PHN-001',qty:1}], total:5499, status:'Procesando' },
  { id:'ORD-2024-006', customer:'CLT-020', date:'2024-11-20', items:[{sku:'NXR-GPU-002',qty:1},{sku:'NXR-CMP-001',qty:1}], total:6699, status:'Enviado' },
  { id:'ORD-2024-007', customer:'CLT-018', date:'2024-11-22', items:[{sku:'NXR-LAP-003',qty:1},{sku:'NXR-KEY-002',qty:1}], total:6948, status:'Procesando' },
  { id:'ORD-2024-008', customer:'CLT-006', date:'2024-11-25', items:[{sku:'NXR-MON-003',qty:1},{sku:'NXR-ACC-002',qty:1}], total:3498, status:'Pendiente' },
  { id:'ORD-2024-009', customer:'CLT-012', date:'2024-11-28', items:[{sku:'NXR-PHN-002',qty:1}], total:4999, status:'Pendiente' },
  { id:'ORD-2024-010', customer:'CLT-010', date:'2024-12-01', items:[{sku:'NXR-LAP-004',qty:1},{sku:'NXR-ACC-003',qty:1}], total:7948, status:'Pendiente' },
  { id:'ORD-2024-011', customer:'CLT-016', date:'2024-12-02', items:[{sku:'NXR-CMP-003',qty:2},{sku:'NXR-CMP-004',qty:1}], total:2347, status:'Procesando' },
  { id:'ORD-2024-012', customer:'CLT-003', date:'2024-12-03', items:[{sku:'NXR-KEY-003',qty:1},{sku:'NXR-ACC-004',qty:1}], total:1448, status:'Pendiente' },
  { id:'ORD-2024-013', customer:'CLT-007', date:'2024-12-05', items:[{sku:'NXR-LAP-005',qty:1}], total:3499, status:'Enviado' },
  { id:'ORD-2024-014', customer:'CLT-019', date:'2024-12-07', items:[{sku:'NXR-MON-004',qty:1},{sku:'NXR-GPU-004',qty:1}], total:3789, status:'Procesando' },
  { id:'ORD-2024-015', customer:'CLT-004', date:'2024-12-09', items:[{sku:'NXR-LAP-001',qty:1}], total:4299, status:'Pendiente' },
];

const DEFAULT_SETTINGS = {
  theme: 'dark',
  preferredModel: 'randomForest',
  criticalThreshold: 70,
  highThreshold: 50,
  mediumThreshold: 30,
  batchSize: 50,
  researcherMode: false,
};

const DEFAULT_MODELS = {
  randomForest: { status:'configured', lastRun: null, metrics: null, nEstimators:100, maxDepth:15, minSamples:2 },
  isolationForest: { status:'configured', lastRun: null, metrics: null, contamination:0.5 },
  cLstm: { status:'configured', lastRun: null, metrics: null, epochs:50, batchSize:32, learningRate:0.001 },
};

function getDefaultState() {
  return {
    products: JSON.parse(JSON.stringify(INITIAL_PRODUCTS)),
    customers: JSON.parse(JSON.stringify(INITIAL_CUSTOMERS)),
    orders: JSON.parse(JSON.stringify(INITIAL_ORDERS)),
    sessions: [],
    logs: [],
    experiments: [],
    alerts: [],
    models: JSON.parse(JSON.stringify(DEFAULT_MODELS)),
    settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
    sentinelAnalysis: null,
    webAnalytics: null,
    initialized: false,
  };
}

class Store {
  constructor() {
    this._state = this._load();
    if (!this._state.initialized) {
      this._state.initialized = true;
      this._save();
    }
  }
  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return Object.assign(getDefaultState(), parsed);
      }
    } catch(e) {}
    return getDefaultState();
  }
  _save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this._state)); } catch(e) {}
  }
  getState(key) {
    return key ? this._state[key] : this._state;
  }
  setState(key, value) {
    this._state[key] = value;
    this._save();
    if (listeners[key]) listeners[key].forEach(fn => fn(value));
  }
  subscribe(key, fn) {
    if (!listeners[key]) listeners[key] = [];
    listeners[key].push(fn);
    return () => { listeners[key] = listeners[key].filter(f => f !== fn); };
  }
  reset() {
    this._state = getDefaultState();
    this._state.initialized = true;
    this._save();
    this.emit('store:reset');
  }
  emit(event, data) {
    if (eventBus[event]) eventBus[event].forEach(fn => fn(data));
  }
  on(event, fn) {
    if (!eventBus[event]) eventBus[event] = [];
    eventBus[event].push(fn);
    return () => { eventBus[event] = eventBus[event].filter(f => f !== fn); };
  }

  /* Convenience methods */
  addOrder(order) {
    const orders = this.getState('orders');
    orders.push(order);
    this.setState('orders', orders);
    this.emit('store:order:created', order);
  }
  addProduct(product) {
    const products = this.getState('products');
    products.push(product);
    this.setState('products', products);
  }
  updateProduct(id, updates) {
    const products = this.getState('products');
    const idx = products.findIndex(p => p.id === id);
    if (idx >= 0) { products[idx] = Object.assign(products[idx], updates); this.setState('products', products); }
  }
  deleteProduct(id) {
    const products = this.getState('products').filter(p => p.id !== id);
    this.setState('products', products);
  }
  addCustomer(customer) {
    const customers = this.getState('customers');
    customers.push(customer);
    this.setState('customers', customers);
  }
  updateCustomer(id, updates) {
    const customers = this.getState('customers');
    const idx = customers.findIndex(c => c.id === id);
    if (idx >= 0) { customers[idx] = Object.assign(customers[idx], updates); this.setState('customers', customers); }
  }
  addExperiment(exp) {
    const experiments = this.getState('experiments');
    experiments.unshift(exp);
    if (experiments.length > 20) experiments.pop();
    this.setState('experiments', experiments);
    this.emit('lab:experiment:generated', exp);
  }
  addAlert(alert) {
    const alerts = this.getState('alerts');
    alerts.unshift(alert);
    this.setState('alerts', alerts);
  }
  getSetting(key) { return this.getState('settings')[key]; }
  updateSettings(updates) {
    const settings = Object.assign(this.getState('settings'), updates);
    this.setState('settings', settings);
  }
  getProduct(id) { return this.getState('products').find(p => p.id === id); }
  getCustomer(id) { return this.getState('customers').find(c => c.id === id); }
}

window.NPS.Store = new Store();

})();
