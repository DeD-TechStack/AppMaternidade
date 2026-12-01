import { abrirAlvo, avaliar, janela, espera, esperarPronto, BASE } from './cdp.mjs'
const cdp = await abrirAlvo()
const erros = []
cdp.ouvir((m) => { if (m.method === 'Runtime.exceptionThrown') erros.push(JSON.stringify(m.params.exceptionDetails).slice(0, 500)); if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') erros.push(JSON.stringify(m.params.args.map((a) => a.value ?? a.description)).slice(0, 500)) })
await janela(cdp, 390, 844, 2, false)
await cdp.enviar('Page.navigate', { url: BASE })
await esperarPronto(cdp, '')
await espera(1500)
console.log(await avaliar(cdp, `document.body.innerText.slice(0, 300) + ' | ' + document.querySelectorAll('*').length`))
console.log(erros.join('\n'))
await cdp.fechar()
