import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import BlockedModal from '../components/BlockedModal'
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

/* ─── colour palette ─────────────────────────────────── */
const C = {
  bg:     '#060d1a',
  panel:  '#0c1830',
  panel2: '#081422',
  border: '#122240',
  blue:   '#0f6fff',
  cyan:   '#00d4e8',
  green:  '#00e676',
  purple: '#7c3aed',
  orange: '#f59e0b',
  red:    '#ef4444',
  text:   '#ccd6f6',
  muted:  '#4a6fa5',
  dim:    '#1e3a5f',
}

/* ─── SVG icons ──────────────────────────────────────── */
const LockIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <rect x="3" y="11" width="18" height="11" rx="2"
      fill={C.muted} fillOpacity="0.1" stroke={C.muted} strokeWidth="1.8"/>
    <path d="M7 11V7a5 5 0 0 1 10 0v4" stroke={C.muted} strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="12" cy="16.5" r="1.2" fill={C.muted}/>
  </svg>
)

const HomeIcon = ({ active }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"
      fill={active ? C.blue : 'none'} fillOpacity={active ? 0.25 : 0}
      stroke={active ? C.blue : C.text} strokeWidth="1.8" strokeLinejoin="round"/>
    <polyline points="9 22 9 12 15 12 15 22"
      stroke={active ? C.blue : C.text} strokeWidth="1.8" fill="none"/>
  </svg>
)

const GearIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="1.8">
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>
  </svg>
)

const ShieldCheckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
    <path d="M12 2l8 3.5V12c0 5.5-8 10-8 10S4 17.5 4 12V5.5L12 2z"
      fill="#ecc94b" fillOpacity="0.15" stroke="#ecc94b" strokeWidth="1.6" strokeLinejoin="round"/>
    <polyline points="9 12 11 14 15 10"
      stroke="#ecc94b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
)

const CalendarIcon = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="1.8">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8"  y1="2" x2="8"  y2="6"/>
    <line x1="3"  y1="10" x2="21" y2="10"/>
  </svg>
)

const ChevronDownIcon = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2.2">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
)

const HelpIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="1.8">
    <circle cx="12" cy="12" r="10"/>
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/>
    <line x1="12" y1="17" x2="12.01" y2="17" strokeLinecap="round" strokeWidth="2.5"/>
  </svg>
)

/* ─── KPI strip icons ────────────────────────────────── */
const KpiDeployIcon = () => (
  <svg width="22" height="19" viewBox="0 0 32 28" fill="none">
    {/* Short left building */}
    <rect x="1" y="10" width="12" height="17" rx="1" stroke={C.cyan} strokeWidth="1.6" fill={C.cyan} fillOpacity="0.08"/>
    {/* Tall right building */}
    <rect x="16" y="1" width="15" height="26" rx="1" stroke={C.cyan} strokeWidth="1.6" fill={C.cyan} fillOpacity="0.08"/>
    {/* Left building windows */}
    <rect x="3"  y="13" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="8"  y="13" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="3"  y="19" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="8"  y="19" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    {/* Right building windows */}
    <rect x="18" y="4"  width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="23.5" y="4"  width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="18" y="10" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="23.5" y="10" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="18" y="16" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
    <rect x="23.5" y="16" width="3" height="2.5" rx="0.4" fill={C.cyan} opacity="0.8"/>
  </svg>
)

const KpiHouseIcon = () => (
  <svg width="21" height="20" viewBox="0 0 30 28" fill="none">
    <path d="M2 13L15 2l13 11" stroke={C.green} strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"/>
    <path d="M5 11v14a1 1 0 0 0 1 1h6v-7h6v7h6a1 1 0 0 0 1-1V11" stroke={C.green} strokeWidth="1.8" strokeLinejoin="round"/>
  </svg>
)

const KpiShieldIcon = () => (
  <svg width="18" height="20" viewBox="0 0 26 30" fill="none">
    <path d="M13 2l11 4.5V17c0 7.5-11 13-11 13S2 24.5 2 17V6.5L13 2z"
      fill={C.cyan} fillOpacity="0.18" stroke={C.cyan} strokeWidth="1.7" strokeLinejoin="round"/>
    <circle cx="13" cy="16" r="5.5" stroke={C.cyan} strokeWidth="1.4"/>
    <circle cx="13" cy="16" r="2.2" fill={C.cyan} opacity="0.75"/>
  </svg>
)

const KpiImpactIcon = () => (
  <svg width="21" height="20" viewBox="0 0 30 28" fill="none">
    {/* Outer orbit ring – dashed */}
    <circle cx="14" cy="15" r="12.5" stroke={C.purple} strokeWidth="1.5" strokeDasharray="5 2.5"/>
    {/* Inner device icons */}
    <rect x="6"  y="11" width="6" height="4.5" rx="1" stroke={C.purple} strokeWidth="1.3" fill={C.purple} fillOpacity="0.12"/>
    <rect x="15" y="12" width="6" height="4.5" rx="1" stroke={C.purple} strokeWidth="1.3" fill={C.purple} fillOpacity="0.12"/>
    <circle cx="13" cy="17" r="1" fill={C.purple}/>
    {/* Cursor arrow – top right */}
    <path d="M25 3 L20.5 12 L23 10.5 L24.5 14 L26.5 10.5 L24 11.5 Z" fill={C.cyan} opacity="0.9" strokeLinejoin="round"/>
  </svg>
)

const KpiBellIcon = () => (
  <svg width="21" height="21" viewBox="0 0 30 30" fill="none">
    <path d="M15 4C10.03 4 6 8.03 6 13c0 8-4 10-4 10h26s-4-2-4-10c0-4.97-4.03-9-9-9z"
      stroke="#8099b8" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M17.9 26.5a3.3 3.3 0 0 1-5.8 0" stroke="#8099b8" strokeWidth="1.8" strokeLinecap="round"/>
    <circle cx="22" cy="7" r="5.5" fill={C.red}/>
    <text x="22" y="9.3" textAnchor="middle" fill="#fff" fontSize="7" fontWeight="900" fontFamily="sans-serif">!</text>
  </svg>
)

const KpiLeafIcon = () => (
  <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
    <path d="M4 24C4 24 4 10 20 4c0 10-6 18-14 20z"
      stroke={C.green} strokeWidth="1.8" strokeLinejoin="round" fill={C.green} fillOpacity="0.15"/>
    <path d="M4 24c4-2 8-5 10-14" stroke={C.green} strokeWidth="1.4" strokeLinecap="round"/>
  </svg>
)

const KpiTargetIcon = () => (
  <svg width="20" height="20" viewBox="0 0 28 28" fill="none" stroke="#84cc16" strokeWidth="1.7">
    <circle cx="14" cy="14" r="12"/>
    <circle cx="14" cy="14" r="7"/>
    <circle cx="14" cy="14" r="2.5" fill="#84cc16" stroke="none"/>
    {/* Crosshair lines */}
    <line x1="14" y1="2"  x2="14" y2="7"  strokeLinecap="round"/>
    <line x1="14" y1="21" x2="14" y2="26" strokeLinecap="round"/>
    <line x1="2"  y1="14" x2="7"  y2="14" strokeLinecap="round"/>
    <line x1="21" y1="14" x2="26" y2="14" strokeLinecap="round"/>
  </svg>
)

function SparkLine({ color = C.cyan, fullWidth = false, h = 30 }) {
  const data = [28, 35, 32, 44, 40, 52, 56, 62, 58, 70, 68, 74, 72, 80]
  const max = Math.max(...data), min = Math.min(...data)
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 100
    const y = h - ((v - min) / (max - min)) * (h - 3) - 1.5
    return `${x.toFixed(1)},${y.toFixed(1)}`
  }).join(' ')
  return (
    <svg width={fullWidth ? '100%' : 68} height={h} viewBox={`0 0 100 ${h}`}
      preserveAspectRatio="none" style={{ display: 'block', flexShrink: fullWidth ? 0 : 0 }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={fullWidth ? '2.5' : '1.8'}
        strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  )
}

