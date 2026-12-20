import { useEffect, useRef, useState } from 'react'
import { CENARIOS, GY } from './cenarios.jsx'
import { FUNDO, CHAO } from './objetos.jsx'
import { Boneco, especificar } from './personagens.jsx'

const POS = { 1: [800], 2: [640, 960], 3: [520, 800, 1080], 4: [440, 680, 920, 1160], 5: [380, 590, 800, 1010, 1220] }
const duracao = (cena) => Math.max(9000, cena.texto.length * 85)

function Cena({ cena, chave, idx }) {
  const Cen = CENARIOS[cena.cenario] ?? CENARIOS['ceu-dia']
  // dentro de uma igreja/prisão só cabe o altar: casa, barco, árvore etc. ficariam fora do lugar
  const dentro = ['interior', 'prisao', 'gruta'].includes(cena.cenario)
  const fundo = (cena.fundo ?? []).filter((f) => FUNDO[f] && (!dentro || f === 'altar')).slice(0, 2)
  const chao = (cena.chao ?? []).filter((c) => CHAO[c]).slice(0, 4)
  const atores = cena.atores.slice(0, 5)
  const xs = POS[atores.length] ?? POS[3]
  const xFundo = fundo.length === 1 ? [idx % 2 ? 250 : 1350] : [250, 1350]
  return (
    <g>
      <Cen />
      {fundo.map((f, i) => { const F = FUNDO[f]; return <g key={f} transform={`translate(${xFundo[i]} ${GY + 14})`}><F /></g> })}
      {atores.map((papel, i) => (
        <Boneco key={i} spec={especificar(papel, chave, i)} x={xs[i]} y={GY + 52 + (i % 2) * 14} delay={0.15 + i * 0.2} dir={xs[i] < 800 ? -1 : 1} />
      ))}
      {chao.map((c, i) => { const C = CHAO[c]; return <g key={c} transform={`translate(${260 + ((i + 1) * 1080) / (chao.length + 1)} ${GY + 128})`}><C /></g> })}
    </g>
  )
}

/** Controla qual cena aparece; avança sozinho. */
export function useHistoria(historia, { tocando = true } = {}) {
  const [estado, setEstado] = useState({ h: historia, i: 0 })
  const [play, setPlay] = useState(true)
  const n = historia?.cenas.length ?? 0
  // trocou de história (comunidade): volta à cena 1 na mesma renderização, sem mostrar cena velha
  if (estado.h !== historia) setEstado({ h: historia, i: 0 })
  const i = estado.h === historia && estado.i < n ? estado.i : 0
  const setI = (f) => setEstado((e) => ({ h: historia, i: typeof f === 'function' ? f(e.h === historia ? e.i : 0) : f }))
  useEffect(() => {
    if (!historia || !play || !tocando) return
    const t = setTimeout(() => setI((x) => (x + 1) % n), duracao(historia.cenas[i]))
    return () => clearTimeout(t)
  }, [historia, i, play, tocando, n])
  return { i, setI, play, setPlay, n, prox: () => setI((x) => (x + 1) % n), ant: () => setI((x) => (x - 1 + n) % n) }
}

