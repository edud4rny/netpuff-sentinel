/* ===== NETPUFF SENTINEL — ERP MODULE ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {
const Store = () => window.NPS.Store;
const Router = () => window.NPS.Router;
const Charts = () => window.NPS.Charts;
const toast = (msg, type) => window.NPS.App && window.NPS.App.toast(msg, type);

const CATEGORY_ICONS = {
  'Laptop': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="prod-icon-laptop"><rect x="2" y="4" width="20" height="13" rx="2"/><path d="M0 20h24M6 17l-2 3M18 17l2 3"/></svg>`,
  'Monitor': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="prod-icon-monitor"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>`,
  'Smartphone': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="prod-icon-phone"><rect x="5" y="2" width="14" height="20" rx="2"/><circle cx="12" cy="18" r="1" fill="currentColor"/></svg>`,
  'Teclado': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="prod-icon-keyboard"><rect x="1" y="6" width="22" height="12" rx="2"/><path d="M5 10h.01M9 10h.01M13 10h.01M17 10h.01M5 14h14M9 10h.01"/></svg>`,
  'Tarjeta Gráfica': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="prod-icon-gpu"><rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h4M14 10h4M6 14h2M16 14h2M11 10v4"/></svg>`,
  'Accesorio': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="prod-icon-accessory"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`,
  'Componente': `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="prod-icon-component"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6" rx="1"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M1 9h3M1 15h3M20 9h3M20 15h3"/></svg>`,
};

function formatCurrency(n) { return `S/ ${Number(n).toLocaleString('es-PE', {minimumFractionDigits:2,maximumFractionDigits:2})}`; }
function formatDate(s) { return new Date(s).toLocaleDateString('es-PE'); }
function statusBadge(status) {
  const map = {Entregado:'badge-green',Enviado:'badge-blue',Procesando:'badge-orange',Pendiente:'badge-gray',Cancelado:'badge-red'};
  return `<span class="badge ${map[status]||'badge-gray'}">${status}</span>`;
}
function stockBadge(stock, status) {
  if (status === 'out' || stock === 0) return `<span class="badge badge-red">Agotado</span>`;
  if (stock < 6) return `<span class="badge badge-orange">Stock bajo</span>`;
  return `<span class="badge badge-green">En stock</span>`;
}

/* ===== DASHBOARD ===== */
function renderDashboard(container) {
  const st = Store().getState();
  const products = st.products || [];
  const orders = st.orders || [];
  const customers = st.customers || [];
  const totalRevenue = orders.filter(o => o.status === 'Entregado').reduce((a,o) => a + o.total, 0);
  const sessions = st.sessions || [];
  const analysis = st.sentinelAnalysis;

  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item" onclick="NPS.Router.navigate('erp')">Nexora ERP</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Dashboard</span></div>
        <h1 class="page-title">Dashboard Ejecutivo</h1>
      </div>
      <div class="section-actions">
        <span class="text-xs text-muted">Actualizado: ${new Date().toLocaleString('es-PE')}</span>
      </div>
    </div>
    <div class="page-body">
      <div class="kpi-grid" style="margin-bottom:1.5rem">
        <div class="kpi-card" style="--kpi-color:var(--color-electric-light);--kpi-bg:rgba(37,99,235,0.1)">
          <div class="kpi-icon">${svgIcons.revenue}</div>
          <div class="kpi-label">Ingresos Totales</div>
          <div class="kpi-value">${formatCurrency(totalRevenue)}</div>
          <div class="kpi-change up">▲ 12% este mes</div>
        </div>
        <div class="kpi-card" style="--kpi-color:var(--color-teal-light);--kpi-bg:rgba(13,148,136,0.1)">
          <div class="kpi-icon">${svgIcons.orders}</div>
          <div class="kpi-label">Pedidos</div>
          <div class="kpi-value">${orders.length}</div>
          <div class="kpi-change up">▲ 8% este mes</div>
        </div>
        <div class="kpi-card" style="--kpi-color:var(--color-purple-light);--kpi-bg:rgba(124,58,237,0.1)">
          <div class="kpi-icon">${svgIcons.customers}</div>
          <div class="kpi-label">Clientes</div>
          <div class="kpi-value">${customers.length}</div>
          <div class="kpi-change up">▲ 3 nuevos</div>
        </div>
        <div class="kpi-card" style="--kpi-color:var(--color-green);--kpi-bg:rgba(16,185,129,0.1)">
          <div class="kpi-icon">${svgIcons.products}</div>
          <div class="kpi-label">Productos</div>
          <div class="kpi-value">${products.filter(p => p.status !== 'out').length}</div>
          <div class="kpi-change down">▼ 1 agotado</div>
        </div>
      </div>

      <div class="two-col" style="margin-bottom:1.5rem">
        <div class="card">
          <div class="card-header flex items-center justify-between">
            <div class="card-title">Ingresos Mensuales</div>
            <span class="badge badge-blue">Últimos 12 meses</span>
          </div>
          <div id="erp-revenue-chart"></div>
        </div>
        <div class="card">
          <div class="card-header"><div class="card-title">Productos Más Vendidos</div></div>
          <div id="erp-topsales-chart"></div>
        </div>
      </div>

      <div class="two-col">
        <div class="card">
          <div class="card-header flex items-center justify-between">
            <div class="card-title">Actividad Reciente</div>
            <a href="#erp/orders" onclick="NPS.Router.navigate('erp/orders')" class="text-xs text-electric">Ver todos →</a>
          </div>
          <div>
            ${orders.slice(-5).reverse().map(o => {
              const cust = Store().getCustomer(o.customer);
              return `<div class="activity-item">
                <span class="activity-time">${formatDate(o.date)}</span>
                <span class="activity-msg">Pedido <strong>${o.id}</strong> de ${cust ? cust.name : o.customer} — ${formatCurrency(o.total)}</span>
                ${statusBadge(o.status)}
              </div>`;
            }).join('')}
          </div>
        </div>
        <div class="card">
          <div class="card-header flex items-center justify-between">
            <div class="card-title">Tráfico Web</div>
            <span class="badge badge-${analysis ? 'green' : 'gray'}">${analysis ? 'Clasificado' : 'Sin clasificar'}</span>
          </div>
          <div id="erp-traffic-chart"></div>
          ${analysis ? `<div class="alert-box info mt-2 text-xs">Sentinel clasificó ${analysis.botSessions} sesiones artificiales (${analysis.botPct}%)</div>` : `<div class="alert-box info mt-2 text-xs">Ejecute un análisis en NetPuff Sentinel para ver datos clasificados</div>`}
        </div>
      </div>
    </div>`;

  // Render charts after DOM insertion
  setTimeout(() => {
    const months = ['Ene','Feb','Mar','Abr','May','Jun','Jul','Ago','Sep','Oct','Nov','Dic'];
    const revenue = [38000,42000,35000,51000,47000,58000,61000,55000,69000,72000,65000,78000];
    const revEl = document.getElementById('erp-revenue-chart');
    if (revEl) Charts().LineChart(revEl, revenue, { width: revEl.clientWidth || 350, height:160, xLabels: months });

    const topEl = document.getElementById('erp-topsales-chart');
    if (topEl) {
      const topProds = [
        {label:'ThinkPad X15', value:24},{label:'MacBook Air M3', value:18},{label:'RTX 4070S', value:15},{label:'iPhone 16 Pro', value:14},{label:'Dell U2723D', value:11}
      ];
      Charts().BarChart(topEl, topProds, { width: topEl.clientWidth||300, height:160, horizontal:true, color: ['#3b82f6','#14b8a6','#8b5cf6','#10b981','#f59e0b'] });
    }

    const trafficEl = document.getElementById('erp-traffic-chart');
    if (trafficEl && analysis) {
      Charts().DonutChart(trafficEl, [
        {label:'Humana simulada', value:analysis.humanSessions, color:'#10b981'},
        {label:'Bot/Artificial', value:analysis.botSessions, color:'#ef4444'},
      ], { size:140, centerValue:`${analysis.humanPct}%`, centerLabel:'Humana' });
    } else if (trafficEl) {
      const sessCount = sessions.length || 1000;
      Charts().DonutChart(trafficEl, [{label:'Sin clasificar', value:sessCount, color:'#64748b'}], { size:140, centerValue:'?', centerLabel:'Sin análisis' });
    }
  }, 50);
}

/* ===== PRODUCTS ===== */
let productPage = 1;
let productSearch = '';
let productCategoryFilter = 'all';
let productModal = null;

function renderProducts(container) {
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item" onclick="NPS.Router.navigate('erp')">Nexora ERP</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Productos</span></div>
        <h1 class="page-title">Inventario de Productos</h1>
      </div>
      <div class="section-actions">
        <button class="btn btn-primary" onclick="NPS.ERP.openProductModal()">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 5v14M5 12h14"/></svg>
          Nuevo producto
        </button>
      </div>
    </div>
    <div class="page-body">
      <div class="card" style="margin-bottom:1rem">
        <div class="filter-bar">
          <div class="search-input-wrap flex-1">
            <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
            <input class="input" id="prod-search" placeholder="Buscar por nombre, SKU..." value="${productSearch}" oninput="NPS.ERP.filterProducts(this.value)" />
          </div>
          <select class="input" style="width:160px" id="prod-cat-filter" onchange="NPS.ERP.filterProductsCat(this.value)">
            <option value="all">Todas las categorías</option>
            ${['Laptop','Monitor','Smartphone','Teclado','Tarjeta Gráfica','Accesorio','Componente'].map(c=>`<option value="${c}" ${productCategoryFilter===c?'selected':''}>${c}</option>`).join('')}
          </select>
          <select class="input" style="width:140px" onchange="NPS.ERP.filterProductsStatus(this.value)">
            <option value="all">Todos los estados</option>
            <option value="active">En stock</option>
            <option value="low">Stock bajo</option>
            <option value="out">Agotado</option>
          </select>
        </div>
      </div>
      <div class="table-container">
        <table>
          <thead><tr>
            <th onclick="NPS.ERP.sortProducts('id')">SKU <span class="sort-icon">↕</span></th>
            <th onclick="NPS.ERP.sortProducts('name')">Nombre <span class="sort-icon">↕</span></th>
            <th onclick="NPS.ERP.sortProducts('category')">Categoría <span class="sort-icon">↕</span></th>
            <th onclick="NPS.ERP.sortProducts('price')">Precio <span class="sort-icon">↕</span></th>
            <th onclick="NPS.ERP.sortProducts('stock')">Stock <span class="sort-icon">↕</span></th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr></thead>
          <tbody id="product-tbody"></tbody>
        </table>
      </div>
      <div class="flex items-center justify-between mt-4">
        <span class="text-sm text-muted" id="prod-count-label"></span>
        <div class="pagination" id="prod-pagination"></div>
      </div>
    </div>`;
  renderProductRows();
}

