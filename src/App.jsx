import { useEffect, useMemo, useRef, useState } from 'react'
import { PARTES, carregarAcervo, salvarMusica, excluirMusica, novoId, selecaoPadrao, sb, login, logout } from './lib/store.js'
import { baixarPptx, dataExtenso, fitSize } from './lib/pptx.js'
import { dividirLetra, acharDuplicada, buscarMusicas } from './lib/split.js'
import { buscarPorLink } from './lib/extrair.js'
import { liturgia, CORES } from './lib/liturgia.js'
import paroquiasBase from './data/paroquias.json'
import Igreja from './Igreja.jsx'
import { HISTORIAS, PADROEIRO } from './data/historias.js'
import { FundoHistoria, Legenda, Palco, useHistoria } from './historia/Historia.jsx'

const LS_MISSA = 'missa.atual.v2'
const hoje = () => new Date().toLocaleDateString('sv-SE')
const nomeParte = (id) => PARTES.find((p) => p.id === id)?.name ?? id
const IDS_FIXOS = new Set(PARTES.map((p) => p.id))
// Parte criada pela pessoa: o próprio nome é o id guardado na música; aparece antes do "Final".
function partesDoAcervo(acervo) {
  const extra = [...new Set(acervo.map((m) => m.part).filter((p) => p && !IDS_FIXOS.has(p)))].sort().map((id) => ({ id, name: id }))
  const i = PARTES.findIndex((p) => p.id === 'final')
  return [...PARTES.slice(0, i), ...extra, ...PARTES.slice(i)]
}
const semCapaEFim = (partes) => partes.filter((p) => !['capa', 'encerramento'].includes(p.id))
const PRETO = '[preto]'
const paraTexto = (slides) => slides.map((s) => s || PRETO).join('\n\n')
const deTexto = (t) => t.split(/\n\s*\n/).map((s) => s.trim()).map((s) => (s === PRETO ? '' : s)).filter((s, i, a) => s || a.length > 1)
const revisar = (m) => (m.rascunho ? ' · revisar título' : '')
const deParagrafos = (t) => t.split(/\n\s*\n/).map((s) => s.trim().toUpperCase()).filter(Boolean)

function missaInicial() {
  const data = hoje(), l = liturgia(data)
  const base = {
    data, paroquia: paroquiasBase[0].id, cor: l.cor, subtitulo: l.nome, corManual: false, subManual: false,
    selecao: selecaoPadrao(), encerramento: '', logos: {}, extras: [],
    eucaristia: { modo: 'oracao', id: 'oe-ii', texto: '', fim: true }, apos: {},
  }
  try { return { ...base, ...JSON.parse(localStorage.getItem(LS_MISSA) || localStorage.getItem('missa.atual.v1') || '{}') } } catch { return base }
}

