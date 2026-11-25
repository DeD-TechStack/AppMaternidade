// node --test web/scripts/ativosGrao.test.mjs (from the worktree root). C5: the one paper grain on the drawn Início layers
// (web/scripts/ativos/texturizar.py, strength 0.70, leader decision 25/11 t_d359f4c2). Five checks, each one with a negative
// fixture that goes through the SAME helper as the real files:
//   1. ground pixels are byte-exact to BASE (b20c4a98, read with `git show`; lossy files: interior ground within the encoder drift)
//   2. the drawn-area luminance median stays within +-1 of the flat
//   3. grain amplitude <= 3 % of 255 (the tile, and the real delta of every lossless file)
//   4. byte ratio <= 2.5 of the flat encode (and of the BASE file)
//   5. one tile sha256 in every PROVENANCE row, and it is the tile the script builds
// If the BASE git object is not reachable (shallow clone), only the checks that need it are skipped, with a message.
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { after, test } from 'node:test'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const RAIZ = fileURLToPath(new URL('../../', import.meta.url))
const BASE = 'b20c4a9846b908a7a1d8888f2d68a2ee7cdf56c7'
const SCRIPT = join(RAIZ, 'web/scripts/ativos/texturizar.py')
const TETO_RAZAO = 2.5
const AMPLITUDE_MAX = Math.floor(0.03 * 255) // 7 levels
const MEDIANA_LUMINANCIA = 1
const DERIVA_CODEC = 3 // lossy ground: the largest channel drift a re-encode may leave in the interior of a flat region
const RAIO_INTERIOR = 3
const FRACAO_DERIVA = 0.006 // measured at strength 0.70: at most about 0.4 % of the interior ground (the 900 px M05 plate)

const D_INICIO = join(RAIZ, 'web/src/assets/cenas/inicio')
const D_FAIXAS = join(RAIZ, 'web/src/assets/cenas/inicio-faixas')
const D_FAIXAS_PUB = join(RAIZ, 'web/public/cenas/inicio-faixas')
const D_ACESSO = join(RAIZ, 'web/public/cenas/acesso')
const PROVENIENCIAS = {
  inicio: join(D_INICIO, 'PROVENANCE.md'),
  faixas: join(D_FAIXAS, 'PROVENANCE.md'),
  acesso: join(D_ACESSO, 'PROVENANCE.md'),
}

const hex = (s) => [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16))
const T = {
  paredeDia: hex('F8F6EB'),
  paredeNoite: hex('2B2320'),
  chaoDia: hex('EADDC5'),
  chaoNoite: hex('6E6560'),
  luzM05a: hex('F5BA4D'),
  luzM05b: hex('FDCA64'),
  luzM04a: hex('F5B54A'),
  luzM04b: hex('F5B74F'),
  vidro: hex('18110F'),
}
const FICHAS = {
  m05: { tokens: [T.paredeDia, T.paredeNoite, T.chaoDia, T.chaoNoite, T.luzM05a, T.luzM05b] },
  m06: { tokens: [T.paredeNoite, T.chaoNoite, T.chaoDia, T.paredeDia] },
  m04: { tokens: [T.paredeDia, T.paredeNoite, T.chaoDia, T.luzM04a, T.luzM04b] },
  faixa: { tokens: [T.paredeDia, T.paredeNoite, T.chaoDia, T.luzM04a, T.luzM04b], linhasPlanas: [824, 837] },
  a05: { tokens: [], alfa: true, vidro: true, floorLine: true },
  porta: { tokens: [T.paredeNoite] },
}

function arquivos() {
  const lista = []
  const add = (dir, nome, prov, ficha, perda) => lista.push({ dir, nome, prov, ficha, perda })
  for (const sufixo of ['1672w', '900w', '390c-390w', '390c-780w', '390c-1170w']) {
    for (const ext of ['webp', 'avif']) add(D_INICIO, `m05-sol-${sufixo}.${ext}`, 'inicio', 'm05', true)
  }
  for (const w of [350, 600, 700, 1200]) for (const ext of ['webp', 'avif']) add(D_INICIO, `m04-recorte-${w}w.${ext}`, 'inicio', 'm04', true)
  for (const w of [792, 900]) add(D_INICIO, `m06-apagada-${w}w.webp`, 'inicio', 'm06', true)
  add(D_FAIXAS, 'm04-faixa-1200w.webp', 'faixas', 'faixa', false)
  add(D_FAIXAS, 'a05-rua-fundo-1672w.webp', 'faixas', 'a05', false)
  for (const w of [1254, 780, 720, 390]) add(D_FAIXAS_PUB, `porta-noite-${w}w.webp`, 'faixas', 'porta', false)
  for (const w of [1254, 780, 720, 390]) add(D_ACESSO, `porta-${w}w.webp`, 'acesso', 'porta', true)
  return lista
}
const ARQUIVOS = arquivos()

