import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { ITENS_DO_CABECALHO } from './componentes/casca/textos.ts'
import { INI } from './conteudo/inicio.ts'
import type { TipoSessao } from './dados/rotina.tipos.ts'
import { renderizarRota, renderizarRotaPronta, type OpcoesRota } from './teste/renderizarRota.tsx'
import { PESSOAS } from './teste/renderizarComDados.tsx'
import { comSessaoEmAndamento, semSessaoEmAndamento } from './teste/rotina.fixture.ts'
import { listarFontes, pastaSrcDe } from './teste/fontes.ts'
import { frasesSoltas } from './teste/frasesSoltas.ts'

// MAT-44: o salto visual de Início, Hoje e Sessão. O jsdom não pinta nada; estes testes conferem
// o que dá para conferir no código: os tokens, a estrutura dos campos, dos aparelhos e das
// ilustrações, as rotas do cabeçalho e as dependências de movimento.

const pastaSrc = pastaSrcDe(import.meta.url)
const lerTexto = (relativo: string) => readFileSync(pastaSrc + relativo, 'utf8')
const tokensCss = lerTexto('styles/tokens.css')
const temaCss = lerTexto('styles/tema.css')
const estiloGlobal = lerTexto('index.css')

const claro: OpcoesRota = { madrugada: false }
const madrugada: OpcoesRota = { madrugada: true }
const semSessao: OpcoesRota = { ajustarRotina: semSessaoEmAndamento }
const sessaoDe = (tipo: TipoSessao): OpcoesRota => ({
  ajustarRotina: comSessaoEmAndamento(tipo, 60_000, PESSOAS.juliana.id),
})

function lerTokens(css: string): Record<string, string> {
  const bloco = /@theme(?:\s+static)?\s*\{([^}]*)\}/.exec(css)
  if (!bloco) throw new Error('bloco @theme não encontrado em tokens.css')
  const cores: Record<string, string> = {}
  for (const [, nome, hex] of bloco[1].matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-f]{6})\s*;/gi)) {
    cores[nome] = hex
  }
  return cores
}

/** Matiz (graus) e saturação (0 a 1) em HSL. */
function hsl(hex: string): { matiz: number; saturacao: number } {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  const luz = (max + min) / 2
  if (delta === 0) return { matiz: 0, saturacao: 0 }
  let matiz: number
  if (max === r) matiz = ((g - b) / delta) % 6
  else if (max === g) matiz = (b - r) / delta + 2
  else matiz = (r - g) / delta + 4
  matiz *= 60
  if (matiz < 0) matiz += 360
  return { matiz, saturacao: delta / (1 - Math.abs(2 * luz - 1)) }
}

