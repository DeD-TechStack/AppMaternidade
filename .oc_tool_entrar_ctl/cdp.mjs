// Biblioteca CDP do cartão MAT-44c-1 (worker). Só biblioteca padrão do Node 24 (fetch e WebSocket).
// Fala com o Chrome headless de verificação na porta 9344 (só 127.0.0.1).
import fs from 'node:fs'
import path from 'node:path'

// .oc/ambiente.json (written by rodada.py) wins when the variable is missing: OpenCode's shell does not inherit env.
const AMB = (() => { try { return JSON.parse(fs.readFileSync('.oc/ambiente.json', 'utf8')) } catch { return {} } })()
export const PORTA = Number(process.env.CDP_PORTA ?? AMB.CDP_PORTA ?? 9344)
export const BASE = process.env.BASE_URL ?? AMB.BASE_URL ?? 'http://127.0.0.1:5254/'
export const espera = (ms) => new Promise((r) => setTimeout(r, ms))

// 14/11/2026 (RODADA-AUTH): since the login guard (rotas/areas.tsx), /app/* and /moderacao* without a session
// redirect to /entrar, and the captures silently showed the login page. Every case whose route needs a session now
// signs in first with the fictitious in-memory demo account (the same one web/scripts/medir-dom.mjs uses), and every
// capture is asserted (route, heading, PNG size); any failure throws FalhaDeAssercao and capturar.mjs exits non-zero.
export class FalhaDeAssercao extends Error {}

/** Routes behind the session guard: app, app/..., moderacao, moderacao/... (leading slash optional). */
export function exigeSessao(rota) {
  return typeof rota === 'string' && /^(app|moderacao)(\/|\?|$)/.test(rota.replace(/^\/+/, ''))
}

function lerFonte(relativo) {
  try {
    return fs.readFileSync(relativo, 'utf8')
  } catch {
    throw new FalhaDeAssercao(`não consegui ler ${relativo}: rode a partir da raiz do worktree`)
  }
}

/**
 * The demo account: read at run time from the product source (web/src/dados/conta.demonstracao.ts, fictitious and
 * public in the repo), so the tool carries no credential of its own. CAPTURA_EMAIL / CAPTURA_SENHA override it
 * (local Supabase seed, or the negative control). The values are never printed.
 */
export function contaDeDemonstracao() {
  const fonte = lerFonte('web/src/dados/conta.demonstracao.ts')
  const email = process.env.CAPTURA_EMAIL ?? fonte.match(/responsavel:\s*\{[^}]*email:\s*'([^']+)'/)?.[1]
  const senha = process.env.CAPTURA_SENHA ?? fonte.match(/export const SENHA_DEMONSTRACAO\s*=\s*'([^']+)'/)?.[1]
  if (!email || !senha) throw new FalhaDeAssercao('não achei a conta de demonstração em web/src/dados/conta.demonstracao.ts (defina CAPTURA_EMAIL e CAPTURA_SENHA)')
  return { email, senha }
}

/** The h1 of a public account page: MANCHETES[chave] in web/src/conteudo/conta.ts, both lines joined by a space. */
export function manchete(chave) {
  if (!/^\w+$/.test(String(chave))) throw new FalhaDeAssercao(`manchete inválida: ${chave}`)
  const m = lerFonte('web/src/conteudo/conta.ts').match(new RegExp(`MANCHETES\\s*=\\s*\\{[^}]*?\\b${chave}:\\s*\\[\\s*'([^']+)'\\s*,\\s*'([^']+)'\\s*\\]`))
  if (!m) throw new FalhaDeAssercao(`não achei MANCHETES.${chave} em web/src/conteudo/conta.ts: não sei reconhecer essa tela`)
  return `${m[1]} ${m[2]}`
}

/** The /entrar h1 (MANCHETES.entrar). */
export function h1DoLogin() {
  return manchete('entrar')
}

const normalizar = (t) => String(t ?? '').replace(/\s+/g, ' ').trim()

