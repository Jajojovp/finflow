# FinFlow · 2.7.0 · Diseño Apple

Esta evolución parte del historial original de **Jajojovp/finflow** y conserva su motor financiero y sus tres perfiles. Web y app adoptan el sistema Apple de OpenDesign manteniendo los colores FinFlow, con mejor lectura, resumen más claro y navegación móvil simplificada. Consulta [la revisión de uso y las comprobaciones](docs/APPLE-REDESIGN.md). La web canónica es [finflow.sysora.io](https://finflow.sysora.io).

Web y app admiten 176 monedas ISO 4217, con búsqueda por nombre o código: CLP, ARS, USD y CAD aparecen primero. La elección se guarda por espacio o cliente y se aplica a importes, análisis y metas. Cambiar la moneda no convierte las cifras mediante un tipo de cambio. Consulta [las monedas y su precisión](docs/CURRENCIES.md).

**[Crecimiento](docs/CRECIMIENTO.md)** amplía la base de datos protegidos con recurrentes, deudas y abonos, patrimonio fechado, presupuestos por mes, agenda de cobros/pagos y caja de 13 semanas. Asesor incorpora portafolio por moneda, informes individuales y alertas locales. Web y Expo comparten reglas y formularios; vincular pagos existentes no duplica movimientos. [Implementación, comprobaciones y límites](docs/GROWTH-IMPLEMENTATION.md).

La actualización corresponde a web 2.7.0 y Android 1.4.0 (código 6). El [catálogo de descargas](https://finflow.sysora.io/descargar/) muestra el estado efectivo de distribución y la huella del APK. iPhone dispone de la web instalable; la distribución nativa sigue pendiente de la cuenta y firma de Apple. El Site privado conserva la fase anterior: la conexión actual devuelve `project_not_found`; no se cambia su identidad ni audiencia.

En **Empresa o Asesor → Resultados** se pueden consultar los servicios originales de indicadores, flujo de caja, pronósticos, anomalías, comparaciones, covenants, variaciones y propuestas, alimentados por los movimientos de cada entidad. El balance, presupuesto de ventas y límites se editan en ese mismo panel. La evidencia y los supuestos se pueden exportar.

El almacenamiento sigue siendo local; la actualización conserva los registros existentes del mismo dominio. El acceso opcional con Google utiliza el proyecto `finflow-513111` y abre un espacio independiente por cuenta, conservando el modo local anterior. No hay sincronización entre dispositivos ni conexiones bancarias. Consulta [el acceso y sus límites](docs/GOOGLE-AUTH.md) y [privacidad](https://finflow.sysora.io/privacidad/). Las referencias de comparación son metas declaradas, no estadísticas sectoriales verificadas. Las propuestas solo registran decisiones locales.

Consulta [la integración y criterios de aceptación](docs/INTEGRATION-2026-10.md) y [la verificación](docs/INTEGRATION-VERIFICATION.md). El código se ofrece bajo MIT; GSAP conserva su licencia propia.

La app para iOS y Android está en [`mobile/`](mobile/README.md), dentro de este mismo historial. Comparte los servicios financieros originales y la paleta clara, con navegación nativa, SQLite local, tres perfiles y movimientos editables. Utiliza las guías oficiales de Expo; consulta [la validación y sus límites](docs/MOBILE-VERIFICATION.md) y [los hallazgos de herramientas](mobile/SECURITY.md). La web publicada y la app guardan datos separados.

El [APK Android 1.3.0 firmado para ARM64](https://finflow.sysora.io/downloads/finflow-1.3.0.apk) tiene procedencia, firma y huella verificadas antes de activar su descarga. La instalación en un teléfono físico sigue pendiente de comprobación.

La página de [descargas e instalación](https://finflow.sysora.io/descargar/) reúne los canales disponibles para Android, iPhone y web. Las descargas nativas solo se habilitan después de verificar sus instaladores; iPhone también dispone de la opción web gratuita desde Safari. La compilación local de Android y la protección de su firma están descritas en [DISTRIBUTION.md](docs/DISTRIBUTION.md).

Para desarrollar esta versión utiliza Node 22.12 o posterior compatible con `package.json`. Los apartados siguientes se conservan como documentación de la versión original; las capacidades publicadas y sus límites se describen arriba.

---

# FinFlow — Financial Intelligence Engine

> **Decision clarity in real-time.** AI-powered financial decision engine for modern businesses.

FinFlow unifies KPI calculation, cash-flow analysis, forecasting, anomaly detection and an autonomous agent — so your team moves from numbers to action in minutes.

---

## ✨ Features

| Module | Description |
|--------|-------------|
| **KPI Engine** | Compute margins, runway, current ratio and 20+ indicators with validated formulas |
| **Cash Flow Analysis** | 13-week projections, sensitivity scenarios and liquidity stress tests |
| **Forecasting** | Trend-and-seasonality projections with confidence intervals |
| **Anomaly Detection** | Statistical outlier detection (3-sigma, MoM change) across revenue, expenses and cash |
| **Benchmarking** | Compare company metrics against industry benchmarks with gap analysis |
| **Covenant Monitoring** | Track financial covenants against limits (cash, DSCR, current ratio, growth) |
| **Autonomous Agent** | Proposes corrective actions with rationale, confidence and human-in-the-loop approval |
| **Smart Notifications** | Event-bus driven notifications for breaches, anomalies and agent actions |

---

## 🏗 Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        FinFlow                              │
├─────────────────────────────────────────────────────────────┤
│  FRONTEND (React 18 + Vite 6.4 + Tailwind)                 │
│  ├─ Landing (marketing)                                     │
│  ├─ Dashboard (KPIs · charts · cash position)               │
│  ├─ Analysis  (anomalies · benchmarks · variances)          │
│  ├─ Forecast  (projections · covenants)                     │
│  └─ Settings  (profile · notifications · agent)             │
├─────────────────────────────────────────────────────────────┤
│  SERVICE LAYER                                              │
│  ├─ core/                                                   │
│  │   ├─ MathUtils         (pure numeric helpers)            │
│  │   ├─ DataValidator     (runtime validation)              │
│  │   └─ EventBus          (pub/sub decoupling)              │
│  ├─ financial/                                              │
│  │   ├─ KPICalculator     (KPI snapshot from series)        │
│  │   ├─ CashFlowService   (flows · stress tests)            │
│  │   ├─ ForecastingService(seasonal + trend projection)     │
│  │   ├─ AnomalyService    (statistical outlier detection)   │
│  │   ├─ BenchmarkService  (industry comparison)             │
│  │   ├─ CovenantService   (limit evaluation)                │
│  │   └─ VarianceService   (budget vs actual)                │
│  ├─ agent/                                                  │
│  │   ├─ AgentOrchestrator (pure action proposal logic)      │
│  │   └─ useAgentManager   (React hook · approval flow)      │
│  └─ notifications/                                          │
│      └─ NotificationService (EventBus-driven dispatcher)    │
└─────────────────────────────────────────────────────────────┘
```

### Data Flow

```
MONTHLY_FINANCIALS (series)
    │
    ├── KPICalculator.fromMonthly()        → kpis
    ├── CashFlowService.monthlyNetFlow()   → cash series
    ├── AnomalyService.detect()            → anomalies
    ├── BenchmarkService.compare()         → benchmark gaps
    ├── VarianceService.monthly()          → variances
    ├── ForecastingService.forecast()      → projections
    ├── CovenantService.evaluate()         → covenant status
    │
    └── AgentOrchestrator.propose()        → actions (human-approved)
```

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev
# → http://localhost:3001

# 3. Production build
npm run build

# 4. Preview production build
npm run preview
```

---

## 📁 Project Structure

```
src/
├── main.jsx                     # React entry
├── App.jsx                      # Lazy-loaded routes
├── components/
│   ├── ui/                      # Button · Card · Badge · Input · Modal · Tabs · Table · Skeleton · EmptyState
│   ├── layout/                  # Navbar · Sidebar · PageContainer
│   ├── charts/                  # BarChart · LineChart · MetricCard
│   └── landing/                 # Hero · Features · HowItWorks · Metrics · CTA · Footer
├── pages/                       # Landing · Dashboard · Analysis · Forecast · Settings
├── services/
│   ├── core/                    # MathUtils · DataValidator · EventBus
│   ├── financial/               # 7 financial services
│   ├── agent/                   # AgentOrchestrator · useAgentManager
│   └── notifications/           # NotificationService
├── hooks/                       # useMediaQuery
├── data/                        # datasets.js (sample financials)
├── styles/                      # global.css (Tailwind + tokens)
└── utils/                       # formatters.js
```

---

## 🎨 Design System — Dark Luxe

- **Dark Luxe fintech theme** — deep premium aesthetic with rich shadows, subtle gradients, and refined spatial hierarchy
- **Dark-first** — deep navy `#0B0F19` background with layered surface tones
- **Electric blue primary** `#3B82F6` for trust and action
- **Typography** — Plus Jakarta Sans (display) · Inter (body) · JetBrains Mono (data)
- **Accessible** — WCAG 2.2 AA contrast, focus-visible rings, reduced-motion support
- **Responsive** — mobile-first breakpoints (375 / 768 / 1024 / 1440)

---

## 🔌 Deploy

### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

`vercel.json` already includes SPA rewrites for client-side routing.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 · React Router 7 |
| Build | Vite 6.4 · Tailwind CSS 3 |
| Charts | Recharts 2 |
| Icons | Lucide React |
| Utilities | clsx · date-fns |

---

## 📄 License

MIT — Use freely for commercial, educational, and portfolio purposes.
