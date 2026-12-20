// Cena de fundo: igreja ao entardecer com nuvens, estrelas, raios de luz do vitral e brasas subindo.
// Tudo em SVG + CSS; o movimento para sozinho com prefers-reduced-motion.
const estrelas = Array.from({ length: 46 }, (_, i) => ({
  x: (i * 337) % 1600, y: (i * 149) % 430, r: 0.8 + ((i * 7) % 10) / 10, d: 2.5 + ((i * 13) % 40) / 10, a: ((i * 5) % 30) / 10,
}))
const brasas = Array.from({ length: 14 }, (_, i) => ({ x: 560 + ((i * 97) % 520), d: 9 + ((i * 7) % 9), a: ((i * 11) % 14) }))

const Nuvem = ({ y, s = 1, c = 'nuvem' }) => (
  <g className={c} transform={`translate(0 ${y}) scale(${s})`}>
    <ellipse cx="200" cy="40" rx="190" ry="26" /><ellipse cx="320" cy="22" rx="120" ry="24" /><ellipse cx="110" cy="26" rx="100" ry="20" />
  </g>
)

export default function Igreja() {
  return (
    <svg className="cena" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#071433" /><stop offset=".55" stopColor="#173a7c" /><stop offset=".86" stopColor="#b8603f" /><stop offset="1" stopColor="#f0a35a" />
        </linearGradient>
        <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffd98a" stopOpacity=".55" /><stop offset="1" stopColor="#ffd98a" stopOpacity="0" /></radialGradient>
        <linearGradient id="raio" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#ffe3a1" stopOpacity=".34" /><stop offset="1" stopColor="#ffe3a1" stopOpacity="0" /></linearGradient>
        <radialGradient id="vitral" cx=".5" cy=".5" r=".5"><stop offset="0" stopColor="#ffe9b0" /><stop offset=".6" stopColor="#f2b54a" /><stop offset="1" stopColor="#b8672a" /></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#ceu)" />
      {estrelas.map((e, i) => (
        <circle key={i} className="estrela" cx={e.x} cy={e.y} r={e.r} fill="#fff" style={{ animationDuration: `${e.d}s`, animationDelay: `${e.a}s` }} />
      ))}
      <circle cx="1230" cy="150" r="46" fill="#fff6dc" opacity=".92" />
      <circle cx="1230" cy="150" r="170" fill="url(#halo)" />
      <Nuvem y={120} s={1.3} c="nuvem n1" /><Nuvem y={250} s={1} c="nuvem n2" /><Nuvem y={60} s={.8} c="nuvem n3" />

      <g className="pan">
        <path d="M-200 760 Q250 690 520 740 T1060 720 T1800 740 V900 H-200Z" fill="#0d1f46" />
        <g transform="translate(330 -20)">
        <polygon className="raios" points="800,455 560,900 1040,900" fill="url(#raio)" />
        <polygon className="raios r2" points="800,455 360,900 640,900" fill="url(#raio)" />
        <polygon className="raios r3" points="800,455 960,900 1240,900" fill="url(#raio)" />

        {/* torre */}
        <g fill="#0a1226">
          <rect x="560" y="380" width="96" height="400" /><polygon points="548,380 668,380 608,250" />
          <rect x="603" y="200" width="10" height="56" /><rect x="588" y="214" width="40" height="9" />
          {/* nave e frontão */}
          <rect x="656" y="520" width="340" height="260" /><polygon points="640,520 1010,520 825,430" />
          <rect x="996" y="560" width="120" height="220" /><polygon points="986,560 1126,560 1056,520" />
        </g>
        <g fill="#f6c25b">
          <rect x="590" y="300" width="36" height="58" rx="18" /><rect x="590" y="400" width="36" height="58" rx="18" opacity=".85" />
          {[700, 760, 880, 940].map((x) => <rect key={x} x={x} y="580" width="34" height="76" rx="17" className="janela" />)}
          <rect x="1040" y="610" width="32" height="70" rx="16" className="janela" />
        </g>
        <circle cx="825" cy="500" r="42" fill="url(#vitral)" className="rosacea" />
        <g stroke="#0a1226" strokeWidth="4"><line x1="825" y1="458" x2="825" y2="542" /><line x1="783" y1="500" x2="867" y2="500" /><line x1="795" y1="470" x2="855" y2="530" /><line x1="855" y1="470" x2="795" y2="530" /></g>
        <path d="M798 780 V690 a27 27 0 0 1 54 0 V780Z" fill="#f2b54a" className="porta" />
        <g fill="#0a1226"><rect x="660" y="780" width="330" height="14" /><rect x="640" y="794" width="370" height="14" /></g>
        {[250, 330, 1250, 1350, 1450].map((x, i) => (
          <g key={x} fill="#08122a"><rect x={x - 5} y={740 - (i % 2) * 20} width="10" height="60" /><ellipse cx={x} cy={720 - (i % 2) * 20} rx="42" ry="64" /></g>
        ))}
        {brasas.map((b, i) => (
          <circle key={i} className="brasa" cx={b.x} cy="760" r="2.2" fill="#ffdf94" style={{ animationDuration: `${b.d}s`, animationDelay: `-${b.a}s` }} />
        ))}
        </g>
      </g>
      <rect y="780" width="1600" height="120" fill="#060d20" />
    </svg>
  )
}