/** Signs in through the real /entrar form and waits for the SPA to leave /entrar (the session lives only in memory). */
export async function entrarNaDemonstracao(cdp) {
  const { email, senha } = contaDeDemonstracao()
  const caminhoEntrar = new URL('entrar', BASE).pathname
  await cdp.enviar('Page.navigate', { url: new URL('entrar', BASE).href })
  await esperarPronto(cdp, '')
  const preencheu = await avaliar(
    cdp,
    `(async () => {
      const email = document.querySelector('input[type=email], input[name=email], input[autocomplete=username]')
      const senha = document.querySelector('input[type=password]')
      if (!email || !senha || !senha.form) return false
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
      setter.call(email, ${JSON.stringify(email)})
      email.dispatchEvent(new Event('input', { bubbles: true }))
      setter.call(senha, ${JSON.stringify(senha)})
      senha.dispatchEvent(new Event('input', { bubbles: true }))
      await new Promise((r) => setTimeout(r, 100))
      senha.form.requestSubmit()
      return true
    })()`,
  )
  if (!preencheu) throw new FalhaDeAssercao('login: não achei os campos de e-mail e senha em /entrar')
  for (let i = 0; i < 100; i += 1) {
    await espera(100)
    const p = await avaliar(cdp, 'location.pathname')
    if (p !== caminhoEntrar) {
      await esperarPronto(cdp, '')
      return p
    }
  }
  const alerta = await avaliar(cdp, `[...document.querySelectorAll('[role=alert], [aria-live]')].map((e) => e.textContent.trim()).filter(Boolean).join(' / ').slice(0, 200)`)
  throw new FalhaDeAssercao(`login falhou: continuou em /entrar depois de enviar o formulário (${alerta || 'sem mensagem visível'})`)
}

/** Goes to `rota` inside the SPA (pushState + popstate): a reload would drop the in-memory session. */
export async function irPelaSpa(cdp, rota) {
  const u = new URL(rota, BASE)
  await avaliar(cdp, `(() => { history.pushState({}, '', ${JSON.stringify(u.pathname + u.search)}); dispatchEvent(new PopStateEvent('popstate')); return true })()`)
  await espera(400)
}

/** The pathname a case must end on: `caminho` of the case, else its route (tela cases: their screen). */
export function caminhoEsperado(caso) {
  const c = CASOS[caso]
  if (!c) throw new FalhaDeAssercao(`caso desconhecido: ${caso} (acrescente-o em CASOS de .oc/cdp.mjs)`)
  if (c.caminho !== undefined) return new URL(c.caminho.replace(/^\/+/, ''), BASE).pathname
  if (c.rota !== undefined) return new URL(c.rota, BASE).pathname
  if (c.tela === 'sistema') return new URL('sistema', BASE).pathname
  if (c.tela === 'inicio') return new URL(BASE).pathname
  return new URL(c.tela.startsWith('sessao') ? 'app/sessao' : 'app/hoje', BASE).pathname
}

/**
 * Fail-closed: pathname == the case's and an h1 exists. A case without `manchete`: the h1 is not the login heading.
 * 18/11/2026 (TOOL-ENTRAR): a public account page (/entrar, /criar-conta, ...) declares `manchete: <MANCHETES key>` and
 * its h1 must EQUAL that heading (stricter than "not the login one", so a wrong auth screen still fails); `manchete` on
 * a session route is refused, so the login heading can never pass for an /app/* or /moderacao* capture.
 */
export async function verificarPagina(cdp, caso, nome) {
  const esperado = caminhoEsperado(caso)
  const chave = CASOS[caso].manchete
  if (chave !== undefined && exigeSessao(esperado)) throw new FalhaDeAssercao(`${nome}: manchete só vale em rota pública, não em ${esperado}`)
  const h1Esperado = chave !== undefined ? normalizar(manchete(chave)) : null
  const login = normalizar(h1DoLogin())
  const v = await avaliar(cdp, `({ caminho: location.pathname, h1: document.querySelector('h1')?.textContent ?? null })`)
  if (v.caminho !== esperado) throw new FalhaDeAssercao(`${nome}: location.pathname é ${v.caminho}, esperado ${esperado} (sem sessão a guarda leva a /entrar)`)
  if (v.h1 === null) throw new FalhaDeAssercao(`${nome}: a página não tem h1 em ${v.caminho}`)
  if (h1Esperado !== null) {
    if (normalizar(v.h1) !== h1Esperado) throw new FalhaDeAssercao(`${nome}: o h1 é "${normalizar(v.h1).slice(0, 80)}" em ${v.caminho}, esperado o de MANCHETES.${chave} ("${h1Esperado}")`)
  } else if (normalizar(v.h1).includes(login)) throw new FalhaDeAssercao(`${nome}: o h1 é o da tela de login ("${login}") em ${v.caminho}`)
  return { caminho: v.caminho, h1: normalizar(v.h1).slice(0, 80) }
}