/* ─── responsive hook ─────────────────────────────────── */
function useWindowSize() {
  const [size, setSize] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth  : 1920,
    h: typeof window !== 'undefined' ? window.innerHeight : 1080,
  })
  useEffect(() => {
    const handle = () => setSize({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', handle)
    return () => window.removeEventListener('resize', handle)
  }, [])
  return size
}

/* ─── shared micro-components ─────────────────────────── */
function Panel({ title, children, style = {}, headerRight }) {
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '10px', overflow: 'hidden', ...style }}>
      {title && (
        <div style={{
          padding: '8px 14px', borderBottom: `1px solid ${C.border}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: C.panel2,
        }}>
          <span style={{ fontSize: '11px', fontWeight: 700, color: C.muted, letterSpacing: '0.1em', textTransform: 'uppercase' }}>{title}</span>
          {headerRight}
        </div>
      )}
      <div style={{ padding: '12px' }}>{children}</div>
    </div>
  )
}

function Badge({ label, color, small }) {
  return (
    <span style={{
      background: color + '22', border: `1px solid ${color}50`,
      color, borderRadius: '4px', padding: small ? '2px 6px' : '3px 9px',
      fontSize: small ? '10px' : '11px', fontWeight: 700, letterSpacing: '0.05em',
    }}>{label}</span>
  )
}

function MetricCard({ label, value, sub, color, delta }) {
  const up = delta && delta.startsWith('+')
  return (
    <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '12px' }}>
      <div style={{ fontSize: '10px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>{label}</div>
      <div style={{ fontSize: '22px', fontWeight: 800, color: color || C.text, marginBottom: '2px', fontVariantNumeric: 'tabular-nums' }}>{value}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        {sub && <span style={{ fontSize: '10px', color: C.muted }}>{sub}</span>}
        {delta && <span style={{ fontSize: '11px', fontWeight: 700, color: up ? C.green : C.red }}>{delta}</span>}
      </div>
    </div>
  )
}

/* ─── nav items config ───────────────────────────────── */
const navItems = [
  { label: 'Home',                     type: 'home',     active: true },
  { label: 'ILIP Portfolio',           type: 'locked' },
  { label: 'HSI Intelligence',         type: 'locked' },
  { label: 'IU Impact Units™',         type: 'locked' },
  { label: 'Environmental Intelligence', type: 'locked' },
  { label: 'Emergency Intelligence',   type: 'locked' },
  { label: 'Capital Intelligence',     type: 'locked' },
  { label: 'Insurance Intelligence',   type: 'locked' },
  { label: 'Deployment Intelligence',  type: 'locked' },
  { label: 'Governance & Audit',       type: 'locked' },
  { label: 'Institutional Reports',    type: 'locked' },
  { label: 'Settings',                 type: 'settings' },
]

/* ─── properties data ────────────────────────────────── */
const properties = [
  { city: 'Chicago, IL',      name: 'Lakeside Tower',      units: 312, occ: 97, ai: 'Active',    tier: 'T4', x: 54, y: 35 },
  { city: 'Detroit, MI',      name: 'Motor City Res.',     units: 198, occ: 94, ai: 'Active',    tier: 'T3', x: 58, y: 28 },
  { city: 'Atlanta, GA',      name: 'Peachtree Commons',   units: 245, occ: 96, ai: 'Active',    tier: 'T4', x: 61, y: 58 },
  { city: 'Houston, TX',      name: 'Bayou Heights',       units: 410, occ: 91, ai: 'Active',    tier: 'T4', x: 42, y: 64 },
  { city: 'Phoenix, AZ',      name: 'Desert Ridge',        units: 280, occ: 93, ai: 'Active',    tier: 'T3', x: 18, y: 55 },
  { city: 'Denver, CO',       name: 'Mile High Res.',      units: 175, occ: 98, ai: 'Active',    tier: 'T4', x: 28, y: 40 },
  { city: 'Minneapolis, MN',  name: 'North Commons',       units: 220, occ: 95, ai: 'Deploying', tier: 'T3', x: 46, y: 22 },
  { city: 'Seattle, WA',      name: 'Emerald Bay',         units: 190, occ: 99, ai: 'Active',    tier: 'T4', x: 7,  y: 18 },
  { city: 'Miami, FL',        name: 'Brickell Heights',    units: 368, occ: 92, ai: 'Active',    tier: 'T4', x: 67, y: 74 },
  { city: 'Boston, MA',       name: 'Harbor Commons',      units: 155, occ: 97, ai: 'Active',    tier: 'T4', x: 81, y: 20 },
  { city: 'Nashville, TN',    name: 'Music Row Res.',      units: 210, occ: 94, ai: 'Deploying', tier: 'T2', x: 60, y: 50 },
  { city: 'Kansas City, MO',  name: 'Crossroads Res.',     units: 167, occ: 96, ai: 'Active',    tier: 'T3', x: 46, y: 42 },
]

const deployMetrics = [
  { label: 'Total Deployments',    value: '312',   color: C.blue  },
  { label: 'Deployment Accuracy',  value: '99.6%', color: C.green },
  { label: 'Active AI Modules',    value: '847',   color: C.cyan  },
  { label: 'Uptime SLA',           value: '99.1%', color: C.green },
]

const barChartData = [
  { label: "Q1 '25", value: 65 },
  { label: "Q2 '25", value: 72 },
  { label: "Q3 '25", value: 78 },
  { label: "Q4 '25", value: 84 },
  { label: "Q1 '26", value: 97 },
]

/* ─── KPI strip data ─────────────────────────────────── */
const kpiData = [
  { label: 'ACTIVE DEPLOYMENTS',      icon: <KpiDeployIcon />, value: '128',    delta: '▲ 14',    sub: 'vs last month', color: C.blue              },
  { label: 'TOTAL HOUSING UNITS',     icon: <KpiHouseIcon />,  value: '24,560', delta: '▲ 2,134', sub: 'vs last month', color: C.green             },
  { label: 'HSI PORTFOLIO SCORE',     icon: <KpiShieldIcon />, value: '82',     delta: null,      sub: 'Stable',        color: C.cyan, sparkline: true },
  { label: 'IU IMPACT UNITS™',        icon: <KpiImpactIcon />, value: '12,540', delta: '▲ 1,245', sub: 'vs last month', color: C.purple            },
  { label: 'EMERGENCY REDUCTION',     icon: <KpiBellIcon />,   value: '43%',    delta: '▲ 8%',    sub: 'vs last month', color: C.orange            },
  { label: 'ENVIRONMENTAL STABILITY', icon: <KpiLeafIcon />,   value: '91%',    delta: '▲ 6%',    sub: 'vs last month', color: C.green             },
  { label: 'CRA / ESG ALIGNMENT',     icon: <KpiTargetIcon />, value: '94%',    delta: '▲ 7%',    sub: 'vs last month', color: '#84cc16'           },
]

/* ─── US map component ───────────────────────────────── */
function USMap() {
  return (
    <div style={{ position: 'relative', height: '100%', background: '#040c18', borderRadius: '8px', overflow: 'hidden' }}>
      <svg width="100%" height="100%" viewBox="0 0 100 80" preserveAspectRatio="xMidYMid meet">
        <defs>
          <radialGradient id="mapGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%"   stopColor="#0f2040"/>
            <stop offset="100%" stopColor="#040c18"/>
          </radialGradient>
          <pattern id="mapGrid" width="5" height="5" patternUnits="userSpaceOnUse">
            <path d="M 5 0 L 0 0 0 5" fill="none" stroke="#0d2040" strokeWidth="0.3"/>
          </pattern>
        </defs>
        <rect width="100" height="80" fill="url(#mapGlow)"/>
        <rect width="100" height="80" fill="url(#mapGrid)"/>
        <path d="M8,15 L12,12 L20,11 L30,10 L45,9 L60,9 L75,11 L85,14 L90,18 L92,24 L90,30 L88,36 L86,42 L84,50 L80,60 L75,68 L70,72 L65,74 L60,75 L50,75 L42,72 L35,70 L28,66 L20,60 L14,52 L10,42 L7,32 L7,22 Z"
          fill="none" stroke="#0d2a4a" strokeWidth="0.8" opacity="0.6"/>
        <line x1="40" y1="9"  x2="38" y2="75" stroke="#0d2040" strokeWidth="0.3" opacity="0.4"/>
        <line x1="60" y1="9"  x2="58" y2="75" stroke="#0d2040" strokeWidth="0.3" opacity="0.4"/>
        <line x1="7"  y1="35" x2="92" y2="35" stroke="#0d2040" strokeWidth="0.3" opacity="0.4"/>
        <line x1="7"  y1="55" x2="92" y2="55" stroke="#0d2040" strokeWidth="0.3" opacity="0.4"/>
        {properties.map((p, i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="2.5" fill={p.ai === 'Active' ? C.cyan : C.orange} opacity="0.85"/>
            <circle cx={p.x} cy={p.y} r="4.5" fill={p.ai === 'Active' ? C.cyan : C.orange} opacity="0.2"/>
          </g>
        ))}
        {properties.slice(0, 6).map((p, i) => i < 5 && (
          <line key={i} x1={p.x} y1={p.y} x2={properties[i+1].x} y2={properties[i+1].y}
            stroke={C.blue} strokeWidth="0.3" opacity="0.25" strokeDasharray="1 1"/>
        ))}
      </svg>
      <div style={{ position: 'absolute', top: '10px', left: '12px', fontSize: '10px', color: C.cyan, fontWeight: 700 }}>
        LI²FT PILOT PORTFOLIO · USA
      </div>
      <div style={{ position: 'absolute', bottom: '8px', right: '12px', display: 'flex', gap: '12px' }}>
        <span style={{ fontSize: '9px', color: C.cyan }}>● AI Active</span>
        <span style={{ fontSize: '9px', color: C.orange }}>● Deploying</span>
      </div>
    </div>
  )
}

/* ─── main component ─────────────────────────────────── */
/* ─── chart helpers ──────────────────────────────────── */
function MiniAreaChart({ data, color, h = 70, uid = '0', yMax }) {
  const max = yMax != null ? yMax : Math.max(...data)
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 100
    const y = 100 - Math.max(2, (v / max) * 96)
    return `${x.toFixed(1)},${y.toFixed(1)}`
  })
  const area = `0,100 ${pts.join(' ')} 100,100`
  const gid = `ag${uid}${color.replace(/[^a-z0-9]/gi,'')}`
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ width: '100%', height: h, display: 'block' }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%"   stopColor={color} stopOpacity="0.35"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.02"/>
        </linearGradient>
      </defs>
      {[25,50,75].map(y => <line key={y} x1="0" y1={y} x2="100" y2={y} stroke={C.border} strokeWidth="0.6"/>)}
      <polygon points={area} fill={`url(#${gid})`}/>
      <polyline points={pts.join(' ')} fill="none" stroke={color} strokeWidth="2"
        strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  )
}

function MiniBarsChart({ data, color, h = 70 }) {
  const max = Math.max(...data), n = data.length
  return (
    <svg viewBox={`0 0 ${n * 9} 100`} preserveAspectRatio="none" style={{ width: '100%', height: h, display: 'block' }}>
      {data.map((v, i) => {
        const bh = Math.max(3, (v / max) * 96)
        return <rect key={i} x={i*9+1} y={100-bh} width="7" height={bh}
          fill={color} rx="1.5" opacity={0.45 + (i / n) * 0.55}/>
      })}
    </svg>
  )
}

function DonutChart({ pct, color = C.green, size = 88, segments, label }) {
  const r = 36, circ = 2 * Math.PI * r

  if (segments) {
    let cumPct = 0
    const sw = 8
    return (
      <svg width={size} height={size} viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} fill="none" stroke={C.dim} strokeWidth={sw}/>
        {segments.map((seg, i) => {
          const startAngle = -90 + cumPct * 3.6
          const len = circ * seg.pct / 100
          const drawn = Math.max(0, len - 2)
          cumPct += seg.pct
          return (
            <circle key={i} cx="50" cy="50" r={r} fill="none"
              stroke={seg.color} strokeWidth={sw}
              strokeDasharray={`${drawn} ${circ - drawn}`}
              strokeLinecap="butt"
              transform={`rotate(${startAngle} 50 50)`}/>
          )
        })}
        <text x="50" y="47" textAnchor="middle" fill="#fff" fontSize="16" fontWeight="800" fontFamily="sans-serif">{pct}%</text>
        <text x="50" y="58" textAnchor="middle" fill={C.muted} fontSize="8" fontFamily="sans-serif">{label || ''}</text>
      </svg>
    )
  }

  const offset = circ * (1 - pct / 100)
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <circle cx="50" cy="50" r={r} fill="none" stroke={C.dim} strokeWidth="11"/>
      <circle cx="50" cy="50" r={r} fill="none" stroke={color} strokeWidth="11"
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round" transform="rotate(-90 50 50)"/>
      <text x="50" y="54" textAnchor="middle" fill="#fff"
        fontSize="20" fontWeight="800" fontFamily="sans-serif">{pct}%</text>
    </svg>
  )
}

function MiniSpark({ data, color, w = 80, h = 26, fullWidth = false, strokeW = 1.5, area = false, glow = false, uid = '' }) {
  const max = Math.max(...data), min = Math.min(...data)
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * 100
    const y = h - Math.max(1, ((v - min) / (max - min || 1)) * (h - 2))
    return [x.toFixed(1), y.toFixed(1)]
  })
  const line = pts.map(p => p.join(',')).join(' ')
  const areaPath = `0,${h} ${line} 100,${h}`
  const gid = `sg${uid}${color.replace(/[^a-z0-9]/gi,'')}`
  const sharedProps = { fill: 'none', stroke: color, strokeLinejoin: 'round', strokeLinecap: 'round' }
  return (
    <svg width={fullWidth ? '100%' : w} height={h} viewBox={`0 0 100 ${h}`}
      preserveAspectRatio={fullWidth ? 'none' : 'xMidYMid meet'}
      style={{ display: 'block', flexShrink: fullWidth ? undefined : 0 }}>
      {area && (
        <defs>
          <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%"   stopColor={color} stopOpacity="0.22"/>
            <stop offset="100%" stopColor={color} stopOpacity="0.01"/>
          </linearGradient>
        </defs>
      )}
      {area && <polygon points={areaPath} fill={`url(#${gid})`}/>}
      {glow && <polyline points={line} {...sharedProps} strokeWidth={strokeW * 6} opacity="0.07"/>}
      {glow && <polyline points={line} {...sharedProps} strokeWidth={strokeW * 3} opacity="0.15"/>}
      {glow && <polyline points={line} {...sharedProps} strokeWidth={strokeW * 1.6} opacity="0.45"/>}
      <polyline points={line} {...sharedProps} strokeWidth={strokeW}/>
    </svg>
  )
}

