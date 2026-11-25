import { readFileSync } from 'node:fs'
import { join, sep } from 'node:path'
import { describe, expect, it } from 'vitest'

// A hora azul (card C1): a razão de contraste WCAG de cada par de texto e chão da DIRECAO §5.1.2, lida de
// tokens.css, e a de cada par de apelidos de tema.css (de dia e na madrugada). Nada daqui é "esperado": é
// calculado do arquivo. Os papéis mantêm os nomes de antes (`papel`, `cacau`...) e só os valores trocam, um
// por um; a tabela abaixo traduz o nome da direção para o papel do tema.
const pastaSrc = join(process.cwd(), 'src') + sep
const tokensCss = readFileSync(pastaSrc + 'styles/tokens.css', 'utf8')
const temaCss = readFileSync(pastaSrc + 'styles/tema.css', 'utf8')

const PAPEL_DO_NOME: Record<string, string> = {
  cal: 'papel',
  ladrilho: 'areia',
  anil: 'cacau',
  'anil-2': 'noite-cartao',
  sereno: 'texto-2',
  nevoa: 'noite-2',
  lume: 'mel',
  'lume-claro': 'mel-claro',
  petroleo: 'oliva',
  'petroleo-tinta': 'oliva-tinta',
  branco: 'branco',
}