// ---- helpers ---------------------------------------------------------------------------------------------------------
const TMP = mkdtempSync(join(tmpdir(), 'ativos-grao-'))
after(() => rmSync(TMP, { recursive: true, force: true }))

function gitBase(abs) {
  const rel = relative(RAIZ, abs).replaceAll('\\', '/')
  const r = spawnSync('git', ['-C', RAIZ, 'show', `${BASE}:${rel}`], { maxBuffer: 1 << 28 })
  return r.status === 0 ? r.stdout : null
}

async function decodificar(buf) {
  const { data, info } = await sharp(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return { data, w: info.width, h: info.height }
}

const luma = (r, g, b) => (77 * r + 150 * g + 29 * b + 128) >> 8

function perto(data, i, rgb, tol) {
  return Math.abs(data[i] - rgb[0]) <= tol && Math.abs(data[i + 1] - rgb[1]) <= tol && Math.abs(data[i + 2] - rgb[2]) <= tol
}

/** Ground of the BASE raster: the exact tokens within `tol`, plus (A05) the transparent sky, the unlit glass and the street strip. */
function chao(base, ficha, tol, extra = {}) {
  const { data, w, h } = base
  const m = new Uint8Array(w * h)
  for (let p = 0; p < w * h; p++) {
    const i = p * 4
    let g = false
    if (ficha.alfa && data[i + 3] === 0) g = true
    else if (ficha.vidro && perto(data, i, T.vidro, 2)) g = true
    else if (ficha.floorLine && Math.floor(p / w) >= extra.linhaDoChao) g = true
    else {
      for (const t of ficha.tokens) {
        if (perto(data, i, t, tol)) {
          g = true
          break
        }
      }
    }
    m[p] = g ? 1 : 0
  }
  return m
}

/** Pixels whose whole (2r+1) x (2r+1) neighbourhood is ground. */
function interior(mask, w, h, r) {
  if (r === 0) return mask
  const horizontal = new Uint8Array(w * h)
  for (let y = 0; y < h; y++) {
    const soma = new Int32Array(w + 1)
    for (let x = 0; x < w; x++) soma[x + 1] = soma[x] + mask[y * w + x]
    for (let x = r; x < w - r; x++) horizontal[y * w + x] = soma[x + r + 1] - soma[x - r] === 2 * r + 1 ? 1 : 0
  }
  const saida = new Uint8Array(w * h)
  for (let x = 0; x < w; x++) {
    const soma = new Int32Array(h + 1)
    for (let y = 0; y < h; y++) soma[y + 1] = soma[y] + horizontal[y * w + x]
    for (let y = r; y < h - r; y++) saida[y * w + x] = soma[y + r + 1] - soma[y - r] === 2 * r + 1 ? 1 : 0
  }
  return saida
}

function medianaDe(hist, n) {
  const lo = Math.floor((n - 1) / 2)
  const hi = Math.floor(n / 2)
  let acc = 0
  let vlo = -1
  let vhi = -1
  for (let v = 0; v < hist.length; v++) {
    acc += hist[v]
    if (vlo < 0 && acc > lo) vlo = v
    if (vhi < 0 && acc > hi) {
      vhi = v
      break
    }
  }
  return (vlo + vhi) / 2
}

// ---- the five checks, each a pure function of rasters or numbers ---------------------------------------------------------
/** Lossless: every ground pixel (and, in A05, every alpha) is identical to BASE. */
function checarChaoExato(nome, base, novo, mascara, linhasPlanas) {
  let diferentes = 0
  let primeiro = -1
  const { data: a, w, h } = base
  const b = novo.data
  for (let p = 0; p < w * h; p++) {
    const i = p * 4
    const linha = Math.floor(p / w)
    const plano = linhasPlanas && linha >= linhasPlanas[0] && linha < linhasPlanas[1]
    if (!mascara[p] && !plano) continue
    const igual = a[i + 3] === b[i + 3] && (a[i + 3] === 0 || (a[i] === b[i] && a[i + 1] === b[i + 1] && a[i + 2] === b[i + 2]))
    if (!igual) {
      diferentes += 1
      if (primeiro < 0) primeiro = p
    }
  }
  assert.equal(diferentes, 0, `${nome}: ${diferentes} ground pixel(s) differ from BASE, first at x ${primeiro % w}, y ${Math.floor(primeiro / w)}`)
}

/**
 * Lossy: the interior of the ground keeps the BASE value. A re-encode leaves codec drift (a few levels, and isolated blocks
 * beside a drawn edge reach about 20 where the encoder re-spends bits), the grain would move a whole region by 3 to 5.
 * So: at most FRACAO_DERIVA of the interior pixels may move by more than DERIVA_CODEC levels.
 */
function checarChaoInterior(nome, base, novo, interna) {
  let max = 0
  let acima = 0
  let n = 0
  let onde = -1
  const { data: a, w, h } = base
  const b = novo.data
  for (let p = 0; p < w * h; p++) {
    if (!interna[p]) continue
    const i = p * 4
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]))
    n += 1
    if (d > DERIVA_CODEC) {
      acima += 1
      if (onde < 0) onde = p
    }
    if (d > max) max = d
  }
  assert.ok(n > 0, `${nome}: no interior ground pixels`)
  assert.ok(
    acima / n <= FRACAO_DERIVA,
    `${nome}: ${acima} of ${n} interior ground pixels moved by more than ${DERIVA_CODEC} levels (${((100 * acima) / n).toFixed(3)} %, limit ${100 * FRACAO_DERIVA} %), first at x ${onde % w}, y ${Math.floor(onde / w)}`,
  )
  return { max, acima, n }
}

