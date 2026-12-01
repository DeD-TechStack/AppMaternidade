// Capturas de página inteira do produto. Uso:
//   node .oc/capturar.mjs <pasta> <caso>:<tema>:<largura>x<altura>[:fonte200|:zoom200|:menu|:submenu|:foco] ...
// Nome do arquivo: <caso>_<tema>_<largura>[_<extra>].png
// Extras de estado (só a janela, sem recortes): `menu` abre o menu do celular (largura < 768),
// `submenu` abre o submenu "+ Em breve" do cabeçalho (largura >= 768), `foco` leva o foco por Tab
// (teclado de verdade) até o primeiro campo da página e captura o anel de foco.
//
// 14/11/2026 (RODADA-AUTH), fail-closed: a case whose route starts with app or moderacao signs in first with the
// in-memory demo account (read from web/src/dados/conta.demonstracao.ts; CAPTURA_EMAIL / CAPTURA_SENHA override).
// Per case it asserts location.pathname == the case's path (CASOS[caso].caminho, else its rota), an h1 that is not
// the login one, innerWidth/devicePixelRatio == the requested viewport, and the decoded PNG size (image and strips)
// == viewport x DPR. One line `CAPTURA_OK <nome> caminho=... png=WxH sha256=...` per case on stdout (rodada.py
// requires one per case). Any failure: `CAPTURA_FALHOU ...` on stderr, the case's PNG is removed, exit 3.
//
// 14/11/2026 (CAPTURA-MOBILE): width <= 480 is emulated as a phone (Emulation.setDeviceMetricsOverride mobile:true,
// DPR 2, Emulation.setTouchEmulationEnabled). Before the case loads, a scratch page must show a mobile viewport (a meta
// viewport width=980 is honoured) and touch; after load, innerWidth == the width and scrollWidth <= the width (every
// case). The params sent and what was read go to a `CAPTURA_EMULACAO` stdout line and to <pasta>/<nome>.emulacao.json.
import { abrirAlvo, abrirCaso, capturarPagina, janela, sondarEmulacao, LARGURA_MAX_CELULAR, avaliar, espera, verificarPagina, tamanhoPng, FalhaDeAssercao } from './cdp.mjs'

import crypto from 'node:crypto'
import fs from 'node:fs'
// Recortes: a imagem inteira de uma página alta é reduzida demais para ler detalhe. Saem em <pasta>/cortes/<nome>_<NN>.png,
// faixas de altura igual à da janela, em 2× (CARTOES_COMUM pede 2×: vem do DSF, abaixo). A última faixa fica ancorada no fim real da página
// (pode sobrepor a anterior), para nunca cortar a última linha do rodapé.
const [pasta, ...specs] = process.argv.slice(2)
// 12/11/2026 (P-52a): o 2× da regra comum vem do dispositivo real (DSF=2, padrão), e os recortes saem com escala 1.
// Antes era DSF 1 com recorte em escala 2: o site servia as imagens @1x e a captura as ampliava (telas borradas).
// DSF=1 ESCALA=2 no ambiente volta ao modo antigo (desde 18/11 só com CAPTURA_PERMITIR_1X=1, controle negativo).
const DSF = Number(process.env.DSF ?? 2)
const ESCALA = Number(process.env.ESCALA ?? (DSF >= 2 ? 1 : 2))
// 18/11/2026 (leader, TYPE-1-r review run 1174): DSF=1 used to pass with exit 0, so a 1x capture could stand in for
// the required real 2x. Fail-closed now: DSF < 2 exits 3 unless CAPTURA_PERMITIR_1X=1 (legacy/negative control only;
// such captures are never acceptance evidence), and every case asserts devicePixelRatio >= 2 below.
const PERMITIR_1X = process.env.CAPTURA_PERMITIR_1X === '1'
if (!(DSF >= 2) && !PERMITIR_1X) {
  console.error(`CAPTURA_FALHOU assercao: DSF=${process.env.DSF} (< 2); the rule needs a real 2x device (deviceScaleFactor=2). CAPTURA_PERMITIR_1X=1 only for a negative control.`)
  process.exit(3)
}
const EXTRAS_DE_ESTADO = new Set(['menu', 'submenu', 'foco'])
// Apaga só os recortes dos casos que esta rodada vai refazer: os de outros casos (de rodadas
// anteriores) continuam na pasta.
fs.mkdirSync(`${pasta}/cortes`, { recursive: true })
for (const spec of specs) {
  const [caso, tema, dims, extra] = spec.split(':')
  if (EXTRAS_DE_ESTADO.has(extra)) continue
  const prefixo = `${caso}_${tema}_${dims.split('x')[0]}${extra ? '_' + extra : ''}_`
  for (const f of fs.readdirSync(`${pasta}/cortes`)) if (f.startsWith(prefixo) && /^\d{2}\.png$/.test(f.slice(prefixo.length))) fs.rmSync(`${pasta}/cortes/${f}`)
}