function getFilteredProducts() {
  let products = Store().getState('products') || [];
  if (productSearch) {
    const q = productSearch.toLowerCase();
    products = products.filter(p => p.name.toLowerCase().includes(q) || p.id.toLowerCase().includes(q));
  }
  if (productCategoryFilter !== 'all') products = products.filter(p => p.category === productCategoryFilter);
  return products;
}

function renderProductRows() {
  const products = getFilteredProducts();
  const perPage = 10;
  const totalPages = Math.max(1, Math.ceil(products.length / perPage));
  if (productPage > totalPages) productPage = 1;
  const pageProducts = products.slice((productPage-1)*perPage, productPage*perPage);
  const tbody = document.getElementById('product-tbody');
  if (!tbody) return;
  tbody.innerHTML = pageProducts.map(p => `<tr>
    <td><span class="font-mono text-xs">${p.id}</span></td>
    <td><div class="flex items-center gap-2">${CATEGORY_ICONS[p.category]||''}<strong>${p.name}</strong></div></td>
    <td><span class="badge badge-gray">${p.category}</span></td>
    <td><strong>${formatCurrency(p.price)}</strong></td>
    <td>${p.stock}</td>
    <td>${stockBadge(p.stock, p.status)}</td>
    <td><div class="table-actions">
      <button class="btn btn-ghost btn-icon-sm" onclick="NPS.ERP.openProductModal('${p.id}')" data-tooltip="Editar">${svgIcons.edit}</button>
      <button class="btn btn-ghost btn-icon-sm" onclick="NPS.ERP.deleteProduct('${p.id}')" data-tooltip="Eliminar">${svgIcons.trash}</button>
    </div></td>
  </tr>`).join('') || `<tr><td colspan="7"><div class="empty-state"><div class="empty-title">No hay productos</div></div></td></tr>`;

  const countEl = document.getElementById('prod-count-label');
  if (countEl) countEl.textContent = `Mostrando ${pageProducts.length} de ${products.length} productos`;

  const pagEl = document.getElementById('prod-pagination');
  if (pagEl) renderPagination(pagEl, productPage, totalPages);
}

