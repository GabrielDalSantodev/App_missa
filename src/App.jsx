import { useEffect, useMemo, useState } from 'react'
import { PARTES, carregarAcervo, salvarMusica, excluirMusica, novoId, selecaoPadrao, sb, login, logout } from './lib/store.js'
import { baixarPptx, dataExtenso } from './lib/pptx.js'
import { dividirLetra, acharDuplicada, buscarMusicas } from './lib/split.js'
import { buscarPorLink } from './lib/extrair.js'

const LS_MISSA = 'missa.atual.v1'
const hoje = () => new Date().toISOString().slice(0, 10)
const nomeParte = (id) => PARTES.find((p) => p.id === id)?.name ?? id
const PARTES_EDITAVEIS = PARTES.filter((p) => !['capa', 'encerramento'].includes(p.id))
const PRETO = '[preto]'
const revisar = (m) => (m.rascunho ? ' · revisar título' : m.versao === 'nao-identificada' ? ' · versão não identificada' : '')
const paraTexto = (slides) => slides.map((s) => s || PRETO).join('\n\n')
const deTexto = (t) => t.split(/\n\s*\n/).map((s) => s.trim()).map((s) => (s === PRETO ? '' : s)).filter((s, i, a) => s || a.length > 1)

export default function App() {
  const [aba, setAba] = useState('missa')
  const [acervo, setAcervo] = useState([])
  const [erro, setErro] = useState('')
  const [sessao, setSessao] = useState(null)
  const [missa, setMissa] = useState(() => ({ data: hoje(), selecao: selecaoPadrao(), encerramento: '', ...JSON.parse(localStorage.getItem(LS_MISSA) || '{}') }))
  const [editando, setEditando] = useState(null) // música em edição (ou nova)

  const recarregar = () => carregarAcervo().then(setAcervo).catch((e) => setErro(e.message))
  useEffect(() => { recarregar() }, [])
  useEffect(() => localStorage.setItem(LS_MISSA, JSON.stringify(missa)), [missa])
  useEffect(() => {
    if (!sb) return
    sb.auth.getSession().then(({ data }) => setSessao(data.session))
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSessao(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const porId = useMemo(() => Object.fromEntries(acervo.map((m) => [m.id, m])), [acervo])
  const podeEditar = !sb || !!sessao
  const totalSlides = 1 + Object.values(missa.selecao).reduce((n, ids) => n + (ids.length ? 1 : 0) + ids.reduce((k, id) => k + (porId[id]?.slides.length ?? 0), 0), 0)

  const setIds = (parte, ids) => setMissa((m) => ({ ...m, selecao: { ...m.selecao, [parte]: ids } }))

  async function gerar() {
    const partes = PARTES.map((p) => ({ id: p.id, itens: (missa.selecao[p.id] || []).map((id) => porId[id]).filter(Boolean) }))
    await baixarPptx({ data: missa.data, capa: './capa.png', encerramento: missa.encerramento || undefined, partes }, `Missa ${missa.data}.pptx`)
  }

  const abrirNova = (parte, title = '') => { setEditando({ id: '', title, part: parte || 'entrada', kind: 'letra', fixed: false, slides: [] }); setAba('acervo') }

  return (
    <>
      <header className="topo">
        <h1>Slides da Missa</h1>
        <nav aria-label="Seções">
          <button aria-current={aba === 'missa'} onClick={() => setAba('missa')}>Montar missa</button>
          <button aria-current={aba === 'acervo'} onClick={() => setAba('acervo')}>Acervo de músicas</button>
        </nav>
      </header>
      <main>
        {erro && <p role="alert" className="erro">{erro}</p>}
        {aba === 'missa' ? (
          <Missa {...{ missa, setMissa, setIds, porId, acervo, gerar, totalSlides, abrirNova }} />
        ) : (
          <Acervo {...{ acervo, podeEditar, sessao, editando, setEditando, recarregar, abrirNova }} />
        )}
      </main>
    </>
  )
}

function Missa({ missa, setMissa, setIds, porId, acervo, gerar, totalSlides, abrirNova }) {
  const [gerando, setGerando] = useState(false)
  const mover = (parte, i, d) => {
    const ids = [...missa.selecao[parte]]
    ;[ids[i], ids[i + d]] = [ids[i + d], ids[i]]
    setIds(parte, ids)
  }
  const subirImagem = (file) => {
    if (!file) return
    const r = new FileReader()
    r.onload = () => setMissa((m) => ({ ...m, encerramento: String(r.result) }))
    r.readAsDataURL(file)
  }
  return (
    <>
      <section className="barra" aria-label="Missa">
        <label>
          Data da missa
          <input type="date" value={missa.data} onChange={(e) => setMissa({ ...missa, data: e.target.value })} />
        </label>
        <p className="resumo"><strong>{totalSlides}</strong> slides · {dataExtenso(missa.data)}</p>
        <button className="primario" disabled={gerando} onClick={async () => { setGerando(true); try { await gerar() } finally { setGerando(false) } }}>
          {gerando ? 'Gerando…' : 'Baixar .pptx'}
        </button>
      </section>

      <Linha titulo="Capa e boas-vindas" nota="Brasão, data e “Sejam todos bem-vindos a Santa Missa.”" />

      {PARTES_EDITAVEIS.map((p) => {
        const ids = missa.selecao[p.id] || []
        return (
          <section key={p.id} className="parte">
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
                      <button aria-label={`Subir ${m.title}`} disabled={i === 0} onClick={() => mover(p.id, i, -1)}>↑</button>
                      <button aria-label={`Descer ${m.title}`} disabled={i === ids.length - 1} onClick={() => mover(p.id, i, 1)}>↓</button>
                      <button aria-label={`Tirar ${m.title}`} onClick={() => setIds(p.id, ids.filter((x) => x !== id))}>Tirar</button>
                    </div>
                  </li>
                )
              })}
            </ul>
            <Busca acervo={acervo} excluir={ids} onEscolher={(id) => setIds(p.id, [...ids, id])} onNova={(t) => abrirNova(p.id, t)} />
          </section>
        )
      })}

      <section className="parte">
        <h2>Encerramento</h2>
        <p className="nota">Imagem de aviso final (cartaz do próximo evento, por exemplo). Opcional.</p>
        <div className="adicionar">
          <input type="file" accept="image/*" aria-label="Imagem de encerramento" onChange={(e) => subirImagem(e.target.files[0])} />
          {missa.encerramento && <button onClick={() => setMissa({ ...missa, encerramento: '' })}>Tirar imagem</button>}
        </div>
        {missa.encerramento && <img className="miniatura" src={missa.encerramento} alt="Imagem de encerramento" />}
      </section>
    </>
  )
}