const tokens = lerTokens(tokensCss)
const blocosDoTema = {
  claro: /:root\s*\{([^}]*)\}/.exec(temaCss)?.[1],
  madrugada: /:root\[data-tema=['"]madrugada['"]\]\s*\{([^}]*)\}/.exec(temaCss)?.[1],
}

function tokenDoTema(tema: keyof typeof blocosDoTema, papel: string) {
  const bloco = blocosDoTema[tema]
  expect(bloco, `bloco ${tema} em tema.css`).toBeDefined()
  const token = new RegExp(`--cor-${papel}:\\s*var\\(--color-([a-z0-9-]+)\\)`).exec(bloco ?? '')?.[1]
  if (!token || !tokens[token]) throw new Error(`--cor-${papel} sem token de cor válido (${tema})`)
  return token
}

const corDoTema = (tema: keyof typeof blocosDoTema, papel: string) => tokens[tokenDoTema(tema, papel)]

describe('MAT-44: matiz e saturação dos campos de cor', () => {
  // DESIGN.md, Colors: mel e areia substituem o veto antigo a amarelo/âmbar no tema claro.
  // Os campos 1 e 2 são aliases de compatibilidade; o cartão da sessão ainda usa campo-sessao.
  it.each([
    ['claro', 'destaque', 'mel'],
    ['claro', 'campo-1', 'areia'],
    ['claro', 'campo-2', 'areia'],
    ['claro', 'campo-sessao', 'mel'],
    ['madrugada', 'destaque', 'mel'],
  ] as const)('paleta aprovada: %s liga %s ao token %s', (tema, papel, token) => {
    expect(tokenDoTema(tema, papel)).toBe(token)
  })

  it.each([
    ['areia', '#EADDC5'],
    ['mel', '#F2C14E'],
    ['mel-claro', '#F7D684'],
  ])('paleta aprovada: %s mantém o valor de DESIGN.md', (token, hex) => {
    expect(tokens[token]?.toUpperCase()).toBe(hex)
  })

  for (const tema of ['claro', 'madrugada'] as const) {
    const campos = ['campo-1', 'campo-2', 'campo-sessao']
    it(`existe pelo menos um campo de cor (${tema})`, () => {
      expect(campos.map((papel) => corDoTema(tema, papel)).length).toBeGreaterThanOrEqual(1)
    })

    if (tema === 'claro') continue
    for (const papel of campos) {
      it(`${papel} (${tema}) fica fora do intervalo de matiz [35°, 65°] (amarelo e âmbar)`, () => {
        const { matiz } = hsl(corDoTema(tema, papel))
        expect(matiz < 35 || matiz > 65, `matiz de ${papel}: ${matiz.toFixed(1)}°`).toBe(true)
      })
    }

    for (const papel of campos) {
      it(`${papel} (${tema}) tem saturação HSL de no máximo 35%`, () => {
        const { saturacao } = hsl(corDoTema(tema, papel))
        expect(saturacao, `saturação de ${papel}`).toBeLessThanOrEqual(0.35)
      })
    }
  }
})

describe('MAT-44: variáveis de uso dos campos', () => {
  it('paleta aprovada: os campos da madrugada usam cartão da noite, com papel no cronômetro', () => {
    expect(['campo-1', 'campo-2', 'campo-sessao', 'numero-sessao'].map((papel) => tokenDoTema('madrugada', papel)))
      .toEqual(['noite-cartao', 'noite-cartao', 'noite-cartao', 'papel'])
    expect(corDoTema('madrugada', 'campo-sessao').toUpperCase()).toBe('#3A302B')
    expect(tokenDoTema('claro', 'numero-sessao')).toBe('cacau')
    for (const tema of ['claro', 'madrugada'] as const) {
      expect(tokenDoTema(tema, 'sobre-destaque')).toBe('cacau')
    }
  })

  it('o invólucro local da madrugada usa o mesmo bloco da madrugada da página', () => {
    expect(temaCss).toMatch(/\[data-tema-local=['"]madrugada['"]\]\s*,\s*:root\[data-tema=['"]madrugada['"]\]\s*\{/)
  })

  it('paleta aprovada: as faixas públicas usam os quatro chãos e a tinta prescrita para cada um', () => {
    // DESIGN.md, Colors: mel é luz, não chão. A regra vale também no lado da costura.
    const regras = regrasComContexto(lerTexto('componentes/secoes/secoes.css')).filter((r) => r.condicao === null)
    const fundos = regras.filter((r) => /^(\[data-faixa\]|\[data-faixa-lado\])\[data-faixa-fundo=/.test(r.seletor) && r.props['background-color'])
    const combinacoes = [
      ['papel', 'papel', 'cacau'],
      ['areia', 'areia', 'cacau'],
      ['cacau', 'cacau', 'papel'],
      ['chao-noite', 'texto-2', 'papel'],
    ]
    expect(fundos.map((r) => r.seletor).sort()).toEqual(combinacoes.flatMap(([chao]) =>
      ['data-faixa', 'data-faixa-lado'].map((atributo) => `[${atributo}][data-faixa-fundo='${chao}']`),
    ).sort())
    for (const [chao, fundo, tinta] of combinacoes) {
      expect(fundos.filter((r) => r.seletor.endsWith(`[data-faixa-fundo='${chao}']`)).map((r) => r.props['background-color']))
        .toEqual([`var(--color-${fundo})`, `var(--color-${fundo})`])
      expect(regras.filter((r) => r.seletor === `[data-faixa-fundo='${chao}']` && r.props.color).map((r) => r.props.color))
        .toEqual([`var(--color-${tinta})`])
    }
  })
})

// AGY-02: associações editoriais da Início, não os defaults do componente de demo.
const CSS_INICIO = 'componentes/inicio-composicao/composicao.css'
const FAIXA_LARGA_INICIO = '(min-width: 69em) and (min-aspect-ratio: 1/1)'
const FONES_DO_INICIO = [
  { fluxo: 'historico', titulo: 'Histórico', tituloNoPainel: 'Histórico', grupo: 'Tela interativa do Histórico', arquivo: 'historico', cena: INI.h2Noite, texto: INI.pNoite, alt: INI.altTela1 },
  { fluxo: 'hoje', titulo: 'Hoje à noite', tituloNoPainel: 'Hoje', grupo: 'Tela interativa de Hoje à noite', arquivo: 'hoje-n', cena: INI.h2Tela, texto: INI.pTela, alt: INI.altTela2 },
  { fluxo: 'familia', titulo: 'Cuidado compartilhado', tituloNoPainel: 'Família', grupo: 'Tela interativa de Cuidado compartilhado', arquivo: 'familia', cena: INI.h2So, texto: INI.pSo, alt: INI.altTela3 },
  { fluxo: 'notas', titulo: 'Notas', tituloNoPainel: 'Notas', grupo: 'Tela interativa de Notas', arquivo: 'notas', cena: INI.h2Prova, texto: INI.pProva, alt: INI.altNotas },
] as const

type FoneDoInicio = (typeof FONES_DO_INICIO)[number]

function foneNaCena(fone: FoneDoInicio) {
  const cena = within(screen.getByRole('region', { name: fone.cena }))
  const demo = cena.getByRole('region', { name: fone.titulo })
  expect(demo.getAttribute('data-demo-fluxo')).toBe(fone.fluxo)
  expect(demo.hasAttribute('data-demo-em-cena')).toBe(true)
  return demo
}

async function painelDoFone(fone: FoneDoInicio) {
  const painel = await within(foneNaCena(fone)).findByRole('group', { name: fone.grupo })
  expect(painel.getAttribute('data-demo-painel')).toBe(fone.fluxo)
  return painel
}

// Sem interseção, o poster de carregamento ainda é a arte aprovada. Os testes
// dos controles, ao contrário, usam o fallback real de montagem sem IntersectionObserver do jsdom.
async function inicioComPoster() {
  if (typeof window.matchMedia !== 'function') {
    vi.stubGlobal('matchMedia', (media: string) => ({
      media, matches: false, addEventListener() {}, removeEventListener() {},
    }))
  }
  vi.stubGlobal('IntersectionObserver', class {
    observe() {}
    unobserve() {}
    disconnect() {}
  })
  return renderizarRotaPronta('/', { sessao: null })
}

describe('MAT-44: composição do Início', () => {
  async function inicio() {
    const resultado = await renderizarRotaPronta('/', { sessao: null })
    await screen.findByRole('heading', { level: 1, name: INI.h1 })
    return resultado.container
  }

  it('as sete cenas alternam as superfícies aprovadas, com no máximo duas consecutivas da mesma cor', async () => {
    const container = await inicio()
    const cenas = [...container.querySelectorAll('.co-fita > section.co-painel, .co > section.co-faixa')]
    expect(cenas).toHaveLength(7)
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const papeis = ['dia', 'noite', 'noite', 'dia', 'chao-dia', 'noite', 'chao-noite']
    const fundos = cenas.map((cena) => {
      const seletorDe = (seletor: string) => seletor.split(',').some((simples) => cena.matches(simples.trim()))
      const regras = css.filter((r) => r.condicao === null && seletorDe(r.seletor))
      const propriedade = cena.classList.contains('co-faixa') ? '--fundo' : 'background'
      return regras.flatMap((r) => r.props[propriedade] ? [r.props[propriedade]] : [])
    })
    expect(fundos).toEqual(papeis.map((papel) => [`var(--${papel})`]))
    expect(new Set(fundos.flat()).size).toBeGreaterThanOrEqual(3)
    for (let i = 2; i < fundos.length; i++) {
      expect(new Set([fundos[i - 2][0], fundos[i - 1][0], fundos[i][0]]).size).toBeGreaterThan(1)
    }
  })

  it('as superfícies dia, noite e chão usam somente os tokens da composição aprovada', async () => {
    const container = await inicio()
    const raiz = container.querySelector('.co')
    expect(raiz?.matches('[data-casa] > .co')).toBe(true)
    const regras = regrasComContexto(lerTexto(CSS_INICIO))
    const cores = regras.find((r) => r.seletor === '.co' && r.condicao === null)?.props
    for (const [papel, token] of Object.entries({ dia: 'papel', noite: 'noite', 'chao-dia': 'areia', 'chao-noite': 'texto-2' })) {
      expect(cores?.[`--${papel}`]).toBe(`var(--color-${token})`)
      expect(tokens[token]).toMatch(/^#[a-f\d]{6}$/i)
    }
    expect(regras.find((r) => r.seletor === '.co-dentro')?.props.background).toBe('var(--fundo)')
  })

  it('há quatro telefones ao vivo, com entrada pelo primeiro controle e sem launcher', async () => {
    await inicio()
    const principal = screen.getByRole('main')
    expect([...principal.querySelectorAll('[data-demo-fluxo]')].map((no) => no.getAttribute('data-demo-fluxo')))
      .toEqual(['historico', 'hoje', 'familia', 'notas'])
    expect(within(principal).queryByRole('button', { name: /^Experimentar / })).toBeNull()
    for (const fone of FONES_DO_INICIO) {
      const painel = await painelDoFone(fone)
      const reiniciar = within(painel).getByRole<HTMLButtonElement>('button', { name: `Reiniciar ${fone.tituloNoPainel}` })
      expect(within(painel).getAllByRole('button')[0]).toBe(reiniciar)
      expect(reiniciar.closest('[inert], [aria-hidden="true"], [hidden]')).toBeNull()
      expect(reiniciar.classList.contains('alvo-toque')).toBe(true)
      expect(reiniciar.tabIndex).toBe(0)
      expect(reiniciar.disabled).toBe(false)
      expect(foneNaCena(fone).tabIndex).toBe(-1)
    }
  })

  it('o detalhe do Histórico não remonta os outros três telefones nem altera o sono de Hoje', async () => {
    await inicio()
    const [historico, ...outros] = await Promise.all(FONES_DO_INICIO.map(painelDoFone))
    const link = (await within(historico).findAllByRole('link', { name: /Fralda, Xixi/i }))[0]
    const encerrar = within(outros[0]).getByRole('button', { name: 'Encerrar' })
    fireEvent.click(link)
    await within(historico).findByText('Detalhe do registro')
    expect(await Promise.all(FONES_DO_INICIO.slice(1).map(painelDoFone))).toEqual(outros)
    expect(within(outros[0]).getByRole('button', { name: 'Encerrar' })).toBe(encerrar)
    for (const outro of outros) expect(within(outro).queryByText('Detalhe do registro')).toBeNull()
  })

  it('duas demos na Início não duplicam a casca nem vazam a navegação para a página', async () => {
    const { roteador } = await renderizarRotaPronta('/', { sessao: null })
    const localAntes = roteador.state.location
    const urlAntes = window.location.href
    const tituloAntes = document.title
    const temaAntes = document.documentElement.getAttribute('data-tema')
    const historico = await painelDoFone(FONES_DO_INICIO[0])
    const hoje = await painelDoFone(FONES_DO_INICIO[1])
    const detalhe = (await within(historico).findAllByRole('link', { name: /Fralda, Xixi/i }))[0]
    await within(hoje).findByRole('button', { name: 'Encerrar' })
    for (const painel of [historico, hoje]) {
      expect(painel.querySelector('nav, main, h1')).toBeNull()
      const ids = [...document.querySelectorAll('[id]')].map((no) => no.id)
      for (const no of painel.querySelectorAll('[id]')) {
        expect(ids.filter((id) => id === no.id), no.id).toHaveLength(1)
      }
      for (const link of painel.querySelectorAll('a[href]')) expect(link.getAttribute('href')).toBe('#demo-previa')
    }
    expect(document.querySelectorAll('main')).toHaveLength(1)
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    for (const opcoes of [{ ctrlKey: true }, { metaKey: true }, { button: 1 }]) {
      const evento = new MouseEvent(opcoes.button ? 'auxclick' : 'click', { bubbles: true, cancelable: true, ...opcoes })
      detalhe.dispatchEvent(evento)
      expect(evento.defaultPrevented).toBe(true)
    }
    fireEvent.click(detalhe)
    await within(historico).findByText('Detalhe do registro')
    expect(roteador.state.location).toEqual(localAntes)
    expect(window.location.href).toBe(urlAntes)
    expect(document.title).toBe(tituloAntes)
    expect(document.documentElement.getAttribute('data-tema')).toBe(temaAntes)
  })

  it('a demo Hoje à noite restringe a madrugada ao painel, também ao sair da interação', async () => {
    const container = await inicio()
    const antes = document.documentElement.getAttribute('data-tema')
    const painel = await painelDoFone(FONES_DO_INICIO[1])
    expect([...container.querySelectorAll('[data-tema-local="madrugada"]')]).toEqual([painel])
    expect(document.documentElement.getAttribute('data-tema')).toBe(antes)
    fireEvent.click(within(painel).getByRole('button', { name: 'Sair da interação (Hoje)' }))
    expect([...container.querySelectorAll('[data-tema-local="madrugada"]')]).toEqual([painel])
    expect(document.documentElement.getAttribute('data-tema')).toBe(antes)
  })

  it('cada telefone está na cena nomeada que apresenta a sua prova e seu parágrafo', async () => {
    await inicio()
    for (const fone of FONES_DO_INICIO) {
      const cena = within(screen.getByRole('region', { name: fone.cena }))
      const texto = cena.getByText(fone.texto, { selector: 'p' })
      expect(texto.closest('[hidden], [inert], [aria-hidden="true"], .sr-only')).toBeNull()
      const demo = cena.getByRole('region', { name: fone.titulo })
      expect(demo.contains(await painelDoFone(fone))).toBe(true)
    }
  })

  it('o cabeçalho público e o palco fixo compartilham a altura; os links preservam o alvo de 44 px', async () => {
    await inicio()
    const cabecalho = screen.getByRole('banner')
    const links = within(within(cabecalho).getByRole('navigation', { name: 'Site' })).getAllByRole('link')
    expect(links).toHaveLength(4)
    for (const link of links) expect(link.classList.contains('cm-cab-link')).toBe(true)
    const regras = regrasComContexto(lerTexto('styles/site.css'))
    const alvo = regras.find((r) => r.seletor === '.cm-cab-link' && r.condicao === null)?.props
    for (const medida of ['min-width', 'min-height']) {
      expect(emPx(alvo?.[medida] ?? ''), medida).toBeGreaterThanOrEqual(44)
    }
    expect(cabecalho.classList.contains('cm-cabecalho')).toBe(true)
    expect(cabecalho.querySelector('.cm-cab-miolo')).not.toBeNull()
    for (const seletor of ['.cm-cabecalho', '.cm-cab-miolo']) {
      expect(regras.find((r) => r.seletor === seletor && r.condicao === null)?.props['min-height']).toBe('var(--cm-cabecalho)')
    }
    const palco = regrasComContexto(lerTexto(CSS_INICIO)).find((r) => r.seletor === '.co-palco' && r.props.position === 'sticky')
    expect(palco?.props.top).toBe('var(--cm-cabecalho)')
    expect(palco?.condicao).toContain('(prefers-reduced-motion: no-preference)')
  })

  it('os quatro fatos aprovados são itens de texto na cena de Notas, sem números de vitrine', async () => {
    await inicio()
    const cena = screen.getByRole('region', { name: INI.h2Prova })
    const lista = cena.querySelector<HTMLElement>('ul.co-fatos')!
    expect(within(lista).getAllByRole('listitem').map((item) => item.textContent)).toEqual([INI.li1, INI.li2, INI.li3, INI.li4])
    expect(lista.classList.contains('co-fatos')).toBe(true)
    expect(lista.querySelector('.numero-fato')).toBeNull()
    const regra = regrasComContexto(lerTexto(CSS_INICIO)).find((r) => r.seletor === '.co-fatos' && r.condicao === null)?.props
    expect(regra?.['font-family']).toBe('var(--font-texto)')
    expect(regra?.['font-size']).toBe('var(--texto-co-fatos-tamanho)')
    expect(regra?.['--texto-co-fatos-tamanho']).toMatch(/^calc\(var\(--texto-pequeno-tamanho\) \* 1\.1333\)$/)
  })

  it('na Início antes de avistar os telefones, o único ícone de interface pertence ao Menu', async () => {
    const { container } = await inicioComPoster()
    const menu = within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' })
    const icones = menu.querySelectorAll('svg.lucide-menu')
    expect(icones).toHaveLength(1)
    expect(icones[0].getAttribute('aria-hidden')).toBe('true')
    expect([...container.querySelectorAll('svg.lucide')]).toEqual([...icones])
  })
})

describe('Início: rotas públicas do cabeçalho', () => {
  it('os quatro destinos são rotas públicas distintas, e cada link ativa a rota no site', async () => {
    const { roteador } = await renderizarRotaPronta('/', { sessao: null })
    const esperadas = ['/como-funciona', '/cuidado-compartilhado', '/desenvolvimento', '/comunidade']
    const nav = () => within(within(screen.getByRole('banner')).getByRole('navigation', { name: 'Site' }))
    expect(nav().getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual(esperadas)
    for (const [i, caminho] of esperadas.entries()) {
      const link = nav().getAllByRole('link')[i]
      const rotulo = link.textContent ?? ''
      fireEvent.click(link)
      await nav().findByRole('link', { name: rotulo, current: 'page' })
      const titulo = await screen.findByRole('heading', { level: 1 })
      expect(titulo.textContent).not.toMatch(/página não encontrada/i)
      expect(roteador.state.location.pathname).toBe(caminho)
      expect(roteador.state.location.hash).toBe('')
    }
  })

  it('o menu fechado não expõe seus links; aberto usa a mesma ordem e navega fechando a divulgação', async () => {
    const { roteador } = await renderizarRotaPronta('/', { sessao: null })
    const menu = within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' })
    const painel = document.getElementById(menu.getAttribute('aria-controls') ?? '')
    if (!painel) throw new Error('Menu sem painel controlado')
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(painel.hidden).toBe(true)
    expect(within(painel).queryAllByRole('link')).toHaveLength(0)
    fireEvent.click(menu)
    expect(menu.getAttribute('aria-expanded')).toBe('true')
    const links = within(within(painel).getByRole('list')).getAllByRole('link')
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['Como funciona', '/como-funciona'],
      ['Cuidado compartilhado', '/cuidado-compartilhado'],
      ['Desenvolvimento', '/desenvolvimento'],
      ['Comunidade', '/comunidade'],
    ])
    expect(document.activeElement).toBe(links[0])
    fireEvent.click(links[0])
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/como-funciona'))
    expect(menu.getAttribute('aria-expanded')).toBe('false')
    expect(painel.hidden).toBe(true)
  })
})

describe('MAT-44: ilustrações', () => {
  it('o desenho do Hoje é decorativo e tem dimensões reservadas', async () => {
    const { container } = await renderizarRotaPronta('/app/hoje', claro)
    const cartao = container.querySelector('main [data-andamento]')!
    const desenho = cartao.querySelector('[data-desenho]')!
    const figuras = [...desenho.querySelectorAll('img[data-ilustracao]')]
    expect(figuras).toHaveLength(3) // A imagem e as duas cópias que engrossam o traço.
    expect(desenho.getAttribute('aria-hidden')).toBe('true')
    expect(desenho.classList.contains('pointer-events-none')).toBe(true)
    expect(within(desenho as HTMLElement).queryByRole('img')).toBeNull()
    for (const figura of figuras) {
      expect(figura.getAttribute('alt')).toBe('')
      expect(Number(figura.getAttribute('width'))).toBeGreaterThan(0)
      expect(Number(figura.getAttribute('height'))).toBeGreaterThan(0)
    }
    expect(container.querySelectorAll('main [data-ilustracao]')).toHaveLength(figuras.length)
  })

  it('o estado vazio da Sessão tem uma ilustração', async () => {
    const { container } = await renderizarRotaPronta('/app/sessao', semSessao)
    await screen.findByRole('heading', { level: 1 })

    expect(container.querySelectorAll('[data-ilustracao]').length).toBeGreaterThanOrEqual(1)
  })

  it('o Hoje sem sessão não tem desenho e a Sessão vazia tem uma só cena', async () => {
    const hoje = await renderizarRotaPronta('/app/hoje', semSessao)
    expect(hoje.container.querySelectorAll('main [data-ilustracao]')).toHaveLength(0)
    hoje.unmount()

    const { container } = await renderizarRotaPronta('/app/sessao', semSessao)
    const figuras = container.querySelectorAll('main [data-ilustracao]')
    expect(figuras).toHaveLength(1)
    expect(figuras[0].getAttribute('data-ilustracao')).toBe('mae-noite')
  })
})

function conferirCoresDoCampo(campo: Element, tema: keyof typeof blocosDoTema) {
  expect(document.documentElement.getAttribute('data-tema')).toBe(tema === 'madrugada' ? 'madrugada' : null)
  expect(screen.getByRole('button', { name: 'Modo madrugada' }).getAttribute('aria-pressed')).toBe(String(tema === 'madrugada'))
  expect([...campo.classList]).toEqual(expect.arrayContaining(['bg-(--cor-campo-sessao)', 'text-(--cor-numero-sessao)']))
  expect(tokenDoTema(tema, 'campo-sessao')).toBe(tema === 'madrugada' ? 'noite-cartao' : 'mel')
  expect(tokenDoTema(tema, 'numero-sessao')).toBe(tema === 'madrugada' ? 'papel' : 'cacau')
}

describe('MAT-44: Hoje e Sessão', () => {
  for (const [tema, estado] of [
    ['claro', claro],
    ['madrugada', madrugada],
  ] as const) {
    it(`Hoje (${tema}): o único cartão fica num campo de cor com token válido`, async () => {
      const { container } = await renderizarRotaPronta('/app/hoje', estado)

      const cartoes = container.querySelectorAll<HTMLElement>('main [data-andamento]')
      expect(cartoes).toHaveLength(1)
      expect(within(cartoes[0]).queryAllByRole('timer')).toHaveLength(1)
      conferirCoresDoCampo(cartoes[0], tema)
    })

    it(`Sessão (${tema}): o cronômetro fica num campo de cor com token válido`, async () => {
      const { container } = await renderizarRotaPronta('/app/sessao', estado)

      const campo = within(container).getByRole('region', { name: 'Duração da sessão' })
      expect(within(campo).queryAllByRole('timer', { name: 'Duração da sessão' })).toHaveLength(1)
      conferirCoresDoCampo(campo, tema)
    })
  }

  for (const [variante, tempo] of [['normal', 60_000], ['longo', 10 * 60 * 60_000]] as const) {
    it(`o cronômetro ${variante} tem números tabulares e pelo menos 48 px`, async () => {
      await renderizarRotaPronta('/app/sessao', { ajustarRotina: comSessaoEmAndamento('sono', tempo) })
      const cronometro = screen.getByRole('timer', { name: 'Duração da sessão' })
      expect(cronometro.getAttribute('data-tamanho')).toBe(variante)
      expect(cronometro.classList.contains('tabular-nums')).toBe(true)
      for (const prefixo of ['', 'lg:']) {
        const tamanho = new RegExp(`^${prefixo}text-\\[(\\d+)px\\]$`)
        const tamanhos = [...cronometro.classList].flatMap((classe) => {
          const px = tamanho.exec(classe)?.[1]
          return px === undefined ? [] : [Number(px)]
        })
        expect(tamanhos, prefixo || 'faixa base').toHaveLength(1)
        expect(tamanhos[0], prefixo || 'faixa base').toBeGreaterThanOrEqual(48)
      }
    })
  }

  it.each([['claro', claro], ['madrugada', madrugada]] as const)('Hoje e Sessão (%s): ícones são decorativos e não substituem o texto, salvo o Menu nomeado', async (_tema, estado) => {
    for (const caminho of ['/app/hoje', '/app/sessao']) {
      const { container, unmount } = await renderizarRotaPronta(caminho, estado)
      const cabecalho = screen.getByRole('banner')
      const menu = within(cabecalho).getByRole('button', { name: 'Menu' })
      const cartao = container.querySelector<HTMLElement>('[data-andamento]')
      const icones = [...container.querySelectorAll('svg.lucide')]
      expect(icones.length, caminho).toBeGreaterThan(0)
      const temTextoVisivel = (elemento: Element) => {
        const texto = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT)
        for (let no = texto.nextNode(); no; no = texto.nextNode()) {
          if (no.textContent?.trim() && !no.parentElement?.closest('svg, [hidden], [aria-hidden="true"], .sr-only, [inert]')) return true
        }
        return false
      }
      for (const icone of icones) {
        expect(icone.getAttribute('aria-hidden')).toBe('true')
        const controle = icone.closest('button, a')
        if (controle === menu) {
          expect([...icone.classList]).toEqual(expect.arrayContaining(['lucide-menu']))
          expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' })).toBe(menu)
        } else if (controle) {
          expect(screen.getAllByRole(controle.matches('button') ? 'button' : 'link', { name: /\S/ })).toContain(controle)
          expect(temTextoVisivel(controle), controle.outerHTML).toBe(true)
        } else {
          // O pictograma do cartão não é um controle: o tipo da sessão tem texto próprio.
          expect(caminho).toBe('/app/hoje')
          expect([...icone.classList]).toEqual(expect.arrayContaining(['lucide-moon']))
          if (!cartao) throw new Error('Cartão de sessão não encontrado')
          expect(icone.closest('[data-andamento]')).toBe(cartao)
          expect(within(cartao).getByText('Sono', { exact: true }).closest('[hidden], [aria-hidden="true"], .sr-only, [inert]')).toBeNull()
        }
      }
      unmount()
    }
  })

  it('nenhum título leva ícone', async () => {
    for (const caminho of ['/app/hoje', '/app/sessao', '/']) {
      const { container, unmount } = await renderizarRotaPronta(caminho)
      expect(container.querySelectorAll('h1 svg, h2 svg, h3 svg'), caminho).toHaveLength(0)
      unmount()
    }
  })
})

describe('MAT-44: SVG e movimento', () => {
  it('todo <svg> das 3 telas tem aria-hidden="true" ou nome acessível', async () => {
    const casos: Array<[string, OpcoesRota]> = [
      ['/', claro],
      ['/app/hoje', claro],
      ['/app/hoje', madrugada],
      ['/app/sessao', claro],
      ['/app/sessao', semSessao],
    ]
    for (const [caminho, estado] of casos) {
      const { container, unmount } = await renderizarRotaPronta(caminho, estado)
      await screen.findAllByRole('heading')
      const svgs = [...container.querySelectorAll('svg')]
      expect(svgs.length, caminho).toBeGreaterThan(0)
      for (const svg of svgs) {
        const decorativo = svg.getAttribute('aria-hidden') === 'true'
        const nomeado = svg.hasAttribute('aria-label') || svg.hasAttribute('aria-labelledby') || svg.querySelector('title') !== null
        expect(decorativo || nomeado, `${caminho}: ${svg.outerHTML.slice(0, 80)}`).toBe(true)
      }
      unmount()
    }
  })

  it('motion entra com versão exata da major 12, framer-motion não é dependência direta, e só os arquivos da VIS4-20 importam motion/react', () => {
    const pacote = JSON.parse(readFileSync(pastaSrc + '../package.json', 'utf8')) as {
      dependencies?: Record<string, string>
      devDependencies?: Record<string, string>
    }
    expect(pacote.dependencies?.motion).toMatch(/^12\.\d+\.\d+$/)
    expect(pacote.dependencies).not.toHaveProperty('framer-motion')
    expect(pacote.devDependencies).not.toHaveProperty('framer-motion')

    const arquivos = listarFontes(pastaSrc, true).filter((f) => f.nome !== 'visual.test.tsx')
    const importaDe = (f: { texto: string }, pacotes: string) =>
      new RegExp(`from\\s+['"](${pacotes})['"]`).test(f.texto)

    const importamOsPacotesAntigos = arquivos.filter((f) => importaDe(f, 'motion|framer-motion')).map((f) => f.nome)
    expect(importamOsPacotesAntigos).toEqual([])

    const importamMotionReact = arquivos.filter((f) => importaDe(f, 'motion/react')).map((f) => f.nome)
    expect(importamMotionReact.length).toBeGreaterThan(0)
    for (const nome of importamMotionReact) {
      expect(
        /^(movimento\/|componentes\/terceiros\/|componentes\/vitrine\/)/.test(nome) || nome === 'paginas/Inicio.tsx',
        nome,
      ).toBe(true)
    }
  })
})

// ---------------------------------------------------------------------------
// Rodada 2, parte A: três regras de projeto que a rodada 1 quebrou.

const semComentarios = (texto: string) => texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"])\/\/[^\n]*/g, '$1')

/** Todas as regras "seletor { corpo }" de um CSS, sem comentários (o aninhamento sai achatado). */
function regrasDe(css: string): Array<{ seletor: string; corpo: string }> {
  return [...semComentarios(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, seletor, corpo]) => ({
    seletor: seletor.trim().replace(/\s+/g, ' '),
    corpo,
  }))
}

/** Uma medida de translate em px (rem e em valem 16 px); null se a unidade não é de comprimento fixo. */
function emPx(medida: string): number | null {
  const achado = /^(-?\d*\.?\d+)(px|rem|em)?$/.exec(medida.trim())
  if (!achado) return null
  const numero = parseFloat(achado[1])
  if (achado[2] === 'rem' || achado[2] === 'em') return numero * 16
  return numero
}

const transformaEstadoCss = (corpo: string) =>
  /\b(scale|scale3d|scaleX|scaleY|scaleZ|rotate|rotate3d|rotateX|rotateY|rotateZ|skew|skewX|skewY)\(/.test(corpo) ||
  /(^|[;\s])(scale|rotate)\s*:/.test(corpo)
const transformaEstadoUtilitario = (texto: string) =>
  /(?:hover|active|focus[\w-]*|group-hover):-?(?:scale|rotate|skew)/.test(texto)

describe('MAT-44 r2 A1: resposta a hover, active e foco sem escala, giro ou inclinação', () => {
  const arquivosCss = listarFontes(pastaSrc).filter((f) => f.nome.endsWith('.css'))
  const comEstado = arquivosCss.flatMap(({ nome, texto }) =>
    regrasDe(texto)
      .filter((r) => /:(active|hover|focus(?:-visible|-within)?)\b/.test(r.seletor))
      .map((r) => ({ nome, ...r })),
  )

  it('encontra as regras com :active, :hover e :focus*', () => {
    expect(comEstado.length).toBeGreaterThan(0)
    expect(comEstado.some((r) => r.seletor.includes(':active'))).toBe(true)
  })

  it('no CSS só os botões previstos usam o toque de 0,96; hover e foco não escalam, giram nem inclinam', () => {
    // DESIGN.md, Motion: o toque do botão é a exceção ao A1; não dispense o restante da regra.
    const botoes = [
      "styles/site.css: .cm-botao:active:not([aria-disabled='true'])",
      'componentes/demo-telefone/demoTelefone.css: .dt-gatilho:active',
      'componentes/demo-telefone/demoTelefone.css: .dt-topo-botao:active',
    ]
    const examinar = (regras: typeof comEstado) => regras.flatMap(({ nome, seletor, corpo }) =>
      seletor.split(',').flatMap((parte) => corpo.split(';').filter(transformaEstadoCss).map((declaracao) =>
        `${nome}: ${parte.trim()} { ${declaracao.trim().replace(/\s*:\s*/, ': ')} }`,
      )),
    ).sort()
    const esperado = botoes.map((botao) => `${botao} { scale: 0.96 }`).sort()
    expect(examinar(comEstado)).toEqual(esperado)
    const botao = { nome: 'styles/site.css', seletor: ".cm-botao:active:not([aria-disabled='true'])" }
    expect(examinar([{ ...botao, corpo: 'scale: 0.96; transform: rotate(1deg);' }]))
      .toEqual([`${botoes[0]} { scale: 0.96 }`, `${botoes[0]} { transform: rotate(1deg) }`])
    expect(examinar([{ ...botao, seletor: '.cm-botao:hover', corpo: 'scale: 0.96;' }]))
      .toEqual(['styles/site.css: .cm-botao:hover { scale: 0.96 }'])
  })

  it('o deslocamento (translate) nelas fica em até 16 px', () => {
    const excessos: string[] = []
    for (const { nome, seletor, corpo } of comEstado) {
      const medidas = [...corpo.matchAll(/translate(?:3d|[XYZ])?\(([^)]*)\)/g)].flatMap((m) => m[1].split(','))
      for (const [, valor] of corpo.matchAll(/(?:^|[;\s])translate\s*:\s*([^;]+)/g)) medidas.push(...valor.split(/\s+/))
      for (const medida of medidas) {
        const px = emPx(medida)
        if (px === null || Math.abs(px) > 16) excessos.push(`${nome}: ${seletor}: ${medida.trim()}`)
      }
    }
    expect(excessos).toEqual([])
  })

  it('nas classes .tsx só os dois controles da Rotina usam o toque de 0,96', () => {
    const examinar = (texto: string) => (semComentarios(texto).match(/[^\s"'`{}]+/g) ?? [])
      .filter(transformaEstadoUtilitario)
    const achados = listarFontes(pastaSrc).filter((f) => f.nome.endsWith('.tsx'))
      .flatMap(({ nome, texto }) => examinar(texto).map((classe) => `${nome}: ${classe}`)).sort()
    expect(achados).toEqual([
      'componentes/app/BotaoIniciarMamada.tsx: active:scale-[0.96]',
      'componentes/rotina/BarraRegistroRapido.tsx: active:scale-[0.96]',
    ])
    expect(examinar('className="hover:bg-papel active:scale-[0.96] focus-visible:-rotate-1 active:scale-[0.9]"'))
      .toEqual(['active:scale-[0.96]', 'focus-visible:-rotate-1', 'active:scale-[0.9]'])
  })

  it('os detectores de estado distinguem escala, giro e inclinação de realce sem transformação', () => {
    const regras = regrasDe(`
      .a:active:not(:disabled) { transform: scale(0.96); }
      .b:active { scale: 0.96; }
      .c:hover { transform: rotate(1deg); }
      .d:focus-visible { transform: skewX(1deg); }
      .e:hover { color: var(--cor-texto); }
    `)
    expect(regras.filter(({ corpo }) => transformaEstadoCss(corpo)).map(({ seletor }) => seletor))
      .toEqual(['.a:active:not(:disabled)', '.b:active', '.c:hover', '.d:focus-visible'])
    for (const classe of ['active:scale-[0.96]', 'hover:-rotate-1', 'focus-visible:skew-x-1', 'group-hover:scale-95']) {
      expect(transformaEstadoUtilitario(classe), classe).toBe(true)
    }
    expect(transformaEstadoUtilitario('hover:bg-papel focus-visible:outline active:text-cacau')).toBe(false)
  })
})

describe('MAT-44 r2 A2: dependência de ícones e ações da Sessão', () => {
  const importam = listarFontes(pastaSrc).filter((f) => /from\s+['"]lucide-react[^'"]*['"]/.test(f.texto))

  it('vincula imports nomeados de lucide-react ao componente que possui cada ícone', async () => {
    const ts = await import('typescript')
    // Inventário de símbolos da integração 09b5cdef e das duas peças da demonstração 94596efa.
    // Novos usos exigem decisão para o par componente/ícone, não uma exceção por pasta ou pacote.
    const proprietarios: Readonly<Record<string, readonly string[]>> = {
      'componentes/app/BotaoIniciarMamada.tsx': ['Milk'],
      'componentes/app/CartaoSessao.tsx': ['Baby', 'Milk', 'Moon'],
      'componentes/app/CronometroSessao.tsx': ['NotebookPen'],
      'componentes/base/Campo.tsx': ['ChevronDown', 'Eye', 'EyeOff'],
      'componentes/campo/Acordeao.tsx': ['Plus'],
      'componentes/campo/FaixaSelos.tsx': ['Ban', 'Lock', 'Moon', 'Pause', 'Play', 'Scale', 'Users'],
      'componentes/campo/TabelaComparacao.tsx': ['Check', 'Minus'],
      'componentes/casca/Cabecalho.tsx': ['Menu', 'Moon', 'X'],
      'componentes/conta/Campos.tsx': ['ChevronDown', 'CircleAlert', 'Eye', 'EyeOff'],
      'componentes/conta/MolduraLogada.tsx': ['ArrowUpRight'],
      'componentes/conta/Partes.tsx': ['CircleAlert', 'Info'],
      'componentes/estado/ErroDeLeitura.tsx': ['CircleAlert'],
      'componentes/publicas-texto/IndiceDaPagina.tsx': ['ChevronDown'],
      'componentes/rotina/AvisoDeErro.tsx': ['CircleAlert'],
      'componentes/rotina/BarraRegistroRapido.tsx': ['Droplets', 'Ellipsis', 'Milk', 'Moon'],
      'componentes/rotina/CampoHorario.tsx': ['CircleAlert'],
      'componentes/rotina/ConfirmacaoRotina.tsx': ['Check', 'Undo2'],
      'componentes/rotina/FormularioRegistro.tsx': ['ChevronDown', 'CircleAlert'],
      'componentes/rotina/IconeDoTipo.tsx': ['Apple', 'Baby', 'Droplet', 'Droplets', 'Milk', 'Moon', 'NotebookPen', 'type LucideIcon'],
      'componentes/rotina/SeletorBebe.tsx': ['ChevronDown'],
      'componentes/rotina/SeletorDeDia.tsx': ['ChevronLeft', 'ChevronRight'],
      'componentes/rotina/TelaRotina.tsx': ['Info'],
      'paginas/conta/ExcluirConta.tsx': ['Trash2'],
      'paginas/conta/RedefinirSenha.tsx': ['CircleAlert'],
      'paginas/rotina/Historico.tsx': ['Trash2'],
      'paginas/rotina/Hoje.tsx': ['Info', 'RefreshCw'],
      'paginas/rotina/Lixeira.tsx': ['ChevronLeft', 'Undo2'],
      'paginas/rotina/Notas.tsx': ['ChevronLeft', 'Pencil', 'Plus', 'Trash2'],
      'paginas/rotina/Registro.tsx': ['ChevronLeft'],
      'paginas/rotina/RegistroDetalhe.tsx': ['ChevronLeft', 'Pencil', 'Trash2', 'Undo2'],
      'paginas/rotina/Sessao.tsx': ['ChevronLeft', 'Info'],
      'prototipo/BotoesRapidos.tsx': ['Baby', 'Droplets', 'Milk', 'Moon'],
      // Demonstração interativa da Início (AGY-02).
      'componentes/demo-telefone/DemoTelefoneMotor.tsx': ['RotateCcw', 'X'],
      'componentes/demo-telefone/FluxosDemo.tsx': ['ChevronLeft', 'Plus'],
    }

    function vinculos(nome: string, texto: string): string[] {
      const fonte = ts.createSourceFile(nome, texto, ts.ScriptTarget.Latest, true)
      const achados: string[] = []
      function visitar(no: import('typescript').Node) {
        if (ts.isStringLiteralLike(no) && /^lucide-react(?:\/|$)/.test(no.text)) {
          const declaracao = no.parent
          if (no.text !== 'lucide-react' || !ts.isImportDeclaration(declaracao) || declaracao.moduleSpecifier !== no) {
            achados.push(`!${nome}: uso fora de um import direto do pacote raiz`)
            return
          }
          const clausula = declaracao.importClause
          const itens = clausula?.namedBindings
          if (clausula?.name || !itens || !ts.isNamedImports(itens) || !itens.elements.length) {
            achados.push(`!${nome}: requer imports nomeados`)
            return
          }
          for (const item of itens.elements) {
            const tipo = clausula.isTypeOnly || item.isTypeOnly ? 'type ' : ''
            achados.push(`${nome}: ${tipo}${(item.propertyName ?? item.name).text}`)
          }
        }
        ts.forEachChild(no, visitar)
      }
      visitar(fonte)
      return achados.sort()
    }

    const esperado = Object.entries(proprietarios).flatMap(([nome, icones]) => icones.map((icone) => `${nome}: ${icone}`)).sort()
    const atual = listarFontes(pastaSrc)
      .filter(({ nome }) => /\.tsx?$/.test(nome))
      .flatMap(({ nome, texto }) => vinculos(nome, texto)).sort()
    expect(atual).toEqual(esperado)

    const dono = 'componentes/casca/Cabecalho.tsx'
    const autorizados = new Set(esperado)
    const naoAprovados = [
      ['componentes/Outro.tsx', "import { Menu } from 'lucide-react'"],
      [dono, "import { Milk as Menu } from 'lucide-react'"],
      [dono, "import * as Icons from 'lucide-react'"],
      [dono, "import { Menu } from 'lucide-react/dist/icons/menu'"],
      [dono, "import 'lucide-react'"],
      [dono, "export { Menu } from 'lucide-react'"],
      [dono, "const pacote = import('lucide-react')"],
    ]
    for (const [nome, texto] of naoAprovados) {
      expect(vinculos(nome, texto).filter((vinculo) => !autorizados.has(vinculo)), texto).toHaveLength(1)
    }
    expect(vinculos(dono, "import { Menu } from 'lucide-react'")).toEqual([`${dono}: Menu`])
  })

  it('cada import é de ícones nomeados, do pacote raiz', () => {
    for (const { nome, texto } of importam) {
      const importacoes = [
        ...texto.matchAll(
          /import\s+(?:type\s+)?(?:\{[^}]*\}|\*\s+as\s+\w+|\w+)(?:\s*,\s*\{[^}]*\})?\s+from\s+['"]lucide-react[^'"]*['"]/g,
        ),
      ].map((m) => m[0])
      expect(importacoes.length, nome).toBeGreaterThan(0)
      for (const importacao of importacoes) {
        expect(importacao, nome).toMatch(/^import\s+(?:type\s+)?\{[^}]+\}\s+from\s+'lucide-react'$/)
      }
    }
  })

  for (const [caso, estado] of [['ativa', sessaoDe('sono')], ['vazia', semSessao]] as const) {
    it(`Sessão ${caso}: somente os ícones decorativos de Voltar e, quando ativa, Encerrar e anotar`, async () => {
      await renderizarRotaPronta('/app/sessao', estado)
      const principal = within(screen.getByRole('main'))
      const voltar = principal.getByRole('link', { name: 'Voltar para Hoje' })
      expect(voltar.getAttribute('href')).toEqual(expect.stringMatching(/\/app\/hoje$/))
      expect(voltar.textContent?.trim()).toBe('Voltar para Hoje')
      const controles = [[voltar, 'chevron-left']] as Array<[HTMLElement, string]>
      if (caso === 'ativa') {
        const anotar = principal.getByRole('button', { name: 'Encerrar e anotar' })
        expect(anotar.textContent?.trim()).toBe('Encerrar e anotar')
        controles.push([anotar, 'notebook-pen'])
      } else {
        expect(principal.queryByRole('timer')).toBeNull()
        expect(principal.queryByRole('button', { name: 'Encerrar e anotar' })).toBeNull()
      }
      const esperados = controles.map(([controle, classe]) => {
        const icones = controle.querySelectorAll('svg')
        expect(icones).toHaveLength(1)
        expect([...icones[0].classList]).toEqual(expect.arrayContaining(['lucide', `lucide-${classe}`]))
        expect(icones[0].getAttribute('aria-hidden')).toEqual('true')
        return icones[0]
      })
      expect([...screen.getByRole('main').querySelectorAll('svg.lucide')]).toEqual(esperados)
    })
  }
})

// ---------------------------------------------------------------------------
// Rodada 2, parte B: composição.

describe('MAT-44 r2 B1: vitrine de aparelhos do Início', () => {
  it('o telefone de Notas abre os dois recados e volta à semente ao reiniciar', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const painel = await painelDoFone(FONES_DO_INICIO[3])
    const notas = within(painel)
    await notas.findByText('Pomada só à noite.')
    expect(notas.getByText('Fraldas P no armário de cima.')).toBeTruthy()
    fireEvent.click(notas.getByRole('button', { name: /Nova nota/i }))
    fireEvent.change(await notas.findByRole('textbox'), { target: { value: 'Pediatra na sexta às 10h.' } })
    fireEvent.click(notas.getByRole('button', { name: 'Salvar' }))
    await notas.findByText('Pediatra na sexta às 10h.')
    fireEvent.click(notas.getByRole('button', { name: 'Reiniciar Notas' }))
    await notas.findByText('Pomada só à noite.')
    expect(notas.queryByText('Pediatra na sexta às 10h.')).toBeNull()
  })

  it('Histórico e Hoje à noite mostram telas distintas: a lista datada e o cartão de sono', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const historico = await painelDoFone(FONES_DO_INICIO[0])
    const hoje = await painelDoFone(FONES_DO_INICIO[1])
    await waitFor(() => {
      const itens = historico.querySelectorAll('[data-dt-lista-historico] li')
      expect(itens).toHaveLength(11)
      expect(itens[0].textContent).toContain('17:30')
      expect(itens[0].textContent).toContain('por Ícaro')
    })
    expect((await within(hoje).findByText(/^Início às 20:30,/)).textContent).toBe('Início às 20:30, por Ícaro')
    expect(within(hoje).getByRole('button', { name: 'Encerrar' }).closest('[data-andamento]')).not.toBeNull()
    expect(hoje.querySelector('[data-dt-lista-historico]')).toBeNull()
    expect(historico.querySelector('[data-andamento], [role="timer"]')).toBeNull()
  })

  // As quatro provas ficam na pilha estreita; o panorama não é a única maneira de alcançá-las.
  it('a pilha estreita mantém as quatro provas e cada telefone recebe largura na regra base', async () => {
    const { container } = await renderizarRotaPronta('/', { sessao: null })
    const demos = [...container.querySelectorAll<HTMLElement>('[data-demo-fluxo]')]
    expect(demos.map((demo) => demo.getAttribute('data-demo-fluxo'))).toEqual(['historico', 'hoje', 'familia', 'notas'])
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const larguras = ['.co-p2-cena', '.co-p3-cena', '.co-so-fone', '.co-prova-fone']
    for (const [i, demo] of demos.entries()) {
      expect(demo.closest(larguras[i])).not.toBeNull()
      expect(demo.closest('[hidden], [inert], [aria-hidden="true"]')).toBeNull()
      expect(css.find((r) => r.seletor === larguras[i] && r.condicao === null)?.props['--fone-w']).toMatch(/^min\(\d+cqw, /)
    }
  })

  it('a faixa História e Hoje usa uma moldura por cena e o panorama é opt-in', async () => {
    const { container } = await renderizarRotaPronta('/', { sessao: null })
    const fita = container.querySelector('.co-trilho > .co-palco > .co-fita')
    expect(fita).not.toBeNull()
    expect([...fita!.children].map((cena) => [...cena.querySelectorAll('[data-demo-fluxo]')].map((fone) => fone.getAttribute('data-demo-fluxo'))))
      .toEqual([[], ['historico'], ['hoje']])
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const faixaPresa = css.find((r) => r.seletor === '.co-fita' && r.props.display === 'flex')
    expect(faixaPresa?.condicao).toContain(FAIXA_LARGA_INICIO)
    expect(faixaPresa?.condicao).toContain('(prefers-reduced-motion: no-preference)')
    expect(faixaPresa?.props.width).toBe('300cqw')
    const painel = css.find((r) => r.seletor === '.co-painel' && r.condicao === faixaPresa?.condicao)
    expect(painel?.props.flex).toBe('0 0 100cqw')
    expect(css.some((r) => r.seletor === '.co-fita' && r.condicao === null && (r.props.display === 'flex' || r.props.width === '300cqw'))).toBe(false)
  })

  it('o campo da vitrine não tem sombra: a profundidade vem da sobreposição e da escala', () => {
    expect(estiloGlobal).not.toMatch(/box-shadow/)
  })
})

describe('MAT-44 r2 B2: cena de ilustrações do campo de barro', () => {
  // Rodada 6: as figuras não se sobrepõem (antes a regra era "mesma largura e sobrepostas"); a
  // escala igual das pessoas e a ausência de margem negativa estão no bloco "r6 #2 e #3".
  it('as três cenas ilustradas usam M05, M06 e M04 na ordem da composição, com largura relativa no CSS', async () => {
    const { container } = await renderizarRotaPronta('/', { sessao: null })
    const principal = within(screen.getByRole('main'))
    const artes = [INI.altCena1, INI.altCena2, INI.altCena3].map((alt) => principal.getByRole('img', { name: alt }))
    const cenas = artes.map((arte) => arte.closest('section'))
    expect(cenas.map((cena) => cena?.className)).toEqual(['co-painel co-p1', 'co-painel co-p2', 'co-faixa co-so'])
    expect(cenas.every((cena) => container.querySelector('.co')?.contains(cena))).toBe(true)
    for (const [i, arte] of artes.entries()) {
      if (i) expect(artes[i - 1].compareDocumentPosition(arte) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    for (const [seletor, largura] of [['.co-m05', '--w'], ['.co-m06', '--w6'], ['.co-m04', '--w4']]) {
      expect(css.find((r) => r.seletor === seletor && r.condicao === null)?.props.width).toBe(`var(${largura})`)
      expect(css.some((r) => r.condicao === null && /\bcqw\b|[\d.]cqw/.test(r.props[largura] ?? ''))).toBe(true)
    }
  })

  it('a faixa do M04 tem altura natural na pilha; no panorama o mínimo pertence à faixa, não à arte', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const arte = screen.getByRole('img', { name: INI.altCena3 })
    expect(arte.closest('.co-so .co-dentro > .co-m04')).not.toBeNull()
    const regras = regrasComContexto(lerTexto(CSS_INICIO)).filter((r) => ['.co-so', '.co-dentro', '.co-so .co-dentro', '.co-m04'].includes(r.seletor))
    expect(regras.find((r) => r.seletor === '.co-dentro' && r.condicao === null)?.props.display).toBe('flow-root')
    expect(regras.filter((r) => r.props.height !== undefined)).toEqual([])
    const pisos = regras.filter((r) => r.props['min-height'] !== undefined)
    expect(pisos.map((r) => [r.seletor, r.condicao, r.props['min-height']])).toEqual([
      ['.co-so .co-dentro', `@media ${FAIXA_LARGA_INICIO}`, '40rem'],
    ])
  })

  it('o chão contínuo do panorama é uma linha comum, independente dos recortes M05 e M06', () => {
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const painel = css.find((r) => r.seletor === '.co-painel' && r.condicao === `@media ${FAIXA_LARGA_INICIO}`)
    expect(painel?.props['--chao']).toBeTruthy()
    const linha = css.find((r) => r.seletor === '.co-painel::after' && r.condicao === painel?.condicao)?.props
    expect(linha).toMatchObject({ position: 'absolute', inset: 'auto 0 0', height: 'var(--chao)', background: 'var(--chao-noite)' })
    expect(css.find((r) => r.seletor === '.co-m06::before' && r.condicao === painel?.condicao)?.props.content).toBe('none')
    expect(css.find((r) => r.seletor === '.co-m06::before' && r.condicao === null)?.props.background).toBe('var(--chao-noite)')
  })
})

describe('MAT-44 r2 B3 e B4: Sessão', () => {
  it('o início e a autoria acompanham o título; a atividade de tummy time acompanha a duração', async () => {
    const { container } = await renderizarRotaPronta('/app/sessao', sessaoDe('tummy'))
    const pagina = within(container).getByRole('main')
    const titulo = within(pagina).getByRole('heading', { level: 1 })
    const inicio = within(pagina).getByText(/^Início às \d{2}:\d{2}, por Juliana$/)
    const campo = within(pagina).getByRole('region', { name: 'Duração da sessão' })

    expect(titulo.nextElementSibling).toBe(inicio)
    expect(campo.contains(inicio)).toBe(false)
    expect(inicio.compareDocumentPosition(campo) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0)
    const timer = within(campo).getByRole('timer', { name: 'Duração da sessão' })
    expect(timer.nextElementSibling).toBe(within(campo).getByText('Atividade sugerida: Espelho no chão'))
  })

  it('as ações ficam juntas, abaixo do tempo e dentro do cartão, com a hierarquia e os alvos do app', async () => {
    const { container } = await renderizarRotaPronta('/app/sessao')
    const campo = within(container).getByRole('region', { name: 'Duração da sessão' })
    const acoes = campo.querySelector('[data-acoes]')! as HTMLElement
    const botoes = within(acoes).getAllByRole<HTMLButtonElement>('button')
    expect(botoes.map((botao) => botao.textContent)).toEqual(['Encerrar', 'Encerrar e anotar', 'Descartar'])
    expect(within(campo).getByRole('timer').compareDocumentPosition(acoes) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0)
    for (const [i, variante] of ['primario', 'contorno', 'texto'].entries()) {
      const botao = botoes[i]
      expect(botao.classList.contains(`cm-botao-${variante}`)).toBe(true)
      expect(botao.classList.contains('min-h-[max(48px,var(--alvo-toque))]')).toBe(true)
      expect(botao.disabled).toBe(false)
      expect(botao.getAttribute('aria-disabled')).not.toBe('true')
      expect(botao.tabIndex).toBe(0)
    }
    expect([...acoes.classList]).toEqual(expect.arrayContaining(['flex-col', 'sm:flex-row', 'sm:flex-wrap']))
  })

  it('o estado vazio apresenta a cena da noite no campo de mel com descrição fiel ao desenho', async () => {
    const { container } = await renderizarRotaPronta('/app/sessao', semSessao)
    const pagina = within(container).getByRole('main')
    const cena = within(pagina).getByRole('img', { name: 'Desenho de traço: de noite, a mãe nina o bebê no colo.' })
    expect(cena.getAttribute('data-ilustracao')).toBe('mae-noite')
    expect(cena.parentElement!.hasAttribute('data-midia')).toBe(true)
    expect(cena.parentElement!.classList.contains('bg-mel')).toBe(true)
    expect(cena.getAttribute('src')).toMatch(/\/ilustracoes\/mae-noite@1x\.webp$/)
    expect(within(pagina).queryByRole('timer')).toBeNull()
  })

  it('"Voltar para Hoje" é um link com alvo de toque e devolve o foco ao h1 do Hoje', async () => {
    const { roteador } = await renderizarRotaPronta('/app/sessao', semSessao)
    expect(screen.getByRole('heading', { level: 1, name: 'Nenhuma sessão em andamento' })).toBeTruthy()
    expect(screen.queryByRole('timer')).toBeNull()
    const voltar = screen.getByRole('link', { name: 'Voltar para Hoje' })
    expect(voltar.getAttribute('href')).toBe('/app/hoje')
    expect(voltar.textContent).toBe('Voltar para Hoje')
    expect(voltar.tabIndex).toBe(0)
    expect([...voltar.classList]).toEqual(expect.arrayContaining(['alvo-toque', 'min-h-(--alvo-toque)']))
    expect(voltar.closest('p')).toBeNull()
    fireEvent.click(voltar)
    const titulo = await screen.findByRole('heading', { level: 1, name: 'Hoje' })
    expect(roteador.state.location.pathname).toBe('/app/hoje')
    expect(document.activeElement).toBe(titulo)
  })
})

describe('MAT-44 r2 B5: campo da madrugada no Início', () => {
  it('a legenda das 17:30 vem depois do telefone Histórico e da arte noturna na mesma cena', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const cena = screen.getByRole('region', { name: INI.h2Noite })
    const telefone = foneNaCena(FONES_DO_INICIO[0])
    const arte = within(cena).getByRole('img', { name: INI.altCena2 }).closest('.co-m06')
    const legenda = cena.querySelector('[data-legenda]')
    expect(legenda?.textContent).toBe('17:30, fralda, anotada por Ícaro')
    expect(telefone?.nextElementSibling).toBe(arte)
    expect(arte?.nextElementSibling).toBe(legenda)
    expect(legenda?.parentElement?.closest('section')).toBe(cena)
  })

  it('o painel ativo de Hoje à noite não herda a escala da captura estática', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const painel = await painelDoFone(FONES_DO_INICIO[1])
    const timer = await within(painel).findByRole('timer', { name: 'Tempo de sono' })
    expect(timer.closest('.dt-tela')).not.toBeNull()
    expect(timer.closest('figure.dt-moldura-ativa')).not.toBeNull()
    expect(within(painel).queryByRole('img', { name: INI.altTela2 })).toBeNull()
    expect(painel.closest('[style*="scale"]')).toBeNull()
    const css = regrasComContexto(lerTexto('componentes/demo-telefone/demoTelefone.css'))
    expect(css.find((r) => r.seletor === '.dt-tela-caixa' && r.condicao === null)?.props['aspect-ratio']).toBe('390 / 844')
    expect(css.filter((r) => /\.(dt-tela-caixa|dt-moldura-ativa|dt-tela)\b/.test(r.seletor))
      .filter((r) => 'scale' in r.props || /\bscale\(/.test(r.props.transform ?? ''))).toEqual([])
  })

  it('no Hoje à noite o cronômetro e Encerrar têm o alvo maior e Ver sessão continua dentro do telefone', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const painel = await painelDoFone(FONES_DO_INICIO[1])
    const timer = await within(painel).findByRole('timer', { name: 'Tempo de sono' })
    const cartao = timer.closest<HTMLElement>('[data-andamento]')
    if (!cartao) throw new Error('Cronômetro fora do cartão Em andamento')
    for (const controle of [within(cartao).getByRole('button', { name: 'Encerrar' }), within(cartao).getByRole('link', { name: 'Ver sessão' })]) {
      expect(controle.classList.contains('alvo-toque')).toBe(true)
      expect(controle.classList.contains('min-h-[max(48px,var(--alvo-toque))]')).toBe(true)
    }
    expect(parseFloat(/--alvo-toque:\s*(\d+)px;/.exec(blocosDoTema.madrugada ?? '')?.[1] ?? '')).toBeGreaterThanOrEqual(56)
    const verSessao = within(cartao).getByRole('link', { name: 'Ver sessão' })
    expect(verSessao.getAttribute('href')).toBe('#demo-previa')
    fireEvent.click(verSessao)
    await within(painel).findByText(/Toque em Encerrar para somar/i)
  })
})

// ---------------------------------------------------------------------------
// Rodada 3: acabamento.

describe('MAT-44 r3 #1: Hoje com mais peso editorial', () => {
  for (const [tema, estado] of [
    ['claro', claro],
    ['madrugada', madrugada],
  ] as const) {
    it(`(${tema}) "Para você saber" fica no papel da coluna de leitura, com nota, autoria, hora e link`, async () => {
      await renderizarRotaPronta('/app/hoje', estado)

      const secao = screen.getByRole('region', { name: 'Para você saber' })
      expect(document.documentElement.getAttribute('data-tema')).toBe(tema === 'madrugada' ? 'madrugada' : null)
      expect(tokenDoTema(tema, 'fundo')).toBe(tema === 'madrugada' ? 'noite' : 'papel')
      const leitura = secao.closest('[data-area-lista]')!
      expect(leitura).not.toBeNull()
      expect(secao.closest('[data-campo], [data-h~="cartao"]')).toBeNull()
      expect(leitura.querySelector('[data-andamento]')).toBeNull()
      expect(within(secao).getByText('Pomada só à noite.')).toBeTruthy()
      expect(within(secao).getByText(/Carla, (?:ontem às )?22:40/)).toBeTruthy()
      expect(within(secao).getByRole('link', { name: 'Ver notas' }).getAttribute('href')).toBe('/app/notas')
    })
  }

  it('"Últimos" fica em papel, com as horas tabulares à direita e respiro maior entre as linhas', async () => {
    await renderizarRotaPronta('/app/hoje')

    const secao = screen.getByRole('heading', { name: 'Últimos' }).closest('section')!
    expect(secao.hasAttribute('data-campo')).toBe(false)
    for (const item of secao.querySelectorAll('li')) {
      expect(item.className).toMatch(/\bpy-4\b/)
      const hora = item.lastElementChild!
      expect(hora.className).toContain('tabular')
      expect(hora.className).toContain('text-right')
    }
  })

  it('a ordem de leitura é a mesma: cartão, nota, últimos; e há um só cartão', async () => {
    const { container } = await renderizarRotaPronta('/app/hoje')

    const cartoes = container.querySelectorAll('main [data-andamento]')
    expect(cartoes).toHaveLength(1)
    const cartao = cartoes[0]
    const nota = screen.getByRole('heading', { name: 'Para você saber' })
    const ultimos = screen.getByRole('heading', { name: 'Últimos' })
    expect(cartao.compareDocumentPosition(nota) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0)
    expect(nota.compareDocumentPosition(ultimos) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0)
  })
})

describe('MAT-44 r3 #2: botões rápidos com o mesmo tratamento em toda largura e tema', () => {
  for (const [tema, estado] of [['claro', claro], ['madrugada', madrugada]] as const) {
    it(`Hoje (${tema}): quatro ações, cada uma com um pictograma decorativo antes do texto e sem encolher`, async () => {
      await renderizarRotaPronta('/app/hoje', estado)
      const barra = within(screen.getByRole('region', { name: 'Registro rápido' }))
      const esperados = [
        ['Iniciar sono de Heloísa', 'Sono', 'moon'],
        ['Iniciar mamada de Heloísa', 'Mamada', 'milk'],
        ['Registrar fralda de Heloísa', 'Fralda', 'droplets'],
        ['Mais registros', 'Mais', 'ellipsis'],
      ]
      const botoes = esperados.map(([nome, rotulo, classe]) => {
        const botao = barra.getByRole('button', { name: nome })
        const icones = botao.querySelectorAll('svg')
        expect(icones, nome).toHaveLength(1)
        expect([...icones[0].classList]).toEqual(expect.arrayContaining([`lucide-${classe}`, 'shrink-0']))
        expect(icones[0].getAttribute('aria-hidden')).toEqual('true')
        expect(botao.firstChild).toBe(icones[0])
        const texto = within(botao).getByText(rotulo, { exact: true })
        expect(icones[0].nextElementSibling).toBe(texto)
        expect(texto.closest('[hidden], [aria-hidden="true"], .sr-only, [inert]')).toBeNull()
        return botao
      })
      expect(barra.getAllByRole('button')).toEqual(botoes)
    })

    it(`Hoje (${tema}): Mais revela Tummy time e as outras ações na ordem, Tab não é bloqueado, Esc devolve o foco`, async () => {
      await renderizarRotaPronta('/app/hoje', estado)
      const barra = within(screen.getByRole('region', { name: 'Registro rápido' }))
      const mais = barra.getByRole('button', { name: 'Mais registros' })
      const nome = 'Iniciar tummy time de Heloísa'
      expect(mais.getAttribute('aria-expanded')).toEqual('false')
      expect(barra.queryByRole('button', { name: nome })).toBeNull()
      fireEvent.click(mais)
      const grupo = barra.getByRole('group', { name: 'Outros registros de Heloísa' })
      expect(mais.getAttribute('aria-expanded')).toEqual('true')
      expect(mais.getAttribute('aria-controls')).toBe(grupo.id)
      expect(grupo.id).not.toBe('')
      const interior = within(grupo)
      const botoes = [nome, 'Mamadeira', 'Alimentação sólida', 'Observação', 'Outro horário…']
        .map((name) => interior.getByRole('button', { name }))
      expect(interior.getAllByRole('button')).toEqual(botoes)
      expect(botoes[0].textContent?.trim()).toBe('Tummy time')
      expect(document.activeElement).toBe(botoes[0])
      for (const botao of botoes) expect(botao.tabIndex).toBe(0)
      expect(fireEvent.keyDown(botoes.at(-1)!, { key: 'Tab' })).toBe(true)
      fireEvent.keyDown(botoes[0], { key: 'Escape' })
      expect(grupo.isConnected).toBe(false)
      expect(mais.getAttribute('aria-expanded')).toEqual('false')
      expect(document.activeElement).toBe(mais)
    })
  }

  // O contrato sucessor de fonte e linha única é medido com CSS compilado em
  // componentes/rotina/rotinaReflow.geometria.test.tsx (MAT-44 r3 #2).
})

describe('MAT-44 r3 #3: aparelhos sem tela vazia', () => {
  it('as quatro capturas mantêm a proporção aprovada de 390 por 844, sem distorção na moldura', async () => {
    await inicioComPoster()
    for (const fone of FONES_DO_INICIO) {
      const captura = screen.getByRole('img', { name: fone.alt })
      expect(captura.getAttribute('width')).toBe('390')
      expect(captura.getAttribute('height')).toBe('844')
      expect(captura.closest('.co-fone')).not.toBeNull()
    }
    const regras = regrasComContexto(lerTexto(CSS_INICIO)).filter((r) => r.seletor === '.co-fone img')
    expect(regras).toHaveLength(1)
    expect(regras[0].props['aspect-ratio']).toMatch(/^390\s*\/\s*844$/)
    expect(regras[0].props.height).toBe('auto')
  })

  it('cada telefone recebe foco em controles nomeados e Sair e Escape devolvem o foco à moldura viva', async () => {
    const { roteador } = await renderizarRotaPronta('/', { sessao: null })
    await Promise.all(FONES_DO_INICIO.map(painelDoFone))
    expect(screen.getByRole('main').contains(document.activeElement)).toBe(false)
    for (const fone of FONES_DO_INICIO) {
      const painel = await painelDoFone(fone)
      const moldura = within(foneNaCena(fone)).getByRole('figure', { name: fone.titulo })
      const sair = within(painel).getByRole<HTMLButtonElement>('button', { name: `Sair da interação (${fone.tituloNoPainel})` })
      const reiniciar = within(painel).getByRole<HTMLButtonElement>('button', { name: `Reiniciar ${fone.tituloNoPainel}` })
      expect(moldura.tabIndex).toBe(-1)
      for (const botao of [reiniciar, sair]) {
        expect(botao.disabled).toBe(false)
        expect(botao.tabIndex).toBe(0)
        expect(botao.classList.contains('alvo-toque')).toBe(true)
      }
      // jsdom não executa a navegação nativa por Tab: a entrada por Tab no trilho é verificada no Chromium.
      reiniciar.focus()
      expect(document.activeElement).toBe(reiniciar)
      fireEvent.keyDown(reiniciar, { key: 'Escape' })
      expect(document.activeElement).toBe(moldura)
      sair.focus()
      fireEvent.click(sair)
      expect(document.activeElement).toBe(moldura)
      expect(await painelDoFone(fone)).toBe(painel)
      expect(roteador.state.location.pathname).toBe('/')
    }
  })

  it('Encerrar funciona no Hoje à noite e Reiniciar restaura a mesma sessão e total', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const painel = await painelDoFone(FONES_DO_INICIO[1])
    const hoje = within(painel)
    expect((await hoje.findByText(/^Início às 20:30,/)).textContent).toBe('Início às 20:30, por Ícaro')
    const total = () => [...painel.querySelectorAll('[data-resumo] li')]
      .find((item) => item.textContent?.includes('Sono concluído'))
      ?.querySelector('[data-numero-do-dia]')?.textContent?.trim()
    expect(total()).toBe('6 h 35')
    fireEvent.click(hoje.getByRole('button', { name: 'Encerrar' }))
    await hoje.findByText('Nenhuma sessão em andamento.')
    await waitFor(() => expect(total()).toBe('7 h 47'))
    fireEvent.click(hoje.getByRole('button', { name: 'Reiniciar Hoje' }))
    expect((await hoje.findByText(/^Início às 20:30,/)).textContent).toBe('Início às 20:30, por Ícaro')
    expect(total()).toBe('6 h 35')
  })

  it('as capturas antes da interseção não têm ids nem controles e não exigem launcher', async () => {
    await inicioComPoster()
    for (const fone of FONES_DO_INICIO) {
      const demo = foneNaCena(fone)
      const prova = within(demo).getByRole('img', { name: fone.alt }).closest('figure')!
      expect(prova.id).toBe('')
      expect(prova.querySelector('[id], a[href], button, input, select, textarea, [tabindex], [contenteditable], [role="timer"]')).toBeNull()
      expect(within(demo).queryByRole('button')).toBeNull()
      expect(demo.tabIndex).toBe(0)
    }
  })
})

