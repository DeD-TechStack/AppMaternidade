// Q-8 deterministic captures. Usage: node .oc/q8cap.mjs <outdir> <revision-label>
// Pins Date (2026-11-17T15:00:00Z) and the timezone, reduced motion, in-app login. The rejected save (erro_*) is made by
// rewriting the served module rotina.memoria.ts in the BROWSER (CDP Fetch): gravarRegistro throws. No repo file changes.
import fs from 'node:fs'
import { abrirAlvo, avaliar, espera, entrarNaDemonstracao, irPelaSpa, esperarPronto, janela, capturarPagina, clicarPorTexto, BASE } from './cdp.mjs'

const [pasta, rev] = process.argv.slice(2)
fs.mkdirSync(pasta, { recursive: true })
const PIN = `(() => { const T = Date.parse('2026-11-17T15:00:00Z'); const R = Date;
  class D extends R { constructor(...a) { if (a.length === 0) super(T); else super(...a) } static now() { return T } }
  globalThis.Date = D })()`
const VPS = { 390: [390, 844, true], 1440: [1440, 900, false] }
const CASOS = [
  ['registro_observacao', 'app/registro/novo?tipo=observacao', 'claro', 390, false],
  ['registro_observacao', 'app/registro/novo?tipo=observacao', 'claro', 1440, false],
  ['registro_sono', 'app/registro/novo?tipo=sono', 'claro', 390, false],
  ['registro_sono', 'app/registro/novo?tipo=sono', 'claro', 1440, false],
  ['registro_editar', 'app/registro/46000002-0000-7000-8000-000000000000/editar', 'claro', 390, false],
  ['registro_editar', 'app/registro/46000002-0000-7000-8000-000000000000/editar', 'madrugada', 1440, false],
  ['erro_observacao', 'app/registro/novo?tipo=observacao', 'claro', 390, true],
  ['erro_observacao', 'app/registro/novo?tipo=observacao', 'claro', 1440, true],
]
const meta = []
const filtro = process.argv[4]
for (const [nome, rota, tema, larg, erro] of CASOS) {
  if (filtro && `${nome}_${tema}_${larg}` !== filtro) continue
  const cdp = await abrirAlvo()
  try {
    const [w, h, mob] = VPS[larg]
    await janela(cdp, w, h, 2, mob)
    await cdp.enviar('Emulation.setTimezoneOverride', { timezoneId: 'America/Sao_Paulo' })
    await cdp.enviar('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await cdp.enviar('Page.addScriptToEvaluateOnNewDocument', { source: PIN })
    if (erro) {
      await cdp.enviar('Fetch.enable', { patterns: [{ urlPattern: '*rotina.memoria.ts*', requestStage: 'Response' }] })
      cdp.ouvir(async (m) => {
        if (m.method !== 'Fetch.requestPaused') return
        const { requestId } = m.params
        try {
          const r = await cdp.enviar('Fetch.getResponseBody', { requestId })
          let corpo = r.base64Encoded ? Buffer.from(r.body, 'base64').toString('utf8') : r.body
          const novo = corpo.replace(/const gravarRegistro = async \(entrada\) => \{/, (s) => `${s} throw new Error('falha injetada pela captura Q-8');`)
          if (novo === corpo) console.error('Q8_AVISO: gravarRegistro nao encontrado no modulo')
          const headers = (m.params.responseHeaders ?? []).filter((x) => x.name.toLowerCase() !== 'content-length')
          await cdp.enviar('Fetch.fulfillRequest', { requestId, responseCode: 200, responseHeaders: headers, body: Buffer.from(novo).toString('base64') })
        } catch (e) {
          await cdp.enviar('Fetch.continueRequest', { requestId }).catch(() => undefined)
        }
      })
    }
    await entrarNaDemonstracao(cdp)
    if (tema === 'madrugada') {
      await irPelaSpa(cdp, 'app/hoje')
      await esperarPronto(cdp, 'Hoje')
      await clicarPorTexto(cdp, 'button', 'Modo madrugada')
    }
    await irPelaSpa(cdp, rota)
    await esperarPronto(cdp, '')
    if (erro) {
      await avaliar(cdp, `(() => { const l = [...document.querySelectorAll('label')].find((x) => x.textContent.trim().startsWith('Texto')); const c = l.control; const s = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(c), 'value').set; s.call(c, 'Tossiu à noite'); c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); return true })()`)
      await espera(200)
      await avaliar(cdp, `(() => { const b = [...document.querySelectorAll('button')].find((x) => x.textContent.trim() === 'Salvar'); b.click(); return true })()`)
      await espera(1500)
    }
    await avaliar(cdp, `document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0,0); true`)
    await espera(300)
    const arquivo = `${pasta}/${nome}_${tema}_${larg}.png`
    const g = await capturarPagina(cdp, arquivo, true)
    const estado = await avaliar(cdp, `({ url: location.href, pathname: location.pathname, h1: document.querySelector('h1')?.textContent.trim(), alerta: document.querySelector('[role=alert]')?.getAttribute('data-erro-rotina') ?? null, botoes: [...document.querySelectorAll('button')].map((b) => b.textContent.trim() + (b.getAttribute('aria-disabled') === 'true' ? '[desabilitado]' : '')).filter((t) => /Salv/.test(t)), tema: document.documentElement.getAttribute('data-tema'), relogio: new Date().toISOString(), iw: innerWidth, dpr: devicePixelRatio })`)
    meta.push({ arquivo, revisao: rev, base_url: BASE, caso: nome, viewport: `${w}x${h}`, ...estado, png: g.png })
    console.log('Q8_OK', arquivo, JSON.stringify(estado))
  } finally {
    await cdp.fechar()
  }
}
fs.writeFileSync(`${pasta}/meta.json`, JSON.stringify(meta, null, 1))
process.exit(0)
