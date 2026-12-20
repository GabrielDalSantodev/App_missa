import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { montarPptx, fitSize, dataExtenso } from '../src/lib/pptx.js'
import { dividirLetra, acharDuplicada } from '../src/lib/split.js'

const seed = JSON.parse(readFileSync(new URL('../src/data/seed.json', import.meta.url)))
const capa = 'data:image/png;base64,' + readFileSync(new URL('../public/brasao.png', import.meta.url)).toString('base64')

test('dataExtenso', () => assert.equal(dataExtenso('2026-10-10'), 'SÁBADO, 10 DE OUTUBRO DE 2026'))

test('fitSize reduz fonte para texto longo e mantém para curto', () => {
  assert.equal(fitSize('AMÉM.', 44), 44)
  assert.ok(fitSize('X '.repeat(400), 44) < 44)
})

test('dividirLetra: estrofes viram slides em caixa alta', () => {
  const r = dividirLetra('Ide por todo\no universo\n\nEu vim salvar')
  assert.deepEqual(r, ['IDE POR TODO O UNIVERSO', 'EU VIM SALVAR'])
  assert.ok(dividirLetra(('linha longa de teste\n').repeat(30)).every((s) => s.length <= 260))
})

test('acharDuplicada por título ou começo da letra', () => {
  const ac = [{ title: 'Ide por todo o universo', slides: ['IDE POR TODO O UNIVERSO MEU REINO ANUNCIAR DIZEI A TODOS OS POVOS'] }]
  assert.ok(acharDuplicada(ac, 'IDE  por todo o Universo!', []))
  assert.ok(acharDuplicada(ac, 'outro', ['Ide por todo o universo, meu reino anunciar. Dizei a todos os povos']))
  assert.equal(acharDuplicada(ac, 'nada a ver', ['abc']), undefined)
})

test('missa completa do modelo gera o pptx esperado', async () => {
  const padrao = seed.items.filter((i) => i.padrao)
  const partes = seed.parts.map((p) => ({ id: p.id, itens: padrao.filter((i) => i.part === p.id) }))
  const pptx = montarPptx({ data: '2026-10-10', capa, cor: '009242', subtitulo: '28º Domingo do Tempo Comum', partes })
  const esperado = 1 + partes.filter((p) => p.itens.length).length + padrao.reduce((n, i) => n + i.slides.length, 0)
  assert.equal(pptx.slides.length, esperado)
  const buf = await pptx.write({ outputType: 'nodebuffer' })
  mkdirSync(new URL('../.out/', import.meta.url), { recursive: true })
  writeFileSync(new URL('../.out/teste.pptx', import.meta.url), buf)
  assert.ok(buf.length > 20000)
})

import { buscarMusicas } from '../src/lib/split.js'
import { extrairLetraHtml } from '../supabase/functions/buscar-letra/parse.js'

test('buscarMusicas acha por título e por estrofe, ignora já escolhidas', () => {
  const ac = seed.items
  assert.ok(buscarMusicas(ac, 'ide por todo').some((r) => r.musica.id === 'ide-por-todo-o-universo'))
  const porLetra = buscarMusicas(ac, 'convite do rei prova')
  assert.ok(porLetra.some((r) => r.musica.id === 'um-rei-fez-um-banquete'))
  assert.ok(!buscarMusicas(ac, 'ide por todo', ['ide-por-todo-o-universo']).some((r) => r.musica.id === 'ide-por-todo-o-universo'))
  assert.deepEqual(buscarMusicas(ac, '   '), [])
})

test('extrairLetraHtml lê estrofes e título de uma página de letra', () => {
  const html = `<html><head><meta property="og:title" content="Ide por Todo o Universo - Padre Zezinho - LETRAS.MUS.BR"><script>var x="<p>a<br>b</p>"</script></head>
  <body><nav><p>menu<br>menu</p></nav><div class="lyric-original"><p>Ide por todo o universo<br/>Meu reino anunciar<br/>Dizei a todos os povos</p>
  <p>Quero que todos conhe&ccedil;am<br>A luz da verdade &amp; paz</p></div></body></html>`
  const r = extrairLetraHtml(html)
  assert.equal(r.titulo, 'Ide por Todo o Universo - Padre Zezinho')
  assert.equal(r.letra.split('\n\n').length, 2)
  assert.ok(r.letra.includes('Meu reino anunciar') && r.letra.includes('verdade & paz') && !r.letra.includes('menu'))
})

test('extrairLetraHtml tira acordes, rótulos e rodapé de página de cifra', () => {
  const html = `<html><head><title>Alfa e Ômega - Cifra Club</title></head><body><pre class="cifra-letra">[Intro] <b>C#M</b>  <b>B</b>  <b>A/B</b>

<b>A</b>     <b>C#M</b>
Alfa, Ômega, princípio e fim
<b>F#M</b>    <b>B7</b>
Ele é, Ele é

C#M   B   A
E para sempre cantarei

Informações da música
Composição: Eugênio Jorge</pre></body></html>`
  const l = extrairLetraHtml(html).letra
  assert.equal(l, 'Alfa, Ômega, princípio e fim\nEle é, Ele é\n\nE para sempre cantarei')
})

test('extrairLetraHtml tira acorde solto no meio da letra, mas mantém "em"', () => {
  const html = `<pre class="letra">Ele é BM Alfa
F#m7 Vivo em mim e C/G Deus</pre>`
  const l = extrairLetraHtml(html).letra
  assert.ok(!/BM|F#m7|C\/G/.test(l) && l.includes('Vivo em mim'), l)
})

test('acervo importado: ids únicos, partes válidas, todos com slides', () => {
  const ids = new Set(seed.items.map((i) => i.id))
  assert.equal(ids.size, seed.items.length)
  const partes = new Set(seed.parts.map((p) => p.id))
  assert.ok(seed.items.every((i) => partes.has(i.part) && i.slides.length > 0 && i.title))
  assert.ok(seed.items.length > 400)
})