/** Os papéis `--color-<nome>: #RRGGBB;` de um tokens.css (comentários fora). */
function lerPapeis(css: string): Record<string, string> {
  const limpo = css.replace(/\/\*[\s\S]*?\*\//g, '')
  return Object.fromEntries(
    [...limpo.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map(([, nome, hex]) => [nome, hex.toUpperCase()]),
  )
}

function luminancia(hex: string): number {
  const canais = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  const [r, g, b] = canais.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** A razão de contraste WCAG 2.x entre duas cores `#RRGGBB`. */
function razao(a: string, b: string): number {
  const [x, y] = [luminancia(a), luminancia(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}

const papeis = lerPapeis(tokensCss)
const cor = (nome: string): string => {
  const papel = PAPEL_DO_NOME[nome]
  const hex = papeis[papel]
  if (!hex) throw new Error(`tokens.css não tem o papel ${papel} (${nome})`)
  return hex
}

// O que a direção mede (§5.1.2) e o que o líder calculou com a fórmula WCAG. O teste refaz a conta e compara.
const PARES: Array<[texto: string, chao: string, esperado: number]> = [
  ['anil', 'cal', 13.96],
  ['anil', 'ladrilho', 11.49],
  ['anil', 'branco', 15.86],
  ['cal', 'anil-2', 11.5],
  ['cal', 'sereno', 5.83],
  ['sereno', 'cal', 5.83],
  ['sereno', 'branco', 6.62],
  ['sereno', 'ladrilho', 4.8],
  ['nevoa', 'anil', 9.05],
  ['nevoa', 'anil-2', 7.46],
  ['anil', 'lume', 9.07],
  ['anil', 'lume-claro', 10.46],
  ['lume', 'anil-2', 7.47],
  ['cal', 'petroleo', 6.05],
  ['cal', 'petroleo-tinta', 8.68],
  ['petroleo-tinta', 'ladrilho', 7.14],
]
const PROIBIDOS: Array<[texto: string, chao: string, esperado: number]> = [
  ['anil', 'sereno', 2.4],
  ['nevoa', 'sereno', 3.78],
  ['lume', 'sereno', 3.78],
  ['lume', 'cal', 1.54],
]
// Pares da §5.1.2 que a tabela do líder não fixa: valem 4,5:1 e só.
const PARES_SEM_NUMERO: Array<[string, string]> = [
  ['cal', 'anil'],
  ['lume', 'anil'],
]

describe('hora azul: os pares de texto e chão da DIRECAO §5.1.2 (de tokens.css)', () => {
  it('tokens.css declara os 12 papéis, e os onze da hora azul estão nele', () => {
    expect(Object.keys(papeis)).toHaveLength(12)
    for (const nome of Object.keys(PAPEL_DO_NOME)) expect(() => cor(nome), nome).not.toThrow()
  })

  it.each(PARES)('%s sobre %s dá %s:1 e passa de 4,5:1', (texto, chao, esperado) => {
    const r = razao(cor(texto), cor(chao))
    expect(Math.abs(r - esperado), `${texto}/${chao} = ${r.toFixed(4)}`).toBeLessThanOrEqual(0.005 + 1e-9)
    expect(r).toBeGreaterThanOrEqual(4.5)
  })

  it.each(PARES_SEM_NUMERO)('%s sobre %s passa de 4,5:1', (texto, chao) => {
    expect(razao(cor(texto), cor(chao))).toBeGreaterThanOrEqual(4.5)
  })

  it('o par mais apertado é sereno sobre ladrilho, com 4,80:1', () => {
    const todas = PARES.map(([texto, chao]) => ({ par: `${texto}/${chao}`, r: razao(cor(texto), cor(chao)) }))
    const menor = todas.reduce((a, b) => (b.r < a.r ? b : a))
    expect(menor.par).toBe('sereno/ladrilho')
    expect(menor.r.toFixed(2)).toBe('4.80')
  })

  it.each(PROIBIDOS)('proibido: %s sobre %s dá %s:1 e fica abaixo de 4,5:1', (texto, chao, esperado) => {
    const r = razao(cor(texto), cor(chao))
    expect(Math.abs(r - esperado), `${texto}/${chao} = ${r.toFixed(4)}`).toBeLessThanOrEqual(0.005 + 1e-9)
    expect(r).toBeLessThan(4.5)
  })
})

// ---- tema.css: cada par de apelidos (texto, chão), de dia e na madrugada --------------------------------------
type Tema = Record<string, string>

function declaracoes(corpo: string): Tema {
  return Object.fromEntries([...corpo.matchAll(/(--cor-[a-z0-9-]+):\s*([^;]+);/g)].map(([, nome, valor]) => [nome, valor.trim()]))
}

/** Os dois temas de um tema.css: o dia (`:root { ... }`) e a madrugada (o dia com o bloco de madrugada por cima). */
function lerTemas(css: string): { dia: Tema; madrugada: Tema } {
  const limpo = css.replace(/\/\*[\s\S]*?\*\//g, '')
  const dia = /(?:^|\n):root\s*\{([\s\S]*?)\n\}/.exec(limpo)?.[1]
  const noite = /:root\[data-tema='madrugada'\]\s*\{([\s\S]*?)\n\}/.exec(limpo)?.[1]
  if (dia === undefined || noite === undefined) throw new Error('tema.css: não achei o bloco do dia ou o da madrugada')
  const base = declaracoes(dia)
  return { dia: base, madrugada: { ...base, ...declaracoes(noite) } }
}

/** `var(--color-X)` vira o hexadecimal de tokens.css, `var(--cor-Y)` segue o apelido; o resto (color-mix, none) não é cor lisa. */
function resolver(tema: Tema, nome: string, hexPorPapel: Record<string, string>, profundidade = 0): { hex?: string; papel?: string } {
  const valor = tema[nome]
  if (valor === undefined || profundidade > 5) return {}
  const lisa = /^var\(--color-([a-z0-9-]+)\)$/.exec(valor)
  if (lisa) return { hex: hexPorPapel[lisa[1]], papel: lisa[1] }
  const apelido = /^var\((--cor-[a-z0-9-]+)\)$/.exec(valor)
  if (apelido) return resolver(tema, apelido[1], hexPorPapel, profundidade + 1)
  return {}
}

// Texto sobre chão, pelos nomes de uso de tema.css (sem o prefixo `--cor-`).
const PARES_DE_APELIDOS: Array<[texto: string, chao: string]> = [
  ['texto', 'fundo'],
  ['texto', 'cartao'],
  ['texto', 'papel-fundo'],
  ['texto', 'campo-1'],
  ['texto', 'campo-2'],
  ['texto-2', 'fundo'],
  ['texto-2', 'cartao'],
  ['texto-2', 'papel-fundo'],
  ['secundario', 'fundo'],
  ['secundario', 'cartao'],
  ['link', 'fundo'],
  ['link', 'cartao'],
  ['info', 'fundo'],
  ['info', 'cartao'],
  ['sobre-destaque', 'destaque'],
  ['numero-sessao', 'campo-sessao'],
  ['texto-botao-campo', 'botao-campo'],
  ['sobre-rodape', 'rodape'],
  ['desativado-texto', 'desativado-fundo'],
]
const CHAOS = new Set(PARES_DE_APELIDOS.map(([, chao]) => chao))
const PAPEIS_PROIBIDOS_SOBRE_SERENO = new Set(['cacau', 'noite', 'noite-2', 'mel'])

/** Os pares de apelidos de um tema com a razão, e as faltas: abaixo de 4,5:1 e o proibido sobre o sereno. */
export function violacoesDoTema(tema: Tema, hexPorPapel: Record<string, string>): string[] {
  const v: string[] = []
  for (const [texto, chao] of PARES_DE_APELIDOS) {
    const t = resolver(tema, `--cor-${texto}`, hexPorPapel)
    const c = resolver(tema, `--cor-${chao}`, hexPorPapel)
    if (!t.hex || !c.hex) {
      v.push(`${texto} sobre ${chao}: não resolvi uma das duas cores`)
      continue
    }
    const r = razao(t.hex, c.hex)
    if (r < 4.5) v.push(`${texto} (${t.papel}) sobre ${chao} (${c.papel}) dá ${r.toFixed(2)}:1, abaixo de 4,5:1`)
    if (c.papel === 'texto-2' && t.papel && PAPEIS_PROIBIDOS_SOBRE_SERENO.has(t.papel)) {
      v.push(`${texto} (${t.papel}) sobre ${chao} (sereno): par proibido`)
    }
  }
  // O sereno só existe como texto em tema.css: nenhum apelido de chão aponta para ele.
  for (const chao of CHAOS) {
    if (resolver(tema, `--cor-${chao}`, hexPorPapel).papel === 'texto-2') v.push(`${chao} é o sereno (texto-2): o sereno não é chão em tema.css`)
  }
  return v
}

describe('hora azul: os pares de apelidos de tema.css, de dia e na madrugada', () => {
  const temas = lerTemas(temaCss)

  it('de dia, todo par de texto e chão passa de 4,5:1 e nenhum proibido aparece', () => {
    expect(violacoesDoTema(temas.dia, papeis)).toEqual([])
  })

  it('na madrugada, todo par de texto e chão passa de 4,5:1 e nenhum proibido aparece', () => {
    expect(violacoesDoTema(temas.madrugada, papeis)).toEqual([])
  })

  it('o anel de foco passa de 3:1 sobre o fundo, de dia (anil sobre cal) e na madrugada (lume sobre anil)', () => {
    for (const tema of [temas.dia, temas.madrugada]) {
      const foco = resolver(tema, '--cor-foco', papeis).hex ?? ''
      const fundo = resolver(tema, '--cor-fundo', papeis).hex ?? ''
      expect(foco, '--cor-foco').toMatch(/^#[0-9A-F]{6}$/)
      expect(fundo, '--cor-fundo').toMatch(/^#[0-9A-F]{6}$/)
      expect(razao(foco, fundo)).toBeGreaterThanOrEqual(3)
    }
  })

  it('a madrugada troca o destaque pelo lume e o texto pelo cal, e o dia usa o anil sobre o cal', () => {
    expect(resolver(temas.dia, '--cor-texto', papeis).hex).toBe(cor('anil'))
    expect(resolver(temas.dia, '--cor-fundo', papeis).hex).toBe(cor('cal'))
    expect(resolver(temas.madrugada, '--cor-texto', papeis).hex).toBe(cor('cal'))
    expect(resolver(temas.madrugada, '--cor-fundo', papeis).hex).toBe(cor('anil'))
    expect(resolver(temas.madrugada, '--cor-destaque', papeis).hex).toBe(cor('lume'))
  })

  // Controles negativos: o verificador reprova o que deve reprovar.
  it('controle: anil sobre sereno como texto e chão, e o sereno como chão, são reprovados', () => {
    const ruim: Tema = { ...temas.dia, '--cor-texto': 'var(--color-cacau)', '--cor-fundo': 'var(--color-texto-2)' }
    const faltas = violacoesDoTema(ruim, papeis).join('\n')
    expect(faltas).toMatch(/texto \(cacau\) sobre fundo \(texto-2\) dá 2\.40:1/)
    expect(faltas).toMatch(/par proibido/)
    expect(faltas).toMatch(/fundo é o sereno/)
  })

  it('controle: névoa e lume sobre o sereno, e o lume sobre o cal, são reprovados', () => {
    const nevoa: Tema = { ...temas.dia, '--cor-texto': 'var(--color-noite-2)', '--cor-fundo': 'var(--color-texto-2)' }
    expect(violacoesDoTema(nevoa, papeis).join('\n')).toMatch(/3\.78:1/)
    const lume: Tema = { ...temas.dia, '--cor-sobre-destaque': 'var(--color-mel)', '--cor-destaque': 'var(--color-papel)' }
    expect(violacoesDoTema(lume, papeis).join('\n')).toMatch(/sobre-destaque \(mel\) sobre destaque \(papel\) dá 1\.54:1/)
  })

  it('controle: uma cor que o teste não resolve (color-mix) é falta, não passa calada', () => {
    const solto: Tema = { ...temas.dia, '--cor-fundo': 'color-mix(in srgb, red 20%, blue)' }
    expect(violacoesDoTema(solto, papeis).join('\n')).toMatch(/não resolvi uma das duas cores/)
  })

  it('controle: um tokens.css com um par fraco fica abaixo de 4,5:1', () => {
    const fraco = lerPapeis('--color-papel: #F5F0E6;\n--color-areia: #C8C2D6;\n--color-texto-2: #5B5884;')
    expect(razao(fraco['texto-2'], fraco.areia)).toBeLessThan(4.5)
    expect(razao(fraco['texto-2'], fraco.papel)).toBeGreaterThanOrEqual(4.5)
  })
})
