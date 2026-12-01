import { abrirAlvo, abrirCaso, janela, avaliar, espera } from './cdp.mjs'
const cdp = await abrirAlvo()
for (const w of [320, 195]) {
  await janela(cdp, w, 422, w === 195 ? 2 : 1)
  await abrirCaso(cdp, 'inicio', 'claro', null)
  await espera(300)
  const r = await avaliar(cdp, `(() => { const cw = document.documentElement.clientWidth; return { cw, sw: document.documentElement.scrollWidth, quem: [...document.querySelectorAll('body *')].filter(e => e.getBoundingClientRect().right > cw + 1 && e.getBoundingClientRect().width > 0).slice(0, 12).map(e => e.tagName + '.' + String(e.className).slice(0, 40) + ' r=' + Math.round(e.getBoundingClientRect().right) + ' ' + (e.closest('main') ? 'main' : e.closest('header') ? 'header' : e.closest('footer') ? 'footer' : 'outro')) } })()`)
  console.log(w, JSON.stringify(r))
}
process.exit(0)