/** The luminance median of the drawn area (everything that is not ground) of the new raster vs the flat one. */
function medianasDesenhadas(base, novo, mascara) {
  const hb = new Float64Array(256)
  const hn = new Float64Array(256)
  let n = 0
  const { data: a, w, h } = base
  const b = novo.data
  for (let p = 0; p < w * h; p++) {
    if (mascara[p]) continue
    const i = p * 4
    if (a[i + 3] === 0) continue
    hb[luma(a[i], a[i + 1], a[i + 2])] += 1
    hn[luma(b[i], b[i + 1], b[i + 2])] += 1
    n += 1
  }
  assert.ok(n > 1000, 'the drawn area is empty')
  return { base: medianaDe(hb, n), novo: medianaDe(hn, n), n }
}
function checarMediana(nome, m) {
  assert.ok(Math.abs(m.novo - m.base) <= MEDIANA_LUMINANCIA, `${nome}: drawn-area luminance median ${m.base} -> ${m.novo}, more than +-${MEDIANA_LUMINANCIA}`)
}

/** Largest channel delta of the grain and its mean on the drawn luminance. Only meaningful where the file is lossless. */
function amplitudes(base, novo, mascara) {
  let max = 0
  let soma = 0
  let n = 0
  const { data: a, w, h } = base
  const b = novo.data
  for (let p = 0; p < w * h; p++) {
    const i = p * 4
    if (a[i + 3] === 0) continue
    const d = Math.max(Math.abs(a[i] - b[i]), Math.abs(a[i + 1] - b[i + 1]), Math.abs(a[i + 2] - b[i + 2]))
    if (d > max) max = d
    if (!mascara[p]) {
      soma += luma(b[i], b[i + 1], b[i + 2]) - luma(a[i], a[i + 1], a[i + 2])
      n += 1
    }
  }
  return { max, media: n ? soma / n : 0 }
}
function checarAmplitude(nome, max) {
  assert.ok(max <= AMPLITUDE_MAX, `${nome}: grain amplitude ${max} levels is over ${AMPLITUDE_MAX} (3 % of 255)`)
}

function checarRazao(nome, bytes, planoBytes) {
  const razao = bytes / planoBytes
  assert.ok(razao <= TETO_RAZAO, `${nome}: ${bytes} B is x${razao.toFixed(2)} of the flat encode ${planoBytes} B, over x${TETO_RAZAO}`)
}

function checarUmaSoTile(linhas) {
  const shas = new Set(linhas.map((l) => l.tile))
  assert.equal(shas.size, 1, `more than one tile sha256 in the PROVENANCE rows: ${[...shas].join(', ')}`)
  return [...shas][0]
}