describe('MAT-44 r3 #4: campo do cronômetro apertado', () => {
  async function campoDaSessao() {
    const { container } = await renderizarRotaPronta('/app/sessao')
    return within(container).getByRole('region', { name: 'Duração da sessão' })
  }

  it('o mesmo rótulo nomeia o cartão e o timer, imediatamente abaixo dele', async () => {
    const campo = await campoDaSessao()
    const rotulo = within(campo).getByText('Duração da sessão')
    const numero = within(campo).getByRole('timer', { name: 'Duração da sessão' })
    expect(rotulo.id).not.toBe('')
    expect(campo.getAttribute('aria-labelledby')).toBe(rotulo.id)
    expect(numero.getAttribute('aria-labelledby')).toBe(rotulo.id)
    expect(numero.getAttribute('aria-live')).toBe('off')
    expect(rotulo.nextElementSibling).toBe(numero)
  })

  it('o número não flutua: o rótulo e o tempo usam o vão junto, sem margem automática', async () => {
    const campo = await campoDaSessao()
    const numero = within(campo).getByRole('timer')
    const pilha = numero.parentElement!
    expect(pilha).toBe(campo.firstElementChild)
    expect(pilha.getAttribute('data-h-vao')).toBe('junto')
    expect(lerTexto('componentes/base/layout/layout.css')).toMatch(/\[data-h-vao='junto'\]\s*\{\s*gap: var\(--espaco-junto\);/)
    expect(numero.className).not.toMatch(/\bm[ty]-auto\b/)
  })

  it('o cartão usa o respiro de painel, tem altura natural no estreito e só estica na grade larga', async () => {
    const campo = await campoDaSessao()
    const grade = campo.closest<HTMLElement>('[data-h~="colunas"]')!
    expect(campo.matches('[data-h~="cartao"]')).toBe(true)
    expect(lerTexto('componentes/base/layout/layout.css')).toMatch(/\[data-h~='cartao'\]\s*\{[^}]*padding: var\(--espaco-painel\);/)
    expect(campo.classList.contains('flex-1')).toBe(false)
    expect(campo.classList.contains('lg:flex-1')).toBe(true)
    expect(grade.getAttribute('data-h-quebra')).toBe('1024')
    expect(grade.style.getPropertyValue('--h-colunas')).toBe('minmax(0, 7fr) minmax(0, 5fr)')
    expect(grade.hasAttribute('data-h-alinhar')).toBe(false) // O padrão da grade é stretch.
    expect(grade.firstElementChild).toBe(campo.parentElement)
    expect(grade.children[1].hasAttribute('data-anteriores')).toBe(true)
  })

  it('as ações do cartão levam o foco ao painel de nota ou descarte e Esc o devolve', async () => {
    const campo = await campoDaSessao()
    const anotar = within(campo).getByRole('button', { name: 'Encerrar e anotar' })
    fireEvent.click(anotar)
    const nota = within(campo).getByRole('textbox', { name: 'Nota' })
    expect(document.activeElement).toBe(nota)
    expect(within(campo).queryByRole('button', { name: /^Encerrar$/ })).toBeNull()
    fireEvent.keyDown(nota, { key: 'Escape' })
    expect(within(campo).queryByRole('textbox', { name: 'Nota' })).toBeNull()
    expect(document.activeElement).toBe(within(campo).getByRole('button', { name: 'Encerrar e anotar' }))

    fireEvent.click(within(campo).getByRole('button', { name: 'Descartar' }))
    const manter = within(campo).getByRole('button', { name: 'Manter' })
    expect(document.activeElement).toBe(manter)
    fireEvent.keyDown(manter, { key: 'Escape' })
    expect(within(campo).queryByRole('button', { name: 'Manter' })).toBeNull()
    expect(document.activeElement).toBe(within(campo).getByRole('button', { name: 'Descartar' }))
  })
})

// ---------------------------------------------------------------------------
// Rodada 4.

describe('MAT-44 r4 #1: a Sessão ocupa o vazio com uma ilustração do tipo da sessão', () => {
  // A arte por tipo agora é do cartão do Hoje, em desktop claro. A Sessão ativa tem cronômetro e ações.
  for (const [tipo, ilustracao] of [
    ['sono', 'pai-colo'],
    ['tummy', 'tummy-time'],
    ['mamada', 'mae-noite'],
  ] as const) {
    for (const [tema, madrugadaLigada] of [
      ['claro', false],
      ['madrugada', true],
    ] as const) {
      it(`${tipo} (${tema}): desenho "${ilustracao}" no cartão do Hoje, sem arte na Sessão ativa`, async () => {
        const opcoes = { ...sessaoDe(tipo), madrugada: madrugadaLigada }
        const hoje = await renderizarRotaPronta('/app/hoje', opcoes)
        const desenho = hoje.container.querySelector('main [data-andamento] [data-desenho]')!
        const imagens = [...desenho.querySelectorAll('img[data-ilustracao]')]
        expect(new Set(imagens.map((img) => img.getAttribute('data-ilustracao')))).toEqual(new Set([ilustracao]))
        expect(desenho.getAttribute('aria-hidden')).toBe('true')
        expect([...desenho.classList]).toEqual(expect.arrayContaining(['hidden', 'lg:block', '[[data-tema=madrugada]_&]:hidden']))
        expect(document.documentElement.getAttribute('data-tema')).toBe(madrugadaLigada ? 'madrugada' : null)
        hoje.unmount()

        const { container } = await renderizarRotaPronta('/app/sessao', opcoes)
        const pagina = within(container).getByRole('main')
        const campo = within(pagina).getByRole('region', { name: 'Duração da sessão' })
        expect(within(campo).getByRole('timer', { name: 'Duração da sessão' })).toBeTruthy()
        expect(within(campo).getByRole('button', { name: /^Encerrar$/ })).toBeTruthy()
        expect(pagina.querySelector('[data-midia], [data-ilustracao]')).toBeNull()
      })
    }
  }

  it('na Sessão vazia a cena vem antes das anteriores, preserva o quadro 3:2 e não ocupa o fluxo das ações', async () => {
    const { container } = await renderizarRotaPronta('/app/sessao', semSessao)
    const pagina = within(container).getByRole('main')
    const cena = pagina.querySelector<HTMLElement>('[data-midia]')!
    const anteriores = pagina.querySelector('[data-anteriores]')!
    const grade = cena.parentElement!
    expect(grade.matches('[data-h~="colunas"][data-h-vao="bloco"][data-h-quebra="1024"]')).toBe(true)
    expect(grade.style.getPropertyValue('--h-colunas')).toBe('minmax(0, 7fr) minmax(0, 5fr)')
    expect(grade.getAttribute('data-h-alinhar')).toBe('inicio')
    expect(grade.firstElementChild).toBe(cena)
    expect(cena.nextElementSibling).toBe(anteriores)
    expect([...cena.classList]).toEqual(expect.arrayContaining(['aspect-[3/2]', 'p-esp-painel']))
    const imagem = cena.querySelector('img[data-ilustracao]')!
    expect([...imagem.classList]).toEqual(expect.arrayContaining(['h-full', 'w-auto', 'max-w-full', 'object-contain']))
    expect(pagina.querySelector('[data-acoes]')).toBeNull()
  })

  it('a Sessão vazia mantém a mesma cena de mel em ambos os temas', async () => {
    for (const [tema, estado] of [['claro', claro], ['madrugada', madrugada]] as const) {
      const { container, unmount } = await renderizarRotaPronta('/app/sessao', { ...estado, ...semSessao })
      const cenas = container.querySelectorAll('main [data-midia]')
      expect(cenas).toHaveLength(1)
      expect(cenas[0].classList.contains('bg-mel')).toBe(true)
      expect([...container.querySelectorAll('main [data-ilustracao]')].map((f) => f.getAttribute('data-ilustracao'))).toEqual(['mae-noite'])
      expect(document.documentElement.getAttribute('data-tema')).toBe(tema === 'madrugada' ? 'madrugada' : null)
      unmount()
    }
  })
})

describe('MAT-44 r4 #2: campo da madrugada recomposto', () => {
  it('a ordem de leitura empilhada mantém o Histórico às 17:30 antes do Hoje às 20:30', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const noite = screen.getByRole('region', { name: INI.h2Noite })
    const hoje = screen.getByRole('region', { name: INI.h2Tela })
    expect(noite.nextElementSibling).toBe(hoje)
    const ordem = [
      within(noite).getByRole('heading', { name: INI.h2Noite }), within(noite).getByText(INI.pNoite),
      foneNaCena(FONES_DO_INICIO[0]), within(noite).getByRole('img', { name: INI.altCena2 }),
      noite.querySelector('[data-legenda]'), within(hoje).getByRole('heading', { name: INI.h2Tela }),
      within(hoje).getByText(INI.pTela), foneNaCena(FONES_DO_INICIO[1]),
    ]
    expect(ordem[4]?.textContent).toBe(INI.leg2)
    for (let i = 1; i < ordem.length; i++) {
      const anterior = ordem[i - 1]
      const atual = ordem[i]
      if (!anterior || !atual) throw new Error('Sequência editorial incompleta')
      expect(anterior.compareDocumentPosition(atual) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    }
  })

  it('o Histórico empilhado tem texto em fluxo e o panorama reserva posições distintas para texto, arte e telefone', () => {
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const base = css.find((r) => r.seletor === '.co-p2-cena' && r.condicao === null)?.props
    expect(base?.position).toBe('relative')
    const larga = (seletor: string) => css.find((r) => r.seletor === seletor && r.condicao === `@media ${FAIXA_LARGA_INICIO}`)?.props
    expect(larga('.co-p2-cena')?.position).toBe('static')
    expect(larga('.co-painel .co-texto')).toMatchObject({ position: 'absolute', left: 'var(--margem)' })
    expect(larga('.co-p2-texto')?.width).toMatch(/^min\([\d.]+cqw, [\d.]+rem\)$/)
    expect(larga('.co-m06')).toMatchObject({ position: 'absolute', bottom: '0' })
    expect(larga('.co-p2-fone')).toMatchObject({ position: 'absolute', right: 'var(--margem)', bottom: 'var(--chao)' })
  })

  it('a legenda do Histórico continua no fluxo, não força uma coluna e pode quebrar em mais de uma linha', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const cena = screen.getByRole('region', { name: INI.h2Noite })
    const legenda = within(cena).getByText(/fralda, anotada por Ícaro/).closest('[data-legenda]')
    expect(legenda?.parentElement?.classList.contains('co-p2-cena')).toBe(true)
    const css = regrasComContexto(lerTexto(CSS_INICIO)).filter((r) => ['.co-leg', '.co-p2-leg', '.co-leg-resto'].includes(r.seletor))
    expect(css.find((r) => r.seletor === '.co-leg' && r.condicao === null)?.props.display).toBe('flex')
    expect(css.filter((r) => ['width', 'min-width', 'position', 'white-space'].some((prop) =>
      prop in r.props && ['max-content', 'absolute', 'nowrap', 'pre'].includes(r.props[prop])))).toEqual([])
  })

  it('os painéis de noite têm nomes e conteúdos distintos no mesmo trilho, sem uma terceira legenda', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const noite = screen.getByRole('region', { name: INI.h2Noite })
    const hoje = screen.getByRole('region', { name: INI.h2Tela })
    expect(noite.parentElement?.classList.contains('co-fita')).toBe(true)
    expect(hoje.parentElement).toBe(noite.parentElement)
    expect(noite.querySelectorAll('[data-legenda]')).toHaveLength(1)
    expect(hoje.querySelectorAll('[data-legenda]')).toHaveLength(0)
    expect(within(noite).queryByRole('img', { name: INI.altTela2 })).toBeNull()
    expect(within(hoje).queryByRole('img', { name: INI.altCena2 })).toBeNull()
    const regras = regrasComContexto(lerTexto(CSS_INICIO))
    for (const seletor of ['.co-p2', '.co-p3']) {
      expect(regras.find((r) => r.seletor === seletor && r.condicao === null)?.props.background).toBe('var(--noite)')
    }
  })
})