/** Width and height from the PNG's IHDR; throws if the bytes are not a PNG. */
export function tamanhoPng(buf) {
  const assinatura = '89504e470d0a1a0a'
  if (buf.length < 24 || buf.subarray(0, 8).toString('hex') !== assinatura || buf.subarray(12, 16).toString('latin1') !== 'IHDR') {
    throw new FalhaDeAssercao('a captura não é um PNG válido')
  }
  return { largura: buf.readUInt32BE(16), altura: buf.readUInt32BE(20) }
}

export async function abrirAlvo() {
  const r = await fetch(`http://127.0.0.1:${PORTA}/json/new?about:blank`, { method: 'PUT' })
  const alvo = await r.json()
  const ws = new WebSocket(alvo.webSocketDebuggerUrl)
  await new Promise((ok, erro) => {
    ws.onopen = ok
    ws.onerror = erro
  })
  let id = 0
  const pendentes = new Map()
  const ouvintes = []
  ws.onmessage = (m) => {
    const msg = JSON.parse(m.data)
    if (msg.id && pendentes.has(msg.id)) {
      const { ok, erro } = pendentes.get(msg.id)
      pendentes.delete(msg.id)
      if (msg.error) erro(new Error(JSON.stringify(msg.error)))
      else ok(msg.result)
    } else if (msg.method) for (const f of ouvintes) f(msg)
  }
  const enviar = (method, params = {}) =>
    new Promise((ok, erro) => {
      id += 1
      pendentes.set(id, { ok, erro })
      ws.send(JSON.stringify({ id, method, params }))
    })
  const cdp = {
    enviar,
    ouvir: (f) => ouvintes.push(f),
    fechar: async () => {
      ws.close()
      await fetch(`http://127.0.0.1:${PORTA}/json/close/${alvo.id}`).catch(() => undefined)
    },
  }
  await enviar('Page.enable')
  await enviar('Runtime.enable')
  await enviar('Page.bringToFront')
  return cdp
}

export async function avaliar(cdp, expressao) {
  const r = await cdp.enviar('Runtime.evaluate', { expression: expressao, awaitPromise: true, returnByValue: true })
  if (r.exceptionDetails) throw new Error(`eval: ${JSON.stringify(r.exceptionDetails).slice(0, 600)}`)
  return r.result.value
}

// 14/11/2026 (CAPTURA-MOBILE): a case at most this wide is a phone. capturar.mjs called janela() without `mobile`, so
// every 390x844 image was a narrow desktop window (no meta viewport, no touch, hover: hover), not a phone.
export const LARGURA_MAX_CELULAR = 480

/** Sets the viewport and touch together and returns the exact CDP params sent (they go into the capture's record). */
export async function janela(cdp, largura, altura, escala = 1, mobile = false) {
  const metricas = { width: largura, height: altura, deviceScaleFactor: escala, mobile }
  const toque = mobile ? { enabled: true, maxTouchPoints: 5 } : { enabled: false }
  await cdp.enviar('Emulation.setDeviceMetricsOverride', metricas)
  await cdp.enviar('Emulation.setTouchEmulationEnabled', toque)
  return { setDeviceMetricsOverride: metricas, setTouchEmulationEnabled: toque }
}

/**
 * What the tab really emulates, read on a scratch page before the case loads. innerWidth and scrollWidth alone cannot
 * tell a phone from a 390 px desktop window (both read 390 on this site). Only a mobile viewport honours
 * <meta name=viewport content="width=980"> (innerWidth 980; a desktop window stays at its width), and touch emulation
 * shows as navigator.maxTouchPoints > 0 and (pointer: coarse).
 */
