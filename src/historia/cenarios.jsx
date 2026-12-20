// Cenários do fundo animado. Tudo em SVG, sem imagens externas. A linha do chão fica em GY.
export const GY = 430
const estrelas = Array.from({ length: 34 }, (_, i) => ({ x: (i * 313) % 1600, y: (i * 127) % 330, r: 1 + ((i * 7) % 10) / 8, d: 2 + ((i * 13) % 30) / 10 }))

const Ceu = ({ id, a, b }) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <rect x="-800" y="-700" width="3200" height={700 + GY + 2} fill={`url(#${id})`} />
  </>
)
const Chao = ({ id, a, b }) => (
  <>
    <defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient></defs>
    <rect x="-800" y={GY} width="3200" height="4000" fill={`url(#${id})`} />
  </>
)
const Colinas = ({ cor, cor2, alt = 90 }) => (
  <>
    <path d={`M-200,${GY} Q200,${GY - alt} 640,${GY - alt / 3} T1500,${GY - alt * 0.8} T2200,${GY - 30} V${GY + 2} H-200Z`} fill={cor2 ?? cor} opacity=".7" />
    <path d={`M-200,${GY} Q320,${GY - alt * 0.6} 900,${GY - 10} T1900,${GY - alt * 0.5} V${GY + 2} H-200Z`} fill={cor} />
  </>
)
const Sol = ({ x = 1250, y = 120, r = 54, cor = '#ffe27a' }) => (
  <g>
    <circle cx={x} cy={y} r={r * 2.6} fill={cor} opacity=".18" />
    <g className="gira" style={{ transformOrigin: `${x}px ${y}px` }}>
      {Array.from({ length: 12 }, (_, i) => <rect key={i} x={x - 4} y={y - r * 1.9} width="8" height={r * 0.7} rx="4" fill={cor} opacity=".7" transform={`rotate(${i * 30} ${x} ${y})`} />)}
    </g>
    <circle cx={x} cy={y} r={r} fill={cor} />
  </g>
)
const Nuvens = ({ cor = '#fff', op = 0.9, y = 0 }) => (
  <g fill={cor} opacity={op}>
    {[[0, 90, 1.2, 0], [700, 180, 0.9, -40], [1300, 50, 1, -80]].map(([x, yy, s, d], i) => (
      <g key={i} className="nv" style={{ animationDelay: `${d}s`, animationDuration: `${110 + i * 25}s` }}>
        <g transform={`translate(${x - 300} ${yy + y}) scale(${s})`}>
          <ellipse cx="200" cy="40" rx="150" ry="24" /><ellipse cx="290" cy="22" rx="90" ry="24" /><ellipse cx="110" cy="26" rx="80" ry="20" />
        </g>
      </g>
    ))}
  </g>
)
const Flores = ({ n = 26, cores = ['#ffd84a', '#ff8fb1', '#fff', '#b79cff'] }) => (
  <g>{Array.from({ length: n }, (_, i) => <circle key={i} className="flor" cx={(i * 211) % 1600} cy={GY + 40 + ((i * 97) % 330)} r={4 + (i % 3)} fill={cores[i % cores.length]} style={{ animationDelay: `${(i % 7) * 0.4}s` }} />)}</g>
)
const Arv = ({ x, y = GY + 10, s = 1, cor = '#2f7d3a' }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><rect x="-9" y="-80" width="18" height="80" fill="#6b4a2b" /><g className="sway"><circle cx="0" cy="-120" r="52" fill={cor} /><circle cx="-34" cy="-92" r="34" fill={cor} /><circle cx="34" cy="-92" r="34" fill={cor} /></g></g>
)
const Pinheiro = ({ x, s = 1 }) => (
  <g transform={`translate(${x} ${GY + 8}) scale(${s})`}><rect x="-6" y="-20" width="12" height="20" fill="#5a3b24" /><polygon points="-42,-18 42,-18 0,-90" fill="#2d6a4a" /><polygon points="-34,-62 34,-62 0,-130" fill="#357a55" /></g>
)