describe('MAT-44 r2 A3: texto de interface vem dos módulos de conteúdo', () => {
  const paginas = listarFontes(pastaSrc).filter((f) => f.nome.startsWith('paginas/') && f.nome.endsWith('.tsx'))

  it('encontra as páginas', () => {
    expect(paginas.map((p) => p.nome)).toEqual(
      expect.arrayContaining([
        'paginas/rotina/Hoje.tsx',
        'paginas/Inicio.tsx',
        'paginas/NaoEncontrada.tsx',
        'paginas/rotina/Sessao.tsx',
      ]),
    )
  })

  it('nenhum arquivo de paginas/ declara frase de interface em literal', () => {
    const achados = paginas.flatMap((p) => frasesSoltas(p.texto).map((frase) => `${p.nome}: ${frase}`))
    expect(achados).toEqual([])
  })

  it('o detector enxerga uma constante de texto', () => {
    expect(frasesSoltas(`const LEGENDA = 'No celular, a mesma sessão de tummy time'`)).toHaveLength(1)
    expect(frasesSoltas(`<div className="flex flex-wrap gap-2" aria-label="Seções da página" />`)).toEqual([])
  })

  it('o cabeçalho e o Início consomem os rótulos e as legendas dos módulos de conteúdo', async () => {
    const cabecalho = lerTexto('componentes/casca/Cabecalho.tsx')
    const inicio = paginas.find((p) => p.nome === 'paginas/Inicio.tsx')?.texto
    expect(cabecalho).toMatch(/import\s*\{[^}]*\bITENS_DO_CABECALHO\b[^}]*\}\s*from '\.\/textos\.ts'/)
    expect(inicio).toMatch(/import\s*\{[^}]*\bINI\b[^}]*\}\s*from '\.\.\/conteudo\/inicio\.ts'/)

    const { container, roteador } = await renderizarRotaPronta('/', { sessao: null })
    await screen.findByRole('heading', { level: 1, name: INI.h1 })
    const navegacao = screen.getByRole('navigation', { name: 'Site' })
    const links = within(navegacao).getAllByRole('link')
    expect(links.map((a) => ({ rotulo: a.textContent, para: a.getAttribute('href') }))).toEqual(ITENS_DO_CABECALHO.publico)
    for (const [cena, legenda] of [['.co-p1', INI.leg1], ['.co-p2', INI.leg2]]) {
      const legendas = container.querySelectorAll(`${cena} [data-legenda]`)
      expect(legendas).toHaveLength(1)
      expect(legendas[0].textContent).toBe(legenda)
      const [hora, ...resto] = legenda.split(', ')
      expect(legendas[0].querySelector('.co-leg-hora')?.textContent).toBe(hora)
      expect(legendas[0].querySelector('.co-leg-resto')?.textContent).toBe(resto.join(', '))
    }
    fireEvent.click(within(navegacao).getByRole('link', { name: 'Como funciona' }))
    await screen.findByRole('link', { name: 'Como funciona', current: 'page' })
    expect(roteador.state.location.pathname).toBe('/como-funciona')
  })

  it('os rótulos, destinos e legendas são exatamente os aprovados', () => {
    expect(ITENS_DO_CABECALHO.publico).toEqual([
      { rotulo: 'Como funciona', para: '/como-funciona' },
      { rotulo: 'Cuidado compartilhado', para: '/cuidado-compartilhado' },
      { rotulo: 'Desenvolvimento', para: '/desenvolvimento' },
      { rotulo: 'Comunidade', para: '/comunidade' },
    ])
    expect([INI.leg1, INI.leg2]).toEqual([
      '16:00, mamada, anotada por Ju',
      '17:30, fralda, anotada por Ícaro',
    ])
  })
})