export async function sondarEmulacao(cdp) {
  await cdp.enviar('Page.navigate', { url: 'data:text/html,' + encodeURIComponent('<!doctype html><meta name="viewport" content="width=980"><title>sonda</title><p>sonda') })
  for (let i = 0; i < 50; i += 1) {
    if (await avaliar(cdp, `document.title === 'sonda' && document.readyState === 'complete'`).catch(() => false)) break
    await espera(60)
  }
  return avaliar(cdp, `({ larguraComMeta980: innerWidth, maxTouchPoints: navigator.maxTouchPoints, ponteiroGrosso: matchMedia('(pointer: coarse)').matches, semHover: matchMedia('(hover: none)').matches })`)
}

export async function esperarPronto(cdp, h1Esperado) {
  for (let i = 0; i < 120; i += 1) {
    const ok = await avaliar(cdp, `document.readyState === 'complete' && !!document.querySelector('h1') && document.fonts.status === 'loaded'`).catch(() => false)
    if (ok) {
      if (!h1Esperado) break
      const t = await avaliar(cdp, `document.querySelector('h1').textContent`)
      if (t.includes(h1Esperado)) break
    }
    await espera(100)
  }
  await espera(350)
}

export async function clicarPorTexto(cdp, seletor, texto, exato = false) {
  const ok = await avaliar(
    cdp,
    `(() => { const el = [...document.querySelectorAll(${JSON.stringify(seletor)})].filter(e => !e.closest('[inert]')).find(e => ${exato ? `e.textContent.trim() === ${JSON.stringify(texto)}` : `e.textContent.trim().includes(${JSON.stringify(texto)})`}); if (!el) return false; el.click(); return true })()`,
  )
  if (!ok) throw new Error(`não achei ${seletor} com "${texto}"`)
  await espera(250)
}

export async function navegarSemRecarregar(cdp, caminho) {
  await avaliar(cdp, `history.pushState({}, '', ${JSON.stringify(caminho)}); dispatchEvent(new PopStateEvent('popstate')); true`)
  await espera(400)
}

// Os casos de geometria: chega ao estado sem recarregar (glossário da MAT-44b).
export const CASOS = {

  ctl_app_no_entrar: { rota: 'entrar', caminho: 'app/hoje' },
  ctl_publica_no_login: { rota: 'entrar' },
  ctl_manchete_errada: { rota: 'criar-conta', manchete: 'entrar' },
  ctl_manchete_em_app: { rota: 'app/hoje', manchete: 'entrar' },
  ctl_manchete_inexistente: { rota: 'entrar', manchete: 'naoExiste' },
  // Public pages (MAT-36): any case with `rota` just navigates to BASE + rota.
  comofunciona: { rota: 'como-funciona' },
  cuidado: { rota: 'cuidado-compartilhado' },
  desenvolvimento: { rota: 'desenvolvimento' },
  regras: { rota: 'regras-da-comunidade' },
  privacidade: { rota: 'privacidade' },
  termos: { rota: 'termos' },
  exclusao: { rota: 'exclusao-de-conta' },
  contato: { rota: 'contato' },
  sobre: { rota: 'sobre' },
  naoencontrada: { rota: 'rota-que-nao-existe' },
  sistema: { tela: 'sistema' },
  inicio: { tela: 'inicio' },
  hoje: { tela: 'hoje' },
  sessao: { tela: 'sessao' },
  sessao_vazia: { tela: 'sessao_vazia' },
  hoje_sem_sessao: { tela: 'hoje', depois: [['button', 'Encerrar', true]] },
  hoje_confirmacao: { tela: 'hoje', fralda: true },
  hoje_mais: { tela: 'hoje', depois: [['button', '+ Mais', false]] },
  hoje_escolha_fralda: { tela: 'hoje', depois: [['button', 'Fralda', true]] },
  sessao_painel_nota: { tela: 'sessao', depois: [['button', 'Encerrar e anotar', true]] },
  sessao_painel_descartar: { tela: 'sessao', depois: [['button', 'Descartar', true]] },
  sessao_aviso: { tela: 'sessao_aviso' },
  // 18/11/2026 (TOOL-ENTRAR): public account pages, no sign-in; the h1 must equal MANCHETES[manchete] (verificarPagina).
  entrar: { rota: 'entrar', manchete: 'entrar' },
  criar_conta: { rota: 'criar-conta', manchete: 'criarConta' },
  recuperar_acesso: { rota: 'recuperar-acesso', manchete: 'recuperarAcesso' },
  convite: { rota: 'convite', manchete: 'convite' },
}