// Celular em pé: mostra a cena inteira (sem cortar as laterais) no alto da tela.
function useRetrato() {
  const q = '(max-aspect-ratio: 1/1)'
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setR(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return r
}

export function FundoHistoria({ historia, chave, i, modo }) {
  const retrato = useRetrato()
  const [prev, setPrev] = useState(null)
  const ref = useRef(i)
  useEffect(() => {
    if (ref.current === i) return
    setPrev({ i: ref.current, h: historia })
    ref.current = i
    const t = setTimeout(() => setPrev(null), 1000)
    return () => clearTimeout(t)
  }, [i, historia])
  const cena = historia.cenas[i]
  return (
    <svg aria-hidden={modo !== 'historia'} className={`cena historia ${modo === 'historia' ? 'ativa' : ''}`} viewBox={retrato ? '380 -20 840 560' : '0 0 1600 900'} preserveAspectRatio={retrato ? (modo === 'historia' ? 'xMidYMid meet' : 'xMidYMin meet') : 'xMidYMid slice'} role="img" aria-label={`Cena: ${cena.titulo}`}>
      <g className={`camera ${modo === 'historia' ? 'perto' : ''}`}>
        {prev && prev.h === historia && <g className="sai" key={`s${prev.i}`}><Cena cena={historia.cenas[prev.i]} chave={chave} idx={prev.i} /></g>}
        <g className="entra" key={`${chave}-${i}`}><Cena cena={cena} chave={chave} idx={i} /></g>
      </g>
    </svg>
  )
}

/** Legenda pequena no topo do app (modo montar missa). */
export function Legenda({ historia, i }) {
  const cena = historia.cenas[i]
  return (
    <aside className="legenda" aria-live="off">
      <p className="legenda-nome">{historia.nome}</p>
      <p className="legenda-titulo">{cena.titulo}</p>
      <p className="legenda-texto">{cena.texto}</p>
    </aside>
  )
}

function falar(texto, ligado) {
  if (!('speechSynthesis' in window)) return
  window.speechSynthesis.cancel()
  if (!ligado || !texto) return
  const u = new SpeechSynthesisUtterance(texto)
  u.lang = 'pt-BR'
  u.rate = 0.92
  const v = window.speechSynthesis.getVoices().find((x) => x.lang?.toLowerCase().startsWith('pt'))
  if (v) u.voice = v
  window.speechSynthesis.speak(u)
}

/** Tela "só assistir": legenda grande e controles. */
export function Palco({ historia, ctl, onSair }) {
  const { i, n, play, setPlay, prox, ant, setI } = ctl
  const [voz, setVoz] = useState(false)
  const cena = historia.cenas[i]
  const temVoz = typeof window !== 'undefined' && 'speechSynthesis' in window
  useEffect(() => { falar(cena.texto, voz) }, [i, voz, cena.texto, historia])
  useEffect(() => () => temVoz && window.speechSynthesis.cancel(), [temVoz])
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') onSair()
      if (e.key === 'ArrowRight') prox()
      if (e.key === 'ArrowLeft') ant()
      if (e.key === ' ' && !e.target.closest?.('button')) { e.preventDefault(); setPlay((p) => !p) } // espaço num botão focado aciona o botão
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })
  return (
    <div className="palco">
      <header className="palco-topo">
        <div><h2>{historia.nome}</h2><p>Festa: {historia.festa} · toque nos personagens!</p></div>
        <button className="palco-sair" autoFocus onClick={onSair} aria-label="Voltar para montar a missa">Voltar</button>
      </header>
      <section className="palco-fala">
        <p className="legenda-titulo">{cena.titulo}</p>
        <p className="palco-texto" aria-live="polite">{cena.texto}</p>
        <div className="palco-barra"><span key={`${historia.nome}-${i}-${play}`} style={{ animationDuration: `${duracao(cena)}ms`, animationPlayState: play ? 'running' : 'paused' }} /></div>
        <div className="palco-ctl">
          <button onClick={ant} aria-label="Cena anterior">◀</button>
          <button onClick={() => setPlay(!play)} aria-label={play ? 'Pausar' : 'Continuar'}>{play ? 'Pausar' : 'Continuar'}</button>
          <button onClick={prox} aria-label="Próxima cena">▶</button>
          {temVoz && <button aria-pressed={voz} onClick={() => setVoz(!voz)}>{voz ? 'Voz ligada' : 'Ouvir'}</button>}
          <div className="palco-pontos" role="group" aria-label="Cenas">
            {Array.from({ length: n }, (_, k) => <button key={k} aria-current={k === i ? 'step' : undefined} aria-label={`Cena ${k + 1}`} className={k === i ? 'on' : ''} onClick={() => setI(k)} />)}
          </div>
        </div>
      </section>
    </div>
  )
}

const semMovimento = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tudo da história num componente só: assim o relógio das cenas não re-renderiza o app inteiro. */
export function HistoriaUI({ historia, chave, modo, setModo }) {
  const [oculta, setOculta] = useState(typeof document !== 'undefined' && document.hidden)
  useEffect(() => {
    const f = () => setOculta(document.hidden)
    document.addEventListener('visibilitychange', f)
    return () => document.removeEventListener('visibilitychange', f)
  }, [])
  const ctl = useHistoria(historia, { tocando: !oculta && !semMovimento() })
  const botao = useRef(null)
  const antes = useRef(modo)
  useEffect(() => {
    if (antes.current === 'historia' && modo === 'montar') botao.current?.focus() // devolve o foco ao botão que abriu
    antes.current = modo
  }, [modo])
  return (
    <>
      <FundoHistoria historia={historia} chave={chave} i={ctl.i} modo={modo} />
      {modo === 'historia' && <Palco historia={historia} ctl={ctl} onSair={() => setModo('montar')} />}
      {modo === 'montar' && (
        <>
          <button ref={botao} className="ver-historia" onClick={() => setModo('historia')} aria-label={`Ver só a história de ${historia.nome}`} title="Ver a história do padroeiro">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A1.5 1.5 0 0 0 5 19.5V5.5zM5 19.5A2.5 2.5 0 0 0 7.5 22H20v-2H7.5a.5.5 0 0 1 0-1H20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
          </button>
          <Legenda historia={historia} i={ctl.i} />
        </>
      )}
    </>
  )
}