// ---- PROVENANCE rows ---------------------------------------------------------------------------------------------------
const textos = new Map()
function linhaDe(arquivo) {
  if (!textos.has(arquivo.prov)) textos.set(arquivo.prov, readFileSync(PROVENIENCIAS[arquivo.prov], 'utf8').split(/\r?\n/))
  const re = new RegExp(`(^\\| |^)${arquivo.nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} \\|`)
  const achadas = textos.get(arquivo.prov).filter((l) => re.test(l))
  assert.equal(achadas.length, 1, `${arquivo.nome}: ${achadas.length} PROVENANCE.md row(s), expected one`)
  return achadas[0]
}
function lerGrao(arquivo) {
  const l = linhaDe(arquivo)
  const tile = /tile sha256:([0-9a-f]{64})/.exec(l)
  const plano = /flat sha256:([0-9a-f]{64}) \(BASE ([0-9a-f]{8})\)/.exec(l)
  const razao = /byte ratio ([\d.]+)x of the flat encode \((\d+) B -> (\d+) B\)/.exec(l)
  assert.ok(tile && plano && razao, `${arquivo.nome}: the PROVENANCE row has no GRAIN note (tile sha, flat sha, byte ratio)`)
  return { tile: tile[1], planoSha: plano[1], planoBytes: Number(razao[2]), bytes: Number(razao[3]), razao: Number(razao[1]), linha: l }
}

// ---- analysis of the real files (one pass per file, cached) ---------------------------------------------------------------
const analises = new Map()
async function analisar(arquivo) {
  if (analises.has(arquivo.nome)) return analises.get(arquivo.nome)
  const abs = join(arquivo.dir, arquivo.nome)
  const bufBase = gitBase(abs)
  const r = { arquivo, bufBase }
  if (bufBase) {
    const ficha = FICHAS[arquivo.ficha]
    const base = await decodificar(bufBase)
    const novo = await decodificar(readFileSync(abs))
    assert.equal(`${novo.w}x${novo.h}`, `${base.w}x${base.h}`, `${arquivo.nome}: size changed`)
    const extra = {}
    if (ficha.floorLine) {
      const man = JSON.parse(readFileSync(join(D_FAIXAS_PUB, 'a05-rua.MANIFESTO.json'), 'utf8'))
      extra.linhaDoChao = Math.round(man.floor_line * base.h)
    }
    const tol = arquivo.perda ? 3 : 1
    const mascara = chao(base, ficha, tol, extra)
    r.base = base
    r.novo = novo
    r.mascara = mascara
    r.medianas = medianasDesenhadas(base, novo, mascara)
    r.amp = arquivo.perda ? null : amplitudes(base, novo, mascara)
    r.interna = arquivo.perda ? interior(mascara, base.w, base.h, RAIO_INTERIOR) : null
    // free the big rasters after the checks that need them have run: keep them (30 files, about 200 MB) only until the end
  }
  analises.set(arquivo.nome, r)
  return r
}

function sinalizarSemBase(t, o) {
  t.diagnostic(`SKIPPED (BASE ${BASE.slice(0, 8)} is not reachable through git show): ${o.arquivo.nome}`)
}

// ---- synthetic fixtures ---------------------------------------------------------------------------------------------------
function sintetico(w, h, tokenRgb, desenho) {
  const data = Buffer.alloc(w * h * 4)
  for (let p = 0; p < w * h; p++) {
    data[p * 4] = tokenRgb[0]
    data[p * 4 + 1] = tokenRgb[1]
    data[p * 4 + 2] = tokenRgb[2]
    data[p * 4 + 3] = 255
  }
  const { x0, y0, x1, y1, rgb } = desenho
  for (let y = y0; y < y1; y++) {
    for (let x = x0; x < x1; x++) {
      const i = (y * w + x) * 4
      data[i] = rgb[0]
      data[i + 1] = rgb[1]
      data[i + 2] = rgb[2]
    }
  }
  return { data, w, h }
}
const copia = (r) => ({ data: Buffer.from(r.data), w: r.w, h: r.h })
function somar(r, x, y, delta) {
  const i = (y * r.w + x) * 4
  r.data[i] = Math.max(0, Math.min(255, r.data[i] + delta))
  r.data[i + 1] = Math.max(0, Math.min(255, r.data[i + 1] + delta))
  r.data[i + 2] = Math.max(0, Math.min(255, r.data[i + 2] + delta))
}
const FICHA_SINT = { tokens: [T.paredeNoite] }