// ---------------------------------------------------------------------------
// Rodada 5: correção pedida pela revisão.

interface RegraCss {
  seletor: string
  props: Record<string, string>
  /** O texto do at-rule condicional (@media ou @container) que envolve a regra, se houver. */
  condicao: string | null
  /** Posição da regra no arquivo. */
  ordem: number
}

/** Lê o CSS como texto, com o contexto de cada regra (dentro de @media/@container ou não). */
function regrasComContexto(css: string): RegraCss[] {
  const saida: RegraCss[] = []
  let ordem = 0
  function percorrer(trecho: string, condicao: string | null) {
    let i = 0
    while (i < trecho.length) {
      const abre = trecho.indexOf('{', i)
      if (abre === -1) break
      let fundo = 1
      let j = abre + 1
      while (j < trecho.length && fundo > 0) {
        if (trecho[j] === '{') fundo++
        else if (trecho[j] === '}') fundo--
        j++
      }
      const prelude = trecho.slice(i, abre)
      const cabeca = prelude.slice(prelude.lastIndexOf(';') + 1).trim()
      const corpo = trecho.slice(abre + 1, j - 1)
      i = j
      if (cabeca.startsWith('@keyframes')) continue
      if (cabeca.startsWith('@media') || cabeca.startsWith('@container')) {
        percorrer(corpo, cabeca)
      } else if (cabeca.startsWith('@')) {
        percorrer(corpo, condicao)
      } else {
        const props: Record<string, string> = {}
        for (const declaracao of corpo.split(';')) {
          const meio = declaracao.indexOf(':')
          if (meio > 0) props[declaracao.slice(0, meio).trim()] = declaracao.slice(meio + 1).trim()
        }
        for (const seletor of cabeca.split(',')) {
          saida.push({ seletor: seletor.trim().replace(/\s+/g, ' '), props, condicao, ordem })
        }
        ordem++
      }
    }
  }
  percorrer(semComentarios(css), null)
  return saida
}

