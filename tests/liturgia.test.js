import test from 'node:test'
import assert from 'node:assert/strict'
import { liturgia, pascoa } from '../src/lib/liturgia.js'

const iso = (d) => d.toISOString().slice(0, 10)

test('Páscoa conhecida', () => {
  assert.equal(iso(pascoa(2025)), '2025-04-20')
  assert.equal(iso(pascoa(2026)), '2026-04-05')
})

test('Advento: roxo, 3º domingo rosa, sábado usa liturgia do domingo', () => {
  assert.deepEqual(liturgia('2025-12-14'), { tempo: 'Advento', cor: 'rosa', nome: '3º Domingo do Advento' })
  assert.equal(liturgia('2025-12-20').nome, '4º Domingo do Advento') // sábado → domingo 21/12
  assert.equal(liturgia('2025-12-20').cor, 'roxo')
  assert.equal(liturgia('2025-11-30').nome, '1º Domingo do Advento')
})

test('Tempo Comum: sábado 10/10/2026 → 28º domingo, verde (modelo do app)', () => {
  const l = liturgia('2026-10-10')
  assert.equal(l.cor, 'verde')
  assert.equal(l.nome, '28º Domingo do Tempo Comum')
})

test('Tempo Comum antes da Quaresma e Cristo Rei', () => {
  assert.equal(liturgia('2026-01-18').nome, '2º Domingo do Tempo Comum')
  assert.equal(liturgia('2025-11-23').nome, 'Cristo Rei do Universo')
})

test('Quaresma, Ramos, Páscoa, Pentecostes', () => {
  assert.equal(liturgia('2026-02-22').nome, '1º Domingo da Quaresma')
  assert.equal(liturgia('2026-03-29').nome, 'Domingo de Ramos')
  assert.equal(liturgia('2026-03-29').cor, 'vermelho')
  assert.equal(liturgia('2026-04-05').nome, 'Domingo da Páscoa')
  assert.equal(liturgia('2026-05-24').cor, 'vermelho')
})

test('Natal e Batismo', () => {
  assert.equal(liturgia('2025-12-25').cor, 'branco')
  assert.equal(liturgia('2026-01-11').nome, 'Batismo do Senhor')
})