// ---- tests ----------------------------------------------------------------------------------------------------------------
test('GRAO-1 ground pixels are byte-exact to BASE (lossless), and the interior of the ground holds within the encoder drift (lossy); negative fixtures', async (t) => {
  const planoSint = sintetico(24, 24, T.paredeNoite, { x0: 8, y0: 8, x1: 16, y1: 16, rgb: [200, 150, 120] })
  const mSint = chao(planoSint, FICHA_SINT, 1, {})
  const bom = copia(planoSint)
  somar(bom, 10, 10, 4) // grain inside the drawn square
  checarChaoExato('fixture', planoSint, bom, mSint)
  const ruim = copia(bom)
  somar(ruim, 2, 2, 1) // one level on one ground pixel
  assert.throws(() => checarChaoExato('fixture', planoSint, ruim, mSint), /1 ground pixel\(s\) differ from BASE, first at x 2, y 2/)
  const planoRuim = copia(bom)
  somar(planoRuim, 3, 5, 0)
  const mAlfa = chao({ ...planoSint }, FICHA_SINT, 1, {})
  assert.throws(() => checarChaoExato('fixture', planoSint, ruim, mAlfa, [0, 4]), /differ from BASE/)
  const interna = interior(mSint, 24, 24, RAIO_INTERIOR)
  const deriva = copia(bom)
  somar(deriva, 1, 1, 2)
  assert.equal(checarChaoInterior('fixture', planoSint, deriva, interna).acima, 0, 'a drift in the outer ring is not interior') // x1,y1 is in the ring
  somar(deriva, 4, 4, DERIVA_CODEC + 1)
  somar(deriva, 20, 20, DERIVA_CODEC + 1) // (4,4) is in the ring too; (20,20) is the last interior pixel
  somar(deriva, 3, 20, DERIVA_CODEC + 1)
  assert.throws(() => checarChaoInterior('fixture', planoSint, deriva, interna), /interior ground pixels moved by more than 3 levels/)
  // a region of grain (a 4-level step over a 6 x 6 patch of interior ground) fails by the same check
  const regiao = copia(bom)
  for (let y = 15; y < 21; y++) for (let x = 15; x < 21; x++) somar(regiao, x, y, 4)
  assert.throws(() => checarChaoInterior('fixture', planoSint, regiao, interna), /moved by more than 3 levels/)

  for (const arquivo of ARQUIVOS) {
    const o = await analisar(arquivo)
    if (!o.bufBase) {
      sinalizarSemBase(t, o)
      continue
    }
    if (arquivo.perda) {
      const r = checarChaoInterior(arquivo.nome, o.base, o.novo, o.interna)
      t.diagnostic(`${arquivo.nome}: interior ground ${r.n} px, max drift ${r.max}, ${r.acima} px over ${DERIVA_CODEC} levels`)
    } else {
      checarChaoExato(arquivo.nome, o.base, o.novo, o.mascara, FICHAS[arquivo.ficha].linhasPlanas)
    }
  }
})

test('GRAO-2 the luminance median of the drawn area stays within +-1 of the flat; negative fixture', async (t) => {
  const plano = sintetico(40, 40, T.paredeNoite, { x0: 4, y0: 4, x1: 36, y1: 36, rgb: [180, 140, 110] })
  const m = chao(plano, FICHA_SINT, 1, {})
  const igual = copia(plano)
  checarMediana('fixture', medianasDesenhadas(plano, igual, m))
  const claro = copia(plano)
  for (let y = 4; y < 36; y++) for (let x = 4; x < 36; x++) somar(claro, x, y, 2)
  assert.throws(() => checarMediana('fixture', medianasDesenhadas(plano, claro, m)), /luminance median .* more than \+-1/)
  for (const arquivo of ARQUIVOS) {
    const o = await analisar(arquivo)
    if (!o.bufBase) {
      sinalizarSemBase(t, o)
      continue
    }
    checarMediana(arquivo.nome, o.medianas)
    t.diagnostic(`${arquivo.nome}: drawn luminance median ${o.medianas.base} -> ${o.medianas.novo} (${o.medianas.n} px)`)
  }
})

