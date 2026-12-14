/* ===== NETPUFF SENTINEL — ROUTER ===== */
'use strict';
window.NPS = window.NPS || {};

(function() {

const routes = {};
let currentRoute = null;
let beforeEach = null;

class Router {
  constructor() {
    window.addEventListener('hashchange', () => this._handle());
    window.addEventListener('load', () => this._handle());
  }
  register(path, handler) {
    routes[path] = handler;
  }
  navigate(path) {
    window.location.hash = path;
  }
  getCurrentRoute() { return currentRoute; }
  beforeNavigate(fn) { beforeEach = fn; }
  _handle() {
    const hash = window.location.hash.replace('#', '') || 'portal';
    if (currentRoute === hash) return;
    if (beforeEach && beforeEach(hash, currentRoute) === false) return;
    currentRoute = hash;
    this._dispatch(hash);
  }
  _dispatch(route) {
    // Try exact match first
    if (routes[route]) { routes[route](route); return; }
    // Try prefix match
    const parts = route.split('/');
    for (let i = parts.length - 1; i >= 0; i--) {
      const partial = parts.slice(0, i + 1).join('/');
      if (routes[partial]) { routes[partial](route); return; }
    }
    // Fallback to root
    if (routes['portal']) routes['portal']('portal');
  }
  link(path) {
    return `#${path}`;
  }
}

window.NPS.Router = new Router();

})();