function renderPagination(el, current, total) {
  const btns = [];
  btns.push(`<button class="page-btn" onclick="NPS.ERP.setProductPage(${current-1})" ${current===1?'disabled':''}>‹</button>`);
  for (let i = 1; i <= Math.min(total, 7); i++) {
    btns.push(`<button class="page-btn ${i===current?'active':''}" onclick="NPS.ERP.setProductPage(${i})">${i}</button>`);
  }
  if (total > 7) btns.push(`<span class="text-muted text-xs">... ${total}</span>`);
  btns.push(`<button class="page-btn" onclick="NPS.ERP.setProductPage(${current+1})" ${current===total?'disabled':''}>›</button>`);
  el.innerHTML = btns.join('');
}

function openProductModal(id) {
  const p = id ? Store().getProduct(id) : null;
  const html = `<div class="modal-overlay" id="product-modal" onclick="if(event.target.id==='product-modal') NPS.ERP.closeProductModal()">
    <div class="modal">
      <div class="modal-header"><div class="modal-title">${p ? 'Editar' : 'Nuevo'} Producto</div>
        <button class="btn btn-ghost btn-icon" onclick="NPS.ERP.closeProductModal()">✕</button></div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">SKU</label>
          <input class="input" id="p-sku" value="${p?p.id:''}" placeholder="NXR-CAT-001" /></div>
        <div class="form-group"><label class="form-label">Nombre</label>
          <input class="input" id="p-name" value="${p?p.name:''}" placeholder="Nombre del producto" /></div>
        <div class="form-group"><label class="form-label">Categoría</label>
          <select class="input" id="p-cat">
            ${['Laptop','Monitor','Smartphone','Teclado','Tarjeta Gráfica','Accesorio','Componente'].map(c=>`<option value="${c}" ${p&&p.category===c?'selected':''}>${c}</option>`).join('')}
          </select></div>
        <div class="two-col">
          <div class="form-group"><label class="form-label">Precio (S/)</label>
            <input class="input" id="p-price" type="number" value="${p?p.price:''}" placeholder="0.00" /></div>
          <div class="form-group"><label class="form-label">Stock</label>
            <input class="input" id="p-stock" type="number" value="${p?p.stock:''}" placeholder="0" /></div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="NPS.ERP.closeProductModal()">Cancelar</button>
        <button class="btn btn-primary" onclick="NPS.ERP.saveProduct('${id||''}')">Guardar</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

function closeProductModal() {
  const m = document.getElementById('product-modal');
  if (m) m.remove();
}

function saveProduct(id) {
  const sku = document.getElementById('p-sku').value.trim();
  const name = document.getElementById('p-name').value.trim();
  const category = document.getElementById('p-cat').value;
  const price = parseFloat(document.getElementById('p-price').value);
  const stock = parseInt(document.getElementById('p-stock').value);
  if (!sku || !name || isNaN(price) || isNaN(stock)) { toast('Complete todos los campos requeridos', 'error'); return; }
  const status = stock === 0 ? 'out' : (stock < 6 ? 'low' : 'active');
  if (id) { Store().updateProduct(id, {id:sku,name,category,price,stock,status}); toast('Producto actualizado','success'); }
  else { Store().addProduct({id:sku,name,category,price,stock,status}); toast('Producto creado','success'); }
  closeProductModal();
  renderProductRows();
}

function deleteProduct(id) {
  if (!confirm(`¿Eliminar producto ${id}?`)) return;
  Store().deleteProduct(id);
  renderProductRows();
  toast('Producto eliminado','info');
}

/* ===== ORDERS ===== */
let orderPage = 1;
function renderOrders(container) {
  const orders = Store().getState('orders') || [];
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item" onclick="NPS.Router.navigate('erp')">Nexora ERP</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Pedidos</span></div>
        <h1 class="page-title">Gestión de Pedidos</h1>
      </div>
      <button class="btn btn-primary" onclick="NPS.ERP.openNewOrderModal()">+ Nuevo Pedido</button>
    </div>
    <div class="page-body">
      <div class="table-container">
        <table>
          <thead><tr>
            <th>ID</th><th>Cliente</th><th>Fecha</th><th>Productos</th><th>Total</th><th>Estado</th><th>Acciones</th>
          </tr></thead>
          <tbody>${orders.slice().reverse().map(o => {
            const cust = Store().getCustomer(o.customer);
            return `<tr>
              <td><span class="font-mono text-xs">${o.id}</span></td>
              <td>${cust ? cust.name : o.customer}</td>
              <td>${formatDate(o.date)}</td>
              <td>${o.items.length} art.</td>
              <td><strong>${formatCurrency(o.total)}</strong></td>
              <td>${statusBadge(o.status)}</td>
              <td><div class="table-actions">
                <button class="btn btn-ghost btn-icon-sm" onclick="NPS.ERP.viewOrder('${o.id}')" data-tooltip="Ver detalle">${svgIcons.eye}</button>
              </div></td>
            </tr>`;
          }).join('')}</tbody>
        </table>
      </div>
    </div>`;
}