/* ─── right-column chart panel ───────────────────────── */
function ChartPanel({ title, value, color, chartType, data, yLabels, uid }) {
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '10px', overflow: 'hidden' }}>
      <div style={{ padding: '5px 10px', borderBottom: `1px solid ${C.border}`, background: C.panel2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {chartType === 'area' ? (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
          ) : (
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2"><rect x="3" y="3" width="4" height="18"/><rect x="10" y="8" width="4" height="13"/><rect x="17" y="5" width="4" height="16"/></svg>
          )}
          <span style={{ fontSize: '10px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{title}</span>
        </div>
        <span style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10px', color: C.muted, cursor: 'pointer' }}>
          This Quarter
          <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
        </span>
      </div>
      <div style={{ padding: '5px 8px 4px' }}>
        <div style={{ display: 'flex', gap: '4px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: '26px' }}>
            {yLabels.map(l => <span key={l} style={{ fontSize: '7px', color: C.muted, textAlign: 'right' }}>{l}</span>)}
          </div>
          <div style={{ flex: 1, position: 'relative' }}>
            {chartType === 'area'
              ? <MiniAreaChart data={data} color={color} h={40} uid={uid}/>
              : <MiniBarsChart data={data} color={color} h={40}/>
            }
            <div style={{ position: 'absolute', top: '4px', right: '3px', background: color, color: '#fff', fontSize: '9px', fontWeight: 800, padding: '1px 5px', borderRadius: '3px' }}>{value}</div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ─── Map cities data ─────────────────────────────────── */
const MAP_CITIES = [
  { name:'Seattle',       lat:47.6,  lng:-122.3, color:'#00d4e8', sites:'3 Sites' },
  { name:'Portland',      lat:45.5,  lng:-122.7, color:'#00d4e8', sites:'2 Sites' },
  { name:'San Francisco', lat:37.8,  lng:-122.4, color:'#7c3aed', sites:'4 Sites' },
  { name:'Los Angeles',   lat:34.1,  lng:-118.2, color:'#00d4e8', sites:'5 Sites' },
  { name:'Denver',        lat:39.7,  lng:-104.9, color:'#7c3aed', sites:'2 Sites' },
  { name:'Dallas',        lat:32.8,  lng: -96.8, color:'#7c3aed', sites:'4 Sites' },
  { name:'Houston',       lat:29.8,  lng: -95.4, color:'#00d4e8', sites:'3 Sites' },
  { name:'Minneapolis',   lat:44.9,  lng: -93.3, color:'#00d4e8', sites:'2 Sites' },
  { name:'Chicago',       lat:41.9,  lng: -87.6, color:'#00e676', sites:'5 Sites' },
  { name:'Atlanta',       lat:33.7,  lng: -84.4, color:'#f59e0b', sites:'4 Sites' },
  { name:'Miami',         lat:25.8,  lng: -80.2, color:'#00e676', sites:'2 Sites' },
  { name:'Washington DC', lat:38.9,  lng: -77.0, color:'#f59e0b', sites:'3 Sites' },
  { name:'New York',      lat:40.7,  lng: -74.0, color:'#7c3aed', sites:'6 Sites' },
  { name:'Boston',        lat:42.4,  lng: -71.1, color:'#00d4e8', sites:'6 Sites' },
]

function makeCityIcon(city) {
  return L.divIcon({
    className: '',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    html: `<div style="position:relative;width:0;height:0;">
      <div style="position:absolute;width:32px;height:32px;border-radius:50%;background:${city.color};opacity:0.08;top:-16px;left:-16px;"></div>
      <div style="position:absolute;width:20px;height:20px;border-radius:50%;background:${city.color};opacity:0.18;top:-10px;left:-10px;"></div>
      <div style="position:absolute;width:12px;height:12px;border-radius:50%;background:${city.color};opacity:0.35;top:-6px;left:-6px;"></div>
      <div style="position:absolute;width:7px;height:7px;border-radius:50%;background:${city.color};opacity:0.98;top:-3.5px;left:-3.5px;"></div>
      <div style="position:absolute;bottom:10px;left:50%;transform:translateX(-50%);white-space:nowrap;text-align:center;pointer-events:none;">
        <div style="font-size:10.5px;font-weight:700;color:#ccd6f6;font-family:sans-serif;line-height:1.2;text-shadow:0 1px 4px #000,0 0 8px #000;">${city.name}</div>
        <div style="font-size:9px;color:${city.color};font-family:sans-serif;text-shadow:0 1px 4px #000;">${city.sites}</div>
      </div>
    </div>`,
  })
}

function MapZoomControls({ mapRef }) {
  const map = useMap()
  useEffect(() => { mapRef.current = map }, [map, mapRef])
  return null
}

export default function InstitutionalDashboard() {
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(true)
  const collapseTimer = useRef(null)
  const mapRef = useRef(null)
  const [showModal, setShowModal] = useState(false)
  const { w } = useWindowSize()
  const isMobile  = w < 768
  const isTablet  = w >= 768 && w < 1024
  const px = isMobile ? '10px' : '10px'

  /* live ET clock */
  const [clock, setClock] = useState({ date: '', time: '' })
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      setClock({
        date: now.toLocaleDateString('en-US', {
          month: 'short', day: 'numeric', year: 'numeric',
          timeZone: 'America/New_York',
        }),
        time: now.toLocaleTimeString('en-US', {
          hour: '2-digit', minute: '2-digit', second: '2-digit',
          hour12: true, timeZone: 'America/New_York',
        }) + ' ET',
      })
    }
    tick()
    const id = setInterval(tick, 1000)
    return () => {
      clearInterval(id)
      if (collapseTimer.current) clearTimeout(collapseTimer.current)
    }
  }, [])

  /* ──────────────────────────────── RENDER ─────────────── */
  return (
    <div onClick={e => {
      const hit = e.nativeEvent.composedPath().some(el => {
        if (!(el instanceof Element)) return false
        const tag = el.tagName?.toLowerCase()
        return tag === 'button' || tag === 'a' || el.style?.cursor === 'pointer'
      })
      if (hit) setShowModal(true)
    }} style={{
      height: isMobile ? 'auto' : '100vh',
      minHeight: '100vh',
      background: C.bg, color: C.text,
      display: 'flex', flexDirection: 'column',
      fontSize: isMobile ? '11px' : '13px',
      overflow: isMobile ? 'auto' : 'hidden',
    }}>

      {/* ════════════════ TOP HEADER ════════════════ */}
      <header style={{
        background: C.panel2,
        borderBottom: `1px solid ${C.border}`,
        display: 'flex',
        alignItems: 'stretch',
        flexShrink: 0,
        height: isMobile ? '48px' : '50px',
        overflow: 'hidden',
      }}>

        {/* ── Betti Logo ── */}
        <div style={{
          padding: '0 18px',
          display: 'flex', alignItems: 'center', gap: '11px',
          borderRight: `1px solid ${C.border}`,
          flexShrink: 0,
        }}>
          <img src="/images/betti-logo.png" alt="Betti"
            style={{ width: '28px', height: '28px', objectFit: 'contain', display: 'block' }}/>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0px', lineHeight: 1 }}>
              <span style={{ fontSize: '15px', fontWeight: 900, color: '#ffffff' }}>Betti</span>
              <span style={{ fontSize: '15px', fontWeight: 400, color: '#ffffff' }}>&nbsp;Central</span>
              <span style={{ fontSize: '9px', color: C.muted, alignSelf: 'flex-start', marginTop: '3px' }}>™</span>
            </div>
            <div style={{ fontSize: '10px', color: C.muted, letterSpacing: '0.06em', whiteSpace: 'nowrap', marginTop: '4px' }}>
              ILIP™ Portfolio Intelligence Console
            </div>
          </div>
        </div>

        {/* ── Title + subtitle ── */}
        <div style={{
          flex: 1,
          padding: '0 24px',
          display: 'flex', flexDirection: 'column', justifyContent: 'center',
          minWidth: 0,
        }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#ffffff', letterSpacing: '0.01em', whiteSpace: 'nowrap' }}>
            ILIP™ Portfolio Intelligence Console
          </div>
          <div style={{ fontSize: '9.5px', color: C.muted, marginTop: '2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            Human-Centric Infrastructure Intelligence for Safer, Healthier, More Stable Living Environments
          </div>
        </div>

        {/* ── Date / Time ── */}
        {!isMobile && <div style={{
          padding: '0 18px',
          display: 'flex', alignItems: 'center', gap: '8px',
          borderLeft: `1px solid ${C.border}`,
          flexShrink: 0,
        }}>
          <CalendarIcon />
          <div>
            <div style={{ fontSize: '11px', color: C.text, fontWeight: 600 }}>{clock.date}</div>
            <div style={{ fontSize: '10px', color: C.muted, fontVariantNumeric: 'tabular-nums', marginTop: '2px' }}>{clock.time}</div>
          </div>
        </div>}

        {/* ── Portfolio Scope dropdown ── */}
        {!isMobile && <div style={{
          padding: '0 18px',
          display: 'flex', alignItems: 'center',
          borderLeft: `1px solid ${C.border}`,
          flexShrink: 0, cursor: 'pointer',
          gap: '10px',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
              <span style={{ fontSize: '10px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Portfolio Scope</span>
              <ChevronDownIcon />
            </div>
            <div style={{ fontSize: '12px', color: C.blue, fontWeight: 600, marginTop: '3px' }}>All ILIP Deployments</div>
          </div>
        </div>}

        {/* ── Help ── */}
        {!isMobile && <div style={{
          padding: '0 16px',
          display: 'flex', alignItems: 'center', gap: '6px',
          borderLeft: `1px solid ${C.border}`,
          flexShrink: 0, cursor: 'pointer',
        }}>
          <HelpIcon />
          <span style={{ fontSize: '12px', color: C.muted }}>Help</span>
        </div>}
      </header>

      {/* ════════════════ BODY ════════════════ */}
      <div style={{ flex: 1, display: 'flex', overflow: isMobile ? 'auto' : 'hidden', flexDirection: isMobile ? 'column' : 'row' }}>

        {/* ════ SIDEBAR ════ */}
        <aside
          onMouseEnter={() => { if (collapseTimer.current) clearTimeout(collapseTimer.current) }}
          onMouseLeave={() => { collapseTimer.current = setTimeout(() => setCollapsed(true), 1000) }}
          style={{
            width: isMobile ? 0 : collapsed ? '56px' : '200px',
            flexShrink: 0,
            background: C.panel2,
            borderRight: isMobile ? 'none' : `1px solid ${C.border}`,
            display: isMobile ? 'none' : 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'width 0.25s ease',
          }}>

          {/* ── Nav items ── */}
          <nav style={{ overflowY: 'hidden', overflowX: 'hidden', padding: '6px 0' }}>
            {navItems.map(item => (
              <div
                key={item.label}
                onClick={() => {
                  if (collapseTimer.current) clearTimeout(collapseTimer.current)
                  if (item.type === 'home') { setShowModal(true); return }
                  setCollapsed(false)
                }}
                style={{
                  height: '38px',
                  padding: '0 10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: collapsed ? 0 : '8px',
                  background: item.active ? C.blue + '18' : 'transparent',
                  borderLeft: item.active ? `3px solid ${C.blue}` : '3px solid transparent',
                  cursor: 'pointer',
                  color: item.active ? C.text : C.muted,
                  fontSize: '12px',
                  overflow: 'hidden',
                  whiteSpace: 'nowrap',
                }}>
                {/* Left icon */}
                <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '20px' }}>
                  {item.type === 'home'       && <HomeIcon active={item.active} />}
                  {item.type === 'locked'     && <LockIcon size={15} />}
                  {item.type === 'settings'   && <GearIcon />}
                  {item.type === 'governance' && (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                      <path d="M12 2l8 3.5V12c0 5.5-8 10-8 10S4 17.5 4 12V5.5L12 2z"
                        fill="#ecc94b" fillOpacity="0.15" stroke="#ecc94b" strokeWidth="1.6" strokeLinejoin="round"/>
                      <polyline points="9 12 11 14 15 10"
                        stroke="#ecc94b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </span>
                {/* Label */}
                {!collapsed && (
                  <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.label}</span>
                )}
                {/* Right lock icon */}
                {!collapsed && item.type === 'locked' && (
                  <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                    <LockIcon size={13} />
                  </span>
                )}
              </div>
            ))}
          </nav>

          {/* ── Bottom section (expanded) ── */}
          {!collapsed && (
            <div style={{ borderTop: `1px solid ${C.border}`, marginTop: 'auto' }}>
              {/* Governance notice */}
              <div style={{
                padding: '10px 12px',
                display: 'flex', alignItems: 'flex-start', gap: '8px',
                borderBottom: `1px solid ${C.border}`,
              }}>
                <span style={{ flexShrink: 0, marginTop: '1px' }}><ShieldCheckIcon /></span>
                <span style={{ fontSize: '10px', color: C.muted, lineHeight: 1.5 }}>
                  Governance alignment cleanup and provisional patent update filing pending.
                </span>
              </div>
              {/* User profile */}
              <div style={{ padding: '10px 12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: '36px', height: '36px', borderRadius: '50%',
                  background: 'linear-gradient(135deg, #1e3a8a 0%, #7c3aed 100%)',
                  border: `1.5px solid ${C.border}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '13px', fontWeight: 700, color: C.cyan, flexShrink: 0,
                }}>JG</div>
                <div>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: C.cyan }}>Joseph Garcia</div>
                  <div style={{ fontSize: '9px', color: C.muted, marginTop: '2px' }}>Founder | Inventor | Chief Architect</div>
                </div>
              </div>
            </div>
          )}

          {/* ── Bottom section (collapsed) ── */}
          {collapsed && (
            <div style={{ padding: '10px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', borderTop: `1px solid ${C.border}`, marginTop: 'auto' }}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                <path d="M12 2l8 3.5V12c0 5.5-8 10-8 10S4 17.5 4 12V5.5L12 2z"
                  fill="#ecc94b" fillOpacity="0.15" stroke="#ecc94b" strokeWidth="1.6" strokeLinejoin="round"/>
                <polyline points="9 12 11 14 15 10"
                  stroke="#ecc94b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: 'linear-gradient(135deg, #1e3a8a 0%, #7c3aed 100%)',
                border: `1.5px solid ${C.border}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '11px', fontWeight: 700, color: C.cyan,
              }}>JG</div>
            </div>
          )}
        </aside>

        {/* ════ MAIN CONTENT ════ */}
        <main style={{
          flex: 1, overflow: 'auto',
          padding: isMobile ? '8px' : '6px 10px',
          display: 'flex', flexDirection: 'column',
          gap: isMobile ? '8px' : '5px',
          minWidth: 0,
        }}>

          {/* ── KPI metrics strip ── */}
          <div style={{
            display: 'flex',
            background: C.panel,
            border: `1px solid ${C.border}`,
            borderRadius: '10px',
            overflow: 'hidden',
            flexShrink: 0,
          }}>
            {kpiData.map((k, i) => (
              <div key={i} style={{
                flex: 1,
                display: 'flex', flexDirection: 'column', justifyContent: 'center',
                padding: '4px 8px',
                borderRight: i < kpiData.length - 1 ? `1px solid ${C.border}` : 'none',
                minWidth: 0,
              }}>
                {/* Icon + label row */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '3px' }}>
                  <span style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>{k.icon}</span>
                  <span style={{ fontSize: '7.5px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1.2 }}>{k.label}</span>
                </div>
                {/* Value + sparkline (HSI) or value + delta */}
                {k.sparkline ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ flexShrink: 0 }}>
                      <div style={{ fontSize: '16px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{k.value}</div>
                      <div style={{ fontSize: '8px', color: C.muted, marginTop: '1px' }}>{k.sub}</div>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <SparkLine color={k.color} fullWidth h={26}/>
                    </div>
                  </div>
                ) : (
                  <>
                    <div style={{ lineHeight: 1, marginBottom: '2px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums' }}>{k.value}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                      {k.delta && (
                        <span style={{ fontSize: '9px', fontWeight: 700, color: C.green }}>{k.delta}</span>
                      )}
                      <span style={{ fontSize: '8px', color: C.muted }}>{k.sub}</span>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>

          {/* ── Three-column content grid ── */}
          <div style={{ display: 'grid', gap: '8px', gridTemplateColumns: isMobile ? '1fr' : isTablet ? '1fr 1fr' : '60% 15% 1fr', alignItems: 'stretch' }}>

          {/* ════ LEFT COLUMN ════ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>

            {/* ── Map Panel ── */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '10px', overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column' }}>
              {/* Title bar */}
              <div style={{ padding: '5px 10px', borderBottom: `1px solid ${C.border}`, background: C.panel2, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: '0.07em' }}>ILIP™ Intelligent Living Infrastructure Pilot Portfolio</span>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <button style={{ display: 'flex', alignItems: 'center', gap: '4px', padding: '4px 10px', background: C.panel, border: `1px solid ${C.border}`, color: C.text, borderRadius: '5px', fontSize: '10px', cursor: 'pointer' }}>
                    Map Filters <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                  </button>
                  <button style={{ width: '26px', height: '26px', background: C.panel, border: `1px solid ${C.border}`, color: C.muted, borderRadius: '5px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>
                  </button>
                </div>
              </div>
              {/* View By + legend row */}
              <div style={{ padding: '5px 12px', background: C.panel2, borderBottom: `1px solid ${C.border}`, display: 'flex', alignItems: 'center', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                  <span style={{ fontSize: '10px', color: C.muted }}>View By:</span>
                  <button style={{ display: 'flex', alignItems: 'center', gap: '3px', padding: '2px 7px', background: C.panel, border: `1px solid ${C.border}`, color: C.text, borderRadius: '4px', fontSize: '10px', cursor: 'pointer' }}>
                    Deployment Type <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                  </button>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden', flex: 1 }}>
                  {[['#00d4e8','Senior Living'],['#f59e0b','Transitional Housing'],['#0f6fff','Residential'],['#7c3aed','Modular Housing'],['#84cc16','Mixed / Other']].map(([col,lbl]) => (
                    <span key={lbl} style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '9px', color: C.muted, whiteSpace: 'nowrap' }}>
                      <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: col, display: 'inline-block', flexShrink: 0 }}/>
                      {lbl}
                    </span>
                  ))}
                </div>
              </div>
              {/* Map — Leaflet + CartoDB Dark Matter tiles */}
              <div style={{ position: 'relative', flex: 1, minHeight: '160px', background: '#060e1c' }}>
                <MapContainer
                  center={[38.5, -96.5]}
                  zoom={4}
                  style={{ height: '100%', width: '100%', background: '#060e1c' }}
                  zoomControl={false}
                  attributionControl={false}
                  scrollWheelZoom={false}
                >
                  <TileLayer
                    url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                    subdomains="abcd"
                    maxZoom={19}
                  />
                  {MAP_CITIES.map((city, i) => (
                    <Marker key={i} position={[city.lat, city.lng]} icon={makeCityIcon(city)}/>
                  ))}
                  <MapZoomControls mapRef={mapRef}/>
                </MapContainer>
                {/* Zoom controls */}
                <div style={{ position: 'absolute', left: '10px', bottom: '12px', zIndex: 1000, display: 'flex', flexDirection: 'column', gap: '2px' }}>
                  {['+','−'].map(z => (
                    <button key={z} onClick={() => z === '+' ? mapRef.current?.zoomIn() : mapRef.current?.zoomOut()}
                      style={{ width: '24px', height: '24px', background: C.panel2, border: `1px solid ${C.border}`, color: C.text, borderRadius: '4px', fontSize: '16px', lineHeight: '1', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 300 }}>{z}</button>
                  ))}
                </div>
              </div>
              {/* Stats bar with icons */}
              <div style={{ display: 'flex', borderTop: `1px solid ${C.border}`, background: C.panel2 }}>
                {[
                  { v:'128',    l:'Active\nDeployments',
                    icon:<svg width="32" height="30" viewBox="0 0 34 32" fill="none" stroke="#7a96b8" strokeWidth="1.5">
                      <rect x="1" y="11" width="13" height="20" rx="1.2"/>
                      <rect x="16" y="2" width="17" height="29" rx="1.2"/>
                      <rect x="3"  y="14" width="3"   height="2.5" rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="8"  y="14" width="3"   height="2.5" rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="3"  y="20" width="3"   height="2.5" rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="8"  y="20" width="3"   height="2.5" rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="18" y="5"  width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="24" y="5"  width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="18" y="11" width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="24" y="11" width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="18" y="17" width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="24" y="17" width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="18" y="23" width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="24" y="23" width="3.5" height="3"   rx="0.4" fill="#7a96b8" strokeWidth="0"/>
                    </svg> },
                  { v:'36',     l:'Sites',
                    icon:<svg width="26" height="32" viewBox="0 0 28 36" fill="none" stroke="#7a96b8" strokeWidth="1.5">
                      <path d="M14 2C8.5 2 4 6.8 4 12.5c0 9 10 21 10 21s10-12 10-21C24 6.8 19.5 2 14 2z"/>
                      <rect x="9" y="8" width="10" height="8" rx="1" strokeWidth="1.3"/>
                      <line x1="12" y1="8" x2="12" y2="16" strokeWidth="0.9"/>
                      <line x1="9"  y1="12" x2="19" y2="12" strokeWidth="0.9"/>
                    </svg> },
                  { v:'24,560', l:'Housing\nUnits',
                    icon:<svg width="32" height="30" viewBox="0 0 34 32" fill="none" stroke="#7a96b8" strokeWidth="1.5">
                      <rect x="3" y="12" width="28" height="19" rx="1.2"/>
                      <path d="M1 13L17 2l16 11" strokeLinejoin="round"/>
                      <rect x="7"  y="17" width="5" height="5" rx="0.6" strokeWidth="1.2"/>
                      <rect x="15" y="17" width="5" height="5" rx="0.6" strokeWidth="1.2"/>
                      <rect x="23" y="17" width="5" height="5" rx="0.6" strokeWidth="1.2"/>
                      <rect x="13" y="24" width="8" height="7" rx="0.6" strokeWidth="1.2"/>
                    </svg> },
                  { v:'18',     l:'States',
                    icon:<svg width="30" height="28" viewBox="0 0 32 30" fill="none" stroke="#7a96b8" strokeWidth="1.5">
                      <rect x="2" y="3" width="28" height="24" rx="1.5"/>
                      <line x1="2"  y1="10" x2="30" y2="10"/>
                      <line x1="2"  y1="17" x2="30" y2="17"/>
                      <line x1="2"  y1="24" x2="30" y2="24"/>
                      <line x1="10" y1="3"  x2="10" y2="27"/>
                      <line x1="18" y1="3"  x2="18" y2="27"/>
                      <line x1="26" y1="3"  x2="26" y2="27"/>
                    </svg> },
                  { v:'72',     l:'Municipal\nPartners',
                    icon:<svg width="30" height="32" viewBox="0 0 32 34" fill="none" stroke="#7a96b8" strokeWidth="1.5">
                      <rect x="2" y="13" width="28" height="20" rx="1"/>
                      <path d="M1 14L16 4l15 10" strokeLinejoin="round"/>
                      <line x1="16" y1="4" x2="16" y2="1"/>
                      <circle cx="16" cy="1" r="1.8" fill="#7a96b8" strokeWidth="0"/>
                      <rect x="5"  y="18" width="5" height="6" rx="0.5" strokeWidth="1.2"/>
                      <rect x="14" y="18" width="5" height="6" rx="0.5" strokeWidth="1.2"/>
                      <rect x="23" y="18" width="5" height="6" rx="0.5" strokeWidth="1.2"/>
                      <rect x="12" y="26" width="9" height="7" rx="0.5" strokeWidth="1.2"/>
                    </svg> },
                  { v:'14',     l:'Senior Living\nPartners',
                    icon:<svg width="30" height="32" viewBox="0 0 32 34" fill="none" stroke="#7a96b8" strokeWidth="1.5">
                      <rect x="2" y="11" width="28" height="22" rx="1.2"/>
                      <path d="M1 12L16 2l15 10" strokeLinejoin="round"/>
                      <line x1="16" y1="16" x2="16" y2="24" strokeLinecap="round" strokeWidth="1.8"/>
                      <line x1="12" y1="20" x2="20" y2="20" strokeLinecap="round" strokeWidth="1.8"/>
                      <rect x="7"  y="26" width="6" height="8" rx="0.5" strokeWidth="1.2"/>
                      <rect x="20" y="26" width="6" height="8" rx="0.5" strokeWidth="1.2"/>
                    </svg> },
                  { v:'23',     l:'Non-Profit\nPartners',
                    icon:<svg width="30" height="32" viewBox="0 0 32 34" fill="none" stroke="#7a96b8" strokeWidth="1.5">
                      <rect x="2" y="12" width="28" height="21" rx="1.2"/>
                      <path d="M1 13L16 3l15 10" strokeLinejoin="round"/>
                      <path d="M16 9C14 6 9.5 7 9.5 10.5c0 4.5 6.5 8 6.5 8s6.5-3.5 6.5-8C22.5 7 18 6 16 9z" strokeWidth="1.4" fill="none"/>
                      <rect x="7"  y="25" width="6" height="8" rx="0.5" strokeWidth="1.2"/>
                      <rect x="20" y="25" width="6" height="8" rx="0.5" strokeWidth="1.2"/>
                    </svg> },
                ].map((s, i, arr) => (
                  <div key={i} style={{ flex: 1, padding: '4px 5px', display: 'flex', alignItems: 'center', gap: '5px', borderRight: i < arr.length - 1 ? `1px solid ${C.border}` : 'none' }}>
                    <div style={{ flexShrink: 0 }}>{s.icon}</div>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>{s.v}</div>
                      <div style={{ fontSize: '7.5px', color: C.muted, lineHeight: 1.3, marginTop: '2px', whiteSpace: 'pre-line' }}>{s.l}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Deployment Intelligence ── */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '10px', overflow: 'hidden', marginTop: 'auto' }}>
              <div style={{ padding: '5px 12px', borderBottom: `1px solid ${C.border}`, background: C.panel2, display: 'flex', alignItems: 'center', gap: '7px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={C.cyan} strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                <span style={{ fontSize: '11px', fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Deployment Intelligence</span>
              </div>
              <div style={{ padding: '8px' }}>
                {/* Row 1: 4 cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '6px', marginBottom: '6px' }}>

                  {/* ACTIVE FUSION NODES */}
                  <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '6px 8px 5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      {/* Node rings + short left building (2×2 windows) + tall right building (2×4 windows) */}
                      <svg width="40" height="40" viewBox="0 0 56 56" fill="none" style={{ flexShrink: 0 }}>
                        {/* Concentric node rings — top-left */}
                        <circle cx="13" cy="11" r="9.5" stroke={C.cyan} strokeWidth="1.1" fill="none" opacity="0.22"/>
                        <circle cx="13" cy="11" r="6"   stroke={C.cyan} strokeWidth="1.3" fill={C.cyan} fillOpacity="0.08" opacity="0.5"/>
                        <circle cx="13" cy="11" r="3"   stroke={C.cyan} strokeWidth="1.4" fill={C.cyan} fillOpacity="0.15" opacity="0.75"/>
                        <circle cx="13" cy="11" r="1.4" fill={C.cyan} opacity="0.95"/>
                        {/* Dashed connector: node → left building */}
                        <line x1="13" y1="21" x2="13" y2="24" stroke={C.cyan} strokeWidth="1" strokeDasharray="2 1.5" opacity="0.55"/>
                        {/* Short left building */}
                        <rect x="2"  y="24" width="22" height="31" rx="1.5" stroke={C.cyan} strokeWidth="1.4" fill={C.cyan} fillOpacity="0.09"/>
                        {/* Left windows: 2 cols × 2 rows */}
                        <rect x="5"  y="28" width="6.5" height="5"   rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="14" y="28" width="6.5" height="5"   rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="5"  y="37" width="6.5" height="5"   rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="14" y="37" width="6.5" height="5"   rx="0.7" fill={C.cyan} opacity="0.68"/>
                        {/* Tall right building */}
                        <rect x="28" y="6" width="26" height="49" rx="1.5" stroke={C.cyan} strokeWidth="1.4" fill={C.cyan} fillOpacity="0.09"/>
                        {/* Right windows: 2 cols × 4 rows */}
                        <rect x="31" y="10" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="41" y="10" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="31" y="19" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="41" y="19" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="31" y="28" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="41" y="28" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="31" y="37" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                        <rect x="41" y="37" width="7" height="5.5" rx="0.7" fill={C.cyan} opacity="0.68"/>
                      </svg>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '9px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.1em', lineHeight: 1.3, marginBottom: '4px' }}>Active Fusion Nodes</div>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>312</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '4px' }}>
                          <svg width="8" height="7" viewBox="0 0 10 9"><polygon points="5,0 10,9 0,9" fill={C.green}/></svg>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: C.green }}>12</span>
                          <span style={{ fontSize: '9px', color: C.muted }}>vs yesterday</span>
                        </div>
                      </div>
                    </div>
                    <MiniSpark data={[16,28,20,36,30,46,38,56,50,64,58,72,66,60,54,50,46,38,42,36,44,50,46,58,54,64,58,68,62,72,66,76,70,80,76,84,80,88,84,92,88,95]} color={C.cyan} h={20} fullWidth area glow/>
                  </div>

                  {/* EVENT INTEGRITY VALIDATION RATE */}
                  <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '6px 8px 5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <svg width="36" height="38" viewBox="0 0 44 48" fill="none" style={{ flexShrink: 0 }}>
                        <path d="M22 2L40 9V24c0 13-18 22-18 22S4 37 4 24V9L22 2z" fill={C.green} fillOpacity="0.12" stroke={C.green} strokeWidth="1.6" strokeLinejoin="round"/>
                        <polyline points="13,24 19,31 31,17" stroke={C.green} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                      </svg>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '8.5px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1.3, marginBottom: '4px' }}>Event Integrity{'\n'}Validation Rate</div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>99.6%</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: C.green }}>▲ 0.3%</span>
                          <span style={{ fontSize: '9px', color: C.muted }}>vs last month</span>
                        </div>
                      </div>
                    </div>
                    <MiniSpark data={[98.8,99.0,99.1,99.2,99.0,99.3,99.4,99.5,99.5,99.6]} color={C.green} h={20} fullWidth area/>
                  </div>

                  {/* CALIBRATION STATUS */}
                  <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '8px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <div style={{ fontSize: '8.5px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Calibration Status</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <DonutChart pct={96} size={82} label="Calibrated"
                        segments={[
                          { pct: 2.88,  color: C.orange  },
                          { pct: 96.15, color: '#84cc16' },
                          { pct: 0.96,  color: C.red     },
                        ]}
                      />
                      <div style={{ flex: 1 }}>
                        {[
                          ['Calibrated',  '300', '#84cc16'],
                          ['In Progress', '9',   '#d4a800'],
                          ['Attention',   '3',   C.red   ],
                        ].map(([lbl, val, col]) => (
                          <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '7px', fontSize: '10px', color: C.text }}>
                              <span style={{ width: '9px', height: '9px', borderRadius: '50%', background: col, display: 'inline-block', flexShrink: 0 }}/>
                              {lbl}
                            </span>
                            <span style={{ color: C.text, fontWeight: 700, fontSize: '12px' }}>{val}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* SYSTEM UPTIME */}
                  <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '6px 8px 5px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                      <svg width="36" height="36" viewBox="0 0 46 44" fill="none" style={{ flexShrink: 0 }}>
                        <rect x="2"  y="3"  width="34" height="9"  rx="2"   stroke={C.cyan} strokeWidth="1.4" fill={C.cyan} fillOpacity="0.1"/>
                        <rect x="2"  y="17" width="34" height="9"  rx="2"   stroke={C.cyan} strokeWidth="1.4" fill={C.cyan} fillOpacity="0.1"/>
                        <rect x="2"  y="31" width="34" height="9"  rx="2"   stroke={C.cyan} strokeWidth="1.4" fill={C.cyan} fillOpacity="0.1"/>
                        <line x1="6"  y1="7.5"  x2="21" y2="7.5"  stroke={C.cyan} strokeWidth="1.2" strokeLinecap="round" opacity="0.55"/>
                        <line x1="6"  y1="21.5" x2="21" y2="21.5" stroke={C.cyan} strokeWidth="1.2" strokeLinecap="round" opacity="0.55"/>
                        <line x1="6"  y1="35.5" x2="21" y2="35.5" stroke={C.cyan} strokeWidth="1.2" strokeLinecap="round" opacity="0.55"/>
                        <circle cx="27" cy="7.5"  r="2"   fill={C.cyan}  opacity="0.65"/>
                        <circle cx="32" cy="7.5"  r="2"   fill={C.green} opacity="0.9"/>
                        <circle cx="27" cy="21.5" r="2"   fill={C.cyan}  opacity="0.65"/>
                        <circle cx="32" cy="21.5" r="2"   fill={C.green} opacity="0.9"/>
                        <circle cx="27" cy="35.5" r="2"   fill={C.cyan}  opacity="0.65"/>
                        <circle cx="32" cy="35.5" r="2"   fill={C.green} opacity="0.9"/>
                        <path d="M39 10 Q43 22 39 34" stroke={C.cyan} strokeWidth="1.4" fill="none" strokeLinecap="round"/>
                        <path d="M41 14 Q44 22 41 30" stroke={C.cyan} strokeWidth="1.0" fill="none" strokeLinecap="round" opacity="0.45"/>
                      </svg>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: '8.5px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em', lineHeight: 1.3, marginBottom: '4px' }}>System Uptime</div>
                        <div style={{ fontSize: '22px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>99.98%</div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '4px' }}>
                          <span style={{ fontSize: '11px', fontWeight: 700, color: C.green }}>▲ 0.02%</span>
                          <span style={{ fontSize: '9px', color: C.muted }}>vs last month</span>
                        </div>
                      </div>
                    </div>
                    <MiniSpark data={[99.90,99.92,99.94,99.93,99.95,99.96,99.97,99.97,99.98,99.98]} color={C.cyan} h={20} fullWidth area/>
                  </div>
                </div>

                {/* Row 2: 3 cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '6px' }}>

                  {/* ENVIRONMENTAL EVENT VERIFICATION */}
                  <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '7px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <svg width="14" height="14" viewBox="0 0 28 28" fill="none">
                        <path d="M4 24C4 24 4 10 20 4c0 10-6 18-14 20z" stroke={C.green} strokeWidth="1.8" strokeLinejoin="round" fill={C.green} fillOpacity="0.15"/>
                        <path d="M4 24c4-2 8-5 10-14" stroke={C.green} strokeWidth="1.4" strokeLinecap="round"/>
                      </svg>
                      <span style={{ fontSize: '8px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1.3 }}>Environmental Event Verification</span>
                    </div>
                    <div style={{ fontSize: '17px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>98.2%</div>
                    <div style={{ fontSize: '9px', color: C.green }}>▲1.1% vs last month</div>
                    <div style={{ marginTop: '4px' }}>
                      <MiniSpark data={[96,96.5,97,97.2,97.5,97.8,97.8,98,98.1,98.2]} color={C.green} h={16} fullWidth area/>
                    </div>
                  </div>

                  {/* EMERGENCY RESPONSE COORDINATION */}
                  <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '7px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <svg width="16" height="12" viewBox="0 0 32 22" fill="none">
                        <circle cx="10" cy="7" r="4" stroke={C.cyan} strokeWidth="1.5" fill={C.cyan} fillOpacity="0.12"/>
                        <circle cx="22" cy="7" r="4" stroke={C.cyan} strokeWidth="1.5" fill={C.cyan} fillOpacity="0.12"/>
                        <path d="M2 21c0-5 3.5-8 8-8" stroke={C.cyan} strokeWidth="1.5" strokeLinecap="round"/>
                        <path d="M14 21c0-5 3.5-8 8-8" stroke={C.cyan} strokeWidth="1.5" strokeLinecap="round"/>
                        <path d="M22 21c0-5 3.5-8 8-8" stroke={C.cyan} strokeWidth="1.5" strokeLinecap="round"/>
                      </svg>
                      <span style={{ fontSize: '8px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1.3 }}>Emergency Response Coordination</span>
                    </div>
                    <div style={{ lineHeight: 1.1 }}>
                      <div style={{ fontSize: '12px', fontWeight: 800, color: C.cyan, lineHeight: 1 }}>All Systems</div>
                      <div style={{ fontSize: '11px', fontWeight: 700, color: C.green }}>Coordinated</div>
                    </div>
                    <div style={{ fontSize: '9px', color: C.green }}>▲5% vs last month</div>
                    <div style={{ marginTop: '4px' }}>
                      <MiniSpark data={[88,89,90,91,90,92,93,92,94,95]} color={C.cyan} h={16} fullWidth area/>
                    </div>
                  </div>

                  {/* NODE HEALTH MONITORING */}
                  <div style={{ background: C.panel2, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '7px', display: 'flex', flexDirection: 'column', gap: '3px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                      <svg width="16" height="12" viewBox="0 0 40 24" fill="none">
                        <polyline points="0,12 8,12 12,3 16,21 20,6 24,18 28,12 40,12" stroke={C.cyan} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                      </svg>
                      <span style={{ fontSize: '8px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', lineHeight: 1.3 }}>Node Health Monitoring</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                      <span style={{ fontSize: '17px', fontWeight: 800, color: C.text, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>98%</span>
                      <span style={{ fontSize: '10px', fontWeight: 700, color: C.green }}>Healthy</span>
                    </div>
                    <div style={{ height: '8px', borderRadius: '4px', background: C.dim, overflow: 'hidden', display: 'flex' }}>
                      <div style={{ width: '98%', background: C.green }}/>
                      <div style={{ width: '1.5%', background: C.orange }}/>
                      <div style={{ width: '0.5%', background: C.red }}/>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      {[['Healthy',C.green],['Warn',C.orange],['Alert',C.red]].map(([l,c]) => (
                        <span key={l} style={{ fontSize: '8px', color: c }}>● {l}</span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>{/* end left column */}

          {/* ════ MIDDLE COLUMN ════ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>

            {/* ACTIVE PILOT COMMUNITIES */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.cyan + '22', border: `1px solid ${C.cyan}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <rect x="1" y="10" width="8" height="13" rx="1" stroke={C.cyan} strokeWidth="1.5" fill={C.cyan} fillOpacity="0.1"/>
                  <rect x="10" y="4" width="12" height="19" rx="1" stroke={C.cyan} strokeWidth="1.5" fill={C.cyan} fillOpacity="0.1"/>
                  <rect x="2.5" y="12" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="6" y="12" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="2.5" y="16" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="6" y="16" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="11.5" y="7" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="15" y="7" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="11.5" y="12" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="15" y="12" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="11.5" y="17" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                  <rect x="15" y="17" width="2" height="1.8" rx="0.3" fill={C.cyan}/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Active Pilot Communities</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.cyan, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>36</span>
                  <span style={{ fontSize: '9px', color: C.green }}>▲3 vs last month</span>
                </div>
              </div>
              <MiniSpark data={[28,30,30,32,32,34,33,35,35,36]} color={C.cyan} w={44} h={20} area uid="apc"/>
            </div>

            {/* HOUSING STABILITY TREND */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.purple + '22', border: `1px solid ${C.purple}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.purple} strokeWidth="1.7" strokeLinecap="round">
                  <polyline points="3,18 8,12 13,15 20,6"/>
                  <polyline points="16,6 20,6 20,10"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Housing Stability Trend</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.purple, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>+12%</span>
                  <span style={{ fontSize: '9px', color: C.green }}>Improving</span>
                </div>
              </div>
              <MiniSpark data={[20,24,22,30,34,38,36,44,48,52]} color={C.purple} w={44} h={20} area uid="hst"/>
            </div>

            {/* INDEPENDENT LIVING RETENTION */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.cyan + '22', border: `1px solid ${C.cyan}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.cyan} strokeWidth="1.7">
                  <circle cx="12" cy="7" r="4"/>
                  <path d="M4 21c0-6 3.5-10 8-10s8 4 8 10" strokeLinecap="round"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Independent Living Retention</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.cyan, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>89%</span>
                  <span style={{ fontSize: '9px', color: C.green }}>▲5%</span>
                </div>
              </div>
              <MiniSpark data={[70,72,75,74,78,80,82,84,86,89]} color={C.cyan} w={44} h={20} area uid="ilr"/>
            </div>

            {/* TIER 3 ESCALATION REDUCTION */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.orange + '22', border: `1px solid ${C.orange}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.orange} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                  <line x1="12" y1="9" x2="12" y2="13"/>
                  <line x1="12" y1="17" x2="12.01" y2="17"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Tier 3 Escalation Reduction</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.orange, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>38%</span>
                  <span style={{ fontSize: '9px', color: C.green }}>▲7%</span>
                </div>
              </div>
              <MiniSpark data={[20,22,25,28,26,30,32,34,36,38]} color={C.orange} w={44} h={20} area uid="t3r"/>
            </div>

            {/* TIER 4 EMERGENCY REDUCTION */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.red + '22', border: `1px solid ${C.red}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.red} strokeWidth="1.5" strokeLinecap="round">
                  <rect x="2" y="8" width="20" height="12" rx="2" strokeLinejoin="round"/>
                  <path d="M7 8V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v2" strokeLinejoin="round"/>
                  <line x1="12" y1="12" x2="12" y2="16"/>
                  <line x1="10" y1="14" x2="14" y2="14"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Tier 4 Emergency Reduction</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.red, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>43%</span>
                  <span style={{ fontSize: '9px', color: C.green }}>▲8%</span>
                </div>
              </div>
              <MiniSpark data={[18,22,24,28,32,30,36,38,40,43]} color={C.red} w={44} h={20} area uid="t4r"/>
            </div>

            {/* ENVIRONMENTAL WELLNESS TREND */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.green + '22', border: `1px solid ${C.green}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 28 28" fill="none">
                  <path d="M4 24C4 24 4 10 20 4c0 10-6 18-14 20z" stroke={C.green} strokeWidth="1.8" strokeLinejoin="round" fill={C.green} fillOpacity="0.2"/>
                  <path d="M4 24c4-2 8-5 10-14" stroke={C.green} strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Environmental Wellness Trend</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.green, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>+15%</span>
                  <span style={{ fontSize: '9px', color: C.green }}>Improving</span>
                </div>
              </div>
              <MiniSpark data={[55,58,60,62,64,66,68,70,72,70]} color={C.green} w={44} h={20} area uid="ewt"/>
            </div>

            {/* CAREGIVER RESPONSE EFFICIENCY */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.cyan + '22', border: `1px solid ${C.cyan}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.cyan} strokeWidth="1.7" strokeLinecap="round">
                  <circle cx="12" cy="12" r="9"/>
                  <polyline points="12,7 12,12 15,15"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Caregiver Response Efficiency</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.cyan, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>91%</span>
                  <span style={{ fontSize: '9px', color: C.green }}>▲6%</span>
                </div>
              </div>
              <MiniSpark data={[72,74,76,78,80,82,84,86,88,91]} color={C.cyan} w={44} h={20} area uid="cre"/>
            </div>

            {/* ESCALATION INTEGRITY STATUS */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: '28px', height: '28px', borderRadius: '6px', background: C.cyan + '22', border: `1px solid ${C.cyan}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={C.cyan} strokeWidth="1.7">
                  <circle cx="12" cy="12" r="10"/>
                  <circle cx="12" cy="12" r="6"/>
                  <circle cx="12" cy="12" r="2" fill={C.cyan} stroke="none"/>
                </svg>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: '7.5px', color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '1px' }}>Escalation Integrity Status</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '5px' }}>
                  <span style={{ fontSize: '14px', fontWeight: 800, color: C.cyan, fontVariantNumeric: 'tabular-nums', lineHeight: 1 }}>88</span>
                  <span style={{ fontSize: '9px', color: C.green }}>▲4</span>
                </div>
              </div>
              <MiniSpark data={[74,76,78,80,82,80,84,82,86,88]} color={C.cyan} w={44} h={20} area uid="eis"/>
            </div>

            {/* EIC Emergency Activity */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', overflow: 'hidden', marginTop: 'auto' }}>
              <div style={{ padding: '6px 8px', borderBottom: `1px solid ${C.border}`, background: C.panel2, display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'nowrap', overflow: 'hidden' }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <rect x="2" y="2" width="20" height="20" rx="3" stroke={C.muted} strokeWidth="1.5"/>
                  <line x1="2" y1="9" x2="22" y2="9" stroke={C.muted} strokeWidth="1.2" opacity="0.65"/>
                  <line x1="9" y1="9" x2="9" y2="22" stroke={C.muted} strokeWidth="1.2" opacity="0.65"/>
                </svg>
                <span style={{ fontSize: '7.5px', fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>EIC Emergency Activity</span>
                <span style={{ fontSize: '7.5px', fontWeight: 700, color: C.cyan, letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>(LIVE OVERVIEW)</span>
              </div>
              <div style={{ padding: '4px 6px', display: 'flex', flexDirection: 'column', gap: '3px' }}>

                {/* VERIFIED EMERGENCY EVENT */}
                <div style={{ background: C.panel2, border: `1px solid ${C.red}44`, borderRadius: '6px', padding: '5px 6px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '7px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: C.red + '22', border: `1px solid ${C.red}66`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke={C.red} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/>
                        <line x1="12" y1="9" x2="12" y2="13"/>
                        <line x1="12" y1="17" x2="12.01" y2="17"/>
                      </svg>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '8.5px', fontWeight: 700, color: C.red, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>Verified Emergency Event</div>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: C.text, marginBottom: '2px' }}>Fall Detected • Unresponsive</div>
                      <div style={{ fontSize: '9px', color: C.muted, marginBottom: '2px' }}>Unit 204 • Maplewood Senior Living</div>
                      <div style={{ fontSize: '9px', color: C.muted }}>10:21 AM</div>
                    </div>
                  </div>
                </div>

                {/* RESPONDER COORDINATION */}
                <div style={{ background: C.panel2, border: `1px solid ${C.cyan}33`, borderRadius: '6px', padding: '5px 6px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '9px' }}>
                    <div style={{ width: '34px', height: '34px', borderRadius: '6px', background: C.cyan + '22', border: `1px solid ${C.cyan}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="7" r="3.5" stroke={C.cyan} strokeWidth="1.5" fill={C.cyan} fillOpacity="0.15"/>
                        <path d="M5 21c0-4.5 3-7.5 7-7.5s7 3 7 7.5" stroke={C.cyan} strokeWidth="1.5" strokeLinecap="round" fill="none"/>
                        <path d="M18.5 3.5 A8 8 0 0 1 20.5 9" stroke={C.cyan} strokeWidth="1.4" strokeLinecap="round" fill="none"/>
                        <polyline points="17,1.5 18.5,3.5 20.5,2.5" stroke={C.cyan} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                      </svg>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '8.5px', fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '4px' }}>Responder Coordination</div>
                      <div style={{ fontSize: '12px', fontWeight: 700, color: C.cyan, marginBottom: '3px' }}>Active</div>
                      <div style={{ fontSize: '9px', color: C.muted }}>Care Team • EMS • Security</div>
                    </div>
                  </div>
                </div>

                {/* SAFE ENTRY PATHWAY VERIFIED */}
                <div style={{ background: C.panel2, border: `1px solid ${C.green}33`, borderRadius: '6px', padding: '5px 6px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', gap: '7px' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '6px', background: C.green + '22', border: `1px solid ${C.green}55`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <svg width="16" height="16" viewBox="0 0 26 30" fill="none">
                        <path d="M13 2l11 4.5V17c0 7.5-11 13-11 13S2 24.5 2 17V6.5L13 2z" fill={C.green} fillOpacity="0.15" stroke={C.green} strokeWidth="1.7" strokeLinejoin="round"/>
                        <polyline points="8,15 11.5,19 18,11" stroke={C.green} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
                      </svg>
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '8.5px', fontWeight: 700, color: C.green, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '3px' }}>Safe Entry Pathway Verified</div>
                      <div style={{ fontSize: '10px', fontWeight: 700, color: C.cyan, marginBottom: '2px' }}>Front Entry • Clear</div>
                      <div style={{ fontSize: '8.5px', color: C.muted, marginBottom: '2px' }}>Air Quality: Good • Temp: 72°F • CO₂: 640 ppm</div>
                      <div style={{ fontSize: '9px', color: C.muted }}>2m 14s ago</div>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>{/* end middle column */}

          {/* ════ RIGHT COLUMN ════ */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>

            <ChartPanel title="HSI PORTFOLIO SCORE" value="82" color={C.cyan} chartType="area"
              data={[62,66,70,68,74,72,78,76,80,82]} yLabels={['100','75','50','25']} uid="hsi"/>
            <ChartPanel title="IU IMPACT UNITS™" value="12,540" color={C.purple} chartType="bars"
              data={[6800,7200,7800,8400,8900,9400,9800,10400,11200,12540]} yLabels={['15k','10k','5k','0']} uid="iu"/>
            <ChartPanel title="ENVIRONMENTAL STABILITY" value="91%" color={C.green} chartType="area"
              data={[72,74,76,78,80,82,84,86,88,91]} yLabels={['100%','75%','50%','25%']} uid="env"/>

            {/* CRA / ESG / CSR */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', overflow: 'hidden' }}>
              <div style={{ padding: '4px 7px', borderBottom: `1px solid ${C.border}`, background: C.panel2, fontSize: '8.5px', fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: '0.07em' }}>CRA / ESG / CSR Alignment</div>
              <div style={{ padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <DonutChart pct={94} color={'#84cc16'} size={50}/>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '8px', color: C.muted, marginBottom: '4px' }}>94% Aligned</div>
                  {[['CRA',86,'#84cc16'],['ESG',94,'#22d3ee'],['CSR',91,'#a78bfa']].map(([lbl,val,col]) => (
                    <div key={lbl} style={{ marginBottom: '3px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', marginBottom: '1px' }}>
                        <span style={{ color: C.muted }}>{lbl}</span>
                        <span style={{ color: col, fontWeight: 700 }}>{val}%</span>
                      </div>
                      <div style={{ height: '3px', background: C.dim, borderRadius: '2px' }}>
                        <div style={{ height: '100%', width: `${val}%`, background: col, borderRadius: '2px' }}/>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Insurance Risk Mitigation */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', overflow: 'hidden' }}>
              <div style={{ padding: '4px 7px', borderBottom: `1px solid ${C.border}`, background: C.panel2, fontSize: '8.5px', fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Insurance Risk Mitigation</div>
              <div style={{ padding: '5px 6px', display: 'flex', alignItems: 'center', gap: '7px' }}>
                <DonutChart pct={18} color={C.green} size={46}/>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: C.green, marginBottom: '4px' }}>Low Risk Profile</div>
                  {[['Incident Rate','18%',C.green],['Claims Reduction','67%',C.cyan],['Coverage Score','94%','#84cc16']].map(([lbl,val,col]) => (
                    <div key={lbl} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '8px', marginBottom: '2px' }}>
                      <span style={{ color: C.muted }}>{lbl}</span>
                      <span style={{ color: col, fontWeight: 700 }}>{val}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Floor Plan Overview */}
            <div style={{ background: C.panel, border: `1px solid ${C.border}`, borderRadius: '8px', overflow: 'hidden', marginTop: 'auto' }}>
              <div style={{ padding: '4px 7px', borderBottom: `1px solid ${C.border}`, background: C.panel2, fontSize: '8.5px', fontWeight: 700, color: C.text, textTransform: 'uppercase', letterSpacing: '0.07em' }}>Floor Plan Overview</div>
              <div style={{ padding: '3px', background: '#060e1c' }}>
                <svg viewBox="0 0 280 168" style={{ width: '100%', height: '118px', display: 'block' }}>
                  <defs>
                    <radialGradient id="fpAlertGlow" cx="50%" cy="50%" r="60%">
                      <stop offset="0%" stopColor="#ef4444" stopOpacity="0.9"/>
                      <stop offset="50%" stopColor="#ef4444" stopOpacity="0.4"/>
                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0"/>
                    </radialGradient>
                  </defs>
                  {/* outer border */}
                  <rect x="2" y="2" width="276" height="164" fill="#060e1c" stroke="#1a3a6a" strokeWidth="1" rx="4"/>
                  {/* top-left room */}
                  <rect x="4" y="4" width="62" height="42" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="4" y="28" width="24" height="18" fill="#071828" stroke="#0d2a50" strokeWidth="0.5"/>
                  {/* top-center rooms */}
                  <rect x="70" y="4" width="32" height="22" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="106" y="4" width="50" height="15" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  {/* top-right room */}
                  <rect x="165" y="4" width="111" height="45" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="222" y="4" width="54" height="45" fill="#071828" stroke="#0d2a50" strokeWidth="0.5"/>
                  {/* mid-left vertical corridor */}
                  <rect x="4" y="49" width="24" height="82" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  {/* mid-center-left room */}
                  <rect x="32" y="49" width="56" height="36" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  {/* small alcoves on left */}
                  <rect x="32" y="88" width="26" height="20" fill="#071828" stroke="#0d2a50" strokeWidth="0.5"/>
                  {/* CENTER ALERT ROOM */}
                  <rect x="94" y="52" width="60" height="56" fill="#1a0606" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="94" y="52" width="60" height="56" fill="url(#fpAlertGlow)"/>
                  {/* mid-right rooms */}
                  <rect x="158" y="52" width="40" height="34" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="158" y="90" width="40" height="22" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="202" y="49" width="72" height="48" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="234" y="49" width="40" height="22" fill="#071828" stroke="#0d2a50" strokeWidth="0.5"/>
                  {/* bottom-left room */}
                  <rect x="4" y="134" width="50" height="30" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  {/* bottom-center */}
                  <rect x="68" y="120" width="118" height="44" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  {/* bottom-right */}
                  <rect x="198" y="102" width="76" height="62" fill="#071828" stroke="#0d2a50" strokeWidth="0.7"/>
                  <rect x="198" y="134" width="40" height="30" fill="#071828" stroke="#0d2a50" strokeWidth="0.5"/>

                  {/* person icon in alert zone */}
                  <circle cx="124" cy="80" r="19" fill="#ef4444" fillOpacity="0.08"/>
                  <circle cx="124" cy="80" r="13" fill="none" stroke="#ef4444" strokeWidth="1.2" strokeOpacity="0.6"/>
                  <circle cx="124" cy="74" r="4"  fill="none" stroke="#ef4444" strokeWidth="1.6"/>
                  <path d="M115 91 Q124 84 133 91" fill="none" stroke="#ef4444" strokeWidth="1.6" strokeLinecap="round"/>

                  {/* green route — vertical down from top to alert */}
                  <line x1="124" y1="22" x2="124" y2="52" stroke="#00e676" strokeWidth="2.5" strokeLinecap="round"/>
                  {/* arrow 1 down */}
                  <polygon points="124,40 119,31 129,31" fill="#00e676"/>
                  {/* arrow 2 down */}
                  <polygon points="124,51 119,42 129,42" fill="#00e676"/>
                  {/* horizontal left from alert */}
                  <line x1="94" y1="98" x2="54" y2="98" stroke="#00e676" strokeWidth="2.5" strokeLinecap="round"/>
                  {/* left arrow */}
                  <polygon points="66,98 75,93 75,103" fill="#00e676"/>
                  {/* vertical down to checkmark */}
                  <line x1="54" y1="98" x2="54" y2="128" stroke="#00e676" strokeWidth="2.5" strokeLinecap="round"/>

                  {/* safe entry checkmark box */}
                  <rect x="35" y="128" width="38" height="34" fill="#071828" stroke="#00e676" strokeWidth="1.8" rx="5"/>
                  <circle cx="54" cy="145" r="11" fill="#00e676" fillOpacity="0.14"/>
                  <circle cx="54" cy="145" r="10" fill="none" stroke="#00e676" strokeWidth="1.1"/>
                  <path d="M47.5 145 L52 150 L62 137" fill="none" stroke="#00e676" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>

                  {/* info "i" marker top-left */}
                  <circle cx="24" cy="22" r="12" fill="none" stroke="white" strokeWidth="1.5"/>
                  <text x="24" y="27" textAnchor="middle" fill="white" fontSize="13" fontFamily="Georgia,serif" fontStyle="italic" fontWeight="bold">i</text>

                  {/* "A" AED marker top-right */}
                  <rect x="228" y="11" width="34" height="27" fill="#1a4aef" fillOpacity="0.78" rx="5"/>
                  <text x="245" y="29" textAnchor="middle" fill="white" fontSize="14" fontFamily="sans-serif" fontWeight="700">A</text>

                  {/* ENTRY label bottom-right */}
                  <text x="242" y="163" textAnchor="middle" fill="#4a7aaa" fontSize="8.5" fontFamily="sans-serif" fontWeight="700" letterSpacing="2">ENTRY</text>
                </svg>
              </div>
            </div>
          </div>{/* end right column */}

          </div>{/* end three-column grid */}
        </main>
      </div>

      {/* ════════════════ FOOTER ════════════════ */}
      <div style={{
        background: C.panel2, borderTop: `1px solid ${C.border}`,
        padding: '5px 20px', display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: '3px', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <img src="/images/betti-logo.png" alt="" style={{ height: '20px', width: '20px', objectFit: 'contain' }}/>
            <span style={{ fontSize: '10px', color: C.muted }}>Betti Central™ · ILIP™ Portfolio Intelligence Console · v4.1.2</span>
          </div>
          <span style={{ fontSize: '10px', color: C.dim }}>Confidential · President West Class</span>
        </div>
        <div style={{ fontSize: '9px', color: '#6b90b0', letterSpacing: '0.04em' }}>
          Property of Providence Wave Group™ – Confidential
        </div>
      </div>
      {showModal && <BlockedModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