export default function App() {
  const [aba, setAba] = useState('missa')
  const [acervo, setAcervo] = useState([])
  const [erro, setErro] = useState('')
  const [sessao, setSessao] = useState(null)
  const [missa, setMissa] = useState(missaInicial)
  const [editando, setEditando] = useState(null)
  const [modo, setModo] = useState('montar') // 'montar' | 'historia' (só assistir)

  const recarregar = () => carregarAcervo().then(setAcervo).catch((e) => setErro(e.message))
  useEffect(() => { recarregar() }, [])
  useEffect(() => {
    try { localStorage.setItem(LS_MISSA, JSON.stringify(missa)) } catch { setErro('Imagem grande demais para guardar neste navegador. A missa continua na tela, mas não fica salva.') }
  }, [missa])
  useEffect(() => {
    if (!sb) return
    sb.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSessao(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const porId = useMemo(() => Object.fromEntries(acervo.map((m) => [m.id, m])), [acervo])
  const podeEditar = !sb || !!sessao
  const partes = useMemo(() => partesDoAcervo(acervo), [acervo])
  const paroquias = [...paroquiasBase, ...missa.extras]
  const paroquia = paroquias.find((p) => p.id === missa.paroquia) ?? paroquias[0]
  const logo = missa.logos[paroquia.id] || (paroquia.logo ? `./${paroquia.logo}` : './brasao.png')
  const chave = PADROEIRO[paroquia.id]
  const historia = chave ? HISTORIAS[chave] : null
  const ctl = useHistoria(historia)

  const abrirNova = (parte, title = '') => { setEditando({ id: '', title, part: parte || 'entrada', kind: 'letra', fixed: false, slides: [] }); setAba('acervo') }

  return (
    <div className={`app ${modo === 'historia' ? 'modo-historia' : ''}`}>
      {historia ? <FundoHistoria historia={historia} chave={chave} i={ctl.i} modo={modo} /> : <Igreja />}
      {historia && modo === 'historia' && <Palco historia={historia} ctl={ctl} onSair={() => setModo('montar')} />}
      {historia && modo === 'montar' && (
        <button className="ver-historia" onClick={() => setModo('historia')} aria-label={`Ver só a história de ${historia.nome}`} title="Ver a história do padroeiro">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A1.5 1.5 0 0 0 5 19.5V5.5zM5 19.5A2.5 2.5 0 0 0 7.5 22H20v-2H7.5a.5.5 0 0 1 0-1H20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" /></svg>
        </button>
      )}
      <header className="topo">
        <div className="marca">
          <img src="./brasao.png" alt="Brasão da Paróquia Apóstolo São Pedro" />
          <div>
            <h1>Slides da Missa</h1>
            <p>Paróquia Apóstolo São Pedro · Itaipava, Itajaí</p>
          </div>
        </div>
        <nav aria-label="Seções">
          <button aria-current={aba === 'missa'} onClick={() => setAba('missa')}>Montar missa</button>
          <button aria-current={aba === 'acervo'} onClick={() => setAba('acervo')}>Acervo de músicas</button>
        </nav>
        {historia && <Legenda historia={historia} i={ctl.i} />}
      </header>
      <main>
        {erro && <p role="alert" className="erro">{erro}</p>}
        {aba === 'missa'
          ? <Missa {...{ missa, setMissa, porId, acervo, abrirNova, paroquias, paroquia, logo, partes }} />
          : <Acervo {...{ acervo, podeEditar, sessao, editando, setEditando, recarregar, partes }} />}
      </main>
      <footer className="rodape">Paróquia Apóstolo São Pedro · Pascom</footer>
    </div>
  )
}

function itensEucaristia(missa, porId) {
  const e = missa.eucaristia
  if (e.modo === 'nenhuma') return []
  const corpo = e.modo === 'oracao' ? [porId[e.id]] : [{ kind: 'oracao', slides: deParagrafos(e.texto) }]
  return [...corpo, ...(e.fim ? [porId['oe-fim']] : [])].filter((i) => i && i.slides.length)
}

// Músicas/orações extras que a pessoa põe logo depois de uma parte (missa de velas, bênçãos, etc.).
function itensApos(missa, porId, parte) {
  const a = missa.apos?.[parte]
  if (!a?.on) return []
  const txt = deParagrafos(a.texto || '')
  return [...(a.ids || []).map((id) => porId[id]).filter(Boolean), ...(txt.length ? [{ kind: 'oracao', slides: txt }] : [])]
}

function Missa({ missa, setMissa, porId, acervo, abrirNova, paroquias, paroquia, logo, partes }) {
  const [gerando, setGerando] = useState(false)
  const setIds = (parte, ids) => setMissa((m) => ({ ...m, selecao: { ...m.selecao, [parte]: ids } }))
  const itens = (p) => (p.id === 'eucaristia' ? itensEucaristia(missa, porId) : (missa.selecao[p.id] || []).map((id) => porId[id]).filter(Boolean))
  const blocos = partes.flatMap((p) => [{ id: p.id, itens: itens(p) }, { id: `apos-${p.id}`, itens: itensApos(missa, porId, p.id) }])
  const total = 1 + blocos.reduce((n, b) => n + (b.itens.length ? 1 : 0) + b.itens.reduce((k, i) => k + i.slides.length, 0), 0)

  const mudaData = (data) => {
    if (!data) return
    const l = liturgia(data)
    setMissa((m) => ({ ...m, data, cor: m.corManual ? m.cor : l.cor, subtitulo: m.subManual ? m.subtitulo : l.nome }))
  }
  const lerImagem = (file, aoLer) => { if (!file) return; const r = new FileReader(); r.onload = () => aoLer(String(r.result)); r.readAsDataURL(file) }

  async function gerar() {
    setGerando(true)
    try {
      await baixarPptx({
        data: missa.data, capa: logo, cor: (CORES[missa.cor] ?? CORES.verde).hex, subtitulo: missa.subtitulo,
        encerramento: missa.encerramento || undefined, partes: blocos,
      }, `Missa ${missa.data}.pptx`)
    } finally { setGerando(false) }
  }

  const novaComunidade = () => {
    const nome = prompt('Nome da comunidade ou paróquia:')?.trim()
    if (!nome) return
    const id = 'extra-' + Date.now().toString(36)
    setMissa((m) => ({ ...m, extras: [...m.extras, { id, nome, bairro: '', logo: null }], paroquia: id }))
  }

  return (
    <>
      <section className="painel config" aria-label="Dados da missa">
        <div className="campos">
          <label>Comunidade
            <select value={paroquia.id} onChange={(e) => setMissa({ ...missa, paroquia: e.target.value })}>
              {paroquias.map((p) => <option key={p.id} value={p.id}>{p.nome}{p.bairro ? ` · ${p.bairro}` : ''}</option>)}
            </select>
          </label>
          <div className="linha-botoes">
            <label className="arquivo">Logo desta comunidade
              <input type="file" accept="image/*" onChange={(e) => lerImagem(e.target.files[0], (d) => setMissa((m) => ({ ...m, logos: { ...m.logos, [paroquia.id]: d } })))} />
            </label>
            <button type="button" onClick={novaComunidade}>Nova comunidade</button>
          </div>
          {!missa.logos[paroquia.id] && !paroquia.logo && <p className="nota">Sem logo própria: usando o brasão da paróquia. Envie a logo da comunidade quando tiver.</p>}
          <label>Data da missa
            <input type="date" value={missa.data} onChange={(e) => mudaData(e.target.value)} />
          </label>
          <label>Dia litúrgico <span className="nota">(preenchido pela data)</span>
            <input value={missa.subtitulo} onChange={(e) => setMissa({ ...missa, subtitulo: e.target.value, subManual: true })} />
          </label>
          <fieldset className="cores">
            <legend>Cor litúrgica</legend>
            {Object.entries(CORES).map(([id, c]) => (
              <label key={id} className="cor">
                <input type="radio" name="cor" checked={missa.cor === id} onChange={() => setMissa({ ...missa, cor: id, corManual: true })} />
                <span className="amostra" style={{ background: `#${c.hex}` }} />{c.nome}
              </label>
            ))}
          </fieldset>
        </div>
        <div className="lado">
          <Capa logo={logo} cor={(CORES[missa.cor] ?? CORES.verde).hex} data={missa.data} subtitulo={missa.subtitulo} />
          <p className="resumo"><strong>{total}</strong> slides</p>
          <button className="primario grande" disabled={gerando} onClick={gerar}>{gerando ? 'Gerando…' : 'Baixar .pptx'}</button>
        </div>
      </section>

      {semCapaEFim(partes).map((p) => {
        if (p.id === 'eucaristia') return (
          <div key={p.id} className="grupo">
            <Eucaristia missa={missa} setMissa={setMissa} acervo={acervo} />
            <section className="painel apos-solto"><AposParte {...{ parte: p, missa, setMissa, porId, acervo, abrirNova }} /></section>
          </div>
        )
        const ids = missa.selecao[p.id] || []
        const mover = (i, d) => { const n = [...ids]; [n[i], n[i + d]] = [n[i + d], n[i]]; setIds(p.id, n) }
        return (
          <section key={p.id} className="painel parte">
            <h2>{p.name}</h2>
            {ids.length === 0 && <p className="vazio">Nada nesta parte. Não entra slide.</p>}
            <ul className="lista">
              {ids.map((id, i) => {
                const m = porId[id]
                if (!m) return null
                return (
                  <li key={id}>
                    <details>
                      <summary>
                        <span className="titulo">{m.title}</span>
                        <span className="meta">{m.slides.length} {m.slides.length === 1 ? 'slide' : 'slides'}{m.fixed ? ' · texto fixo' : ''}{revisar(m)}</span>
                      </summary>
                      <ol className="previa">{m.slides.map((s, k) => <li key={k}>{s || <em>slide preto</em>}</li>)}</ol>
                    </details>
                    <div className="acoes">
                      <button aria-label={`Subir ${m.title}`} disabled={i === 0} onClick={() => mover(i, -1)}>↑</button>
                      <button aria-label={`Descer ${m.title}`} disabled={i === ids.length - 1} onClick={() => mover(i, 1)}>↓</button>
                      <button aria-label={`Tirar ${m.title}`} onClick={() => setIds(p.id, ids.filter((x) => x !== id))}>Tirar</button>
                    </div>
                  </li>
                )
              })}
            </ul>
            <Busca acervo={acervo} excluir={ids} onEscolher={(id) => setIds(p.id, [...ids, id])} onNova={(t) => abrirNova(p.id, t)} />
            <AposParte {...{ parte: p, missa, setMissa, porId, acervo, abrirNova }} />
          </section>
        )
      })}

      <section className="painel parte">
        <h2>Encerramento</h2>
        <p className="nota">Imagem de aviso final (cartaz do próximo evento, por exemplo). Opcional.</p>
        <div className="linha-botoes">
          <input type="file" accept="image/*" aria-label="Imagem de encerramento" onChange={(e) => lerImagem(e.target.files[0], (d) => setMissa({ ...missa, encerramento: d }))} />
          {missa.encerramento && <button onClick={() => setMissa({ ...missa, encerramento: '' })}>Tirar imagem</button>}
        </div>
        {missa.encerramento && <img className="miniatura" src={missa.encerramento} alt="Imagem de encerramento" />}
      </section>
    </>
  )
}

function AposParte({ parte, missa, setMissa, porId, acervo, abrirNova }) {
  const a = missa.apos?.[parte.id] ?? { on: false, ids: [], texto: '' }
  const set = (p) => setMissa((m) => ({ ...m, apos: { ...m.apos, [parte.id]: { ...a, ...p } } }))
  return (
    <div className="apos">
      <label className="opcao">
        <input type="checkbox" checked={a.on} onChange={(e) => set({ on: e.target.checked })} />
        Há alguma oração ou música depois de “{parte.name}”?
      </label>
      {a.on && (
        <div className="recuo">
          {a.ids.length > 0 && (
            <ul className="lista">
              {a.ids.map((id) => porId[id] && (
                <li key={id}>
                  <details>
                    <summary>
                      <span className="titulo">{porId[id].title}</span>
                      <span className="meta">{porId[id].slides.length} {porId[id].slides.length === 1 ? 'slide' : 'slides'}{porId[id].fixed ? ' · texto fixo' : ''}{revisar(porId[id])}</span>
                    </summary>
                    <ol className="previa">{porId[id].slides.map((t, k) => <li key={k}>{t || <em>slide preto</em>}</li>)}</ol>
                  </details>
                  <div className="acoes"><button aria-label={`Tirar ${porId[id].title}`} onClick={() => set({ ids: a.ids.filter((x) => x !== id) })}>Tirar</button></div>
                </li>
              ))}
            </ul>
          )}
          <Busca acervo={acervo} excluir={a.ids} onEscolher={(id) => set({ ids: [...a.ids, id] })} onNova={(t) => abrirNova(parte.id, t)} />
          <label>Ou escreva uma oração ou texto <span className="nota">(cada parágrafo vira um slide)</span>
            <textarea rows={3} value={a.texto} onChange={(e) => set({ texto: e.target.value })} />
          </label>
        </div>
      )}
    </div>
  )
}

function Capa({ logo, cor, data, subtitulo }) {
  const claro = parseInt(cor.slice(0, 2), 16) * 0.3 + parseInt(cor.slice(2, 4), 16) * 0.6 + parseInt(cor.slice(4), 16) * 0.1 > 150
  return (
    <div className="capa" role="img" aria-label={`Prévia da capa: ${dataExtenso(data)}`}>
      <img src={logo} alt="" />
      <div className="faixa" style={{ background: `#${cor}`, color: claro ? '#000' : '#fff' }}>{dataExtenso(data)}</div>
      {subtitulo && <div className="sub">{subtitulo.toUpperCase()}</div>}
      <div className="boas">Sejam todos bem-vindos a Santa Missa.</div>
    </div>
  )
}

function Eucaristia({ missa, setMissa, acervo }) {
  const e = missa.eucaristia
  const set = (p) => setMissa({ ...missa, eucaristia: { ...e, ...p } })
  const oracoes = acervo.filter((m) => m.euc)
  const atual = oracoes.find((m) => m.id === e.id)
  return (
    <section className="painel parte">
      <h2>Oração eucarística</h2>
      <fieldset className="opcoes">
        <legend>O que entra nesta parte?</legend>
        <label className="opcao"><input type="radio" name="euc" checked={e.modo === 'oracao'} onChange={() => set({ modo: 'oracao' })} />Oração eucarística, com as respostas do povo já preenchidas</label>
        {e.modo === 'oracao' && (
          <div className="recuo">
            <select aria-label="Qual oração eucarística" value={e.id} onChange={(ev) => set({ id: ev.target.value })}>
              {oracoes.map((m) => <option key={m.id} value={m.id}>{m.title}</option>)}
            </select>
            {atual && (
              <details><summary className="nota">Ver as {atual.slides.filter(Boolean).length} respostas</summary>
                <ol className="previa">{atual.slides.filter(Boolean).map((s, k) => <li key={k}>{s}</li>)}</ol></details>
            )}
          </div>
        )}
        <label className="opcao"><input type="radio" name="euc" checked={e.modo === 'texto'} onChange={() => set({ modo: 'texto' })} />Um texto no lugar da oração (celebração com diácono, sem consagração)</label>
        {e.modo === 'texto' && (
          <div className="recuo">
            <textarea rows={5} aria-label="Texto no lugar da oração eucarística" value={e.texto} onChange={(ev) => set({ texto: ev.target.value })} placeholder="Escreva a frase ou oração. Cada parágrafo vira um slide." />
          </div>
        )}
        <label className="opcao"><input type="radio" name="euc" checked={e.modo === 'nenhuma'} onChange={() => set({ modo: 'nenhuma' })} />Nada nesta parte</label>
      </fieldset>
      {e.modo !== 'nenhuma' && (
        <label className="opcao"><input type="checkbox" checked={e.fim} onChange={(ev) => set({ fim: ev.target.checked })} />Incluir Amém, “Vosso é o reino” e “O amor de Cristo nos uniu”</label>
      )}
    </section>
  )
}

function Busca({ acervo, excluir, onEscolher, onNova }) {
  const [q, setQ] = useState('')
  const res = useMemo(() => buscarMusicas(acervo.filter((m) => !m.euc && !m.fim), q, excluir), [acervo, q, excluir])
  return (
    <div className="busca">
      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Buscar música"
        placeholder="Buscar música: nome, primeira estrofe ou refrão" />
      {q.trim() && (
        <ul className="resultados">
          {res.map(({ musica, trecho }) => (
            <li key={musica.id}>
              <button onClick={() => { onEscolher(musica.id); setQ('') }}>
                <span className="titulo">{musica.title}</span>
                <span className="meta">{nomeParte(musica.part)}{revisar(musica)}</span>
                {trecho && <span className="trecho">…{trecho.slice(0, 90)}…</span>}
              </button>
            </li>
          ))}
          {!res.length && <li className="vazio">Não achei no acervo.</li>}
          <li><button className="novo" onClick={() => onNova(q.trim())}>Não é essa? Cadastrar “{q.trim()}” com o link da letra</button></li>
        </ul>
      )}
    </div>
  )
}

function Acervo({ acervo, podeEditar, sessao, editando, setEditando, recarregar, partes }) {
  const [porParte, setFiltro] = useState('')
  const [q, setQ] = useState('')
  const base = acervo.filter((m) => !porParte || m.part === porParte)
  const achados = q.trim() ? buscarMusicas(base, q, [], 60).map((r) => r.musica) : base
  return (
    <>
      {sb && (
        <section className="painel barra" aria-label="Conta">
          {sessao ? (<><p className="resumo">Logado como {sessao.user.email}</p><button onClick={logout}>Sair</button></>) : <Entrar />}
        </section>
      )}
      {editando ? (
        <section className="painel">
          <Form key={editando.id || 'nova'} musica={editando} acervo={acervo} partes={partes} podeEditar={podeEditar}
            fechar={() => setEditando(null)} salvou={() => { setEditando(null); recarregar() }} />
        </section>
      ) : (
        <section className="painel">
          <div className="barra">
            <label>Buscar
              <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome, estrofe ou refrão" />
            </label>
            <label>Parte
              <select value={porParte} onChange={(e) => setFiltro(e.target.value)}>
                <option value="">Todas</option>
                {semCapaEFim(partes).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <p className="resumo">{achados.length} {achados.length === 1 ? 'item' : 'itens'}</p>
            <button className="primario" disabled={!podeEditar} onClick={() => setEditando({ id: '', title: '', part: porParte || 'entrada', kind: 'letra', fixed: false, slides: [] })}>Música nova</button>
          </div>
          {!podeEditar && <p className="nota">Entre com sua conta para cadastrar ou editar músicas.</p>}
          <ul className="lista">
            {achados.slice(0, 150).map((m) => (
              <li key={m.id}>
                <span className="titulo">{m.title}</span>
                <span className="meta">{nomeParte(m.part)} · {m.slides.length} slides{revisar(m)}</span>
                <div className="acoes"><button disabled={!podeEditar} onClick={() => setEditando(m)}>Editar</button></div>
              </li>
            ))}
          </ul>
          {achados.length > 150 && <p className="nota">Mostrando 150. Use a busca para achar as outras.</p>}
        </section>
      )}
    </>
  )
}

function Entrar() {
  const [e, setE] = useState('')
  const [s, setS] = useState('')
  const [msg, setMsg] = useState('')
  return (
    <form className="inline" onSubmit={async (ev) => { ev.preventDefault(); const { error } = await login(e, s); setMsg(error ? 'E-mail ou senha incorretos.' : '') }}>
      <label>E-mail<input type="email" required value={e} onChange={(x) => setE(x.target.value)} autoComplete="username" /></label>
      <label>Senha<input type="password" required value={s} onChange={(x) => setS(x.target.value)} autoComplete="current-password" /></label>
      <button className="primario">Entrar</button>
      {msg && <p role="alert" className="erro">{msg}</p>}
    </form>
  )
}

function Form({ musica, acervo, partes, podeEditar, fechar, salvou }) {
  const [m, setM] = useState(musica)
  const [texto, setTexto] = useState(paraTexto(musica.slides))
  const [ocupado, setOcupado] = useState('')
  const [link, setLink] = useState('')
  const [msg, setMsg] = useState('')
  const nova = !musica.id
  const areaRef = useRef(null)
  const opcoes = semCapaEFim(partes)
  const [criandoParte, setCriandoParte] = useState(false)
  const parteDesconhecida = m.part && !opcoes.some((p) => p.id === m.part)
  const slides = deTexto(texto)
  const duplicada = nova ? acharDuplicada(acervo, m.title, slides) : null

  async function buscarLink() {
    setMsg(''); setOcupado('Lendo o site…')
    try {
      const r = await buscarPorLink(link.trim())
      setM((x) => ({ ...x, title: x.title || r.titulo || '' }))
      setTexto(dividirLetra(r.letra).join('\n\n'))
      setMsg(`Letra lida de ${r.fonte}. Confira cada slide antes de salvar.`)
    } catch (e) { setMsg(e.message) } finally { setOcupado('') }
  }

  function quebrarAqui() {
    const el = areaRef.current
    const i = el.selectionStart
    const novo = texto.slice(0, i).replace(/[ \t\n]+$/, '') + '\n\n' + texto.slice(i).replace(/^[ \t\n]+/, '')
    setTexto(novo)
  }

  async function salvar(ev) {
    ev.preventDefault()
    if (!slides.length) return setMsg('Coloque a letra: um slide por bloco, separados por linha em branco.')
    await salvarMusica({ ...m, id: m.id || novoId(m.title), slides })
    salvou()
  }

  return (
    <form className="form" onSubmit={salvar}>
      <h2>{nova ? 'Música nova' : 'Editar música'}</h2>
      <label>Título<input required value={m.title} onChange={(e) => setM({ ...m, title: e.target.value })} /></label>
      <div className="duas">
        <label>Parte da missa
          <select value={criandoParte ? '__nova__' : m.part} onChange={(e) => { if (e.target.value === '__nova__') { setCriandoParte(true); setM({ ...m, part: '' }) } else { setCriandoParte(false); setM({ ...m, part: e.target.value }) } }}>
            {opcoes.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            {parteDesconhecida && !criandoParte && <option value={m.part}>{m.part}</option>}
            <option value="__nova__">+ Nova parte da missa…</option>
          </select>
          {criandoParte && <input required autoFocus placeholder="Nome da nova parte (ex.: Dízimo)" value={m.part} onChange={(e) => setM({ ...m, part: e.target.value.trimStart() })} />}
        </label>
        <label>Tipo de slide
          <select value={m.kind} onChange={(e) => setM({ ...m, kind: e.target.value })}>
            <option value="letra">Letra de canto (Arial 44)</option>
            <option value="resposta">Resposta curta (Calibri 60)</option>
            <option value="oracao">Oração (Calibri 60)</option>
          </select>
        </label>
      </div>
      {duplicada && (
        <p role="alert" className="erro">Já existe no acervo: <strong>{duplicada.title}</strong> ({nomeParte(duplicada.part)}). Use a existente em vez de criar outra.
          <button type="button" onClick={() => { setM(duplicada); setTexto(paraTexto(duplicada.slides)) }}>Editar a existente</button></p>
      )}
      <fieldset>
        <legend>Trazer a letra de um site</legend>
        <div className="linha-botoes">
          <input type="url" className="largo" placeholder="Cole o link do site com a letra" aria-label="Link da letra" value={link} onChange={(e) => setLink(e.target.value)} />
          <button type="button" disabled={!link.trim() || !!ocupado} onClick={buscarLink}>Buscar letra no site</button>
        </div>
        {ocupado && <p className="nota" role="status">{ocupado}</p>}
        {msg && <p className="nota" role="status">{msg}</p>}
      </fieldset>
      <div className="editor">
        <div className="editor-texto">
          <label>Texto dos slides
            <textarea ref={areaRef} rows={9} value={texto} onChange={(e) => setTexto(e.target.value)} />
          </label>
          <p className="nota">Linha em branco = novo slide. Clique no texto onde quer cortar e use o botão. <code>{PRETO}</code> numa linha sozinha = slide preto.</p>
          <div className="linha-botoes">
            <button type="button" onClick={quebrarAqui}>Quebrar slide onde está o cursor</button>
            <button type="button" onClick={() => setTexto(dividirLetra(texto.replace(/\n\s*\n/g, '\n')).join('\n\n'))}>Dividir tudo automaticamente</button>
            <button type="button" onClick={() => setTexto(texto.replace(/\n\s*\n/g, '\n'))}>Juntar tudo em um slide</button>
          </div>
        </div>
        <div className="editor-previa" aria-label="Como vai ficar">
          <p className="nota"><strong>{slides.length}</strong> {slides.length === 1 ? 'slide' : 'slides'} · como vai ficar</p>
          <div className="slides">
            {slides.map((t, i) => <SlidePrevia key={i} n={i + 1} texto={t} kind={m.kind} />)}
            {!slides.length && <p className="vazio">Os slides aparecem aqui.</p>}
          </div>
        </div>
      </div>
      <div className="acoes fim">
        {!nova && <button type="button" className="perigo" disabled={!podeEditar} onClick={async () => { if (confirm(`Excluir “${m.title}” do acervo?`)) { await excluirMusica(m.id); salvou() } }}>Excluir</button>}
        <button type="button" onClick={fechar}>Cancelar</button>
        <button className="primario" disabled={!podeEditar}>Salvar</button>
      </div>
    </form>
  )
}

// Prévia fiel do slide: fundo preto, texto branco negrito centralizado, no mesmo tamanho que o .pptx usa.
function SlidePrevia({ texto, kind, n }) {
  const base = kind === 'letra' ? 44 : 60
  const tam = fitSize(texto || ' ', base)
  return (
    <figure className="slide" aria-label={`Slide ${n}`}>
      <figcaption>{n}</figcaption>
      {texto
        ? <p style={{ fontSize: `${(tam / 960) * 100}cqw`, fontFamily: kind === 'letra' ? 'Arial, sans-serif' : 'Calibri, Carlito, Arial, sans-serif' }}>{texto}</p>
        : <p className="preto">slide preto</p>}
    </figure>
  )
}