export const CENARIOS = {
  'ceu-dia': () => (<><Ceu id="c1" a="#63bdf0" b="#e1f5ff" /><Sol /><Nuvens /><Colinas cor="#8fd08a" cor2="#b6e0ad" /><Chao id="c1g" a="#7cc46a" b="#4a9a4c" /><Flores /></>),
  entardecer: () => (<><Ceu id="c2" a="#4d3a86" b="#f7a35c" /><Sol x={820} y={GY - 40} r={86} cor="#ffd08a" /><Nuvens cor="#ffc7a8" op={0.7} /><Colinas cor="#4c3a6e" cor2="#6a4a78" alt={110} /><Chao id="c2g" a="#6b7a4a" b="#3a4630" /></>),
  noite: () => (
    <><Ceu id="c3" a="#08122e" b="#25407f" />
      {estrelas.map((e, i) => <circle key={i} className="estrela" cx={e.x} cy={e.y} r={e.r} fill="#fff" style={{ animationDuration: `${e.d}s` }} />)}
      <circle cx="1240" cy="130" r="50" fill="#fff6dc" /><circle cx="1264" cy="118" r="44" fill="#1b2f66" opacity=".35" /><circle cx="1240" cy="130" r="150" fill="#fff6dc" opacity=".08" />
      <Colinas cor="#15234f" cor2="#1b2d63" /><Chao id="c3g" a="#1f3a52" b="#0d1d2c" /></>
  ),
  mar: () => (
    <><Ceu id="c4" a="#6cc0ee" b="#e6f7ff" /><Sol /><Nuvens /><Chao id="c4g" a="#3da0da" b="#17669e" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} className="onda" d={`M-200,${GY + 40 + i * 70} q100,-24 200,0 t200,0 t200,0 t200,0 t200,0 t200,0 t200,0 t200,0 t200,0 t200,0 t200,0`} fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="4" style={{ animationDelay: `${i * -1.3}s` }} />)}</>
  ),
  deserto: () => (
    <><Ceu id="c5" a="#f2b865" b="#fdebc4" /><Sol x={1180} y={130} r={70} cor="#fff0b0" />
      <path d={`M-200,${GY} Q300,${GY - 110} 760,${GY - 10} T1800,${GY - 40} V${GY + 2} H-200Z`} fill="#e9b96d" /><path d={`M-200,${GY} Q500,${GY - 50} 1100,${GY - 5} T2100,${GY - 30} V${GY + 2} H-200Z`} fill="#dba55a" />
      <Chao id="c5g" a="#e3b266" b="#c58a40" /></>
  ),
  campo: () => (<><Ceu id="c6" a="#76c6f2" b="#e8f8ff" /><Sol /><Nuvens /><Colinas cor="#79c25f" cor2="#a3d98b" alt={130} /><Chao id="c6g" a="#8ed06a" b="#559e46" /><Flores n={40} /></>),
  montanha: () => (
    <><Ceu id="c7" a="#86b8e6" b="#eaf5ff" /><Nuvens />
      <polygon points="-100,430 300,150 700,430" fill="#7f95b3" /><polygon points="300,150 355,215 300,200 262,222" fill="#fff" />
      <polygon points="400,430 900,80 1400,430" fill="#6d84a6" /><polygon points="900,80 970,170 900,150 836,178" fill="#fff" />
      <polygon points="1100,430 1450,200 1800,430" fill="#8196b2" /><polygon points="1450,200 1498,255 1450,244 1414,258" fill="#fff" />
      <Chao id="c7g" a="#6a9a64" b="#3f6a43" />{[120, 260, 1340, 1470, 1560].map((x) => <Pinheiro key={x} x={x} s={0.9 + (x % 3) * 0.12} />)}</>
  ),
  cidade: () => (
    <><Ceu id="c8" a="#88cdf0" b="#fff0d2" /><Sol x={1300} /><Nuvens />
      {Array.from({ length: 11 }, (_, i) => { const x = -20 + i * 150, h = 90 + ((i * 53) % 70); return (<g key={i}><rect x={x} y={GY - h} width="120" height={h} fill={['#ead3a6', '#e0c295', '#f0dcb4'][i % 3]} /><polygon points={`${x - 8},${GY - h} ${x + 128},${GY - h} ${x + 60},${GY - h - 46}`} fill={['#b5563a', '#a24a32', '#c26a44'][i % 3]} /><rect x={x + 22} y={GY - h + 22} width="24" height="30" rx="12" fill="#6f98b8" /><rect x={x + 74} y={GY - h + 22} width="24" height="30" rx="12" fill="#6f98b8" /></g>) })}
      <Chao id="c8g" a="#cbbb9c" b="#8f7e5e" /></>
  ),
  interior: () => (
    <><Ceu id="c9" a="#2f2447" b="#8a5d6b" />
      {[260, 800, 1340].map((x) => (
        <g key={x}><path d={`M${x - 90},${GY - 20} V${GY - 190} a90,90 0 0 1 180,0 V${GY - 20}Z`} fill="#26203a" />
          <path className="vitral" d={`M${x - 70},${GY - 20} V${GY - 190} a70,70 0 0 1 140,0 V${GY - 20}Z`} fill="#f0b64e" opacity=".9" />
          <path d={`M${x - 70},${GY - 130} h140 M${x},${GY - 260} V${GY - 20}`} stroke="#3a2d4f" strokeWidth="6" />
          <rect x={x - 70} y={GY - 130} width="70" height="110" fill="#d2506a" opacity=".55" /><rect x={x} y={GY - 260} width="70" height="130" fill="#4a86d8" opacity=".5" /></g>
      ))}
      {[530, 1070].map((x) => <rect key={x} x={x - 26} y="-60" width="52" height={GY + 60} fill="#d9c7a0" opacity=".9" />)}
      <Chao id="c9g" a="#a88060" b="#6b4a35" /><path d={`M800,${GY} L560,900 M800,${GY} L1040,900 M800,${GY} V900`} stroke="#00000022" strokeWidth="4" /></>
  ),
  floresta: () => (
    <><Ceu id="c10" a="#79b878" b="#d3eab9" />
      <polygon className="raio-luz" points="500,-50 640,-50 760,450 560,450" fill="#fff6b0" opacity=".25" /><polygon className="raio-luz" style={{ animationDelay: '-3s' }} points="1000,-50 1100,-50 1240,450 1040,450" fill="#fff6b0" opacity=".22" />
      {[60, 260, 420, 1180, 1330, 1480].map((x, i) => <Arv key={x} x={x} s={1.2 + (i % 3) * 0.25} cor={['#2b7a3d', '#256b35', '#348a45'][i % 3]} />)}
      <Chao id="c10g" a="#4f8a46" b="#2c5a31" /><Flores n={20} /></>
  ),
  prisao: () => (
    <><Ceu id="c11" a="#242634" b="#3d4156" />
      {Array.from({ length: 6 }, (_, r) => <path key={r} d={`M-100,${-60 + r * 90} H1800`} stroke="#00000033" strokeWidth="3" />)}
      {Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${i * 90 - 40},${-60 + (i % 2) * 90} v90`} stroke="#00000028" strokeWidth="3" />)}
      <rect x="700" y="60" width="200" height="240" rx="100" fill="#8fb8e0" opacity=".85" /><circle cx="800" cy="140" r="30" fill="#fff6dc" />
      {[740, 780, 820, 860].map((x) => <rect key={x} x={x - 4} y="60" width="8" height="240" fill="#1b1c26" />)}
      <polygon points="700,300 900,300 1060,900 540,900" fill="#bcd6f0" opacity=".12" />
      <Chao id="c11g" a="#4a4a54" b="#262630" /></>
  ),
  gloria: () => (
    <><Ceu id="c12" a="#fff1b0" b="#ffffff" />
      <g className="gira lento" style={{ transformOrigin: '800px 120px' }}>{Array.from({ length: 14 }, (_, i) => <polygon key={i} points="800,120 770,-700 830,-700" fill="#ffe27a" opacity=".28" transform={`rotate(${i * 25.7} 800 120)`} />)}</g>
      <circle cx="800" cy="120" r="120" fill="#fff" opacity=".7" /><Nuvens op={1} />
      <Chao id="c12g" a="#ffffff" b="#d9ecff" />{[100, 420, 800, 1200, 1500].map((x, i) => <ellipse key={x} className="nv-chao" cx={x} cy={GY + 20 + (i % 2) * 40} rx="220" ry="46" fill="#fff" style={{ animationDelay: `${i * -2}s` }} />)}</>
  ),
  estrada: () => (
    <><Ceu id="c13" a="#74c2f0" b="#e8f8ff" /><Sol /><Nuvens /><Colinas cor="#9bcc6a" cor2="#c4e08c" alt={80} /><Chao id="c13g" a="#a3d36c" b="#6aa84a" />
      <polygon points="740,430 860,430 1500,900 100,900" fill="#d7bc8a" /><polygon points="780,430 820,430 900,900 700,900" fill="#e6d0a4" opacity=".55" />
      <Arv x={470} y={GY + 40} s={0.8} /><Arv x={1160} y={GY + 40} s={0.8} /></>
  ),
  gruta: () => (
    <><Ceu id="c14" a="#8fbfe6" b="#e9f4ff" /><Nuvens />
      <path d={`M300,${GY + 40} Q280,160 520,90 Q800,20 1080,90 Q1320,160 1300,${GY + 40} Z`} fill="#8a8274" />
      <path d={`M520,${GY + 40} Q520,170 800,160 Q1080,170 1080,${GY + 40}Z`} fill="#2b2530" />
      <ellipse className="vela-luz" cx="800" cy={GY - 60} rx="220" ry="200" fill="#ffe9a8" opacity=".28" />
      {[360, 470, 1120, 1240].map((x, i) => <ellipse key={x} cx={x} cy={150 + (i % 2) * 70} rx="70" ry="40" fill="#9c9486" />)}
      <g fill="#3f8f4a">{[340, 430, 1170, 1260, 560, 1040].map((x, i) => <circle key={x} cx={x} cy={GY - 10 - (i % 3) * 50} r="26" />)}</g>
      <Chao id="c14g" a="#6fae5a" b="#3e7a3a" /><Flores n={30} cores={['#fff', '#ff9fc0', '#ffe066']} /></>
  ),
}