function Busca({ acervo, excluir, onEscolher, onNova }) {
  const [q, setQ] = useState('')
  const res = useMemo(() => buscarMusicas(acervo, q, excluir), [acervo, q, excluir])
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

const Linha = ({ titulo, nota }) => (
  <section className="parte fixa"><h2>{titulo}</h2><p className="nota">{nota}</p></section>
)

function Acervo({ acervo, podeEditar, sessao, editando, setEditando, recarregar }) {
  const [porParte, setFiltro] = useState('')
  const lista = acervo.filter((m) => !porParte || m.part === porParte)
  return (
    <>
      {sb && (
        <section className="barra" aria-label="Conta">
          {sessao ? (
            <><p className="resumo">Logado como {sessao.user.email}</p><button onClick={logout}>Sair</button></>
          ) : (
            <Entrar />
          )}
        </section>
      )}
      {editando ? (
        <Form key={editando.id || 'nova'} musica={editando} acervo={acervo} podeEditar={podeEditar}
          fechar={() => setEditando(null)} salvou={() => { setEditando(null); recarregar() }} />
      ) : (
        <>
          <section className="barra">
            <label>Parte
              <select value={porParte} onChange={(e) => setFiltro(e.target.value)}>
                <option value="">Todas</option>
                {PARTES_EDITAVEIS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <p className="resumo">{lista.length} {lista.length === 1 ? 'item' : 'itens'}</p>
            <button className="primario" disabled={!podeEditar} onClick={() => setEditando({ id: '', title: '', part: porParte || 'entrada', kind: 'letra', fixed: false, slides: [] })}>Música nova</button>
          </section>
          {!podeEditar && <p className="nota">Entre com sua conta para cadastrar ou editar músicas.</p>}
          <ul className="lista">
            {lista.map((m) => (
              <li key={m.id}>
                <span className="titulo">{m.title}</span>
                <span className="meta">{nomeParte(m.part)} · {m.slides.length} slides{revisar(m)}</span>
                <div className="acoes"><button disabled={!podeEditar} onClick={() => setEditando(m)}>Editar</button></div>
              </li>
            ))}
          </ul>
        </>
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

function Form({ musica, acervo, podeEditar, fechar, salvou }) {
  const [m, setM] = useState(musica)
  const [texto, setTexto] = useState(paraTexto(musica.slides))
  const [ocupado, setOcupado] = useState('')
  const [link, setLink] = useState('')
  const [msg, setMsg] = useState('')
  const nova = !musica.id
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
          <select value={m.part} onChange={(e) => setM({ ...m, part: e.target.value })}>
            {PARTES_EDITAVEIS.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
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
          <button type="button" onClick={() => setM(duplicada) || setTexto(paraTexto(duplicada.slides))}>Editar a existente</button></p>
      )}
      <fieldset>
        <legend>Trazer a letra de um site</legend>
        <div className="adicionar">
          <input type="url" className="largo" placeholder="Cole o link do site com a letra" aria-label="Link da letra" value={link} onChange={(e) => setLink(e.target.value)} />
          <button type="button" disabled={!link.trim() || !!ocupado} onClick={buscarLink}>Buscar letra no site</button>
        </div>
        {ocupado && <p className="nota" role="status">{ocupado}</p>}
        {msg && <p className="nota" role="status">{msg}</p>}
      </fieldset>
      <label>Slides (um por bloco, separados por linha em branco; <code>{PRETO}</code> = slide preto)
        <textarea rows={14} value={texto} onChange={(e) => setTexto(e.target.value)} />
      </label>
      <div className="adicionar">
        <button type="button" onClick={() => setTexto(dividirLetra(texto).join('\n\n'))}>Dividir letra colada em slides</button>
        <span className="nota">{slides.length} slides</span>
      </div>
      <div className="acoes fim">
        {!nova && <button type="button" className="perigo" disabled={!podeEditar} onClick={async () => { if (confirm(`Excluir “${m.title}” do acervo?`)) { await excluirMusica(m.id); salvou() } }}>Excluir</button>}
        <button type="button" onClick={fechar}>Cancelar</button>
        <button className="primario" disabled={!podeEditar}>Salvar</button>
      </div>
    </form>
  )
}