function viewOrder(id) {
  const order = (Store().getState('orders')||[]).find(o => o.id === id);
  if (!order) return;
  const cust = Store().getCustomer(order.customer);
  const items = order.items.map(it => {
    const p = Store().getProduct(it.sku);
    return `<tr><td>${p ? p.name : it.sku}</td><td>${it.qty}</td><td>${p ? formatCurrency(p.price) : '-'}</td><td>${p ? formatCurrency(p.price * it.qty) : '-'}</td></tr>`;
  }).join('');
  const html = `<div class="modal-overlay" id="order-modal" onclick="if(event.target.id==='order-modal')this.remove()">
    <div class="modal modal-lg">
      <div class="modal-header"><div class="modal-title">Pedido ${id}</div><button class="btn btn-ghost btn-icon" onclick="document.getElementById('order-modal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="two-col mb-4">
          <div><div class="text-xs text-muted mb-1">Cliente</div><strong>${cust ? cust.name : order.customer}</strong><br><span class="text-xs text-muted">${cust ? cust.email : ''}</span></div>
          <div><div class="text-xs text-muted mb-1">Fecha</div><strong>${formatDate(order.date)}</strong></div>
        </div>
        <div class="table-container mb-4">
          <table><thead><tr><th>Producto</th><th>Cant.</th><th>Precio unit.</th><th>Subtotal</th></tr></thead>
          <tbody>${items}</tbody></table>
        </div>
        <div class="flex justify-between items-center p-4 bg-secondary rounded-lg">
          <strong>Total</strong><strong class="text-xl">${formatCurrency(order.total)}</strong>
        </div>
        <div class="mt-4">${statusBadge(order.status)}</div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('order-modal').remove()">Cerrar</button>
        <button class="btn btn-primary" onclick="NPS.ERP.printInvoice('${id}')">Factura ficticia</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

function openNewOrderModal() {
  const customers = Store().getState('customers') || [];
  const products = Store().getState('products') || [];
  const html = `<div class="modal-overlay" id="neworder-modal" onclick="if(event.target.id==='neworder-modal')this.remove()">
    <div class="modal">
      <div class="modal-header"><div class="modal-title">Nuevo Pedido</div><button class="btn btn-ghost btn-icon" onclick="document.getElementById('neworder-modal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">Cliente</label>
          <select class="input" id="no-customer">${customers.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">Producto</label>
          <select class="input" id="no-product">${products.map(p=>`<option value="${p.id}" data-price="${p.price}">${p.name} — ${formatCurrency(p.price)}</option>`).join('')}</select></div>
        <div class="form-group"><label class="form-label">Cantidad</label>
          <input class="input" id="no-qty" type="number" value="1" min="1"/></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('neworder-modal').remove()">Cancelar</button>
        <button class="btn btn-primary" onclick="NPS.ERP.createOrder()">Crear Pedido</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

function createOrder() {
  const customerId = document.getElementById('no-customer').value;
  const productSel = document.getElementById('no-product');
  const sku = productSel.value;
  const price = parseFloat(productSel.selectedOptions[0].dataset.price);
  const qty = parseInt(document.getElementById('no-qty').value) || 1;
  const orderId = `ORD-${Date.now()}`;
  const order = { id: orderId, customer: customerId, date: new Date().toISOString().split('T')[0], items:[{sku,qty}], total: price*qty, status:'Pendiente' };
  Store().addOrder(order);
  document.getElementById('neworder-modal').remove();
  toast(`Pedido ${orderId} creado`, 'success');
  renderOrders(document.getElementById('main-content'));
}

function printInvoice(id) {
  const order = (Store().getState('orders')||[]).find(o => o.id === id);
  if (!order) return;
  const cust = Store().getCustomer(order.customer);
  const win = window.open('', '_blank');
  win.document.write(`<html><head><title>Factura ${id}</title><style>body{font-family:sans-serif;padding:40px}h1{color:#1a3160}table{width:100%;border-collapse:collapse}th,td{padding:8px;border:1px solid #ccc;text-align:left}.total{font-size:1.2rem;font-weight:bold}.watermark{color:#999;font-size:11px;text-align:center;margin-top:40px;border-top:1px dashed #ccc;padding-top:12px}</style></head><body>
      <h1>NEXORA ERP — FACTURA FICTICIA</h1>
      <p><strong>Nº:</strong> FAC-${Date.now()}</p>
      <p><strong>Cliente:</strong> ${cust ? cust.name : order.customer}</p>
      <p><strong>Fecha:</strong> ${order.date}</p>
      <table><thead><tr><th>Producto</th><th>Cant.</th><th>Total</th></tr></thead><tbody>
      ${order.items.map(it=>{const p=Store().getProduct(it.sku);return`<tr><td>${p?p.name:it.sku}</td><td>${it.qty}</td><td>S/ ${(p?p.price:0)*it.qty}</td></tr>`;}).join('')}
      </tbody></table>
      <p class="total">Total: S/ ${order.total}</p>
      <div class="watermark">DATOS DE DEMOSTRACIÓN — PROTOTIPO DE INVESTIGACIÓN — NEXORA ERP | NetPuff Sentinel</div>
      </body></html>`);
  win.document.close();
  win.print();
}

/* ===== CUSTOMERS ===== */
function renderCustomers(container) {
  const customers = Store().getState('customers') || [];
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item" onclick="NPS.Router.navigate('erp')">Nexora ERP</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Clientes</span></div>
        <h1 class="page-title">Gestión de Clientes</h1>
      </div>
      <button class="btn btn-primary" onclick="NPS.ERP.openCustomerModal()">+ Nuevo Cliente</button>
    </div>
    <div class="page-body">
      <div class="card mb-4">
        <div class="search-input-wrap">
          <svg class="search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>
          <input class="input" placeholder="Buscar por nombre, email..." oninput="NPS.ERP.searchCustomers(this.value)" />
        </div>
      </div>
      <div class="table-container">
        <table>
          <thead><tr><th>ID</th><th>Nombre</th><th>Email</th><th>Teléfono</th><th>Pedidos</th><th>Total gastado</th><th>Desde</th><th>Acciones</th></tr></thead>
          <tbody id="customers-tbody">
            ${customers.map(c => customerRow(c)).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
}

function customerRow(c) {
  return `<tr>
    <td><span class="font-mono text-xs">${c.id}</span></td>
    <td><strong>${c.name}</strong></td>
    <td><span class="text-muted">${c.email}</span></td>
    <td>${c.phone}</td>
    <td>${c.orders}</td>
    <td>${formatCurrency(c.spent)}</td>
    <td>${formatDate(c.since)}</td>
    <td><div class="table-actions">
      <button class="btn btn-ghost btn-icon-sm" onclick="NPS.ERP.viewCustomer('${c.id}')">${svgIcons.eye}</button>
      <button class="btn btn-ghost btn-icon-sm" onclick="NPS.ERP.openCustomerModal('${c.id}')">${svgIcons.edit}</button>
    </div></td>
  </tr>`;
}

function searchCustomers(q) {
  const customers = Store().getState('customers') || [];
  const filtered = q ? customers.filter(c => c.name.toLowerCase().includes(q.toLowerCase()) || c.email.toLowerCase().includes(q.toLowerCase())) : customers;
  const tbody = document.getElementById('customers-tbody');
  if (tbody) tbody.innerHTML = filtered.map(customerRow).join('') || '<tr><td colspan="8"><div class="empty-state"><div class="empty-title">Sin resultados</div></div></td></tr>';
}

function openCustomerModal(id) {
  const c = id ? Store().getCustomer(id) : null;
  const html = `<div class="modal-overlay" id="cust-modal" onclick="if(event.target.id==='cust-modal')this.remove()">
    <div class="modal">
      <div class="modal-header"><div class="modal-title">${c ? 'Editar' : 'Nuevo'} Cliente</div><button class="btn btn-ghost btn-icon" onclick="document.getElementById('cust-modal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="form-group"><label class="form-label">Nombre completo</label><input class="input" id="c-name" value="${c?c.name:''}" placeholder="Nombre completo"/></div>
        <div class="form-group"><label class="form-label">Email</label><input class="input" id="c-email" type="email" value="${c?c.email:''}" placeholder="email@ejemplo.com"/></div>
        <div class="form-group"><label class="form-label">Teléfono</label><input class="input" id="c-phone" value="${c?c.phone:''}" placeholder="+51 999 999 999"/></div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" onclick="document.getElementById('cust-modal').remove()">Cancelar</button>
        <button class="btn btn-primary" onclick="NPS.ERP.saveCustomer('${id||''}')">Guardar</button>
      </div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

function saveCustomer(id) {
  const name = document.getElementById('c-name').value.trim();
  const email = document.getElementById('c-email').value.trim();
  const phone = document.getElementById('c-phone').value.trim();
  if (!name || !email) { toast('Nombre y email son requeridos', 'error'); return; }
  if (id) { Store().updateCustomer(id, {name, email, phone}); toast('Cliente actualizado','success'); }
  else {
    const newId = `CLT-${String(Date.now()).slice(-5)}`;
    Store().addCustomer({ id:newId, name, email, phone, orders:0, spent:0, since: new Date().toISOString().split('T')[0] });
    toast('Cliente registrado','success');
  }
  document.getElementById('cust-modal').remove();
  renderCustomers(document.getElementById('main-content'));
}

function viewCustomer(id) {
  const c = Store().getCustomer(id);
  if (!c) return;
  const orders = (Store().getState('orders')||[]).filter(o => o.customer === id);
  const html = `<div class="modal-overlay" id="custview-modal" onclick="if(event.target.id==='custview-modal')this.remove()">
    <div class="modal modal-lg">
      <div class="modal-header"><div class="modal-title">${c.name}</div><button class="btn btn-ghost btn-icon" onclick="document.getElementById('custview-modal').remove()">✕</button></div>
      <div class="modal-body">
        <div class="kpi-grid mb-4">
          <div class="kpi-card"><div class="kpi-label">Total gastado</div><div class="kpi-value">${formatCurrency(c.spent)}</div></div>
          <div class="kpi-card"><div class="kpi-label">Pedidos</div><div class="kpi-value">${c.orders}</div></div>
          <div class="kpi-card"><div class="kpi-label">Cliente desde</div><div class="kpi-value text-base">${formatDate(c.since)}</div></div>
        </div>
        <div class="mb-4"><div class="text-xs text-muted">Email</div><div>${c.email}</div></div>
        <div class="mb-4"><div class="text-xs text-muted">Teléfono</div><div>${c.phone}</div></div>
        <div class="card-title mb-3">Historial de compras</div>
        ${orders.length > 0 ? `<div class="table-container"><table><thead><tr><th>ID</th><th>Fecha</th><th>Total</th><th>Estado</th></tr></thead><tbody>
          ${orders.map(o=>`<tr><td>${o.id}</td><td>${formatDate(o.date)}</td><td>${formatCurrency(o.total)}</td><td>${statusBadge(o.status)}</td></tr>`).join('')}
        </tbody></table></div>` : '<div class="empty-state"><div class="empty-title">Sin pedidos</div></div>'}
      </div>
      <div class="modal-footer"><button class="btn btn-secondary" onclick="document.getElementById('custview-modal').remove()">Cerrar</button></div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

/* ===== STORE ===== */
let cart = [];
let storeCategoryFilter = 'all';

function renderStore(container) {
  container.innerHTML = `
    <div class="store-wrapper">
      <div class="store-hero">
        <h1>Nexora Tech Store</h1>
        <p>Tecnología profesional para empresas y profesionales</p>
        <div class="store-search">
          <input class="input" id="store-search-input" placeholder="Buscar productos..." oninput="NPS.ERP.filterStoreProducts(this.value)"/>
          <button class="btn" style="background:white;color:#1d4ed8;font-weight:600" onclick="NPS.ERP.openCart()">
            🛒 Carrito (<span id="cart-count">${cart.length}</span>)
          </button>
        </div>
      </div>
      <div class="store-content">
        <div class="store-category-tabs" id="store-cats">
          ${['Todos','Laptop','Monitor','Smartphone','Teclado','Tarjeta Gráfica','Accesorio','Componente'].map(c=>`<button class="store-cat-btn ${c==='Todos'?'active':''}" onclick="NPS.ERP.setStoreCategory('${c}',this)">${c}</button>`).join('')}
        </div>
        <div class="store-grid" id="store-grid"></div>
      </div>
    </div>
    <div class="cart-panel" id="cart-panel">
      <div class="cart-header">
        <div class="cart-title">🛒 Carrito de Compras</div>
        <button class="btn btn-ghost btn-icon" onclick="NPS.ERP.closeCart()">✕</button>
      </div>
      <div class="cart-items" id="cart-items-list"></div>
      <div class="cart-footer">
        <div class="cart-subtotal"><span>Total estimado</span><strong id="cart-total">S/ 0.00</strong></div>
        <button class="btn btn-primary w-full" onclick="NPS.ERP.checkout()">Realizar Pedido</button>
      </div>
    </div>`;
  renderStoreGrid();
  renderCartItems();
}

function renderStoreGrid(search) {
  const products = Store().getState('products') || [];
  let filtered = products.filter(p => p.status !== 'out');
  if (storeCategoryFilter !== 'Todos') filtered = filtered.filter(p => p.category === storeCategoryFilter);
  if (search) {
    const q = search.toLowerCase();
    filtered = filtered.filter(p => p.name.toLowerCase().includes(q));
  }
  const grid = document.getElementById('store-grid');
  if (!grid) return;
  grid.innerHTML = filtered.map(p => `
    <div class="store-product-card" onclick="NPS.ERP.addToCart('${p.id}')">
      <div class="store-product-img">${CATEGORY_ICONS[p.category]||''}</div>
      <div class="store-product-info">
        <div class="store-product-name">${p.name}</div>
        <div class="store-product-sku">${p.id}</div>
        <div class="store-product-price">${formatCurrency(p.price)}</div>
        <div class="store-product-actions">
          <button class="btn btn-primary w-full btn-sm" onclick="event.stopPropagation();NPS.ERP.addToCart('${p.id}')">+ Agregar</button>
        </div>
      </div>
    </div>`).join('') || '<div class="empty-state"><div class="empty-title">Sin productos</div></div>';
}

function setStoreCategory(cat, btn) {
  storeCategoryFilter = cat;
  document.querySelectorAll('.store-cat-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderStoreGrid();
  window.NPS.App && window.NPS.App.recordStoreEvent('category_view', {category: cat});
}

function filterStoreProducts(q) { renderStoreGrid(q); }

function addToCart(sku) {
  const p = Store().getProduct(sku);
  if (!p) return;
  const existing = cart.find(c => c.sku === sku);
  if (existing) existing.qty++;
  else cart.push({ sku, name: p.name, price: p.price, qty: 1 });
  renderCartItems();
  updateCartCount();
  window.NPS.App && window.NPS.App.recordStoreEvent('add_to_cart', {sku, name: p.name});
  toast(`${p.name} agregado al carrito`, 'success');
}

function removeFromCart(sku) {
  cart = cart.filter(c => c.sku !== sku);
  renderCartItems();
  updateCartCount();
}

function changeQty(sku, delta) {
  const item = cart.find(c => c.sku === sku);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  renderCartItems();
  updateCartCount();
}

function renderCartItems() {
  const el = document.getElementById('cart-items-list');
  if (!el) return;
  if (cart.length === 0) { el.innerHTML = '<div class="cart-empty">Tu carrito está vacío</div>'; }
  else {
    el.innerHTML = cart.map(item => `<div class="cart-item">
      <div class="cart-item-icon">${CATEGORY_ICONS[Store().getProduct(item.sku)?.category]||''}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatCurrency(item.price)}</div>
        <div class="cart-item-qty">
          <button class="qty-btn" onclick="NPS.ERP.changeQty('${item.sku}',-1)">−</button>
          <span>${item.qty}</span>
          <button class="qty-btn" onclick="NPS.ERP.changeQty('${item.sku}',1)">+</button>
          <button class="btn btn-ghost btn-icon-sm" onclick="NPS.ERP.removeFromCart('${item.sku}')">✕</button>
        </div>
      </div>
    </div>`).join('');
  }
  const total = cart.reduce((a,c) => a + c.price * c.qty, 0);
  const totEl = document.getElementById('cart-total');
  if (totEl) totEl.textContent = formatCurrency(total);
}

function updateCartCount() {
  const el = document.getElementById('cart-count');
  if (el) el.textContent = cart.reduce((a,c) => a+c.qty, 0);
}

function openCart() {
  const panel = document.getElementById('cart-panel');
  if (panel) panel.classList.add('open');
}
function closeCart() {
  const panel = document.getElementById('cart-panel');
  if (panel) panel.classList.remove('open');
}

function checkout() {
  if (cart.length === 0) { toast('El carrito está vacío', 'warning'); return; }
  const customers = Store().getState('customers') || [];
  const rndCust = customers[Math.floor(Math.random() * customers.length)];
  const total = cart.reduce((a,c) => a + c.price * c.qty, 0);
  const orderId = `ORD-${Date.now()}`;
  const order = {
    id: orderId,
    customer: rndCust?.id || 'CLT-001',
    date: new Date().toISOString().split('T')[0],
    items: cart.map(c => ({ sku: c.sku, qty: c.qty })),
    total,
    status: 'Pendiente',
  };
  Store().addOrder(order);
  window.NPS.App && window.NPS.App.recordStoreEvent('checkout', { orderId, total, items: cart.length });
  cart = [];
  renderCartItems();
  updateCartCount();
  closeCart();
  toast(`¡Pedido ${orderId} realizado! Total: ${formatCurrency(total)}`, 'success');
  const html = `<div class="modal-overlay" id="checkout-confirm" onclick="if(event.target.id==='checkout-confirm')this.remove()">
    <div class="modal">
      <div class="modal-header"><div class="modal-title">✅ Pedido Confirmado</div></div>
      <div class="modal-body text-center">
        <div style="font-size:3rem;margin-bottom:1rem">🎉</div>
        <div class="font-semibold text-lg mb-2">Pedido ${orderId}</div>
        <div class="text-muted mb-4">Tu pedido ha sido registrado y está en proceso</div>
        <div class="font-bold text-2xl" style="color:var(--color-electric-light)">${formatCurrency(total)}</div>
        <div class="alert-box info mt-4">Este evento ha sido registrado como sesión de navegación para el análisis experimental</div>
      </div>
      <div class="modal-footer justify-center"><button class="btn btn-primary" onclick="document.getElementById('checkout-confirm').remove()">Continuar comprando</button></div>
    </div>
  </div>`;
  document.body.insertAdjacentHTML('beforeend', html);
}

/* ===== ANALYTICS ===== */
let _analyticsSparkData = [];

function renderAnalytics(container) {
  const analysis = Store().getState('sentinelAnalysis');
  const sessions = Store().getState('sessions') || [];
  container.innerHTML = `
    <div class="page-header">
      <div class="page-header-left">
        <div class="breadcrumb"><span class="breadcrumb-item" onclick="NPS.Router.navigate('erp')">Nexora ERP</span><span class="breadcrumb-sep">/</span><span class="breadcrumb-item current">Analítica Web</span></div>
        <h1 class="page-title">Analítica del Portal Web</h1>
      </div>
      ${analysis ? '<span class="badge badge-green">Datos clasificados por Sentinel</span>' : '<span class="badge badge-gray">Sin clasificación Sentinel</span>'}
    </div>
    <div class="page-body">

      <!-- LIVE TRAFFIC MONITOR -->
      <div class="card mb-5 live-traffic-card">
        <div class="live-card-header">
          <div class="card-title">Monitor de tráfico en vivo</div>
          <div class="flex items-center gap-2">
            <span class="status-dot gray" id="analytics-live-dot"></span>
            <span class="text-xs text-muted" id="analytics-live-label">Sin actividad</span>
          </div>
        </div>
        <div class="live-stats-row">
          <div class="live-stat-item">
            <div class="live-stat-label">Total solicitudes</div>
            <div class="live-stat-value" id="alv-total">—</div>
          </div>
          <div class="live-stat-item human">
            <div class="live-stat-label">Humana simulada</div>
            <div class="live-stat-value text-green" id="alv-human">—</div>
          </div>
          <div class="live-stat-item bot">
            <div class="live-stat-label">Artificial / Bot</div>
            <div class="live-stat-value text-red" id="alv-bot">—</div>
          </div>
          <div class="live-stat-item">
            <div class="live-stat-label">Velocidad</div>
            <div class="live-stat-value" id="alv-rps">—</div>
          </div>
          <div class="live-stat-item">
            <div class="live-stat-label">% Artificial</div>
            <div class="live-stat-value" id="alv-pct" style="font-weight:700">—</div>
          </div>
        </div>
        <div class="live-sparkline-wrap">
          <canvas id="analytics-sparkline" height="56" style="width:100%;display:block"></canvas>
        </div>
        <div id="analytics-anomaly-alert" class="alert-box error hidden" style="margin-top:12px;font-size:0.82rem">
          <strong>⚠ Anomalía detectada:</strong> Un alto porcentaje de solicitudes son artificiales. Los datos de sesión pueden estar inflados por bots.
          <a href="#sentinel/monitor" onclick="NPS.Router.navigate('sentinel/monitor')" style="color:var(--color-orange);font-weight:600;margin-left:8px">Analizar en Sentinel →</a>
        </div>
        <div id="analytics-tool-breakdown" class="live-tools-row hidden">
          <div class="text-xs text-muted mb-2">Herramientas detectadas:</div>
          <div class="flex gap-3 flex-wrap">
            <span class="live-tool-badge selenium" id="atool-selenium">Selenium: 0</span>
            <span class="live-tool-badge jmeter"   id="atool-jmeter">JMeter: 0</span>
            <span class="live-tool-badge scrapy"   id="atool-scrapy">Scrapy: 0</span>
            <span class="live-tool-badge curl"     id="atool-curl">curl: 0</span>
          </div>
        </div>
        <div id="analytics-cta" class="text-xs text-muted mt-3" style="text-align:center;padding-bottom:var(--space-3)">
          Vaya a <a href="#lab/traffic" onclick="NPS.Router.navigate('lab/traffic')" style="color:var(--color-teal-light)">NetPuff LAB → Generar tráfico</a> para ver esta sección en vivo
        </div>
      </div>

      <div class="kpi-grid mb-6">
        <div class="kpi-card"><div class="kpi-label">Sesiones registradas</div><div class="kpi-value">${sessions.length || 1000}</div></div>
        <div class="kpi-card"><div class="kpi-label">Humanas (estimado)</div><div class="kpi-value">${analysis ? analysis.humanSessions : '?'}</div></div>
        <div class="kpi-card"><div class="kpi-label">Artificiales (estimado)</div><div class="kpi-value">${analysis ? analysis.botSessions : '?'}</div></div>
        <div class="kpi-card"><div class="kpi-label">Páginas por sesión</div><div class="kpi-value">4.3</div></div>
      </div>
      <div class="two-col mb-6">
        <div class="card">
          <div class="card-title mb-3">Sesiones por hora</div>
          <div id="analytics-sessions-chart"></div>
        </div>
        <div class="card">
          <div class="card-title mb-3">Páginas más visitadas</div>
          <div id="analytics-pages-chart"></div>
        </div>
      </div>
      <div class="two-col">
        <div class="card">
          <div class="card-title mb-3">Distribución de códigos HTTP</div>
          <div id="analytics-status-chart"></div>
        </div>
        <div class="card">
          <div class="card-title mb-3">Comparación: antes vs después de clasificación</div>
          <div id="analytics-comparison-chart"></div>
          ${!analysis ? '<div class="alert-box info mt-3 text-xs">Ejecute un análisis en NetPuff Sentinel para ver comparación</div>' : ''}
        </div>
      </div>
    </div>`;

  _analyticsSparkData = [];

  window.NPS._pageHandlers = window.NPS._pageHandlers || {};
  window.NPS._pageHandlers.analytics = function(data) {
    if (!data) return;
    const dot = document.getElementById('analytics-live-dot');
    const lbl = document.getElementById('analytics-live-label');
    if (!dot) return;
    if (!data.running) {
      dot.className = 'status-dot gray';
      if (lbl) lbl.textContent = 'Detenido';
      return;
    }
    dot.className = 'status-dot green pulse';
    if (lbl) lbl.textContent = 'Generando tráfico...';
    const up = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    up('alv-total', (data.total || 0).toLocaleString('es-PE'));
    up('alv-human', (data.human || 0).toLocaleString('es-PE'));
    up('alv-bot',   (data.bot   || 0).toLocaleString('es-PE'));
    up('alv-rps',   `${data.rps || 0} req/s`);
    const pctEl = document.getElementById('alv-pct');
    if (pctEl) {
      pctEl.textContent = `${data.botPct || 0}%`;
      pctEl.style.color = (data.botPct || 0) >= 50 ? 'var(--color-red)' : (data.botPct || 0) >= 25 ? 'var(--color-orange)' : 'var(--color-green)';
    }
    const bd = document.getElementById('analytics-tool-breakdown');
    if (bd) bd.classList.remove('hidden');
    const tc = data.toolCounts || {};
    up('atool-selenium', `Selenium: ${tc.selenium || 0}`);
    up('atool-jmeter',   `JMeter: ${tc.jmeter || 0}`);
    up('atool-scrapy',   `Scrapy: ${tc.scrapy || 0}`);
    up('atool-curl',     `curl: ${tc.curl || 0}`);
    const alertEl = document.getElementById('analytics-anomaly-alert');
    if (alertEl) alertEl.classList.toggle('hidden', (data.botPct || 0) < 30);
    const cta = document.getElementById('analytics-cta');
    if (cta) cta.style.display = 'none';
    _analyticsSparkData.push(data.bot || 0);
    if (_analyticsSparkData.length > 60) _analyticsSparkData.shift();
    _drawSparkline();
  };

  setTimeout(() => {
    const live = window.NPS._liveTraffic;
    if (live?.running) window.NPS._pageHandlers?.analytics?.(live);

    const sessEl = document.getElementById('analytics-sessions-chart');
    if (sessEl) {
      const hours = Array.from({length:24},(_,i)=>i);
      const data = hours.map(h => Math.floor(Math.random()*60)+10);
      Charts().LineChart(sessEl, data, { width: sessEl.clientWidth||350, height:160, xLabels: hours.map(h=>`${h}h`) });
    }
    const pagesEl = document.getElementById('analytics-pages-chart');
    if (pagesEl) {
      Charts().BarChart(pagesEl, [
        {label:'/ (inicio)', value:342},{label:'/products/', value:218},{label:'/cart/', value:187},{label:'/checkout/', value:134},{label:'/about/', value:98}
      ], { width: pagesEl.clientWidth||350, height:160, horizontal:true, color:'#14b8a6' });
    }
    const statusEl = document.getElementById('analytics-status-chart');
    if (statusEl) {
      Charts().DonutChart(statusEl, [
        {label:'200 OK', value:720, color:'#10b981'},{label:'304', value:98, color:'#3b82f6'},
        {label:'404', value:85, color:'#f59e0b'},{label:'500', value:12, color:'#ef4444'}
      ], { size:160, centerValue:'915', centerLabel:'Solicitudes' });
    }
    const compEl = document.getElementById('analytics-comparison-chart');
    if (compEl && analysis) {
      Charts().BarChart(compEl, [
        {label:'Total', value: analysis.totalSessions},{label:'Humana simulada', value: analysis.humanSessions},{label:'Artificial', value: analysis.botSessions}
      ], { width: compEl.clientWidth||350, height:160, color:['#64748b','#10b981','#ef4444'] });
    }
  }, 50);
}

function _drawSparkline() {
  const canvas = document.getElementById('analytics-sparkline');
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const W = canvas.offsetWidth || 800;
  const H = 56;
  canvas.width = W * dpr;
  canvas.height = H * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const data = _analyticsSparkData;
  if (data.length < 2) return;
  const max = Math.max(...data, 1);
  const step = W / (data.length - 1);
  const pts = data.map((v, i) => ({ x: i * step, y: H - 4 - (v / max) * (H - 10) }));
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, 'rgba(239,68,68,0.3)');
  grad.addColorStop(1, 'rgba(239,68,68,0)');
  ctx.beginPath();
  ctx.moveTo(pts[0].x, H);
  pts.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.lineTo(pts[pts.length-1].x, H);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.beginPath();
  pts.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const lp = pts[pts.length - 1];
  ctx.beginPath();
  ctx.arc(lp.x, lp.y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
}

const svgIcons = {
  revenue: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  orders: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
  customers: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  products: `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  edit: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  eye: `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
};

window.NPS.ERP = {
  renderDashboard, renderProducts, renderOrders, renderCustomers, renderStore, renderAnalytics,
  openProductModal, closeProductModal, saveProduct, deleteProduct,
  filterProducts(v){productSearch=v;productPage=1;renderProductRows();},
  filterProductsCat(v){productCategoryFilter=v;productPage=1;renderProductRows();},
  filterProductsStatus(){productPage=1;renderProductRows();},
  setProductPage(p){const prods=getFilteredProducts();const total=Math.max(1,Math.ceil(prods.length/10));productPage=Math.max(1,Math.min(p,total));renderProductRows();},
  sortProducts(col){renderProductRows();},
  viewOrder, openNewOrderModal, createOrder, printInvoice,
  openCustomerModal, saveCustomer, viewCustomer, searchCustomers,
  renderStoreGrid, setStoreCategory, filterStoreProducts, addToCart, removeFromCart, changeQty,
  openCart, closeCart, checkout, renderCartItems,
};

})();
