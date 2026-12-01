// Entrega final do Início a 2× + geometria sem overflow + motion normal/reduzido.
// Uso: node .oc/final2x.mjs .oc/final2x
import fs from 'node:fs'
import { abrirAlvo, abrirCaso, janela, avaliar, espera } from './cdp.mjs'

const pasta = process.argv[2] ?? '.oc/final2x'
fs.mkdirSync(pasta, { recursive: true })
const cdp = await abrirAlvo()
const relatorio = { overflow: [], motion: {}, capturas: [] }

async function altura() {
  return avaliar(cdp, `Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight))`)
}

async function pagina(w, h, nome) {
  await janela(cdp, w, h, 1)
  await abrirCaso(cdp, 'inicio', 'claro', null)
  await espera(400)
  const alt = await altura()
  const larg = await avaliar(cdp, 'document.documentElement.clientWidth')
  const r = await cdp.enviar('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: larg, height: alt, scale: 2 },
  })
  fs.writeFileSync(`${pasta}/${nome}_pagina.png`, Buffer.from(r.data, 'base64'))
  const b = await cdp.enviar('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: larg, height: h, scale: 2 } })
  fs.writeFileSync(`${pasta}/${nome}_banda1.png`, Buffer.from(b.data, 'base64'))
  relatorio.capturas.push({ nome, larg, alt })
}

// 1. Páginas finais e primeira banda a 2× (movimento reduzido, como a rodada)
await pagina(1440, 900, 'inicio_1440')
await pagina(390, 844, 'inicio_390')

// 2. Overflow horizontal em 4 larguras e em zoom 200% (janela metade, escala 2)
for (const [w, h, zoom] of [[390, 844, false], [768, 1024, false], [1024, 768, false], [1440, 900, false], [1440, 900, true], [390, 844, true]]) {
  if (zoom) await janela(cdp, w / 2, h / 2, 2)
  else await janela(cdp, w, h, 1)
  await abrirCaso(cdp, 'inicio', 'claro', null)
  await espera(300)
  const m = await avaliar(cdp, `(() => { const d = document.documentElement; return { iw: window.innerWidth, scrollW: d.scrollWidth, clientW: d.clientWidth, sobra: d.scrollWidth - d.clientWidth } })()`)
  relatorio.overflow.push({ largura: w, zoom200: zoom, ...m, semOverflow: m.sobra <= 0 })
}

// 3. Altura dos botões e h1
await janela(cdp, 1440, 900, 1)
await abrirCaso(cdp, 'inicio', 'claro', null)
await espera(300)
relatorio.medidas1440 = await avaliar(cdp, `(() => {
  const h1 = document.querySelector('h1'); const c = getComputedStyle(h1)
  const bts = [...document.querySelectorAll('main .cm-botao')].map(b => ({ txt: b.textContent.trim().slice(0,30), h: Math.round(b.getBoundingClientRect().height*10)/10, texto: b.classList.contains('cm-botao-texto') }))
  const btnHeroTop = document.querySelector('main .cm-botao').getBoundingClientRect().bottom
  return { h1Font: c.fontSize, h1Line: c.lineHeight, h1Linhas: Math.round(h1.getBoundingClientRect().height / parseFloat(c.lineHeight)), botoes: bts, botaoHeroBottom: Math.round(btnHeroTop) }
})()`)
await janela(cdp, 390, 844, 1)
await abrirCaso(cdp, 'inicio', 'claro', null)
await espera(300)
relatorio.medidas390 = await avaliar(cdp, `(() => {
  const bts = [...document.querySelectorAll('main .cm-botao')].map(b => ({ txt: b.textContent.trim().slice(0,30), h: Math.round(b.getBoundingClientRect().height*10)/10 }))
  return { botoes: bts, botaoHeroBottom: Math.round(document.querySelector('main .cm-botao').getBoundingClientRect().bottom) }
})()`)

// 4. Motion normal x reduzido: transform das mídias M3 (turno e tabela) antes e depois de entrar
async function escalas(reduzido) {
  await janela(cdp, 1440, 900, 1)
  await abrirCaso(cdp, 'inicio', 'claro', null)
  await cdp.enviar('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: reduzido ? 'reduce' : 'no-preference' }] })
  await cdp.enviar('Page.reload')
  await espera(1500)
  const ler = `[...document.querySelectorAll('[data-revela]')].map(e => { const r = e.getBoundingClientRect(); return { cls: e.className, top: Math.round(r.top), scale: new DOMMatrixReadOnly(getComputedStyle(e).transform === 'none' ? undefined : getComputedStyle(e).transform).a } })`
  const out = { topo: await avaliar(cdp, ler), passos: [] }
  const total = await altura()
  for (let y = 0; y < total; y += 300) {
    await avaliar(cdp, `window.scrollTo(0, ${y})`)
    await espera(120)
  }
  for (const sel of ['.in-turno-arte [data-revela]', '.in-tabela-foto [data-revela]']) {
    const ok = await avaliar(cdp, `!!document.querySelector('${sel}')`)
    if (!ok) { out.passos.push({ sel, existe: false }); continue }
    const pontos = []
    for (const frac of [-0.05, 0.2, 0.5]) {
      // posiciona o topo da mídia a (1 - frac_da_janela) = ... : -0.05 => abaixo da janela (antes de entrar), 0.2 => 20% do fim, 0.5 => meio
      await avaliar(cdp, `(() => { const e = document.querySelector('${sel}'); const y = e.getBoundingClientRect().top + window.scrollY; window.scrollTo(0, y - window.innerHeight * ${1 - (frac < 0 ? -0.0 : 0) - (frac < 0 ? 0 : frac)} + ${frac < 0 ? 40 : 0}) })()`)
      await espera(900)
      pontos.push(await avaliar(cdp, `(() => { const e = document.querySelector('${sel}'); const t = getComputedStyle(e).transform; return { top: Math.round(e.getBoundingClientRect().top), scale: t === 'none' ? 1 : +new DOMMatrixReadOnly(t).a.toFixed(3) } })()`))
    }
    out.passos.push({ sel, existe: true, pontos })
  }
  return out
}
relatorio.motion.normal = await escalas(false)
relatorio.motion.reduzido = await escalas(true)

fs.writeFileSync(`${pasta}/relatorio.json`, JSON.stringify(relatorio, null, 1))
console.log(JSON.stringify(relatorio))
process.exit(0)