/** Seletores cuja propriedade é redeclarada, sem condição, DEPOIS de um bloco condicional que a muda. */
function cascataDesfeita(css: string): string[] {
  const regras = regrasComContexto(css)
  const achados: string[] = []
  for (const condicional of regras.filter((r) => r.condicao !== null)) {
    for (const propriedade of Object.keys(condicional.props)) {
      const depois = regras.filter(
        (r) => r.condicao === null && r.seletor === condicional.seletor && propriedade in r.props && r.ordem > condicional.ordem,
      )
      if (depois.length > 0) achados.push(`${condicional.seletor} { ${propriedade} } em ${condicional.condicao}`)
    }
  }
  return [...new Set(achados)]
}

describe('MAT-44 r5 R1: a cascata não desfaz a medida dentro de @container ou @media', () => {
  it('nenhum seletor declara sem condição, depois de um bloco condicional, a propriedade que ele muda', () => {
    expect(cascataDesfeita(estiloGlobal)).toEqual([])
  })

  it('o detector enxerga a regra sem condição que vem depois do bloco condicional', () => {
    const ruim = `
      @container pagina (min-width: 46rem) { .palco { width: 72rem; } }
      .palco { width: 58rem; }
    `
    const bom = `
      .palco { width: 58rem; }
      @container pagina (min-width: 46rem) { .palco { width: 72rem; } }
    `
    expect(cascataDesfeita(ruim)).toEqual(['.palco { width } em @container pagina (min-width: 46rem)'])
    expect(cascataDesfeita(bom)).toEqual([])
  })
})