export async function abrirCaso(cdp, caso, tema = 'claro', fonte = null) {
  const c = CASOS[caso]
  // Movimento reduzido sempre (G12): as capturas e as medidas usam o mesmo modo.
  await cdp.enviar('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  if (!c) throw new FalhaDeAssercao(`caso desconhecido: ${caso} (acrescente-o em CASOS de .oc/cdp.mjs)`)
  if (c.rota !== undefined && exigeSessao(c.rota)) {
    await entrarNaDemonstracao(cdp)
    await irPelaSpa(cdp, c.rota)
    await esperarPronto(cdp, '')
  } else if (c.rota !== undefined) {
    await cdp.enviar('Page.navigate', { url: BASE + c.rota })
    await esperarPronto(cdp, '')
  } else if (c.tela === 'sistema') {
    await cdp.enviar('Page.navigate', { url: BASE + 'sistema' })
    await esperarPronto(cdp, '')
    if (tema === 'madrugada') {
      await clicarPorTexto(cdp, 'button', 'Modo madrugada')
      const t = await avaliar(cdp, `document.documentElement.getAttribute('data-tema')`)
      if (t !== 'madrugada') throw new Error('tema não virou madrugada')
    }
  } else if (c.tela === 'inicio') {
    await cdp.enviar('Page.navigate', { url: BASE })
    await esperarPronto(cdp, '')
  } else {
    // /app/hoje is behind the guard: sign in, then go there inside the SPA.
    await entrarNaDemonstracao(cdp)
    await irPelaSpa(cdp, 'app/hoje')
    await esperarPronto(cdp, 'Hoje')
    if (tema === 'madrugada') {
      await clicarPorTexto(cdp, 'button', 'Modo madrugada')
      const t = await avaliar(cdp, `document.documentElement.getAttribute('data-tema')`)
      if (t !== 'madrugada') throw new Error('tema não virou madrugada')
    }
    if (c.tela === 'sessao') {
      await clicarPorTexto(cdp, 'main a', 'Ver sessão')
      await esperarPronto(cdp, 'de Helo')
    } else if (c.tela === 'sessao_vazia') {
      await clicarPorTexto(cdp, 'main button', 'Encerrar', true)
      await navegarSemRecarregar(cdp, '/app/sessao')
      await esperarPronto(cdp, 'Nenhuma sessão')
    } else if (c.tela === 'sessao_aviso') {
      // Com a sessão de Sono do estado inicial, um botão rápido de iniciar sessão abre o aviso.
      await avaliar(cdp, `(() => { const b = [...document.querySelectorAll('button')].filter(e => !e.closest('[inert]')).find(e => (e.getAttribute('aria-label') || '').startsWith('Iniciar') && (e.getAttribute('aria-label') || '').includes('mamada')) || [...document.querySelectorAll('.registro-rapido button')].find(e => e.textContent.trim() === 'Mamada'); b.click(); return true })()`)
      await esperarPronto(cdp, 'de Helo')
      const ok = await avaliar(cdp, `document.body.textContent.includes('Já há uma sessão')`)
      if (!ok) throw new Error('aviso "Já há uma sessão" não apareceu')
    }
    if (c.fralda) {
      await clicarPorTexto(cdp, '.registro-rapido button', 'Fralda', true)
      await avaliar(cdp, `(() => { const b = [...document.querySelectorAll('.registro-rapido button')].find(e => /xixi|cocô|seca|ambos/i.test(e.textContent)); b.click(); return true })()`)
      await espera(250)
    }
    for (const [sel, txt, exato] of c.depois ?? []) await clicarPorTexto(cdp, sel, txt, exato)
  }
  if (fonte) {
    await avaliar(cdp, `document.documentElement.style.fontSize = '${fonte}'; true`)
    await espera(400)
  }
  await avaliar(cdp, `document.activeElement && document.activeElement.blur && document.activeElement.blur(); window.scrollTo(0,0); true`)
  await espera(200)
  // Espera as transições de cor da troca de tema terminarem (o axe mede a cor do instante).
  for (let i = 0; i < 30; i += 1) {
    const n = await avaliar(cdp, `document.getAnimations().filter(a => a.playState === 'running').length`)
    if (!n) break
    await espera(100)
  }
}

// Returns { arquivo, larguraCss, alturaCss, escala, dpr, png: {largura, altura} } and asserts the decoded PNG:
// width == larguraCss x dpr x escala exactly (larguraCss is window.innerWidth, the viewport), height == alturaCss x
// dpr x escala (exact for the window-only capture; +-1 px rounding for the full page). Mismatch: FalhaDeAssercao.
export async function capturarPagina(cdp, arquivo, inteira = true) {
  fs.mkdirSync(path.dirname(arquivo), { recursive: true })
  const vp = await avaliar(cdp, `({ w: window.innerWidth, h: window.innerHeight, dpr: window.devicePixelRatio })`)
  let geo = { larguraCss: vp.w, alturaCss: vp.h, escala: 1 }
  let params = { format: 'png' }
  if (inteira) {
    // A captura além da janela estica a janela até a altura da página e a barra de rolagem some:
    // sem ela, a página fica 15 px mais larga e as consultas de contêiner podem mudar de faixa.
    // Forçar a barra mantém a mesma largura de layout da medição (innerWidth − 15 px).
    await avaliar(cdp, `(() => { const s = document.createElement('style'); s.id = '__barra'; s.textContent = 'html{overflow-y:scroll !important} .barra-fixa{position:static !important}'; document.head.appendChild(s); return true })()`)
    // A barra fixa do layout estreito vai para o fim da página na captura inteira: com a janela
    // esticada, o Chrome a desenharia na altura da janela original, por cima do conteúdo.
    await espera(150)
    const m = await cdp.enviar('Page.getLayoutMetrics')
    // 14/11/2026 (RODADA-AUTH): the clip is the viewport width (window.innerWidth). It was clientWidth + 15, but the
    // headless Chrome runs with --hide-scrollbars (clientWidth == innerWidth), so every image came out 15 CSS px wider
    // than the viewport (810 px for 390 at 2x).
    const largura = vp.w
    // cssContentSize pode ficar uns 40 px aquém do fim real (margem do rodapé): usa o maior fim medido.
    const fim = await avaliar(
      cdp,
      `Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, document.body.getBoundingClientRect().bottom + window.scrollY, (document.querySelector('[data-rodape]')?.getBoundingClientRect().bottom ?? 0) + window.scrollY)`,
    )
    const altura = Math.ceil(Math.max(m.cssContentSize.height, fim))
    // 12/11 (P-52a): o 2× vem do dispositivo (DSF, padrão 2), não da escala do recorte. Com DSF 1 e escala 2 o site
    // escolhia as imagens @1x e a captura as ampliava: as telas dos aparelhos saíam borradas para os juízes.
    // O Chrome limita a imagem a 16384 px de altura reais (altura × DSF × escala): página muito alta cai para a maior
    // escala que cabe (pode ficar abaixo de 1; o detalhe fica nos cortes).
    const dsf = Number(process.env.DSF ?? 2)
    const pedida = Number(process.env.ESCALA ?? (dsf >= 2 ? 1 : 2))
    const escala = Math.max(0.25, Math.min(pedida, Math.floor((16000 / (altura * dsf)) * 100) / 100))
    params = { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: largura, height: altura, scale: escala } }
    geo = { larguraCss: largura, alturaCss: altura, escala }
  }
  const r = await cdp.enviar('Page.captureScreenshot', params)
  const buf = Buffer.from(r.data, 'base64')
  if (inteira) await avaliar(cdp, `(() => { document.getElementById('__barra')?.remove(); return true })()`)
  const png = tamanhoPng(buf)
  const ew = Math.round(geo.larguraCss * vp.dpr * geo.escala)
  const eh = Math.round(geo.alturaCss * vp.dpr * geo.escala)
  if (png.largura !== ew || Math.abs(png.altura - eh) > (inteira ? 1 : 0)) {
    throw new FalhaDeAssercao(`${path.basename(arquivo)}: PNG ${png.largura}x${png.altura}, esperado ${ew}x${eh} (viewport ${geo.larguraCss}x${inteira ? geo.alturaCss : vp.h} x DPR ${vp.dpr} x escala ${geo.escala})`)
  }
  fs.writeFileSync(arquivo, buf)
  return { arquivo, ...geo, dpr: vp.dpr, png, esperado: { largura: ew, altura: eh } }
}
