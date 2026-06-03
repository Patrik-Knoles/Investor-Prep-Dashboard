import { useState, useEffect, useRef } from 'react'
import BlockedModal from '../components/BlockedModal'

/* ─── colour palette ─────────────────────────────────── */
const BG   = '#07101f'
const SIDE = '#060d1a'
const PNL  = '#0c1a2e'
const PNL2 = '#071220'
const BDR  = '#12243d'
const BDR2 = '#1a3050'
const RED  = '#e53e3e'
const GRN  = '#48bb78'
const ORG  = '#ed8936'
const BLU  = '#4299e1'
const CYN  = '#0bc5ea'
const YLW  = '#ecc94b'
const TXT  = '#e2e8f0'
const MUT  = '#64748b'
const MUT2 = '#4a6fa5'

/* ─── helpers ─────────────────────────────────────────── */
const iso = (x, y, z = 0) => [
  220 + (x - y) * 32,
  211 + (x + y) * 16 - z * 38,
]
const pt  = (x, y, z = 0) => iso(x, y, z).join(',')
const rf  = (x1, y1, x2, y2) =>
  `${pt(x1,y1)} ${pt(x2,y1)} ${pt(x2,y2)} ${pt(x1,y2)}`

/* ─── isometric 3-D floor-plan ────────────────────────── */
/* SVG holds only geometry. Legend/compass/buttons are HTML overlays     */
/* so they stay sharp at any container size without distorting the iso   */
/* projection. SVG uses slice to cover the container edge-to-edge.       */
function FloorPlan3D() {
  return (
    <div style={{ position:'absolute', inset:0 }}>
    <svg viewBox="0 0 460 560" preserveAspectRatio="xMidYMid slice"
      style={{ position:'absolute', inset:0, width:'100%', height:'100%', display:'block' }}>
      <defs>
        <filter id="fp_glow" x="-100%" y="-100%" width="300%" height="300%">
          <feGaussianBlur stdDeviation="5" result="cb"/>
          <feMerge><feMergeNode in="cb"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <filter id="fp_sglow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2.5" result="cb"/>
          <feMerge><feMergeNode in="cb"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
        <pattern id="fp_pg" width="32" height="16" patternUnits="userSpaceOnUse">
          <line x1="0" y1="0" x2="32" y2="16" stroke="#0d2448" strokeWidth="0.3"/>
          <line x1="32" y1="0" x2="0" y2="16" stroke="#0d2448" strokeWidth="0.3"/>
        </pattern>
      </defs>

      {/* ── background ── */}
      <rect width="460" height="560" fill="#040c1a"/>

      {/* ══ EXTERIOR WALLS ══ */}
      {/* back wall y=0, x=0.3→4.5 (lit top face) */}
      <polygon points={`${pt(0.3,0,0)} ${pt(4.5,0,0)} ${pt(4.5,0,1.0)} ${pt(0.3,0,1.0)}`}
        fill="#0e2d52" stroke="#1e3d6a" strokeWidth="0.8"/>
      {/* left wall x=0.3, full height */}
      <polygon points={`${pt(0.3,0,0)} ${pt(0.3,5.2,0)} ${pt(0.3,5.2,1.0)} ${pt(0.3,0,1.0)}`}
        fill="#122f54" stroke="#1e3d6a" strokeWidth="0.8"/>
      {/* notch inner vertical face x=4.5, y=0→2.0 */}
      <polygon points={`${pt(4.5,0,0)} ${pt(4.5,2.0,0)} ${pt(4.5,2.0,1.0)} ${pt(4.5,0,1.0)}`}
        fill="#0c2644" stroke="#182e58" strokeWidth="0.7"/>
      {/* notch bottom face y=2.0, x=4.5→5.5 */}
      <polygon points={`${pt(4.5,2.0,0)} ${pt(5.5,2.0,0)} ${pt(5.5,2.0,1.0)} ${pt(4.5,2.0,1.0)}`}
        fill="#102848" stroke="#1a3460" strokeWidth="0.7"/>

      {/* ══ ROOM FLOORS ══ */}
      <polygon points={rf(0.3,0,3.5,2.0)} fill="#0f2847" stroke="#1a3358" strokeWidth="0.5"/>
      <polygon points={rf(3.5,0,4.5,2.0)} fill="#0c2140" stroke="#152840" strokeWidth="0.5"/>
      <polygon points={rf(0.3,2.0,3.5,4.3)} fill="#112c52" stroke="#1a3358" strokeWidth="0.5"/>
      <polygon points={rf(3.5,2.0,5.5,4.3)} fill="#0c2240" stroke="#152840" strokeWidth="0.5"/>
      <polygon points={rf(0.3,4.3,5.5,5.2)} fill="#091c36" stroke="#112240" strokeWidth="0.5"/>
      {/* grid (L-shaped to match building) */}
      <polygon points={rf(0.3,0,4.5,2.0)} fill="url(#fp_pg)" opacity="0.35"/>
      <polygon points={rf(0.3,2.0,5.5,5.2)} fill="url(#fp_pg)" opacity="0.35"/>

      {/* ══ INTERIOR WALLS ══ */}
      {/* bedroom/bath divider x=3.5, y=0→2.0 */}
      <polygon points={`${pt(3.5,0)} ${pt(3.5,2.0)} ${pt(3.5,2.0,0.9)} ${pt(3.5,0,0.9)}`}
        fill="#163050" stroke="#203a60" strokeWidth="0.5"/>
      {/* bedroom/living divider y=2.0, x=0.3→4.5 */}
      <polygon points={`${pt(0.3,2.0)} ${pt(4.5,2.0)} ${pt(4.5,2.0,0.9)} ${pt(0.3,2.0,0.9)}`}
        fill="#153050" stroke="#203a60" strokeWidth="0.5"/>
      {/* living/kitchen divider x=3.5, y=2.0→4.3 */}
      <polygon points={`${pt(3.5,2.0)} ${pt(3.5,4.3)} ${pt(3.5,4.3,0.9)} ${pt(3.5,2.0,0.9)}`}
        fill="#163050" stroke="#203a60" strokeWidth="0.5"/>
      {/* entry corridor top y=4.3 */}
      <polygon points={`${pt(0.3,4.3)} ${pt(5.5,4.3)} ${pt(5.5,4.3,0.65)} ${pt(0.3,4.3,0.65)}`}
        fill="#112848" stroke="#1a3050" strokeWidth="0.5"/>
      {/* right exterior wall x=5.5, y=2.0→5.2 (shadow face) */}
      <polygon points={`${pt(5.5,2.0)} ${pt(5.5,5.2)} ${pt(5.5,5.2,1.0)} ${pt(5.5,2.0,1.0)}`}
        fill="#07182e" stroke="#102240" strokeWidth="0.5"/>

      {/* ══ FURNITURE: bed (Bedroom) ══ */}
      <polygon points={rf(0.5,0.2,3.2,1.8)} fill="#0c2e5a" stroke="#1a4278" strokeWidth="0.5"/>
      <polygon points={`${pt(0.5,0.2,0.3)} ${pt(3.2,0.2,0.3)} ${pt(3.2,1.8,0.3)} ${pt(0.5,1.8,0.3)}`}
        fill="#0f3872" stroke="#1a4a85" strokeWidth="0.7"/>
      <polygon points={`${pt(0.5,0.2,0.3)} ${pt(3.2,0.2,0.3)} ${pt(3.2,0.2,0.65)} ${pt(0.5,0.2,0.65)}`}
        fill="#102e68" stroke="#1a4278" strokeWidth="0.5"/>
      <polygon points={`${pt(0.65,0.35,0.3)} ${pt(1.6,0.35,0.3)} ${pt(1.6,0.95,0.3)} ${pt(0.65,0.95,0.3)}`}
        fill="#1b5598" stroke="#2060aa" strokeWidth="0.5" opacity="0.9"/>
      <polygon points={`${pt(1.85,0.35,0.3)} ${pt(2.9,0.35,0.3)} ${pt(2.9,0.95,0.3)} ${pt(1.85,0.95,0.3)}`}
        fill="#1b5598" stroke="#2060aa" strokeWidth="0.5" opacity="0.9"/>

      {/* ══ FURNITURE: sofa (Living Room) ══ */}
      <polygon points={rf(0.5,2.3,3.2,3.8)} fill="#0d2440" stroke="#1a3358" strokeWidth="0.5"/>
      <polygon points={`${pt(0.5,2.3,0.25)} ${pt(3.2,2.3,0.25)} ${pt(3.2,3.8,0.25)} ${pt(0.5,3.8,0.25)}`}
        fill="#0f2c52" stroke="#1a3d6a" strokeWidth="0.6"/>
      <polygon points={`${pt(0.5,2.3,0.25)} ${pt(3.2,2.3,0.25)} ${pt(3.2,2.3,0.6)} ${pt(0.5,2.3,0.6)}`}
        fill="#0e2848" stroke="#1a3856" strokeWidth="0.5"/>
      <polygon points={`${pt(0.5,2.3,0.25)} ${pt(0.5,3.8,0.25)} ${pt(0.5,3.8,0.45)} ${pt(0.5,2.3,0.45)}`}
        fill="#0e2848" stroke="#1a3856" strokeWidth="0.4"/>

      {/* ══ FURNITURE: kitchen counter ══ */}
      <polygon points={rf(3.7,2.3,5.2,4.0)} fill="#0b2240" stroke="#14304e" strokeWidth="0.5" opacity="0.8"/>
      <polygon points={`${pt(3.7,2.3,0.35)} ${pt(5.2,2.3,0.35)} ${pt(5.2,4.0,0.35)} ${pt(3.7,4.0,0.35)}`}
        fill="#0d2a4a" stroke="#163a5a" strokeWidth="0.7"/>
      <polygon points={`${pt(3.7,4.0,0)} ${pt(5.2,4.0,0)} ${pt(5.2,4.0,0.35)} ${pt(3.7,4.0,0.35)}`}
        fill="#0a1e38" stroke="#142840" strokeWidth="0.4"/>

      {/* ══ ROOM LABELS ══ */}
      <text x="249" y="257" textAnchor="middle" fill="#cce4ff" fontSize="11" fontFamily="sans-serif" fontWeight="700" letterSpacing="0.5">Bedroom</text>
      <text x="308" y="288" textAnchor="middle" fill="#8aaabb" fontSize="9"  fontFamily="sans-serif" fontWeight="600">Bathroom</text>
      <text x="180" y="292" textAnchor="middle" fill="#cce4ff" fontSize="11" fontFamily="sans-serif" fontWeight="700" letterSpacing="0.5">Living Room</text>
      <text x="263" y="331" textAnchor="middle" fill="#8aaabb" fontSize="10" fontFamily="sans-serif" fontWeight="600">Kitchen</text>
      <text x="145" y="340" textAnchor="middle" fill="#7aabbf" fontSize="9"  fontFamily="sans-serif" fontWeight="600">Entry</text>

      {/* ══ YELLOW SAFE-ENTRY L-PATH ══ */}
      <polyline points="108,315 226,374 316,329"
        fill="none" stroke={YLW} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" opacity="0.95"/>

      {/* ══ BLUE DASHED TRAJECTORY: Entry → Living Room → Bedroom ══ */}
      <path d="M 108,315 C 135,302 158,290 182,278 C 202,266 222,256 242,248"
        fill="none" stroke={BLU} strokeWidth="2.2" strokeDasharray="5 4" opacity="0.9" filter="url(#fp_sglow)"/>

      {/* ══ START LOCATION: blue ring at Entry ══ */}
      <circle cx="108" cy="315" r="14" fill={BLU} opacity="0.12"/>
      <circle cx="108" cy="315" r="9"  fill="none" stroke={BLU} strokeWidth="2" opacity="0.6"/>
      <circle cx="108" cy="315" r="5"  fill={BLU} opacity="0.8"/>
      <circle cx="108" cy="315" r="2.5" fill="#fff"/>

      {/* ══ CURRENT LOCATION: pulsing red at Bedroom ══ */}
      <circle cx="242" cy="248" r="28" fill={RED} fillOpacity="0.25">
        <animate attributeName="r" values="20;38;20" dur="2.8s" repeatCount="indefinite"/>
        <animate attributeName="fill-opacity" values="0.3;0;0.3" dur="2.8s" repeatCount="indefinite"/>
      </circle>
      <circle cx="242" cy="248" r="16" fill={RED} fillOpacity="0.3">
        <animate attributeName="r" values="12;24;12" dur="2.8s" begin="0.5s" repeatCount="indefinite"/>
        <animate attributeName="fill-opacity" values="0.4;0;0.4" dur="2.8s" begin="0.5s" repeatCount="indefinite"/>
      </circle>
      <circle cx="242" cy="248" r="8" fill={RED} opacity="0.3" filter="url(#fp_glow)"/>
      <circle cx="242" cy="248" r="5" fill={RED} opacity="0.85" filter="url(#fp_glow)"/>
      <circle cx="242" cy="248" r="2.5" fill="#fff"/>

    </svg>

    {/* ══ HTML OVERLAY: legend ══ */}
    <div style={{
      position:'absolute', top:10, left:10,
      background:'rgba(4,12,26,0.88)', borderRadius:'6px',
      padding:'8px 10px', border:`1px solid ${BDR}`,
    }}>
      <div style={{ fontSize:'9px', fontWeight:700, color:'#7a9ab8', letterSpacing:'0.08em', marginBottom:'7px' }}>LAST 2 MINUTES</div>
      <div style={{ display:'flex', alignItems:'center', gap:'7px', marginBottom:'5px' }}>
        <svg width="22" height="6" style={{display:'block',overflow:'visible'}}>
          <line x1="0" y1="3" x2="22" y2="3" stroke={BLU} strokeWidth="2" strokeDasharray="4 3"/>
        </svg>
        <span style={{ fontSize:'9px', color:MUT }}>Path</span>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:'7px', marginBottom:'5px' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" style={{display:'block'}}>
          <circle cx="8" cy="8" r="6" fill={RED} opacity="0.25"/>
          <circle cx="8" cy="8" r="3.5" fill={RED} opacity="0.75"/>
          <circle cx="8" cy="8" r="1.8" fill="white"/>
        </svg>
        <span style={{ fontSize:'9px', color:MUT }}>Current Location</span>
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:'7px' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" style={{display:'block'}}>
          <circle cx="8" cy="8" r="6" fill="none" stroke={BLU} strokeWidth="1.5" opacity="0.7"/>
          <circle cx="8" cy="8" r="3" fill={BLU} opacity="0.8"/>
          <circle cx="8" cy="8" r="1.5" fill="white"/>
        </svg>
        <span style={{ fontSize:'9px', color:MUT }}>Start Location</span>
      </div>
    </div>

    {/* ══ HTML OVERLAY: compass ══ */}
    <div style={{ position:'absolute', top:8, right:8 }}>
      <svg width="30" height="46" viewBox="-15 -30 30 46">
        <text x="0" y="-17" textAnchor="middle" fill="#4a90d9" fontSize="12" fontFamily="sans-serif" fontWeight="800">N</text>
        <polygon points="0,-12 4,4 0,1 -4,4" fill="#4a90d9" opacity="0.9"/>
        <polygon points="0,12 4,-4 0,-1 -4,-4" fill="#1e4070" opacity="0.7"/>
      </svg>
    </div>

    {/* ══ HTML OVERLAY: view buttons ══ */}
    <div style={{ position:'absolute', right:8, top:'50%', transform:'translateY(-50%)', display:'flex', flexDirection:'column', gap:'4px' }}>
      <div style={{ width:42, height:22, background:'#1a3252', border:'1.2px solid #2a4a7a', borderRadius:4, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
        <span style={{ color:BLU, fontSize:11, fontWeight:800 }}>3D</span>
      </div>
      <div style={{ width:42, height:22, background:'#091a30', border:'1px solid #162a48', borderRadius:4, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
        <span style={{ color:MUT, fontSize:11, fontWeight:500 }}>2D</span>
      </div>
      <div style={{ width:42, height:30, background:'#091a30', border:'1px solid #162a48', borderRadius:4, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:2, cursor:'pointer' }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={MUT} strokeWidth="1.5">
          <circle cx="12" cy="12" r="7"/>
          <circle cx="12" cy="12" r="2" fill={MUT} stroke="none"/>
          <line x1="12" y1="5" x2="12" y2="9.5"/>
          <line x1="12" y1="14.5" x2="12" y2="19"/>
          <line x1="5" y1="12" x2="9.5" y2="12"/>
          <line x1="14.5" y1="12" x2="19" y2="12"/>
        </svg>
        <span style={{ color:MUT, fontSize:'6.5px' }}>Reset View</span>
      </div>
    </div>
  </div>
  )
}

/* ─── mini floor-plan — aerial 3D representation ────── */
/* viewBox 160×265 matches the container's ~172×285 aspect ratio so   */
/* preserveAspectRatio="none" scales x and y almost equally (~1.075×) */
function MiniFloorPlan() {
  const WB = '#0c1b2e'   // wall front face
  const WT = '#1e3f62'   // wall top/left face (lit)
  const WS = '#08111c'   // wall right/shadow face
  const WE = '#2a5278'   // wall edge highlight
  const F1 = '#050f1c'
  const F2 = '#070f1a'

  return (
    <svg viewBox="0 0 160 265" preserveAspectRatio="none"
      style={{ width:'100%', height:'100%', display:'block' }}>

      <rect width="160" height="265" fill="#030a17"/>

      {/* ── outer wall 3D faces (depth vector: -3 left, -4 up) ── */}
      <polygon points="12,16 148,16 145,12 9,12"       fill={WT}/>  {/* top */}
      <polygon points="12,16 12,252 9,248 9,12"         fill={WT}/>  {/* left (lit) */}
      <polygon points="148,16 148,82 151,78 151,12"     fill={WS}/>  {/* right upper (shadow) */}
      <polygon points="128,82 148,82 145,78 125,78"     fill={WT}/>  {/* notch top step */}
      <polygon points="128,82 128,109 125,105 125,78"   fill={WT}/>  {/* notch left step */}
      <polygon points="128,109 148,109 145,105 125,105" fill={WT}/>  {/* notch bottom step */}
      <polygon points="148,109 148,252 151,248 151,105" fill={WS}/>  {/* right lower (shadow) */}

      {/* ── outer wall body ── */}
      <path d="M 12,16 L 148,16 L 148,82 L 128,82 L 128,109 L 148,109 L 148,252 L 12,252 Z" fill={WB}/>

      {/* ── floors ── */}
      <rect x="17" y="21" width="106" height="48" fill={F2}/>
      <rect x="17" y="89"  width="40" height="26" fill={F1}/>
      <rect x="17" y="120" width="40" height="21" fill={F1}/>
      <rect x="69" y="89"  width="54" height="20" fill={F2}/>
      <rect x="69" y="114" width="54" height="27" fill={F2}/>
      <rect x="109" y="89"  width="14" height="24" fill={F1}/>
      <rect x="109" y="118" width="14" height="23" fill={F1}/>
      <rect x="17" y="163" width="121" height="84" fill={F1}/>

      {/* ── inner wall 3D faces ── */}
      <polygon points="12,69 128,69 125,65 9,65"         fill={WT}/>  {/* h-wall 1 top */}
      <polygon points="12,146 148,146 145,142 9,142"      fill={WT}/>  {/* h-wall 2 top */}
      <polygon points="12,115 62,115 59,111 9,111"        fill={WT}/>  {/* sub h-wall mid-left */}
      <polygon points="104,114 128,114 125,110 101,110"   fill={WT}/>  {/* sub h-wall mid-right */}
      <polygon points="62,69 62,159 59,155 59,65"         fill={WT}/>  {/* v-wall left (lit) */}
      <polygon points="69,69 69,159 72,155 72,65"         fill={WS}/>  {/* v-wall right (shadow) */}
      <polygon points="104,82 104,146 101,142 101,78"     fill={WT}/>  {/* sub v-wall left (lit) */}
      <polygon points="109,82 109,146 112,142 112,78"     fill={WS}/>  {/* sub v-wall right (shadow) */}

      {/* ── inner wall bodies ── */}
      <rect x="12"  y="69"  width="116" height="13" fill={WB}/>
      <rect x="12"  y="146" width="136" height="13" fill={WB}/>
      <rect x="62"  y="69"  width="7"   height="90" fill={WB}/>
      <rect x="12"  y="115" width="50"  height="5"  fill={WB}/>
      <rect x="104" y="82"  width="5"   height="64" fill={WB}/>

      {/* ── edge highlight lines ── */}
      <line x1="12"  y1="69"  x2="128" y2="69"  stroke={WE} strokeWidth="1.4"/>
      <line x1="12"  y1="146" x2="148" y2="146" stroke={WE} strokeWidth="1.4"/>
      <line x1="62"  y1="69"  x2="62"  y2="159" stroke={WE} strokeWidth="1.1"/>
      <line x1="12"  y1="115" x2="62"  y2="115" stroke={WE} strokeWidth="0.9"/>
      <line x1="104" y1="82"  x2="104" y2="146" stroke={WE} strokeWidth="0.9"/>
      <line x1="104" y1="114" x2="128" y2="114" stroke={WE} strokeWidth="0.8"/>
      <line x1="128" y1="82"  x2="148" y2="82"  stroke={WE} strokeWidth="1.1"/>
      <line x1="128" y1="109" x2="148" y2="109" stroke={WE} strokeWidth="1.0"/>
      <line x1="128" y1="82"  x2="128" y2="109" stroke={WE} strokeWidth="1.0"/>
      <path d="M 12,16 L 148,16 L 148,82 L 128,82 L 128,109 L 148,109 L 148,252 L 12,252 Z"
        fill="none" stroke={WE} strokeWidth="1.5"/>

      {/* ── corridor path to safe zone ── */}
      <path d="M 87,230 L 87,82 C 83,69 72,57 57,45"
        fill="none" stroke={GRN} strokeWidth="2.8" strokeDasharray="7 5" opacity="0.95"/>

      {/* ── shield ── */}
      <path d="M57 28 C61 28 70 31 70 35 L70 43 C70 50 64 54 57 56 C50 54 44 50 44 43 L44 35 C44 31 53 28 57 28 Z"
        fill={GRN} fillOpacity="0.42" stroke={GRN} strokeWidth="2.4" strokeLinejoin="round"/>
      <path d="M51 43 L55 48 L64 37"
        fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>

      {/* ── entry dot (pulsing tracker) ── */}
      <circle cx="87" cy="230" r="6" fill={BLU}>
        <animate attributeName="r"            values="6;17;6"       dur="2s" repeatCount="indefinite"/>
        <animate attributeName="fill-opacity" values="0.45;0;0.45"  dur="2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="87" cy="230" r="6" fill={BLU}>
        <animate attributeName="r"            values="6;17;6"       dur="2s" begin="0.75s" repeatCount="indefinite"/>
        <animate attributeName="fill-opacity" values="0.45;0;0.45"  dur="2s" begin="0.75s" repeatCount="indefinite"/>
      </circle>
      <circle cx="87" cy="230" r="5.5" fill={BLU}>
        <animate attributeName="fill-opacity" values="0.9;0.55;0.9" dur="2s" repeatCount="indefinite"/>
      </circle>
      <circle cx="87" cy="230" r="3" fill="white"/>
    </svg>
  )
}

/* ─── nav icon SVGs ───────────────────────────────────── */
const ICONS = {
  incident: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  map:      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>,
  person:   <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  leaf:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 20A7 7 0 014.5 8.6C7.4 4.7 10.8 3 14.5 3a8 8 0 018 8c0 5-4 9-9 9"/><path d="M11 20l-2-4"/></svg>,
  key:      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"/></svg>,
  users:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
  clock:    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  info:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>,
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

/* ─── main component ──────────────────────────────────── */
export default function EICDashboard() {
  const [elapsed, setElapsed] = useState(134)
  const [collapsed, setCollapsed] = useState(true)
  const collapseTimer = useRef(null)
  const [showModal, setShowModal] = useState(false)
  const { w } = useWindowSize()
  /* xl ≥1280 | lg 1024-1279 | md 768-1023 | sm 480-767 | xs <480 */
  const bp        = w >= 1280 ? 'xl' : w >= 1024 ? 'lg' : w >= 768 ? 'md' : w >= 480 ? 'sm' : 'xs'
  const isDesktop = w >= 1024   // lg + xl  → 3-column fixed layout
  const isTablet  = w >= 768 && w < 1024  // md → 3-col compact
  const isMobile  = w < 768    // sm + xs  → stacked, scrollable
  /* header scale factor: xl=1 lg=0.88 md=0.72 sm=0.58 xs=0.5 */
  const hS = w >= 1280 ? 1 : w >= 1024 ? 0.88 : w >= 768 ? 0.72 : w >= 480 ? 0.58 : 0.5
  const hs = v => Math.round(v * hS)

  useEffect(() => {
    const id = setInterval(() => setElapsed(t => t + 1), 1000)
    return () => {
      clearInterval(id)
      if (collapseTimer.current) clearTimeout(collapseTimer.current)
    }
  }, [])

  const fmt = s =>
    `${String(Math.floor(s / 60)).padStart(2,'0')}:${String(s % 60).padStart(2,'0')}`

  /* ── shared micro-components ── */
  const PanelHeader = ({ icon, title, right, titleStyle={}, iconStyle={} }) => (
    <div style={{
      padding:'7px 12px', borderBottom:`1px solid ${BDR}`,
      background:PNL2, display:'flex', alignItems:'center', justifyContent:'space-between',
      flexShrink:0,
    }}>
      <div style={{ display:'flex', alignItems:'center', gap:'7px' }}>
        <span style={{ color:MUT2, ...iconStyle }}>{icon}</span>
        <span style={{ fontSize:'11px', fontWeight:700, color:MUT, letterSpacing:'0.08em', textTransform:'uppercase', ...titleStyle }}>{title}</span>
      </div>
      {right}
    </div>
  )

  const Panel = ({ icon, title, right, children, style={}, bodyStyle={}, titleStyle={}, iconStyle={} }) => (
    <div style={{ background:PNL, border:`1px solid ${BDR}`, borderRadius:'8px', overflow:'hidden', ...style }}>
      <PanelHeader icon={icon} title={title} right={right} titleStyle={titleStyle} iconStyle={iconStyle}/>
      <div style={{ padding:'10px', ...bodyStyle }}>{children}</div>
    </div>
  )

  const Chip = ({ label, color, small=false }) => (
    <span style={{
      background:color+'22', border:`1px solid ${color}55`,
      color, borderRadius:'3px', padding: small ? '1px 6px':'2px 8px',
      fontSize: small ? '10px':'11px', fontWeight:700, letterSpacing:'0.04em',
    }}>{label}</span>
  )

  const Row = ({ icon, label, value, color }) => (
    <div style={{
      display:'flex', alignItems:'center', gap:'10px',
      padding:'6px 8px', borderBottom:`1px solid ${BDR}22`,
    }}>
      <span style={{ color:MUT, flexShrink:0, opacity:0.7 }}>{icon}</span>
      <span style={{ flex:1, fontSize:'12px', color:MUT }}>{label}</span>
      <span style={{ fontSize:'12px', fontWeight:600, color }}>{value}</span>
    </div>
  )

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
      background:BG, color:TXT,
      display:'flex', flexDirection:'column', fontSize:'12px',
      overflow: isMobile ? 'auto' : 'hidden',
    }}>

      {/* ════════════════ TOP HEADER ════════════════ */}
      {/* xl: single row. lg/md/sm/xs: row-1=logo+alert, row-2=stats */}
      <header style={{
        background: '#0c1525',
        borderBottom: `1px solid ${BDR}`,
        flexShrink: 0,
        overflow: 'hidden',
      }}>

        {/* ── Row 1: Logo + Alert (Stats also here on xl) ── */}
        <div style={{ display: 'flex', alignItems: 'stretch', height: `${hs(84)}px` }}>

          {/* Betti Logo */}
          <div style={{
            padding: `0 ${hs(20)}px`,
            display: 'flex', alignItems: 'center', gap: `${hs(12)}px`,
            borderRight: `1px solid ${BDR}`,
            background: '#0c1525',
            flexShrink: 0,
          }}>
            <div style={{ position: 'relative', flexShrink: 0 }}>
              <img src="/images/betti-logo.png" alt="Betti"
                style={{ width: `${hs(52)}px`, height: `${hs(52)}px`, objectFit: 'contain', display: 'block' }}/>
              <div style={{
                position: 'absolute', bottom: 1, right: 1,
                width: `${hs(9)}px`, height: `${hs(9)}px`, borderRadius: '50%',
                background: GRN, boxShadow: `0 0 ${hs(6)}px ${GRN}`,
                border: '1.5px solid #0c1525',
              }}/>
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '1px', lineHeight: 1 }}>
                <span style={{ fontSize: `${hs(22)}px`, fontWeight: 900, color: '#ffffff', letterSpacing: '-0.01em' }}>Betti</span>
                <span style={{ fontSize: `${hs(9)}px`, color: MUT, alignSelf: 'flex-start', marginTop: `${hs(4)}px` }}>™</span>
              </div>
              <div style={{ fontSize: `${hs(15)}px`, fontWeight: 800, color: '#e05535', letterSpacing: '0.06em', lineHeight: 1, marginTop: `${hs(1)}px` }}>EIC</div>
              {bp === 'xl' && <div style={{ fontSize: '9px', color: MUT, marginTop: '3px', letterSpacing: '0.04em', whiteSpace: 'nowrap' }}>Emergency Intelligence Console</div>}
            </div>
          </div>

          {/* Alert Section */}
          <div style={{
            flex: 1,
            padding: `0 ${hs(22)}px`,
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: `${hs(18)}px`,
            borderRight: bp === 'xl' ? `1px solid ${BDR}` : 'none',
            minWidth: 0, overflow: 'hidden',
          }}>
            <svg width={hs(50)} height={hs(56)} viewBox="0 0 52 58" fill="none" style={{ flexShrink: 0 }}>
              <path d="M26 3 L48 13 L48 31 C48 44 38 54 26 57 C14 54 4 44 4 31 L4 13 Z"
                fill="#c0392b" stroke="#e05535" strokeWidth="1.5" strokeLinejoin="round"/>
              <text x="26" y="41" textAnchor="middle" fill="#ffffff" fontSize="28" fontWeight="900" fontFamily="sans-serif">!</text>
            </svg>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: `${hs(13)}px`, fontWeight: 800, color: '#e05535', letterSpacing: '0.07em', marginBottom: `${hs(3)}px`, whiteSpace: 'nowrap' }}>
                VERIFIED EMERGENCY EVENT
              </div>
              <div style={{ fontSize: `${hs(17)}px`, fontWeight: 700, color: '#ffffff', lineHeight: 1.2, marginBottom: `${hs(4)}px`, whiteSpace: 'nowrap' }}>
                Fall Detected &nbsp;&bull;&nbsp; Unresponsive Occupant
              </div>
              <div style={{ fontSize: `${hs(11)}px`, color: MUT, whiteSpace: 'nowrap' }}>
                Incident ID: 25-03-16-1027 &nbsp;&bull;&nbsp; Verified at 10:27:43 AM
              </div>
            </div>
          </div>

          {/* Stats — only in row 1 on xl */}
          {bp === 'xl' && <>

            {/* ESCALATION LEVEL */}
            <div style={{
              padding: '0 22px',
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
              background: '#1e0909',
              minWidth: '148px', flexShrink: 0,
            }}>
              <div style={{ fontSize: '10px', color: '#c06050', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                ESCALATION LEVEL
              </div>
              <div style={{ fontSize: '30px', fontWeight: 900, color: '#e05535', lineHeight: 1, letterSpacing: '0.02em' }}>
                TIER 4
              </div>
              <div style={{ fontSize: '11px', fontWeight: 700, color: '#e05535', letterSpacing: '0.1em', marginTop: '3px' }}>
                PRIORITY
              </div>
            </div>

            {/* TIME SINCE VERIFICATION */}
            <div style={{
              padding: '0 22px',
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
              minWidth: '170px', flexShrink: 0,
            }}>
              <div style={{ fontSize: '10px', color: MUT, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                TIME SINCE VERIFICATION
              </div>
              <div style={{ fontSize: '38px', fontWeight: 300, color: '#ffffff', lineHeight: 1, fontVariantNumeric: 'tabular-nums', letterSpacing: '0.02em' }}>
                {fmt(elapsed)}
              </div>
              <div style={{ fontSize: '10px', color: MUT, marginTop: '3px' }}>
                hh:mm:ss
              </div>
            </div>

            {/* OCCUPANCY */}
            <div style={{
              padding: '0 22px',
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
              minWidth: '118px', flexShrink: 0,
            }}>
              <div style={{ fontSize: '10px', color: MUT, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
                OCCUPANCY
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="26" height="30" viewBox="0 0 26 30" fill="none">
                  <circle cx="13" cy="8" r="6" fill="#4a6080"/>
                  <path d="M2 28 C2 20 6 16 13 16 C20 16 24 20 24 28" fill="#4a6080"/>
                </svg>
                <div>
                  <div style={{ fontSize: '26px', fontWeight: 700, color: '#ffffff', lineHeight: 1 }}>1</div>
                  <div style={{ fontSize: '10px', color: MUT, marginTop: '2px' }}>Occupant</div>
                </div>
              </div>
            </div>

            {/* LOCATION */}
            <div style={{
              padding: '0 22px',
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
              minWidth: '155px', flexShrink: 0,
            }}>
              <div style={{ fontSize: '10px', color: MUT, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
                LOCATION
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <svg width="22" height="28" viewBox="0 0 22 28" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M11 1C6.58 1 3 4.58 3 9C3 15.5 11 27 11 27C11 27 19 15.5 19 9C19 4.58 15.42 1 11 1Z" fill="#3b82f6"/>
                  <circle cx="11" cy="9" r="3.5" fill="white"/>
                </svg>
                <div>
                  <div style={{ fontSize: '20px', fontWeight: 700, color: '#ffffff', lineHeight: 1 }}>Unit 1207</div>
                  <div style={{ fontSize: '10px', color: MUT, marginTop: '3px' }}>Ocean View Suite</div>
                </div>
              </div>
            </div>

            {/* CONNECTED TO / UNIT STATUS */}
            <div style={{ display: 'flex', flexDirection: 'column', minWidth: '220px', flexShrink: 0 }}>
              <div style={{
                flex: 1, padding: '0 20px',
                display: 'flex', flexDirection: 'column', justifyContent: 'center',
                borderBottom: `1px solid ${BDR}`,
              }}>
                <div style={{ fontSize: '10px', color: MUT, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>
                  CONNECTED TO
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
                  <svg width="16" height="13" viewBox="0 0 16 13">
                    <rect x="0"  y="9"  width="3" height="4" rx="0.5" fill="#ffffff"/>
                    <rect x="4"  y="6"  width="3" height="7" rx="0.5" fill="#ffffff"/>
                    <rect x="8"  y="3"  width="3" height="10" rx="0.5" fill="#ffffff"/>
                    <rect x="12" y="0"  width="3" height="13" rx="0.5" fill="#ffffff"/>
                  </svg>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>City EMS Dispatch</span>
                </div>
              </div>
              <div style={{
                flex: 1, padding: '0 20px',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              }}>
                <div>
                  <div style={{ fontSize: '10px', color: MUT, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '3px' }}>
                    UNIT STATUS
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: GRN, boxShadow: `0 0 6px ${GRN}` }}/>
                    <span style={{ fontSize: '13px', fontWeight: 600, color: '#ffffff' }}>Online</span>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '11px', color: MUT, marginBottom: '2px' }}>Mar 16, 2026</div>
                  <div style={{ fontSize: '11px', color: MUT }}>10:29:57 AM</div>
                </div>
              </div>
            </div>

          </>}
        </div>

        {/* ── Row 2: Stats bar (lg / md / sm / xs — evenly distributed) ── */}
        {bp !== 'xl' && (
          <div style={{
            display: 'flex', alignItems: 'stretch',
            height: `${hs(84)}px`,
            borderTop: `1px solid ${BDR}`,
          }}>

            {/* ESCALATION */}
            <div style={{
              flex: 1, padding: `0 ${hs(14)}px`,
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
              background: '#1e0909',
            }}>
              <div style={{ fontSize: `${hs(9)}px`, color: '#c06050', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: `${hs(3)}px` }}>
                ESCALATION
              </div>
              <div style={{ fontSize: `${hs(22)}px`, fontWeight: 900, color: '#e05535', lineHeight: 1 }}>TIER 4</div>
              <div style={{ fontSize: `${hs(9)}px`, fontWeight: 700, color: '#e05535', letterSpacing: '0.1em', marginTop: `${hs(2)}px` }}>PRIORITY</div>
            </div>

            {/* TIME */}
            <div style={{
              flex: 1, padding: `0 ${hs(14)}px`,
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
            }}>
              <div style={{ fontSize: `${hs(9)}px`, color: MUT, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: `${hs(3)}px` }}>
                TIME
              </div>
              <div style={{ fontSize: `${hs(26)}px`, fontWeight: 300, color: '#ffffff', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
                {fmt(elapsed)}
              </div>
              <div style={{ fontSize: `${hs(9)}px`, color: MUT, marginTop: `${hs(2)}px` }}>elapsed</div>
            </div>

            {/* OCCUPANCY */}
            <div style={{
              flex: 1, padding: `0 ${hs(14)}px`,
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
            }}>
              <div style={{ fontSize: `${hs(9)}px`, color: MUT, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: `${hs(4)}px` }}>
                OCCUPANCY
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: `${hs(6)}px` }}>
                <svg width={hs(18)} height={hs(20)} viewBox="0 0 26 30" fill="none">
                  <circle cx="13" cy="8" r="6" fill="#4a6080"/>
                  <path d="M2 28 C2 20 6 16 13 16 C20 16 24 20 24 28" fill="#4a6080"/>
                </svg>
                <div style={{ fontSize: `${hs(20)}px`, fontWeight: 700, color: '#ffffff', lineHeight: 1 }}>1</div>
              </div>
            </div>

            {/* LOCATION */}
            <div style={{
              flex: 1, padding: `0 ${hs(14)}px`,
              display: 'flex', flexDirection: 'column', justifyContent: 'center',
              borderRight: `1px solid ${BDR}`,
            }}>
              <div style={{ fontSize: `${hs(9)}px`, color: MUT, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: `${hs(4)}px` }}>
                LOCATION
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: `${hs(6)}px` }}>
                <svg width={hs(14)} height={hs(17)} viewBox="0 0 22 28" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M11 1C6.58 1 3 4.58 3 9C3 15.5 11 27 11 27C11 27 19 15.5 19 9C19 4.58 15.42 1 11 1Z" fill="#3b82f6"/>
                  <circle cx="11" cy="9" r="3.5" fill="white"/>
                </svg>
                <div style={{ fontSize: `${hs(14)}px`, fontWeight: 700, color: '#ffffff', lineHeight: 1, whiteSpace: 'nowrap' }}>Unit 1207</div>
              </div>
            </div>

            {/* CONNECTED / STATUS */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
              <div style={{
                flex: 1, padding: `0 ${hs(14)}px`,
                display: 'flex', flexDirection: 'column', justifyContent: 'center',
                borderBottom: `1px solid ${BDR}`,
              }}>
                <div style={{ fontSize: `${hs(9)}px`, color: MUT, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: `${hs(2)}px` }}>
                  CONNECTED
                </div>
                <span style={{ fontSize: `${hs(11)}px`, fontWeight: 600, color: '#ffffff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>City EMS</span>
              </div>
              <div style={{
                flex: 1, padding: `0 ${hs(14)}px`,
                display: 'flex', alignItems: 'center', gap: `${hs(5)}px`,
              }}>
                <div style={{ width: `${hs(7)}px`, height: `${hs(7)}px`, borderRadius: '50%', background: GRN, boxShadow: `0 0 4px ${GRN}`, flexShrink: 0 }}/>
                <span style={{ fontSize: `${hs(11)}px`, fontWeight: 600, color: '#ffffff' }}>Online</span>
              </div>
            </div>

          </div>
        )}

      </header>

      {/* ════════════════ BODY ════════════════ */}
      <div style={{ flex: isMobile ? 'none' : 1, display:'flex', overflow: isMobile ? 'visible' : 'hidden' }}>

        {/* ── SIDEBAR ── */}
        <aside
          onMouseEnter={() => { if (collapseTimer.current) clearTimeout(collapseTimer.current) }}
          onMouseLeave={() => { collapseTimer.current = setTimeout(() => setCollapsed(true), 1000) }}
          style={{
            width: isMobile ? 0 : collapsed ? '56px' : '192px',
            flexShrink: 0,
            background: '#0b1117',
            borderRight: `1px solid ${BDR}`,
            display: isMobile ? 'none' : 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            transition: 'width 0.25s ease',
          }}>

          {/* ── Nav items ── */}
          <nav style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', padding: '8px 0' }}>
            {[
              { label: 'Incident Overview',    active: true, icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <line x1="10" y1="9" x2="8" y2="9"/>
                </svg> },
              { label: 'Floor Plan & Location', icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/>
                  <line x1="8" y1="2" x2="8" y2="18"/>
                  <line x1="16" y1="6" x2="16" y2="22"/>
                </svg> },
              { label: 'Occupant Status', icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
                  <circle cx="12" cy="7" r="4"/>
                </svg> },
              { label: 'Environmental Safety', icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 00-3-3.87"/>
                  <path d="M16 3.13a4 4 0 010 7.75"/>
                </svg> },
              { label: 'Entry & Access', icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="9" cy="7" r="4"/>
                  <path d="M3 21v-2a4 4 0 014-4h3"/>
                  <circle cx="19" cy="17" r="2"/>
                  <path d="M19 15v-1m0 5v1m-2-2h-1m5 0h1m-4.12-2.88-.71.71m3.54 3.54-.71.71M14.88 19.88l-.71-.71m3.54-3.54-.71-.71"/>
                </svg> },
              { label: 'Responder Actions', icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
                  <circle cx="9" cy="7" r="4"/>
                  <line x1="19" y1="8" x2="23" y2="8"/>
                  <line x1="21" y1="6" x2="21" y2="10"/>
                </svg> },
              { label: 'Incident Timeline', icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="10"/>
                  <polyline points="12 6 12 12 16 14"/>
                </svg> },
              { label: 'Unit Information', icon:
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                </svg> },
            ].map(n => (
              <div
                key={n.label}
                title={collapsed ? n.label : undefined}
                style={{
                  margin: '2px 8px',
                  padding: collapsed ? '11px 0' : '11px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: collapsed ? 'center' : 'flex-start',
                  gap: '12px',
                  borderRadius: '8px',
                  background: n.active ? '#2d0f0f' : 'transparent',
                  cursor: 'pointer',
                  color: n.active ? '#e05555' : '#7a8fa8',
                  fontSize: '13px',
                  fontWeight: n.active ? 600 : 400,
                  transition: 'background 0.15s, color 0.15s',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                }}
                onClick={() => { if (collapseTimer.current) clearTimeout(collapseTimer.current); setCollapsed(false) }}
                onMouseEnter={e => { if (!n.active) { e.currentTarget.style.background = '#151f2e'; e.currentTarget.style.color = '#a0b4c8' } }}
                onMouseLeave={e => { if (!n.active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#7a8fa8' } }}
              >
                <span style={{ flexShrink: 0 }}>{n.icon}</span>
                {!collapsed && <span>{n.label}</span>}
              </div>
            ))}
          </nav>

          {/* ── Responder Profile ── */}
          <div style={{ borderTop: `1px solid ${BDR}`, padding: collapsed ? '14px 0' : '14px 14px' }}>
            {!collapsed && (
              <div style={{ fontSize: '9px', color: '#4a6070', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '12px', fontWeight: 700 }}>
                RESPONDER PROFILE
              </div>
            )}
            <div style={{ display: 'flex', alignItems: 'center', gap: collapsed ? 0 : '10px', justifyContent: collapsed ? 'center' : 'flex-start', marginBottom: collapsed ? 0 : '8px' }}>
              {/* Star of Life */}
              <svg width="38" height="38" viewBox="0 0 40 40" style={{ flexShrink: 0 }}>
                <rect x="17" y="2"  width="6" height="36" rx="3" fill="#3b82f6"/>
                <rect x="17" y="2"  width="6" height="36" rx="3" fill="#3b82f6" transform="rotate(60 20 20)"/>
                <rect x="17" y="2"  width="6" height="36" rx="3" fill="#3b82f6" transform="rotate(-60 20 20)"/>
                <line x1="20" y1="10" x2="20" y2="30" stroke="white" strokeWidth="1.6"/>
                <path d="M18 14 Q24 17.5 18 21 Q24 24.5 18 28" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="18" cy="12" r="2.2" fill="white"/>
              </svg>
              {!collapsed && (
                <span style={{ fontSize: '15px', fontWeight: 700, color: TXT, letterSpacing: '0.04em' }}>EMS</span>
              )}
            </div>
            {!collapsed && (
              <>
                <div style={{ fontSize: '13px', fontWeight: 700, color: TXT, marginBottom: '2px' }}>Alex Johnson</div>
                <div style={{ fontSize: '12px', color: MUT, marginBottom: '10px' }}>Paramedic</div>
                <div style={{
                  display: 'inline-block', padding: '4px 12px',
                  background: '#131c28', border: `1px solid ${BDR2}`,
                  borderRadius: '5px', fontSize: '11px', fontWeight: 700,
                  color: TXT, letterSpacing: '0.08em',
                }}>UNIT E-12</div>
              </>
            )}
          </div>

          {/* ── END INCIDENT button ── */}
          <button style={{
            margin: collapsed ? '8px 8px 10px' : '6px 12px 12px',
            padding: collapsed ? '10px 0' : '10px',
            background: '#2d0f0f',
            border: `1px solid #5a1a1a`,
            color: '#e05555',
            borderRadius: '7px',
            cursor: 'pointer',
            fontSize: collapsed ? '10px' : '12px',
            fontWeight: 700,
            letterSpacing: '0.06em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px',
            transition: 'background 0.15s',
            flexShrink: 0,
          }}
            onMouseEnter={e => e.currentTarget.style.background = '#3d1212'}
            onMouseLeave={e => e.currentTarget.style.background = '#2d0f0f'}
          >
            {collapsed
              ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              : 'END INCIDENT'
            }
          </button>
        </aside>

        {/* ── THREE CONTENT COLUMNS ── */}
        <div style={{ flex:1, display:'flex', gap:'8px', padding:'8px', overflow: isMobile ? 'visible' : 'hidden', minHeight: isMobile ? 'unset' : 0, flexDirection: isMobile ? 'column' : 'row' }}>

          {/* ═══ LEFT + CENTER WRAPPER ═══ */}
          <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'8px', minHeight: isMobile ? 'unset' : 0, minWidth:0, overflow: isMobile ? 'visible' : 'hidden' }}>

            {/* ── TOP ROW ── */}
            <div style={{ flex: isDesktop ? 1 : 'none', display:'flex', gap:'8px', minHeight: isDesktop ? 0 : 'unset', flexDirection: isDesktop ? 'row' : 'column' }}>

              {/* ═══ LEFT COLUMN ═══ */}
              <div style={{ width: isDesktop ? (bp === 'lg' ? '240px' : '268px') : '100%', flexShrink: isDesktop ? 0 : 1, display:'flex', flexDirection:'column', gap:'8px', overflow: isDesktop ? 'hidden' : 'visible', minHeight: isDesktop ? 0 : 'unset' }}>

            {/* OCCUPANT RESPONSE STATE */}
            <div style={{ background:PNL, border:`1px solid ${BDR}`, borderRadius:'8px', overflow:'hidden', flex: isDesktop ? 1 : 'none', display:'flex', flexDirection:'column', minHeight: isDesktop ? 0 : '380px' }}>
              {/* Header */}
              <div style={{ padding:'7px 12px', borderBottom:`1px solid ${BDR}`, background:PNL2, display:'flex', alignItems:'center', gap:'7px' }}>
                {/* hub/nodes icon */}
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#e2e8f0" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="3"/>
                  <circle cx="12" cy="3"  r="2"/><line x1="12" y1="5"  x2="12" y2="9"/>
                  <circle cx="20" cy="7"  r="2"/><line x1="18.5" y1="8.5" x2="14.5" y2="10.5"/>
                  <circle cx="20" cy="17" r="2"/><line x1="18.5" y1="15.5" x2="14.5" y2="13.5"/>
                  <circle cx="12" cy="21" r="2"/><line x1="12" y1="19" x2="12" y2="15"/>
                  <circle cx="4"  cy="17" r="2"/><line x1="5.5" y1="15.5" x2="9.5" y2="13.5"/>
                  <circle cx="4"  cy="7"  r="2"/><line x1="5.5" y1="8.5" x2="9.5" y2="10.5"/>
                </svg>
                <span style={{ fontSize:'15px', fontWeight:800, color:TXT, letterSpacing:'0.12em', textTransform:'uppercase' }}>Occupant Response State</span>
              </div>

              {/* Rows — each its own card */}
              <div style={{ padding:'8px', display:'flex', flexDirection:'column', gap:'5px', flex:1, minHeight:0 }}>

                {/* Movement — red walking person + impact sparks */}
                <div style={{ background:'#0d1624', border:`1px solid ${BDR}`, borderRadius:'10px', padding:'6px 10px', display:'flex', alignItems:'center', gap:'10px', flex:1, minHeight:0 }}>
                  <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    <circle cx="26" cy="6" r="4.5" fill={RED}/>
                    {/* torso leaning forward */}
                    <line x1="26" y1="10.5" x2="23" y2="19" stroke={RED} strokeWidth="2.8" strokeLinecap="round"/>
                    {/* left leg forward */}
                    <line x1="23" y1="19" x2="18" y2="29" stroke={RED} strokeWidth="2.8" strokeLinecap="round"/>
                    {/* right leg back */}
                    <line x1="23" y1="19" x2="30" y2="28" stroke={RED} strokeWidth="2.8" strokeLinecap="round"/>
                    {/* left arm forward-down */}
                    <line x1="24" y1="14" x2="17" y2="19" stroke={RED} strokeWidth="2.2" strokeLinecap="round"/>
                    {/* right arm back-up */}
                    <line x1="24" y1="14" x2="31" y2="12" stroke={RED} strokeWidth="2.2" strokeLinecap="round"/>
                    {/* impact sparks bottom-left */}
                    <line x1="5"  y1="33" x2="10" y2="30" stroke={RED} strokeWidth="2"   strokeLinecap="round"/>
                    <line x1="4"  y1="37" x2="9"  y2="34" stroke={RED} strokeWidth="1.8" strokeLinecap="round"/>
                    <line x1="9"  y1="29" x2="13" y2="27" stroke={RED} strokeWidth="1.6" strokeLinecap="round"/>
                  </svg>
                  <div>
                    <div style={{ fontSize:'12px', fontWeight:600, color:TXT, marginBottom:'1px' }}>Movement</div>
                    <div style={{ fontSize:'12px', fontWeight:700, color:RED }}>None Detected</div>
                  </div>
                </div>

                {/* Breathing Motion — green lungs with bronchi */}
                <div style={{ background:'#0d1624', border:`1px solid ${BDR}`, borderRadius:'10px', padding:'6px 10px', display:'flex', alignItems:'center', gap:'10px', flex:1, minHeight:0 }}>
                  <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    {/* trachea */}
                    <line x1="20" y1="5" x2="20" y2="14" stroke={GRN} strokeWidth="2.5" strokeLinecap="round"/>
                    {/* left bronchus */}
                    <path d="M20 14 C16 14 13 15 13 18" stroke={GRN} strokeWidth="2.2" strokeLinecap="round" fill="none"/>
                    {/* right bronchus */}
                    <path d="M20 14 C24 14 27 15 27 18" stroke={GRN} strokeWidth="2.2" strokeLinecap="round" fill="none"/>
                    {/* left lobe */}
                    <path d="M13 18 C9 18 6 21 6 25 C6 30 9 35 13 35 C16 35 17 32 17 28 L17 18 Z"
                      fill={GRN+'33'} stroke={GRN} strokeWidth="2" strokeLinejoin="round"/>
                    {/* right lobe */}
                    <path d="M27 18 C31 18 34 21 34 25 C34 30 31 35 27 35 C24 35 23 32 23 28 L23 18 Z"
                      fill={GRN+'33'} stroke={GRN} strokeWidth="2" strokeLinejoin="round"/>
                    {/* inner airway details — left */}
                    <path d="M13 22 C11 23 10 26 11 29" stroke={GRN} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.7"/>
                    {/* inner airway details — right */}
                    <path d="M27 22 C29 23 30 26 29 29" stroke={GRN} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity="0.7"/>
                  </svg>
                  <div>
                    <div style={{ fontSize:'12px', fontWeight:600, color:TXT, marginBottom:'1px' }}>Breathing Motion</div>
                    <div style={{ fontSize:'12px', fontWeight:700, color:GRN }}>Detected</div>
                  </div>
                </div>

                {/* Verbal Response — muted speaker with diagonal slash */}
                <div style={{ background:'#0d1624', border:`1px solid ${BDR}`, borderRadius:'10px', padding:'6px 10px', display:'flex', alignItems:'center', gap:'10px', flex:1, minHeight:0 }}>
                  <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    {/* speaker body */}
                    <path d="M5 14 L5 26 L12 26 L21 33 L21 7 L12 14 Z"
                      fill={RED+'2a'} stroke={RED} strokeWidth="2" strokeLinejoin="round"/>
                    {/* sound wave — inner arc */}
                    <path d="M25 14 C28 17 28 23 25 26" stroke={RED} strokeWidth="2" strokeLinecap="round" fill="none"/>
                    {/* sound wave — outer arc */}
                    <path d="M29 10 C34 15 34 25 29 30" stroke={RED} strokeWidth="2" strokeLinecap="round" fill="none"/>
                    {/* diagonal mute slash */}
                    <line x1="4" y1="36" x2="36" y2="4" stroke={RED} strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                  <div>
                    <div style={{ fontSize:'12px', fontWeight:600, color:TXT, marginBottom:'1px' }}>Verbal Response</div>
                    <div style={{ fontSize:'12px', fontWeight:700, color:RED }}>None</div>
                  </div>
                </div>

                {/* Recovery Attempt — circular sync arrows */}
                <div style={{ background:'#0d1624', border:`1px solid ${BDR}`, borderRadius:'10px', padding:'6px 10px', display:'flex', alignItems:'center', gap:'10px', flex:1, minHeight:0 }}>
                  <svg width="28" height="28" viewBox="0 0 40 40" fill="none" stroke="#8899aa" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    {/* top arc — left-to-right */}
                    <path d="M8 20 A12 12 0 0 1 32 20" fill="none"/>
                    {/* arrowhead at right end */}
                    <polyline points="32,14 32,20 26,20"/>
                    {/* bottom arc — right-to-left */}
                    <path d="M32 20 A12 12 0 0 1 8 20" fill="none"/>
                    {/* arrowhead at left end */}
                    <polyline points="8,26 8,20 14,20"/>
                  </svg>
                  <div>
                    <div style={{ fontSize:'12px', fontWeight:600, color:TXT, marginBottom:'1px' }}>Recovery Attempt</div>
                    <div style={{ fontSize:'12px', fontWeight:700, color:RED }}>None Detected</div>
                  </div>
                </div>

                {/* Position — orange person lying on side */}
                <div style={{ background:'#0d1624', border:`1px solid ${BDR}`, borderRadius:'10px', padding:'6px 10px', display:'flex', alignItems:'center', gap:'10px', flex:1, minHeight:0 }}>
                  <svg width="28" height="28" viewBox="0 0 40 40" fill="none">
                    {/* head */}
                    <circle cx="7" cy="16" r="5" fill={ORG}/>
                    {/* torso horizontal */}
                    <line x1="12" y1="18" x2="30" y2="22" stroke={ORG} strokeWidth="3" strokeLinecap="round"/>
                    {/* upper legs */}
                    <line x1="30" y1="22" x2="34" y2="30" stroke={ORG} strokeWidth="3" strokeLinecap="round"/>
                    {/* lower legs / feet — bent knee */}
                    <line x1="26" y1="23" x2="30" y2="31" stroke={ORG} strokeWidth="3" strokeLinecap="round"/>
                    {/* arm resting forward */}
                    <line x1="18" y1="19" x2="16" y2="27" stroke={ORG} strokeWidth="2.2" strokeLinecap="round"/>
                    {/* floor line */}
                    <line x1="2" y1="34" x2="38" y2="34" stroke={ORG} strokeWidth="1.5" strokeLinecap="round" opacity="0.45"/>
                  </svg>
                  <div>
                    <div style={{ fontSize:'12px', fontWeight:600, color:TXT, marginBottom:'1px' }}>Position</div>
                    <div style={{ fontSize:'12px', fontWeight:700, color:ORG }}>On Floor – Side</div>
                  </div>
                </div>

                {/* Time Since Activity — analog clock */}
                <div style={{ background:'#0d1624', border:`1px solid ${BDR}`, borderRadius:'10px', padding:'6px 10px', display:'flex', alignItems:'center', gap:'10px', flex:1, minHeight:0 }}>
                  <svg width="28" height="28" viewBox="0 0 40 40" fill="none" strokeLinecap="round">
                    <circle cx="20" cy="20" r="15" stroke="#8899aa" strokeWidth="2.2" fill="none"/>
                    {/* hour hand — pointing ~10 o'clock */}
                    <line x1="20" y1="20" x2="13" y2="11" stroke="#8899aa" strokeWidth="2.8"/>
                    {/* minute hand — pointing ~12 */}
                    <line x1="20" y1="20" x2="20" y2="8"  stroke="#8899aa" strokeWidth="2"/>
                    {/* center dot */}
                    <circle cx="20" cy="20" r="2" fill="#8899aa"/>
                  </svg>
                  <div>
                    <div style={{ fontSize:'12px', fontWeight:600, color:TXT, marginBottom:'1px' }}>Time Since Activity</div>
                    <div style={{ fontSize:'12px', fontWeight:700, color:RED }}>02:13</div>
                  </div>
                </div>

              </div>

              {/* Footer — PROMPTS SENT / ACKNOWLEDGED */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', borderTop:`1px solid ${BDR}` }}>
                <div style={{ background:PNL2, padding:'10px 14px', borderRight:`1px solid ${BDR}` }}>
                  <div style={{ fontSize:'10px', fontWeight:700, color:MUT, letterSpacing:'0.1em', marginBottom:'4px' }}>PROMPTS SENT</div>
                  <div style={{ fontSize:'28px', fontWeight:800, color:TXT, lineHeight:1 }}>2</div>
                  <div style={{ fontSize:'11px', color:MUT, marginTop:'4px' }}>Last: 10:28 AM</div>
                </div>
                <div style={{ background:PNL2, padding:'10px 14px' }}>
                  <div style={{ fontSize:'10px', fontWeight:700, color:MUT, letterSpacing:'0.1em', marginBottom:'4px' }}>ACKNOWLEDGED</div>
                  <div style={{ fontSize:'28px', fontWeight:800, color:RED, lineHeight:1 }}>No</div>
                </div>
              </div>
            </div>

              </div>{/* ═ end LEFT COLUMN ═ */}

              {/* ═══ CENTER COLUMN ═══ */}
              <div style={{ flex:1, display:'flex', flexDirection:'column', gap:'8px', minWidth:0, overflow: isDesktop ? 'hidden' : 'visible', minHeight: isDesktop ? 0 : 'unset' }}>
                <Panel
                  icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/></svg>}
                  title="Location & Trajectory"
                  right={<Chip label="LAST 2 MINUTES" color={BLU} small/>}
                  titleStyle={{ fontSize:'15px', fontWeight:800, color:'#e2e8f0', letterSpacing:'0.12em' }}
                  iconStyle={{ color:'#e2e8f0' }}
                  style={{ flex: isDesktop ? 1 : 'none', display:'flex', flexDirection:'column', minHeight: isDesktop ? 0 : '420px' }}
                  bodyStyle={{ flex:1, display:'flex', flexDirection:'column', minHeight:0, padding:0 }}
                >
                  <div style={{ flex:1, minHeight:0, overflow:'hidden', position:'relative' }}>
                    <FloorPlan3D/>
                  </div>
                  <div style={{
                    display:'flex', gap:'6px', padding:'6px 8px',
                    background:PNL2, borderTop:`1px solid ${BDR}`, flexShrink:0,
                  }}>
                    <div style={{
                      flex:1, display:'flex', alignItems:'center', gap:'12px',
                      background:BG, border:`1px solid ${BDR}`, borderRadius:'4px',
                      padding:'4px 10px', fontSize:'10px', color:MUT,
                    }}>
                      <span>MOUNTING HEIGHT: <b style={{color:TXT}}>6ft AFF</b></span>
                      <span style={{color:BDR2}}>|</span>
                      <span>SENSOR COVERAGE: <b style={{color:GRN}}>Full Room</b>{' '}<span style={{color:GRN, fontSize:'8px'}}>●</span>{' '}<b style={{color:GRN}}>Good</b></span>
                    </div>
                    <div style={{
                      display:'flex', alignItems:'center', gap:'6px',
                      background:BG, border:`1px solid ${BDR}`, borderRadius:'4px',
                      padding:'4px 10px', fontSize:'10px', color:MUT, flexShrink:0,
                    }}>
                      <span>ROOM PACK STATUS</span>
                      <span style={{color:GRN, fontSize:'8px'}}>●</span>
                      <b style={{color:GRN}}>Online</b>
                    </div>
                  </div>
                </Panel>
              </div>{/* ═ end CENTER COLUMN ═ */}

            </div>{/* ── end TOP ROW ── */}

            {/* ── BOTTOM ROW: Occupant Context (40%) + Incident Timeline (60%) ── */}
            <div style={{ display:'flex', gap:'8px', flexShrink: isDesktop ? 0 : 1, flexDirection: isMobile ? 'column' : 'row' }}>

              {/* OCCUPANT CONTEXT — 40% */}
              <Panel icon={
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                  <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
                </svg>
              } title="Occupant Context (Non-Diagnostic)"
                titleStyle={{ fontSize:'15px', fontWeight:800, color:'#e2e8f0', letterSpacing:'0.12em' }}
                iconStyle={{ color:'#e2e8f0' }}
                style={{ flex:2, minWidth: isMobile ? 'unset' : 0 }} bodyStyle={{ padding:'8px' }}>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'6px' }}>
                  {[
                    { bg:ORG+'25', bdr:ORG+'55', label:'Mobility Support',   value:'Likely Needed', color:ORG,
                      icon:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={ORG} strokeWidth="2" strokeLinecap="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l4 2"/></svg> },
                    { bg:GRN+'25', bdr:GRN+'55', label:'Wandering Risk',     value:'Low',           color:GRN,
                      icon:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={GRN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="5" r="2.5"/><path d="M9 21l1-8-2-4h8l-2 4 1 8"/><path d="M7 11l-3 3"/><path d="M17 11l3 3"/></svg> },
                    { bg:GRN+'25', bdr:GRN+'55', label:'Hearing Assistance', value:'Enabled',       color:GRN,
                      icon:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={GRN} strokeWidth="2" strokeLinecap="round"><path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/></svg> },
                    { bg:MUT+'25', bdr:MUT+'55', label:'Service Animal',     value:'None',          color:MUT,
                      icon:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={MUT} strokeWidth="2" strokeLinecap="round"><path d="M10 2c-2 0-4 2-4 5s2 5 4 5 4-2 4-5-2-5-4-5z"/><path d="M4 22c0-3 2-6 6-6"/><path d="M16 14c2 0 5 1 6 4"/><path d="M20 12c1-1 2-3 1-5"/></svg> },
                    { bg:'#1a2a5e', bdr:'#2a3a7e', label:'Night-Time Mode',  value:'Active',        color:BLU,
                      icon:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={BLU} strokeWidth="2" strokeLinecap="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg> },
                    { bg:MUT+'25', bdr:MUT+'55', label:'Multi-Occupant',     value:'No',            color:MUT,
                      icon:<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={MUT} strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg> },
                  ].map(item => (
                    <div key={item.label} style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                      <div style={{ width:'36px', height:'36px', borderRadius:'8px', background:item.bg, border:`1px solid ${item.bdr}`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        {item.icon}
                      </div>
                      <div>
                        <div style={{ fontSize:'10px', color:MUT, marginBottom:'2px', lineHeight:1.2 }}>{item.label}</div>
                        <div style={{ fontSize:'11px', fontWeight:700, color:item.color, lineHeight:1.2 }}>{item.value}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Panel>

              {/* INCIDENT TIMELINE — 60% */}
              <Panel
                icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
                title="Incident Timeline"
                titleStyle={{ fontSize:'15px', fontWeight:800, color:'#e2e8f0', letterSpacing:'0.12em' }}
                iconStyle={{ color:'#e2e8f0' }}
                style={{ flex:3, minWidth: isMobile ? 'unset' : 0 }}
                bodyStyle={{ padding:'8px 10px' }}
              >
                {[
                  { time:'10:25:29 AM', event:'Fall Detected (High Impact)',           color:RED },
                  { time:'10:25:34 AM', event:'No Movement Detected',                 color:ORG },
                  { time:'10:25:39 AM', event:'Breathing Motion Detected',            color:GRN },
                  { time:'10:26:03 AM', event:'Verbal Prompt Sent (No Response)',     color:BLU },
                  { time:'10:26:58 AM', event:'Second Prompt Sent (No Response)',     color:BLU },
                  { time:'10:27:43 AM', event:'Event Verified - Escalated to Tier 4', color:RED },
                ].map((t, i, arr) => (
                  <div key={i} style={{ display:'flex', gap:'10px', alignItems:'stretch' }}>
                    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', flexShrink:0, width:'12px' }}>
                      <div style={{ width:'10px', height:'10px', borderRadius:'50%', background:t.color, flexShrink:0, marginTop:'8px', boxShadow:`0 0 5px ${t.color}99` }}/>
                      {i < arr.length-1 && <div style={{ width:'1px', flex:1, background:BDR2, minHeight:'12px', marginTop:'2px' }}/>}
                    </div>
                    <div style={{ display:'flex', alignItems:'center', gap:'10px', paddingTop:'2px', paddingBottom: i < arr.length-1 ? '10px' : '2px', flex:1 }}>
                      <span style={{ fontSize:'11px', color:MUT, fontVariantNumeric:'tabular-nums', flexShrink:0, minWidth:'78px' }}>{t.time}</span>
                      <span style={{ fontSize:'12px', color:t.color, fontWeight:600 }}>{t.event}</span>
                    </div>
                  </div>
                ))}
                <div style={{ marginTop:'8px', paddingTop:'6px', borderTop:`1px solid ${BDR}`, fontSize:'12px', color:BLU, cursor:'pointer' }}>
                  View Full Timeline →
                </div>
              </Panel>

            </div>{/* ── end BOTTOM ROW ── */}

          </div>{/* ═ end LEFT-CENTER WRAPPER ═ */}

          {/* ═══ RIGHT COLUMN ═══ */}
          <div style={{ width: isMobile ? '100%' : bp === 'xl' ? '400px' : bp === 'lg' ? '340px' : '280px', flexShrink: isMobile ? 1 : 0, display:'flex', flexDirection:'column', gap:'8px', overflow: isMobile ? 'visible' : 'hidden', minHeight: isMobile ? 'unset' : 0 }}>

            {/* SAFE ENTRY GUIDANCE */}
            <Panel
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>}
              title="Safe Entry Guidance"
              titleStyle={{ fontSize:'15px', fontWeight:800, color:'#e2e8f0', letterSpacing:'0.12em' }}
              iconStyle={{ color:'#e2e8f0' }}
              style={{ flex: isDesktop ? 10 : 'none', display:'flex', flexDirection:'column', minHeight: isDesktop ? 0 : '340px' }}
              bodyStyle={{ flex:1, padding:'6px 8px', overflow:'hidden' }}
            >
              <div style={{ display:'flex', gap:'8px', height:'100%' }}>

                {/* ── left info rows ── */}
                <div style={{ flex:1, minWidth:0, display:'flex', flexDirection:'column' }}>

                  {/* RECOMMENDED ENTRY */}
                  <div style={{ borderBottom:`1px solid ${BDR}`, paddingBottom:'4px', marginBottom:'4px' }}>
                    <div style={{ fontSize:'8px', fontWeight:700, color:'#8899a6', textTransform:'uppercase', letterSpacing:'0.09em', marginBottom:'2px' }}>
                      RECOMMENDED ENTRY
                    </div>
                    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'4px' }}>
                      <div>
                        <div style={{ fontSize:'14px', fontWeight:800, color:GRN, lineHeight:1.15 }}>Front Door</div>
                        <div style={{ fontSize:'10px', color:'#94a3b8', marginTop:'1px', fontWeight:500 }}>Unlocked</div>
                      </div>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0, marginTop:'1px' }}>
                        <rect x="3" y="11" width="14" height="12" rx="2" fill={GRN+'33'} stroke={GRN} strokeWidth="2"/>
                        <path d="M6 11 V7 A4 4 0 0 0 14 7" stroke={GRN} strokeWidth="2" fill="none"/>
                        <path d="M10 14.5 L12.5 17 L10 19.5 L7.5 17 Z" fill={GRN} stroke="none"/>
                      </svg>
                    </div>
                  </div>

                  {/* SAFE PATH */}
                  <div style={{ borderBottom:`1px solid ${BDR}`, paddingBottom:'4px', marginBottom:'4px' }}>
                    <div style={{ fontSize:'8px', fontWeight:700, color:'#8899a6', textTransform:'uppercase', letterSpacing:'0.09em', marginBottom:'2px' }}>
                      SAFE PATH
                    </div>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                      <span style={{ fontSize:'12px', fontWeight:700, color:GRN }}>Clear</span>
                      <span style={{ fontSize:'10px', color:BLU, cursor:'pointer', fontWeight:600 }}>View Path →</span>
                    </div>
                  </div>

                  {/* OBSTRUCTIONS */}
                  <div style={{ borderBottom:`1px solid ${BDR}`, paddingBottom:'4px', marginBottom:'4px' }}>
                    <div style={{ fontSize:'8px', fontWeight:700, color:'#8899a6', textTransform:'uppercase', letterSpacing:'0.09em', marginBottom:'2px' }}>
                      OBSTRUCTIONS
                    </div>
                    <span style={{ fontSize:'12px', fontWeight:700, color:GRN }}>None Detected</span>
                  </div>

                  {/* STAIR ACCESS */}
                  <div style={{ borderBottom:`1px solid ${BDR}`, paddingBottom:'4px', marginBottom:'4px' }}>
                    <div style={{ fontSize:'8px', fontWeight:700, color:'#8899a6', textTransform:'uppercase', letterSpacing:'0.09em', marginBottom:'2px' }}>
                      STAIR ACCESS
                    </div>
                    <span style={{ fontSize:'12px', fontWeight:700, color:GRN }}>Clear</span>
                  </div>

                  {/* ELEVATOR STATUS */}
                  <div>
                    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'2px' }}>
                      <div style={{ fontSize:'8px', fontWeight:700, color:'#8899a6', textTransform:'uppercase', letterSpacing:'0.09em' }}>
                        ELEVATOR STATUS
                      </div>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink:0 }}>
                        <rect x="2" y="3" width="20" height="18" rx="2"/>
                        <line x1="12" y1="3" x2="12" y2="21"/>
                        <polyline points="5.5 13.5 8 10.5 10.5 13.5"/>
                        <polyline points="13.5 10.5 16 13.5 18.5 10.5"/>
                      </svg>
                    </div>
                    <span style={{ fontSize:'12px', fontWeight:700, color:GRN }}>Operational</span>
                  </div>

                </div>

                {/* ── mini floor plan ── */}
                <div style={{ width:'130px', flexShrink:0, borderRadius:'6px', overflow:'hidden', border:`1px solid ${BDR}`, alignSelf:'stretch', background:'#030a17' }}>
                  <MiniFloorPlan/>
                </div>

              </div>
            </Panel>

            {/* ENVIRONMENTAL CONDITIONS */}
            <Panel
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17.5 19H9a7 7 0 116.71-9h1.79a4.5 4.5 0 010 9z"/></svg>}
              title="Environmental Conditions"
              right={<span style={{fontSize:'11px',color:'#8899a6'}}>(Real-time)</span>}
              titleStyle={{ fontSize:'15px', fontWeight:800, color:'#e2e8f0', letterSpacing:'0.12em' }}
              iconStyle={{ color:'#e2e8f0' }}
              style={{ flex: isDesktop ? 7 : 'none', display:'flex', flexDirection:'column', minHeight: isDesktop ? 0 : '240px' }}
              bodyStyle={{ flex:1, padding:'6px', overflow:'hidden' }}
            >
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'4px' }}>
                {[
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={GRN} strokeWidth="2" strokeLinecap="round"><path d="M11 20A7 7 0 014.5 8.6C7.4 4.7 10.8 3 14.5 3a8 8 0 018 8c0 5-4 9-9 9"/><path d="M11 20l-2-4"/></svg>,
                    label:'Air Quality',  value:'Good',     color:GRN },
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TXT} strokeWidth="2" strokeLinecap="round"><path d="M14 14.76V3.5a2.5 2.5 0 00-5 0v11.26a4.5 4.5 0 105 0z"/></svg>,
                    label:'Temperature', value:'72°F',      color:TXT },
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill={BLU} fillOpacity="0.25" stroke={BLU} strokeWidth="2" strokeLinecap="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>,
                    label:'Humidity',    value:'42%',       color:TXT },
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={CYN} strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="10"/><circle cx="9" cy="10" r="1.2" fill={CYN}/><circle cx="15" cy="10" r="1.2" fill={CYN}/><path d="M9 15a3 3 0 006 0"/></svg>,
                    label:'CO₂ Level',   value:'610 ppm',   color:TXT },
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill={RED} fillOpacity="0.2" stroke={RED} strokeWidth="2" strokeLinecap="round"><path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z"/></svg>,
                    label:'Smoke',       value:'None',      color:TXT },
                  { icon:<svg width="16" height="16" viewBox="0 0 28 28"><text x="14" y="19" fontSize="10" fontWeight="900" fill={TXT} fontFamily="sans-serif" textAnchor="middle">CO</text></svg>,
                    label:'CO',          value:'0 ppm',     color:TXT },
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill={ORG} fillOpacity="0.2" stroke={ORG} strokeWidth="2" strokeLinecap="round"><path d="M12 2c-2 4-4 6-4 10a6 6 0 0012 0c0-4-2-6-4-10z"/><path d="M12 12c-1 2-2 3-2 4a2 2 0 004 0c0-1-1-2-2-4z" fill={ORG} fillOpacity="0.4"/></svg>,
                    label:'Gas (NG)',     value:'None',      color:TXT },
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill={BLU} fillOpacity="0.2" stroke={BLU} strokeWidth="2" strokeLinecap="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>,
                    label:'Water Leak',  value:'None',      color:TXT },
                  { icon:<svg width="16" height="16" viewBox="0 0 24 24" fill={YLW} fillOpacity="0.2" stroke={YLW} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>,
                    label:'Power',       value:'Normal',    color:GRN },
                ].map(e => (
                  <div key={e.label} style={{
                    background:PNL2, border:`1px solid ${BDR}`, borderRadius:'5px',
                    padding:'5px 6px', display:'flex', alignItems:'center', gap:'6px',
                  }}>
                    <div style={{ flexShrink:0 }}>{e.icon}</div>
                    <div>
                      <div style={{ fontSize:'8px', color:'#8899a6', lineHeight:1.3, marginBottom:'1px' }}>{e.label}</div>
                      <div style={{ fontSize:'10px', fontWeight:700, color:e.color, lineHeight:1.2 }}>{e.value}</div>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            {/* RESPONDER ACTIONS */}
            <Panel
              icon={<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><polyline points="9 12 11 14 15 10"/></svg>}
              title="Responder Actions"
              titleStyle={{ fontSize:'15px', fontWeight:800, color:'#e2e8f0', letterSpacing:'0.12em' }}
              iconStyle={{ color:'#e2e8f0' }}
              style={{ flex:5, display:'flex', flexDirection:'column', minHeight:0 }}
              bodyStyle={{ flex:1, padding:'6px', overflow:'hidden' }}
            >
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:'4px' }}>
                {[
                  { color:GRN,
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="14" height="12" rx="2" fill={GRN+'22'} stroke={GRN} strokeWidth="2"/><path d="M6 11V7A4 4 0 0 0 14 7" stroke={GRN} strokeWidth="2" fill="none"/><path d="M10 14.5 L12.5 17 L10 19.5 L7.5 17 Z" fill={GRN} stroke="none"/></svg>,
                    label:'Unlock Doors' },
                  { color:YLW,
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={YLW} strokeWidth="2" strokeLinecap="round"><line x1="9" y1="18" x2="15" y2="18"/><line x1="10" y1="22" x2="14" y2="22"/><path d="M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0018 8 6 6 0 006 8c0 1 .23 2.23 1.5 3.5A4.61 4.61 0 018.91 14"/></svg>,
                    label:'Activate Lights' },
                  { color:BLU,
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={BLU} strokeWidth="2" strokeLinecap="round"><path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z"/><path d="M19 10v2a7 7 0 01-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>,
                    label:'Open Comms' },
                  { color:TXT,
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={TXT} strokeWidth="2" strokeLinecap="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>,
                    label:'Notify Team' },
                  { color:ORG,
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={ORG} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="1" y="3" width="15" height="13" rx="1"/><path d="M16 8h4l3 3v5h-7V8z"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></svg>,
                    label:'Escalate' },
                  { color:'#a855f7',
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a855f7" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 10 20 5 15 0" transform="translate(0,2)"/><path d="M4 12v-2a6 6 0 016-6h10"/><polyline points="9 14 4 19 9 24" transform="translate(0,-2)"/><path d="M20 12v2a6 6 0 01-6 6H4"/></svg>,
                    label:'Share Update' },
                  { color:GRN,
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={GRN} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="9 12 11 14 15 10"/></svg>,
                    label:'Mark Located' },
                  { color:BLU,
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="3" stroke={BLU} strokeWidth="2"/><text x="12" y="17" fontSize="10" fontWeight="900" fill={BLU} fontFamily="sans-serif" textAnchor="middle">H</text></svg>,
                    label:'Transfer' },
                  { color:'#94a3b8',
                    icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>,
                    label:'Export Report' },
                ].map((a, i) => (
                  <button key={i} style={{
                    background:PNL2, border:`1px solid ${BDR}`,
                    borderRadius:'5px', padding:'4px 6px',
                    cursor:'pointer', display:'flex', flexDirection:'row',
                    alignItems:'center', gap:'6px',
                    textAlign:'left', color:TXT, transition:'background 0.15s',
                  }}
                    onMouseEnter={e => e.currentTarget.style.background = '#1a3555'}
                    onMouseLeave={e => e.currentTarget.style.background = PNL2}
                  >
                    <span style={{ flexShrink:0 }}>{a.icon}</span>
                    <span style={{ fontSize:'10px', fontWeight:600, color:TXT, lineHeight:1.3 }}>{a.label}</span>
                  </button>
                ))}
              </div>
            </Panel>

          </div>{/* end right col */}
        </div>{/* end 3-col */}
      </div>{/* end body */}

      {/* ════════════════ FOOTER ════════════════ */}
      <footer style={{
        background:PNL2, borderTop:`1px solid ${BDR}`,
        padding:'6px 20px', display:'grid', gridTemplateColumns:'1fr auto 1fr',
        alignItems:'center', fontSize:'10px', flexShrink:0, gap:'8px',
      }}>
        <div style={{ display:'flex', alignItems:'center', gap:'6px', color:MUT }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={GRN} strokeWidth="2">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
          Privacy First &nbsp;•&nbsp; No Cameras &nbsp;•&nbsp; Local Intelligence
        </div>
        <div style={{ textAlign:'center', lineHeight:1.6 }}>
          <div style={{ color:MUT }}>Betti Environmental Intelligence Infrastructure™</div>
          <div style={{ fontSize:'9px', color:'#94a3b8', letterSpacing:'0.04em' }}>
            Property of Providence Wave Group™ – Confidential
          </div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:'5px', color:RED, justifyContent:'flex-end' }}>
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke={RED} strokeWidth="2">
            <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
          </svg>
          For Authorized Responders Only
        </div>
      </footer>
      {showModal && <BlockedModal onClose={() => setShowModal(false)} />}
    </div>
  )
}