describe('MAT-44 r5 R1: a composição cabe no campo em toda largura', () => {
  it('a declaração de altura do panorama a 1440 × 900 preserva o teto de 95% em ambos os modos', () => {
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const painel = css.find((r) => r.seletor === '.co-painel' && r.condicao === `@media ${FAIXA_LARGA_INICIO}`)?.props
    expect(painel?.height).toBe('var(--palco)')
    const piso = /^max\(100svh - var\(--cm-cabecalho\), ([\d.]+)rem\)$/.exec(painel?.['--palco'] ?? '')?.[1]
    const palcoPreso = css.find((r) => r.seletor === '.co-palco' && r.props.position === 'sticky')?.props
    expect(palcoPreso?.height).toBe('var(--palco-util)')
    expect(palcoPreso?.['--palco-util']).toBe('calc(100svh - var(--cm-cabecalho))')
    const desktop = regrasComContexto(lerTexto('styles/site.css')).find((r) => r.seletor === ':root' && /min-width:\s*1100px/.test(r.condicao ?? ''))
    const altura = 900 - parseFloat(desktop?.props['--cm-cabecalho'] ?? '')
    expect(altura).toBeGreaterThan(0)
    expect(altura).toBeLessThanOrEqual(0.95 * 900)
    expect(Math.max(altura, Number(piso ?? NaN) * 16)).toBeLessThanOrEqual(0.95 * 900)
  })


  it('na pilha, a largura das quatro molduras acompanha o contêiner, sem escala de palco', () => {
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const fones = ['.co-p2-cena', '.co-p3-cena', '.co-so-fone', '.co-prova-fone']
    expect(css.find((r) => r.seletor === '.co-fone' && r.condicao === null)?.props)
      .toMatchObject({ width: 'var(--fone-w)', 'box-sizing': 'border-box' })
    expect(regrasComContexto(lerTexto('componentes/demo-telefone/demoTelefone.css'))
      .find((r) => r.seletor === '.dt-envoltoria' && r.condicao === null)?.props.width).toBe('var(--fone-w)')
    for (const seletor of fones) {
      const base = css.find((r) => r.seletor === seletor && r.condicao === null)?.props
      const valor = base?.['--fone-w'] ?? ''
      const [, percentual, maximo] = /^min\(([\d.]+)cqw, ([\d.]+)rem(?:, \(100svh - var\(--cm-cabecalho\)\) \/ [\d.]+)?\)$/.exec(valor) ?? []
      // O teto em rem e, no Histórico, a altura disponível só reduzem essa largura.
      expect(Number(percentual), seletor).toBeGreaterThan(0)
      expect(Number(percentual), seletor).toBeLessThan(100)
      expect(Number(maximo), seletor).toBeGreaterThan(0)
    }
    for (const seletor of ['.co-p3-fone', '.co-so-fone', '.co-prova-fone']) {
      expect(css.find((r) => r.seletor === seletor && r.condicao === null)?.props.margin, seletor).toMatch(/^[\s\S]+ auto(?: |$)/)
    }
  })

  it('no panorama, as duas molduras usam o mesmo orçamento de largura e não invadem o cabeçalho', () => {
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    for (const seletor of ['.co-p2-fone', '.co-p3-fone']) {
      const larga = css.find((r) => r.seletor === seletor && r.condicao === `@media ${FAIXA_LARGA_INICIO}`)?.props
      expect(larga?.['--fone-w']).toMatch(/^min\([\d.]+cqw, [\d.]+rem, \(var\(--palco-util, var\(--palco\)\) - var\(--chao\) - [\d.]+rem\) \/ [\d.]+\)$/)
      expect(larga).toMatchObject({ bottom: 'var(--chao)', right: 'var(--margem)', top: 'auto', left: 'auto' })
      const [, percentual, maximo, folga, proporcao] = larga!['--fone-w'].match(/min\(([\d.]+)cqw, ([\d.]+)rem, .+ - ([\d.]+)rem\) \/ ([\d.]+)\)/)!
      expect(Number(percentual)).toBeGreaterThan(0)
      expect(Number(percentual)).toBeLessThanOrEqual(50)
      expect(Number(maximo)).toBeGreaterThan(0)
      expect(Number(folga)).toBeGreaterThanOrEqual(2)
      expect(Number(proporcao)).toBeGreaterThanOrEqual(2)
    }
  })
})

describe('MAT-44 r5 R2: ícones da casca pública e navegação e registro do app', () => {
  const acoes = [
    ['Iniciar sono de Heloísa', 'Sono', 'moon'],
    ['Iniciar mamada de Heloísa', 'Mamada', 'milk'],
    ['Registrar fralda de Heloísa', 'Fralda', 'droplets'],
    ['Mais registros', 'Mais', 'ellipsis'],
  ] as const

  function conferirAcoes(regiao: HTMLElement) {
    const barra = within(regiao)
    const botoes = acoes.map(([name, texto, classe]) => {
      const botao = barra.getByRole('button', { name })
      expect(within(botao).getByText(texto, { exact: true }).closest('[hidden], [aria-hidden="true"], .sr-only, [inert]')).toBeNull()
      const icones = botao.querySelectorAll('svg')
      expect(icones).toHaveLength(1)
      expect([...icones[0].classList]).toEqual(expect.arrayContaining(['lucide', `lucide-${classe}`]))
      expect(icones[0].getAttribute('aria-hidden')).toEqual('true')
      return icones[0]
    })
    expect(barra.getAllByRole('button')).toEqual(botoes.map((icone) => icone.closest('button')))
    return botoes
  }

  // A única exceção da casca é o pictograma do botão nomeado Menu, nunca seus descendentes arbitrários.
  function svgsNaoIlustrativos(raiz: ParentNode) {
    return [...raiz.querySelectorAll('svg')].filter((svg) =>
      !svg.hasAttribute('data-ilustracao') || svg.classList.contains('lucide') ||
      svg.getAttribute('aria-hidden') !== 'true' || svg.closest('button, a, [tabindex], [role="button"]') !== null,
    )
  }

  function iconeDoMenu(menu: HTMLElement, aberto: boolean) {
    expect(within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' })).toBe(menu)
    expect(menu.getAttribute('aria-expanded')).toEqual(String(aberto))
    const icones = menu.querySelectorAll('svg')
    expect(icones).toHaveLength(1)
    expect([...icones[0].classList]).toEqual(expect.arrayContaining(['lucide', aberto ? 'lucide-x' : 'lucide-menu']))
    expect(icones[0].getAttribute('aria-hidden')).toEqual('true')
    expect(icones[0].hasAttribute('tabindex')).toBe(false)
    expect(menu.firstElementChild).toBe(icones[0])
    return icones[0]
  }

  for (const caminho of ['/', '/qualquer-coisa', '/outra/rota/que/nao/existe']) {
    it(`${caminho}: só o botão Menu tem Lucide, inclusive quando aberto e fora da árvore principal`, async () => {
      if (caminho === '/') await inicioComPoster()
      else await renderizarRotaPronta(caminho, { sessao: null })
      const titulo = caminho === '/' ? `${INI.h1Dia} ${INI.h1Noite}` : 'Aqui não mora ninguém.'
      expect(screen.getByRole('heading', { level: 1, name: titulo }).closest('[hidden], [aria-hidden="true"], .sr-only, [inert]')).toBeNull()
      const menu = within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' })
      expect([...document.querySelectorAll('svg.lucide')]).toEqual([iconeDoMenu(menu, false)])
      fireEvent.click(menu)
      expect([...document.querySelectorAll('svg.lucide')]).toEqual([iconeDoMenu(menu, true)])
    })

    it(`${caminho}: fora do Menu, SVG só como ilustração decorativa`, async () => {
      if (caminho === '/') await inicioComPoster()
      else await renderizarRotaPronta(caminho, { sessao: null })
      const menu = within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' })
      expect(svgsNaoIlustrativos(document)).toEqual([iconeDoMenu(menu, false)])
    })
  }

  it('o detector não aceita ícone novo num trecho inerte nem ícone disfarçado de ilustração', () => {
    const trecho = document.createElement('div')
    trecho.innerHTML = `<div inert>
      <svg data-ilustracao="decoracao" aria-hidden="true"></svg>
      <svg data-ilustracao="disfarce" class="lucide" aria-hidden="true"></svg>
      <svg></svg>
      <button><svg data-ilustracao="acao" aria-hidden="true"></svg></button>
      <svg data-ilustracao="exposta"></svg>
    </div>`
    const [, disfarce, semMarca, acao, exposta] = trecho.querySelectorAll('svg')
    expect(svgsNaoIlustrativos(trecho)).toEqual([disfarce, semMarca, acao, exposta])
  })

  it('Início: o Hoje interativo usa os quatro rótulos aprovados e os ícones não vazam para a página', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const paineis = await Promise.all(FONES_DO_INICIO.map(painelDoFone))
    const demo = paineis[1]
    const dentro = within(demo)
    const voltar = dentro.getByRole('button', { name: 'Sair da interação (Hoje)' })
    const acoesDaDemo = conferirAcoes(await dentro.findByRole('region', { name: 'Registro rápido' }))
    const controles = [
      [dentro.getByRole('button', { name: 'Reiniciar Hoje' }), 'rotate-ccw', 'Reiniciar'],
      [voltar, 'x', 'Sair da interação'],
      [dentro.getByRole('button', { name: 'Iniciar mamada' }), 'milk', 'Iniciar mamada'],
    ] as const
    const esperados = controles.map(([controle, classe, rotulo]) => {
      const texto = [...controle.children].filter((filho) => !filho.matches('svg, [hidden], [aria-hidden="true"], .sr-only'))
        .map((filho) => filho.textContent?.trim()).join(' ')
      expect(texto).toBe(rotulo)
      const svgs = controle.querySelectorAll('svg')
      expect(svgs).toHaveLength(1)
      expect([...svgs[0].classList]).toEqual(expect.arrayContaining(['lucide', `lucide-${classe}`]))
      expect(svgs[0].getAttribute('aria-hidden')).toEqual('true')
      return svgs[0]
    })
    const menu = within(screen.getByRole('banner')).getByRole('button', { name: 'Menu' })
    const iconeMenu = iconeDoMenu(menu, false)
    const foraDosPaineis = () => svgsNaoIlustrativos(document).filter((svg) => !paineis.some((painel) => painel.contains(svg)))
    expect(foraDosPaineis()).toEqual([iconeMenu])
    const cartao = dentro.getByRole('region', { name: 'Em andamento' })
    const tipoDeSessao = cartao.querySelector('svg.lucide-moon[aria-hidden="true"]')
    expect(tipoDeSessao).not.toBeNull()
    expect(svgsNaoIlustrativos(demo)).toEqual([...esperados.slice(0, 2), tipoDeSessao, esperados[2], ...acoesDaDemo])
    fireEvent.click(voltar)
    expect(await painelDoFone(FONES_DO_INICIO[1])).toBe(demo)
    expect(document.activeElement).toBe(within(foneNaCena(FONES_DO_INICIO[1])).getByRole('figure', { name: 'Hoje à noite' }))
    expect(foraDosPaineis()).toEqual([iconeMenu])
  })

  const destinos = [
    ['Hoje', '/app/hoje'], ['Sessão', '/app/sessao'], ['Histórico', '/app/historico'],
    ['Desenvolvimento', '/app/desenvolvimento'], ['Comunidade', '/app/comunidade'], ['Família', '/app/familia'],
  ] as const

  function conferirLinks(grupo: HTMLElement, caminho: string) {
    const interior = within(grupo)
    const links = destinos.map(([name, href]) => {
      const link = interior.getByRole('link', { name })
      expect(link.textContent?.trim()).toBe(name)
      expect(link.getAttribute('href')).toBe(href)
      expect(link.querySelectorAll('svg')).toHaveLength(0)
      expect(link.tabIndex).toBe(0)
      if (href === caminho) expect(link.getAttribute('aria-current')).toEqual('page')
      else expect(link.hasAttribute('aria-current')).toBe(false)
      return link
    })
    return links
  }

  for (const caminho of ['/app/hoje', '/app/sessao']) {
    for (const [tema, estado] of [['claro', claro], ['madrugada', madrugada]] as const) {
      it(`${caminho} (${tema}): navegação por texto no cabeçalho e na divulgação, com página atual e sem prender Tab`, async () => {
        await renderizarRotaPronta(caminho, estado)
        const topo = within(screen.getByRole('banner'))
        const nav = topo.getByRole('navigation', { name: 'Site' })
        expect(within(nav).getAllByRole('link')).toEqual(conferirLinks(nav, caminho))
        const menu = topo.getByRole('button', { name: 'Menu' })
        expect(iconeDoMenu(menu, false).isConnected).toBe(true)
        const id = menu.getAttribute('aria-controls')
        expect(id).toBeTruthy()
        const painel = id && document.getElementById(id)
        if (!(painel instanceof HTMLElement)) throw new Error('aria-controls não aponta para o painel do Menu')
        expect(painel.hidden).toBe(true)
        fireEvent.click(menu)
        expect(iconeDoMenu(menu, true).isConnected).toBe(true)
        const links = conferirLinks(painel, caminho)
        const lista = within(painel).getByRole('list')
        expect(within(lista).getAllByRole('link')).toEqual(links)
        expect(document.activeElement).toBe(links[0])
        expect(fireEvent.keyDown(links[0], { key: 'Tab', shiftKey: true })).toBe(true)
        const sair = within(painel).getByRole('button', { name: 'Sair' })
        sair.focus()
        expect(fireEvent.keyDown(sair, { key: 'Tab' })).toBe(true)
        fireEvent.keyDown(sair, { key: 'Escape' })
        expect(menu.getAttribute('aria-expanded')).toEqual('false')
        expect(painel.hidden).toBe(true)
        expect(document.activeElement).toBe(menu)
      })
    }
  }

  for (const [tema, estado] of [
    ['claro', claro],
    ['madrugada', madrugada],
  ] as const) {
    it(`/app/hoje (${tema}): os quatro botões rápidos com ícone continuam com ícone e rótulo visível`, async () => {
      await renderizarRotaPronta('/app/hoje', estado)

      const barra = screen.getByRole('region', { name: 'Registro rápido' })
      expect(barra.closest('nav, [role="navigation"]')).toBeNull()
      expect([...barra.querySelectorAll('svg')]).toEqual(conferirAcoes(barra))
    })
  }
})

describe('MAT-44 r5 R3: a vitrine mostra as telas que a legenda anuncia, em toda largura', () => {
  it('cada captura tem o nome da tela e fornece as duas resoluções WebP da prova aprovada', async () => {
    await inicioComPoster()
    for (const fone of FONES_DO_INICIO) {
      const cena = within(screen.getByRole('region', { name: fone.cena }))
      const captura = cena.getByRole<HTMLImageElement>('img', { name: fone.alt })
      const base = `${import.meta.env.BASE_URL}composicao/a/${fone.arquivo}`
      expect(captura.getAttribute('src')).toBe(`${base}-780w.webp`)
      expect(captura.getAttribute('srcset')).toBe(`${base}-780w.webp 780w, ${base}-1170w.webp 1170w`)
      expect(captura.getAttribute('sizes')).toBeTruthy()
    }
  })

  it('a tela Família muda a autoria para Ícaro, grava a fralda e Reiniciar devolve o papel inicial', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const painel = await painelDoFone(FONES_DO_INICIO[2])
    const familia = within(painel)
    await familia.findByText(/Desde o seu último registro, às 16:20/i)
    expect(painel.querySelector('[data-dt-papel-ativo]')?.textContent).toMatch(/responsável/i)
    fireEvent.click(familia.getByRole('button', { name: 'Ícaro' }))
    await familia.findByText(/Desde o seu último registro, às 18:05/i)
    expect(painel.querySelector('[data-dt-papel-ativo]')?.textContent).toMatch(/cuidador/i)
    fireEvent.click(familia.getByRole('button', { name: /Anotar fralda como Ícaro/i }))
    await familia.findByText(/Fralda anotada por Ícaro/i)
    fireEvent.click(familia.getByRole('button', { name: 'Reiniciar Família' }))
    await familia.findByText(/Desde o seu último registro, às 16:20/i)
    expect(painel.querySelector('[data-dt-papel-ativo]')?.textContent).toMatch(/responsável/i)
    expect(familia.queryByText(/Fralda anotada por Ícaro/i)).toBeNull()
  })

  it('nenhum telefone ao vivo ou seu primeiro controle é escondido por utilitário responsivo', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const esconde = /(^|:)(hidden|invisible|sr-only|opacity-0|collapse)$/
    const principal = screen.getByRole('main')
    for (const fone of FONES_DO_INICIO) {
      const painel = await painelDoFone(fone)
      const reiniciar = within(painel).getByRole('button', { name: `Reiniciar ${fone.tituloNoPainel}` })
      for (let no: HTMLElement | null = reiniciar; no && no !== principal.parentElement; no = no.parentElement) {
        const classes = [...no.classList].filter((classe) => esconde.test(classe))
        expect(classes, `${no.tagName.toLowerCase()}.${no.className}`).toEqual([])
        expect(no.matches('[hidden], [inert], [aria-hidden="true"]')).toBe(false)
      }
    }
  })

  it('o CSS só oculta a moldura viva e o status quando o telefone do trilho está recortado', () => {
    const regras = [
      ...regrasComContexto(lerTexto(CSS_INICIO)),
      ...regrasComContexto(lerTexto('componentes/demo-telefone/demoTelefone.css')),
    ].filter((r) => /\.(co-fone|dt-envoltoria|dt-gatilho|dt-barra-gatilho|dt-moldura-ativa|dt-poster-recorte|dt-prontidao)\b/.test(r.seletor))
    expect(regras.some((r) => r.seletor === '.co-fone')).toBe(true)
    expect(regras.some((r) => r.seletor === '.dt-gatilho')).toBe(true)
    expect(regras.filter((r) => r.props.display === 'none' || r.props.opacity === '0')).toEqual([])
    const escondem = regras.filter((r) => r.props.visibility === 'hidden')
    expect(escondem.map((r) => [r.seletor, r.condicao, r.props])).toEqual([
      ['.dt-envoltoria[data-demo-recorte] .dt-moldura-ativa', null, { visibility: 'hidden' }],
      ['.dt-envoltoria[data-demo-recorte] .dt-prontidao', null, { visibility: 'hidden' }],
    ])
    expect(regras.some((r) => r.seletor === '.dt-poster-recorte' && r.props['pointer-events'] === 'none')).toBe(true)
  })

  it('as larguras CSS dos quatro telefones em 390 × 844 reservam pelo menos 9 rem', async () => {
    const { container } = await renderizarRotaPronta('/', { sessao: null })
    expect(container.querySelector('main [data-casa] > .co')).not.toBeNull()
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    expect(css.find((r) => r.seletor === '.co' && r.condicao === null)?.props['container-type']).toBe('inline-size')
    expect(css.find((r) => r.seletor === '.co-fone')?.props.width).toBe('var(--fone-w)')
    const cabecalho = regrasComContexto(lerTexto('styles/site.css')).find((r) => r.seletor === ':root' && r.condicao === null)
    const espaco = 844 - parseFloat(cabecalho?.props['--cm-cabecalho'] ?? '')
    const fones = ['.co-p2-cena', '.co-p3-cena', '.co-so-fone', '.co-prova-fone']
    for (const [i, fone] of FONES_DO_INICIO.entries()) {
      const seletor = fones[i]
      const demo = container.querySelector(`[data-demo-fluxo="${fone.fluxo}"]`)
      expect(demo?.closest(seletor)?.matches(seletor)).toBe(true)
      const valor = css.find((r) => r.seletor === seletor && r.condicao === null)?.props['--fone-w'] ?? ''
      const termos = /^min\(([\d.]+)cqw, ([\d.]+)rem(?:, \(100svh - var\(--cm-cabecalho\)\) \/ ([\d.]+))?\)$/.exec(valor)
      if (!termos) throw new Error(`Largura CSS sem orçamento verificável: ${seletor}: ${valor}`)
      const minimos = [390 * Number(termos[1]) / 100, 16 * Number(termos[2])]
      if (termos[3]) minimos.push(espaco / Number(termos[3]))
      expect(Math.min(...minimos) / 16, fone.titulo).toBeGreaterThanOrEqual(9)
    }
  })
})

