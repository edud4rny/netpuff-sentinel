# NetPuff Sentinel — Prototipo Conceptual v1.0

**Sistema de Detección de Tráfico Web Artificial y Bots mediante Machine Learning en un Entorno de Red Corporativa Simulado**

> Universidad Andina del Cusco · Ingeniería de Sistemas · 2026

---

## ⚠ Aviso de integridad académica

Este es un **prototipo frontend demostrativo**. Todos los datos son sintéticos y generados algorítmicamente. No existen modelos de ML realmente entrenados, resultados científicos validados, ni protección efectiva de redes reales.

---

## Cómo ejecutar

### Opción 1 — Servidor estático local (recomendado)

```bash
# Python 3
python -m http.server 8080
# Luego abrir: http://localhost:8080

# Node.js (si disponible)
npx serve .
```

### Opción 2 — Abrir directamente

Abra `index.html` en su navegador. Algunos navegadores bloquean módulos locales; si hay problemas use un servidor estático.

---

## Módulos del ecosistema

### 🏪 Nexora ERP
- Dashboard ejecutivo con KPIs de ventas
- Gestión de 30+ productos tecnológicos (CRUD completo)
- Gestión de pedidos y clientes
- Tienda web con carrito funcional y checkout
- Analítica web con comparación antes/después de clasificación

### ⚗ NetPuff LAB
- Topología de red SVG animada (host + switch + 3 VMs + Sentinel)
- Configuración y generación de experimentos (hasta 5,000 sesiones)
- Visor de registros HTTP estilo terminal con filtros y exportación
- Gestión de particiones del dataset (70/15/15)

### 🧠 NetPuff AI Engine
- Visualización de 12 indicadores en 3 dimensiones
- Configuración de Random Forest, Isolation Forest y C-LSTM
- Entrenamiento simulado con animación de progreso (~8s)
- Comparación de modelos con tabla de métricas y radar chart

### 🛡 NetPuff Sentinel
- Monitor con KPIs y 4 gráficos interactivos
- Motor de detección con pipeline animado de 8 pasos
- Explorador de sesiones con búsqueda, filtros y paginación
- Detalle individual de sesión con 12 indicadores y votación de modelos
- Centro de alertas con 4 niveles de prioridad
- Reportes con exportación CSV y JSON reales
- Configuración completa del sistema

---

## Demo guiada

Pulse el botón **DEMO GUIADA** (esquina superior derecha) para iniciar el recorrido automático de 14 pasos (~90 segundos).

Controles: ⏮ Anterior · ⏸ Pausar · ▶ Continuar · ⏭ Siguiente · ✕ Salir

---

## Características técnicas

- **Stack**: HTML5 + CSS3 + JavaScript ES6+ · Sin frameworks
- **Persistencia**: LocalStorage (estado compartido entre módulos)
- **Generador**: PRNG con semilla reproducible (Mulberry32)
- **Inferencia**: Basada en umbrales de características, NO en etiquetas directas
- **Exportación**: CSV y JSON reales mediante Blob API
- **Modos**: Claro/oscuro · Responsive · Modo investigador

---

## Integración entre módulos

```
Tienda Nexora → evento navegación → LAB registra sesión
LAB genera experimento → Sentinel recibe sesiones pendientes
Sentinel analiza → ERP actualiza estadísticas de tráfico
AI Engine entrena → Sentinel actualiza modelo disponible
```

---

## Limitaciones y pendientes

- No ejecuta herramientas reales (Selenium, JMeter, Scrapy, curl)
- No entrena modelos de ML reales
- No hay conexión a red ni captura de tráfico real
- Los valores de métricas son ilustrativos, calculados sobre predicciones sintéticas
- Para producción se requeriría backend Python/FastAPI + modelos Scikit-learn/TensorFlow
- El modo responsive está implementado pero optimizado para 1920×1080 y 1440×900

---

## Estructura del proyecto

```
netpuff-sentinel-prototype/
├── index.html              # Punto de entrada
├── css/
│   ├── variables.css       # Tokens de diseño
│   ├── base.css            # Reset y utilidades
│   ├── components.css      # Botones, tarjetas, tablas, modales
│   ├── layout.css          # Shell, sidebar, portal
│   ├── erp.css             # Estilos ERP y tienda
│   ├── laboratory.css      # Topología, terminal, experimentos
│   ├── ai-engine.css       # Características, modelos, entrenamiento
│   ├── sentinel.css        # Monitor, detección, alertas
│   └── responsive.css      # Media queries
├── js/
│   ├── store.js            # Estado central + LocalStorage
│   ├── router.js           # Router hash SPA
│   ├── simulator.js        # Generador de sesiones y logs sintéticos
│   ├── charts.js           # Gráficos SVG: línea, barra, donut, radar
│   ├── erp.js              # Módulo Nexora ERP
│   ├── laboratory.js       # Módulo NetPuff LAB
│   ├── ai-engine.js        # Módulo AI Engine
│   ├── sentinel.js         # Módulo NetPuff Sentinel
│   ├── reports.js          # Exportación CSV/JSON/impresión
│   ├── demo.js             # Demo guiada (14 pasos)
│   └── app.js              # Bootstrap, router wiring, topnav
└── README.md
```

---

*PROTOTIPO CONCEPTUAL — DATOS SIMULADOS — Uso académico exclusivo*