test('GRAO-3 grain amplitude is at most 3 % of 255: the tile and every lossless file; negative fixture', async (t) => {
  assert.equal(AMPLITUDE_MAX, 7)
  checarAmplitude('fixture', 7)
  assert.throws(() => checarAmplitude('fixture', 8), /amplitude 8 levels is over 7/)
  // the tile itself
  const destino = join(TMP, 'tile.png')
  const r = spawnSync('py', ['-3.12', '-I', '-X', 'utf8', SCRIPT, '--tile', '--tile-out', destino], { encoding: 'utf8' })
  if (r.status !== 0) {
    t.diagnostic(`SKIPPED the tile amplitude (py -3.12 not available: ${String(r.stderr || r.error).slice(0, 120)})`)
  } else {
    const tile = await sharp(destino).greyscale().raw().toBuffer({ resolveWithObject: true })
    assert.equal(`${tile.info.width}x${tile.info.height}`, '512x512')
    let max = 0
    let soma = 0
    for (const v of tile.data) {
      max = Math.max(max, Math.abs(v - 128))
      soma += v - 128
    }
    checarAmplitude('tile', max)
    assert.ok(Math.abs(soma / tile.data.length) < 0.05, `tile mean ${soma / tile.data.length} is not zero-mean`)
    t.diagnostic(`tile peak ${max} levels (${((100 * max) / 255).toFixed(2)} %), mean ${(soma / tile.data.length).toFixed(4)}`)
  }
  for (const arquivo of ARQUIVOS) {
    if (arquivo.perda) continue // a re-encode adds codec noise to the delta: those files are held by the tile and by checks 1 and 2
    const o = await analisar(arquivo)
    if (!o.bufBase) {
      sinalizarSemBase(t, o)
      continue
    }
    checarAmplitude(arquivo.nome, o.amp.max)
    assert.ok(Math.abs(o.amp.media) <= 1.5, `${arquivo.nome}: the grain is not zero-mean on the drawn area (mean ${o.amp.media.toFixed(2)})`)
    t.diagnostic(`${arquivo.nome}: max delta ${o.amp.max}, mean luma delta ${o.amp.media.toFixed(2)}`)
  }
})

test('GRAO-4 byte ratio is at most 2.5 of the flat encode (and of the BASE file); the row states the real file size; negative fixture', async (t) => {
  checarRazao('fixture', 25000, 10000)
  assert.throws(() => checarRazao('fixture', 25001, 10000), /x2\.50 of the flat encode 10000 B, over x2\.5|x2\.5\d of the flat encode/)
  for (const arquivo of ARQUIVOS) {
    const g = lerGrao(arquivo)
    const bytes = statSync(join(arquivo.dir, arquivo.nome)).size
    assert.equal(g.bytes, bytes, `${arquivo.nome}: the PROVENANCE row says ${g.bytes} B, the file has ${bytes} B`)
    checarRazao(arquivo.nome, bytes, g.planoBytes)
    const bufBase = gitBase(join(arquivo.dir, arquivo.nome))
    if (!bufBase) {
      t.diagnostic(`SKIPPED the ratio against the BASE file (git object not reachable): ${arquivo.nome}`)
      continue
    }
    checarRazao(`${arquivo.nome} (BASE file)`, bytes, bufBase.length)
  }
})

test('GRAO-5 one tile sha256 in every PROVENANCE row, and it is the tile texturizar.py builds; negative fixture', (t) => {
  const a = 'a'.repeat(64)
  const b = 'b'.repeat(64)
  assert.equal(checarUmaSoTile([{ tile: a }, { tile: a }]), a)
  assert.throws(() => checarUmaSoTile([{ tile: a }, { tile: b }]), /more than one tile sha256/)
  const linhas = ARQUIVOS.map((arquivo) => lerGrao(arquivo))
  const tile = checarUmaSoTile(linhas)
  assert.equal(linhas.length, ARQUIVOS.length)
  const r = spawnSync('py', ['-3.12', '-I', '-X', 'utf8', SCRIPT, '--tile'], { encoding: 'utf8' })
  if (r.status !== 0) {
    t.diagnostic(`SKIPPED the comparison with the script's tile (py -3.12 not available): the rows agree on ${tile}`)
    return
  }
  assert.equal(r.stdout.trim(), tile, 'the tile of the rows is not the tile texturizar.py builds')
})