async function alturaReal(cdp) {
  const m = await cdp.enviar('Page.getLayoutMetrics')
  const fim = await avaliar(
    cdp,
    `Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, document.body.getBoundingClientRect().bottom + window.scrollY, (document.querySelector('[data-rodape]')?.getBoundingClientRect().bottom ?? 0) + window.scrollY)`,
  )
  return { m, altura: Math.ceil(Math.max(m.cssContentSize.height, fim)) }
}

async function cortes(cdp, nomeBase, alturaFaixa) {
  await avaliar(cdp, `(() => { const s = document.createElement('style'); s.id = '__barra'; s.textContent = 'html{overflow-y:scroll !important} .barra-fixa{position:static !important}'; document.head.appendChild(s); return true })()`)
  await espera(150)
  const { altura } = await alturaReal(cdp)
  // The viewport width, like capturarPagina (was clientWidth + 15: 15 CSS px of padding with --hide-scrollbars).
  const vp = await avaliar(cdp, `({ w: window.innerWidth, dpr: window.devicePixelRatio })`)
  const largura = vp.w
  let n = 1
  for (let y = 0; y < altura; y += alturaFaixa) {
    // A última faixa tem a altura cheia e termina no fim da página.
    const topo = y + alturaFaixa > altura ? Math.max(0, altura - alturaFaixa) : y
    const h = Math.min(alturaFaixa, altura - topo)
    const r = await cdp.enviar('Page.captureScreenshot', {
      format: 'png',
      captureBeyondViewport: true,
      clip: { x: 0, y: topo, width: largura, height: h, scale: ESCALA },
    })
    const buf = Buffer.from(r.data, 'base64')
    const png = tamanhoPng(buf)
    const ew = Math.round(largura * vp.dpr * ESCALA)
    const eh = Math.round(h * vp.dpr * ESCALA)
    if (png.largura !== ew || Math.abs(png.altura - eh) > 1) throw new FalhaDeAssercao(`corte ${nomeBase}_${n}: PNG ${png.largura}x${png.altura}, esperado ${ew}x${eh}`)
    fs.writeFileSync(`${pasta}/cortes/${nomeBase}_${String(n).padStart(2, '0')}.png`, buf)
    n += 1
  }
  await avaliar(cdp, `(() => { document.getElementById('__barra')?.remove(); return true })()`)
  return n - 1
}

// 12/11 (P-61, achado I-4): a página inteira saía com as ilustrações `loading="lazy"` em branco, porque nada rolava a
// página antes da captura. Rola de janela em janela até o fim, espera cada imagem terminar e volta ao topo.
// 17/11/2026 (FABLE-D1), fail closed: the old wait resolved on load OR error OR a silent 4000 ms timeout and never checked
// naturalWidth, so JUIZ_20261114d judged captures with empty image slots. Now: force loading=eager on every <img>, scroll
// the full page height once and back to the top, then wait (one 15 s budget) until every <img> is complete with
// naturalWidth > 0 and decoded, and document.fonts.ready. Timeout or any broken image: FalhaDeAssercao listing the
// failing srcs, so no PNG is written for the case (exit 3).
const ESPERA_IMAGENS_MS = 15000
async function rolarParaCarregar(cdp, alturaJanela, nome) {
  await avaliar(cdp, `(() => { for (const i of document.images) i.loading = 'eager'; return true })()`)
  const { altura } = await alturaReal(cdp)
  for (let y = 0; y < altura; y += Math.max(200, Math.floor(alturaJanela * 0.8))) {
    await avaliar(cdp, `(() => { window.scrollTo(0, ${y}); return true })()`)
    await espera(120)
  }
  await avaliar(cdp, `(() => { window.scrollTo(0, ${altura}); return true })()`)
  await espera(120)
  await avaliar(cdp, `(() => { window.scrollTo(0, 0); return true })()`)
  const r = await avaliar(
    cdp,
    `(async () => {
      const inicio = Date.now(), limite = inicio + ${ESPERA_IMAGENS_MS}
      const resta = () => Math.max(0, limite - Date.now())
      const ate = (p) => Promise.race([p, new Promise((ok) => setTimeout(() => ok('tempo'), resta()))])
      const fontes = await ate(document.fonts.ready.then(() => 'ok'))
      while (Date.now() < limite && ![...document.images].every((i) => i.complete)) await new Promise((ok) => setTimeout(ok, 100))
      await ate(Promise.all([...document.images].filter((i) => i.complete && i.naturalWidth > 0).map((i) => i.decode().catch(() => null))))
      const ruins = [...document.images].filter((i) => !(i.complete && i.naturalWidth > 0))
        .map((i) => (i.currentSrc || i.getAttribute('src') || '(sem src)') + ' complete=' + i.complete + ' naturalWidth=' + i.naturalWidth)
      return { total: document.images.length, ruins, fontes, tempo: Date.now() >= limite, ms: Date.now() - inicio, caminho: location.pathname }
    })()`,
  )
  if (r.ruins.length || r.fontes !== 'ok' || r.tempo) {
    throw new FalhaDeAssercao(`${nome}: imagens não carregadas/decodificadas em ${r.caminho} (${r.ruins.length} de ${r.total}${r.tempo ? `, tempo de ${ESPERA_IMAGENS_MS} ms esgotado` : ''}${r.fontes !== 'ok' ? ', document.fonts.ready não resolveu' : ''}): ${r.ruins.join(' | ')}`)
  }
  console.log(`CAPTURA_IMAGENS ${nome} img=${r.total} decodificadas=${r.total} fontes=${r.fontes} ms=${r.ms}`)
  await espera(250)
}

