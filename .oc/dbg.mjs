import { abrirAlvo, avaliar, janela, espera, esperarPronto, BASE } from './cdp.mjs'
const cdp = await abrirAlvo()
await janela(cdp, 390, 844, 2, false)
await cdp.enviar('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
await cdp.enviar('Page.navigate', { url: BASE })
await esperarPronto(cdp, '')
await espera(800)
console.log(await avaliar(cdp, `(() => { window.scrollTo(0, 1500); return JSON.stringify({ sh: document.documentElement.scrollHeight, y: scrollY, ho: getComputedStyle(document.documentElement).overflow, bo: getComputedStyle(document.body).overflow, bh: getComputedStyle(document.body).height, bsb: getComputedStyle(document.documentElement).scrollBehavior, n: document.querySelectorAll('*').length }) })()`))
await cdp.fechar()