// ---------------------------------------------------------------------------
// A composição aprovada trocou os SVGs de protótipo por recortes com dimensão intrínseca.
// A parede vazia de M06 pode passar sob o pé do Histórico na pilha; não a camada de luz
// sobre os controles. No panorama, o chão comum substitui as linhas dentro dos SVGs.
describe('MAT-44 r6: recortes e telefones nas cenas atuais', () => {
  it('Histórico: texto, telefone, ilustração e legenda mantêm a ordem editorial e a luz não recebe ponteiro', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const cena = screen.getByRole('region', { name: INI.h2Noite })
    const texto = within(cena).getByRole('heading', { name: INI.h2Noite }).parentElement!
    const telefone = foneNaCena(FONES_DO_INICIO[0])
    const arte = within(cena).getByRole('img', { name: INI.altCena2 })
    expect(texto.nextElementSibling).toBe(telefone.parentElement)
    const placa = arte.closest('.co-m06')!
    expect(telefone.nextElementSibling).toBe(placa)
    expect(placa.nextElementSibling?.textContent).toBe(INI.leg2)
    expect(placa.querySelector('.co-luz')?.getAttribute('alt')).toBe('')
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    expect(css.find((r) => r.seletor === '.co-placa > .co-luz' && r.condicao === null)?.props)
      .toMatchObject({ position: 'absolute', inset: '0', 'pointer-events': 'none' })
  })

  it('a regra larga mantém a arte noturna separada e alinha as duas molduras à linha do chão', () => {
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const largura = css.filter((r) => r.condicao === `@media ${FAIXA_LARGA_INICIO}`)
    const imagens = largura.find((r) => r.seletor === '.co-m06')?.props
    expect(imagens?.left).toMatch(/^[\d.]+cqw$/)
    for (const seletor of ['.co-p2-fone', '.co-p3-fone']) {
      const fone = largura.find((r) => r.seletor === seletor)?.props
      expect(fone?.right).toBe('var(--margem)')
      expect(fone?.bottom).toBe('var(--chao)')
    }
    expect(largura.find((r) => r.seletor === '.co-painel::after')?.props.height).toBe('var(--chao)')
  })

  it('M05, M06 e M04 preservam as proporções dos recortes sem esticar a arte', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    for (const [alt, arquivo, largura, altura] of [
      [INI.altCena1, 'm05m', 1170, 918], [INI.altCena2, 'm06', 900, 1470], [INI.altCena3, 'm04', 1200, 870],
    ] as const) {
      const imagem = screen.getByRole<HTMLImageElement>('img', { name: alt })
      expect(imagem.getAttribute('src')).toBe(`${import.meta.env.BASE_URL}composicao/a/${arquivo}.webp`)
      expect([imagem.width, imagem.height]).toEqual([largura, altura])
      expect(imagem.closest('.co-placa')).not.toBeNull()
    }
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    expect(css.find((r) => r.seletor === '.co-placa img' && r.condicao === null)?.props)
      .toMatchObject({ width: '100%', height: 'auto' })
    expect(css.filter((r) => r.seletor === '.co-placa img' && r.condicao !== null && (r.props.width || r.props.height))).toEqual([])
  })

  it('M04 fica em cena própria, com texto e telefone alcançáveis antes da arte', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const cena = screen.getByRole('region', { name: INI.h2So })
    const texto = within(cena).getByText(INI.pSo).closest('.co-so-texto')!
    const fone = foneNaCena(FONES_DO_INICIO[2])
    const arte = within(cena).getByRole('img', { name: INI.altCena3 }).closest('figure')!
    expect([...texto.parentElement!.children]).toEqual([texto, fone, arte])
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    const grade = css.find((r) => r.seletor === '.co-so .co-dentro' && r.condicao === `@media ${FAIXA_LARGA_INICIO}`)?.props
    expect(grade).toMatchObject({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr) auto', 'align-items': 'end' })
    expect(grade?.padding).toMatch(/calc\(var\(--w4\) - 1%\)$/)
    expect(css.find((r) => r.seletor === '.co-m04' && r.condicao === `@media ${FAIXA_LARGA_INICIO}`)?.props)
      .toMatchObject({ position: 'absolute', left: '-4cqw' })
  })
})

// As etiquetas antigas deram lugar a fatos em lista e a perguntas abertas. O requisito é
// que as palavras que não couberem possam quebrar, sem alargar ou ocultar a lista de perguntas.
describe('MAT-44 r7 #2: as perguntas não alargam a faixa', () => {
  it('as perguntas e respostas aprovadas são pares visíveis e não usam etiquetas ou texto truncado', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const cena = screen.getByRole('region', { name: INI.h2Perg })
    const perguntas = cena.querySelector('dl.co-perguntas')
    expect(perguntas).not.toBeNull()
    expect([...perguntas!.children].map((par) => [...par.children].map((el) => [el.tagName, el.textContent]))).toEqual([
      [['DT', INI.q1], ['DD', INI.r1]], [['DT', INI.q2], ['DD', INI.r2]],
      [['DT', INI.q3], ['DD', INI.r3]], [['DT', INI.q4], ['DD', INI.r4]],
    ])
    for (const texto of perguntas!.querySelectorAll('dt, dd')) {
      expect(texto.closest('[hidden], [inert], [aria-hidden="true"], .sr-only, .truncate, .etiqueta')).toBeNull()
    }
    const css = regrasComContexto(lerTexto(CSS_INICIO))
    expect(css.find((r) => r.seletor === '.co-perguntas' && r.condicao === null)?.props)
      .toMatchObject({ display: 'grid', 'grid-template-columns': 'minmax(0, 1fr)' })
  })
})

describe('MAT-44 r7 #3: nenhuma margem negativa leva um item da página pública para além da borda', () => {
  it('no Início, nenhum elemento fora dos aparelhos usa margem negativa em nenhuma faixa', async () => {
    const { container } = renderizarRota('/')
    await screen.findByRole('heading', { level: 1 })

    const achados = [...container.querySelectorAll<HTMLElement>('[class]')]
      .filter((e) => e.closest('[inert]') === null)
      .flatMap((e) => [...e.classList].filter((t) => /(^|:)-m[trblxyse]?-/.test(t)).map((t) => `${e.tagName.toLowerCase()} ${t}`))
    expect(achados).toEqual([])
  })

  it('a navegação do topo mantém quatro rotas com alvos declarados de pelo menos 44 px', async () => {
    await renderizarRotaPronta('/', { sessao: null })
    const links = within(screen.getByRole('navigation', { name: 'Site' })).getAllByRole('link')
    expect(links).toHaveLength(4)
    expect(links.every((link) => link.classList.contains('cm-cab-link'))).toBe(true)
    const alvo = regrasComContexto(lerTexto('styles/site.css')).find((r) => r.seletor === '.cm-cab-link' && r.condicao === null)?.props
    expect(parseFloat(alvo?.['min-width'] ?? '')).toBeGreaterThanOrEqual(44)
    expect(parseFloat(alvo?.['min-height'] ?? '')).toBeGreaterThanOrEqual(44)
  })
})

// ---------------------------------------------------------------------------
// Rodada 8: nenhum texto do Início passa da própria caixa, em toda largura e com a fonte ampliada.
// A regra é uma só, na raiz do Início, e herdada: quebra de palavra só quando a palavra não cabe
// (overflow-wrap: break-word, a classe break-words do Tailwind). Sem hífen automático nos títulos,
// sem overflow-wrap: anywhere (que muda a largura mínima de itens de grade e de flex). O recorte
// horizontal da arte é local (.co); a raiz não pode cortar no eixo vertical. Hoje e Sessão não recebem a regra.

describe('MAT-44 r8: a raiz do Início quebra a palavra que não cabe, e só ela', () => {
  async function raizDoInicio() {
    await renderizarRotaPronta('/', { sessao: null })
    const raiz = screen.getByRole('main').querySelector<HTMLElement>('[data-casa] > .co')
    if (!raiz) throw new Error('Início sem contêiner da composição')
    return raiz
  }

  /** Os tokens de classe sem a variante (@min-[…]/pagina:, hover:, …). */
  const semVariante = (token: string) => token.slice(token.lastIndexOf(':') + 1)

  it('o contêiner real do Início deveria quebrar só palavras que não cabem, mantendo a contenção local', async () => {
    const raiz = await raizDoInicio()
    const regras = regrasComContexto(lerTexto(CSS_INICIO)).filter((r) => r.seletor === '.co' && r.condicao === null)
    expect(regras).toHaveLength(1)
    expect(regras[0].props['container-type']).toBe('inline-size')
    expect(raiz.classList.contains('break-words') || regras[0].props['overflow-wrap'] === 'break-word').toBe(true)
  })

  it('a quebra é local: sem anywhere, sem hífen automático e sem recorte vertical na raiz', async () => {
    const raiz = await raizDoInicio()

    const tokens = [...raiz.classList].map(semVariante)
    for (const proibido of ['wrap-anywhere', '[overflow-wrap:anywhere]', 'hyphens-auto', '[hyphens:auto]', 'break-all', 'break-keep']) {
      expect(tokens, proibido).not.toContain(proibido)
    }
    expect(tokens.filter((t) => /^overflow(-[xy])?-(hidden|clip)$/.test(t))).toEqual([])
    expect(tokens.filter((t) => /^(invisible|hidden|sr-only)$/.test(t))).toEqual([])
    const raizCss = regrasComContexto(lerTexto(CSS_INICIO)).filter((r) => r.seletor === '.co')
    expect(raizCss.length).toBeGreaterThan(0)
    expect(raizCss.find((r) => r.condicao === null)?.props['overflow-x']).toBe('clip')
    for (const { props } of raizCss) {
      expect(props['overflow-wrap']).not.toBe('anywhere')
      expect(props.hyphens).not.toBe('auto')
      expect(props['word-break'] ?? '').not.toMatch(/^(break-all|keep-all)$/)
      for (const nome of ['overflow', 'overflow-y']) {
        expect(props[nome] ?? '', nome).not.toMatch(/(?:^|\s)(hidden|clip|auto|scroll)(?:\s|$)/)
      }
      expect(props['overflow-x'] ?? 'clip').toBe('clip')
    }
  })

  it('nenhum elemento do Início fora dos aparelhos desfaz a quebra pelas classes', async () => {
    const raiz = await raizDoInicio()

    const desfazem = /^(break-normal|wrap-normal|whitespace-nowrap|text-nowrap|whitespace-pre|\[overflow-wrap:normal\]|\[white-space:nowrap\]|\[word-break:keep-all\])$/
    const achados = [...raiz.querySelectorAll<HTMLElement>('[class]')]
      .filter((e) => e.closest('[inert], [data-demo-painel]') === null)
      .flatMap((e) => [...e.classList].filter((t) => desfazem.test(semVariante(t))).map((t) => `${e.tagName.toLowerCase()} ${t}`))
    expect(achados).toEqual([])
  })

  it('nenhuma classe do CSS usada no Início, fora dos aparelhos, desfaz a quebra', async () => {
    const raiz = await raizDoInicio()

    const usadas = new Set(
      [...raiz.querySelectorAll<HTMLElement>('[class]')]
        .filter((e) => e.closest('[inert], [data-demo-painel]') === null)
        .flatMap((e) => [...e.classList]),
    )
    const achados = regrasComContexto(estiloGlobal)
      .filter((r) => [...r.seletor.matchAll(/\.([\w-]+)/g)].some((m) => usadas.has(m[1])))
      .filter(
        (r) =>
          r.props['overflow-wrap'] === 'normal' ||
          /^(nowrap|pre)$/.test(r.props['white-space'] ?? '') ||
          r.props['word-break'] === 'keep-all',
      )
      .map((r) => r.seletor)
    expect(achados).toEqual([])
  })

  it('o Hoje e a Sessão não recebem a regra: nenhum elemento tem break-words, nem no layout compartilhado', async () => {
    for (const caminho of ['/app/hoje', '/app/sessao']) {
      const { container, unmount } = await renderizarRotaPronta(caminho)
      await screen.findByRole('heading', { level: 1 })
      expect(container.querySelectorAll('.break-words'), caminho).toHaveLength(0)
      unmount()
    }
    for (const arquivo of ['componentes/Layout.tsx', 'componentes/conta/MolduraLogada.tsx', 'paginas/rotina/Hoje.tsx', 'paginas/rotina/Sessao.tsx']) {
      expect(lerTexto(arquivo), arquivo).not.toContain('break-words')
    }
  })

  it('nem o html, nem o body, nem o seletor universal declaram quebra ou escondem o excesso', () => {
    const globais = regrasComContexto(estiloGlobal).filter((r) => ['html', 'body', '*', ':root'].includes(r.seletor))
    for (const regra of globais) {
      for (const propriedade of ['overflow-wrap', 'word-break', 'overflow', 'overflow-x', 'hyphens']) {
        expect(regra.props, `${regra.seletor} { ${propriedade} }`).not.toHaveProperty(propriedade)
      }
    }
  })
})