async function teclaTab(cdp) {
  const base = { key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9, nativeVirtualKeyCode: 9 }
  await cdp.enviar('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base })
  await cdp.enviar('Input.dispatchKeyEvent', { type: 'keyUp', ...base })
  await espera(60)
}

async function prepararExtra(cdp, extra) {
  if (extra === 'menu') {
    const ok = await avaliar(cdp, `(() => { const b = document.querySelector('.sb-cab-menu'); if (!b || b.offsetParent === null) return false; b.click(); return true })()`)
    if (!ok) throw new Error('botão do menu do celular não está visível (use largura < 768)')
    await espera(300)
    const aberto = await avaliar(cdp, `!document.querySelector('[data-menu-celular]').hidden`)
    if (!aberto) throw new Error('o menu do celular não abriu')
  } else if (extra === 'submenu') {
    const ok = await avaliar(cdp, `(() => { const b = document.querySelector('.sb-submenu-gatilho'); if (!b || b.offsetParent === null) return false; b.click(); return true })()`)
    if (!ok) throw new Error('gatilho do submenu não está visível (use largura >= 768)')
    await espera(300)
    const aberto = await avaliar(cdp, `!!document.querySelector('.sb-submenu-painel')`)
    if (!aberto) throw new Error('o submenu não abriu')
  } else if (extra === 'foco') {
    for (let i = 0; i < 80; i += 1) {
      await teclaTab(cdp)
      const achou = await avaliar(cdp, `document.activeElement && document.activeElement.matches('main input, main textarea, main select')`)
      if (achou) break
      if (i === 79) throw new Error('o Tab não chegou a um campo da página')
    }
    await espera(250)
    const info = await avaliar(
      cdp,
      `(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); const c = getComputedStyle(e); return { tag: e.tagName, tipo: e.type, id: e.id, focusVisible: e.matches(':focus-visible'), outline: c.outlineStyle + ' ' + c.outlineWidth + ' ' + c.outlineColor, top: Math.round(r.top), bottom: Math.round(r.bottom) } })()`,
    )
    console.log('foco', JSON.stringify(info))
  }
}

const sha = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex')

async function umCaso(cdp, spec) {
  const [caso, tema, dims, extra] = spec.split(':')
  const [w, h] = dims.split('x').map(Number)
  const nome = `${caso}_${tema}_${w}${extra ? '_' + extra : ''}.png`
  // A stale image of an earlier round must never stand in for this one.
  fs.rmSync(`${pasta}/${nome}`, { force: true })
  const registro = `${pasta}/${nome.replace(/\.png$/, '')}.emulacao.json`
  fs.rmSync(registro, { force: true })
  // 14/11/2026 (CAPTURA-MOBILE): width <= 480 is a phone: mobile:true, DPR 2, touch. CAPTURA_MOBILE=0 brings back the
  // old narrow desktop window, for the negative control only; the probe below must then fail the case.
  const celular = w <= LARGURA_MAX_CELULAR
  const mobile = celular && process.env.CAPTURA_MOBILE !== '0'
  const [vw, vh, vd] = extra === 'zoom200' ? [w / 2, h / 2, 2] : [w, h, celular ? 2 : DSF]
  const emulacao = await janela(cdp, vw, vh, vd, mobile)
  const sonda = await sondarEmulacao(cdp)
  console.log(`CAPTURA_EMULACAO ${nome} ${JSON.stringify({ celular, ...emulacao, sonda })}`)
  if (celular && sonda.larguraComMeta980 !== 980) throw new FalhaDeAssercao(`${nome}: largura ${w} <= ${LARGURA_MAX_CELULAR} sem emulação de celular (a meta viewport width=980 deu innerWidth ${sonda.larguraComMeta980}: é uma janela estreita de desktop, mobile:false)`)
  if (celular && !(sonda.maxTouchPoints > 0 && sonda.ponteiroGrosso)) throw new FalhaDeAssercao(`${nome}: largura ${w} <= ${LARGURA_MAX_CELULAR} sem toque (maxTouchPoints ${sonda.maxTouchPoints}, pointer: coarse ${sonda.ponteiroGrosso})`)
  await abrirCaso(cdp, caso, tema, extra === 'fonte200' ? '200%' : null)
  await espera(300)
  const vp = await avaliar(cdp, `({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio, scrollWidth: document.documentElement.scrollWidth })`)
  if (vp.w !== vw || vp.h !== vh || vp.dpr !== vd) throw new FalhaDeAssercao(`${nome}: janela ${vp.w}x${vp.h}@${vp.dpr}, pedida ${vw}x${vh}@${vd}`)
  if (vp.dpr < 2 && !PERMITIR_1X) throw new FalhaDeAssercao(`${nome}: devicePixelRatio ${vp.dpr} < 2 (the rule needs real 2x)`)
  if (vp.scrollWidth > vw) throw new FalhaDeAssercao(`${nome}: document.documentElement.scrollWidth ${vp.scrollWidth} > largura ${vw} (rolagem horizontal)`)
  const gravarRegistro = (r, pag) => fs.writeFileSync(registro, JSON.stringify({ nome, pedido: { largura: w, altura: h, extra: extra ?? null }, celular, emulacao, sonda, observado: vp, pagina: pag, png: r.png, sha256: sha(r.arquivo) }, null, 2))
  try {
    if (EXTRAS_DE_ESTADO.has(extra)) {
      await prepararExtra(cdp, extra)
      const pag = await verificarPagina(cdp, caso, nome)
      const r = await capturarPagina(cdp, `${pasta}/${nome}`, false)
      gravarRegistro(r, pag)
      console.log(`CAPTURA_OK ${nome} caminho=${pag.caminho} png=${r.png.largura}x${r.png.altura} esperado=${r.esperado.largura}x${r.esperado.altura} mobile=${mobile} dpr=${vp.dpr} toque=${emulacao.setTouchEmulationEnabled.enabled} scrollWidth=${vp.scrollWidth} sha256=${sha(r.arquivo)} (só a janela)`)
      return
    }
    const pag = await verificarPagina(cdp, caso, nome)
    await rolarParaCarregar(cdp, h, nome)
    const r = await capturarPagina(cdp, `${pasta}/${nome}`)
    const faixas = await cortes(cdp, nome.replace(/\.png$/, ''), h)
    // The page must not have moved (a late redirect) while scrolling and capturing.
    await verificarPagina(cdp, caso, nome)
    gravarRegistro(r, pag)
    console.log(`CAPTURA_OK ${nome} caminho=${pag.caminho} png=${r.png.largura}x${r.png.altura} esperado=${r.esperado.largura}x${r.esperado.altura} escala=${r.escala} cortes=${faixas} mobile=${mobile} dpr=${vp.dpr} toque=${emulacao.setTouchEmulationEnabled.enabled} scrollWidth=${vp.scrollWidth} sha256=${sha(r.arquivo)}`)
  } catch (e) {
    fs.rmSync(`${pasta}/${nome}`, { force: true })
    fs.rmSync(registro, { force: true })
    throw e
  }
}

const cdp = await abrirAlvo()
let feitos = 0
try {
  for (const spec of specs) {
    await umCaso(cdp, spec)
    feitos += 1
  }
} catch (e) {
  console.error(`CAPTURA_FALHOU ${e instanceof FalhaDeAssercao ? 'assercao' : 'erro'}: ${e.message}`)
  await cdp.fechar()
  process.exit(3)
}
await cdp.fechar()
console.log(`CAPTURA_FIM ok=${feitos}/${specs.length}`)
