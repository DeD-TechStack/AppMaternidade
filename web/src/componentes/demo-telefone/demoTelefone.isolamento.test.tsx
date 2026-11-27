import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, dirname, join, relative, resolve } from 'node:path'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CartaoSessao } from '../app/CartaoSessao.tsx'
import { BarraRegistroRapido } from '../rotina/BarraRegistroRapido.tsx'
import { criarRotasProntas } from '../../teste/rotasProntas.ts'
import { TelefoneDemo } from './TelefoneDemo.tsx'

// Testes de isolamento, grafo transitivo, ativação nativa de links, efeitos globais e fronteira sob demanda:
// - Caminhada transitiva nos fontes de demo-telefone: nenhum adaptador *.supabase.ts, sessao.tsx ou ProvedorRotina;
//   a única aresta transitiva até dados/cliente.ts passa pelo módulo compartilhado dados/comum.ts (documentada).
// - No build: fecho estático de DemoTelefoneMotor não tem *.supabase nem SDK; aresta dinâmica do SDK fica restrita a comum-*.js.
// - Links internos nunca emitem /app/... no href; Ctrl/Cmd/Shift-clique e clique do meio ficam contidos no telefone.
// - BarraRegistroRapido embutida nunca escreve/remove scroll-padding-bottom no <html> (inclusive com 2 demos abertas).
// - CartaoSessao com semIlustracao não monta <Ilustracao> eager; padrões canônicos sem props continuam preservados.

const espioes = vi.hoisted(() => ({
  createClient: vi.fn(),
  motorCarregado: 0,
}))

vi.mock('@supabase/supabase-js', () => ({ createClient: espioes.createClient }))
vi.mock('./motorDemo.ts', async (importarOriginal) => {
  espioes.motorCarregado += 1
  return importarOriginal()
})

const PASTA_WEB = process.cwd()
const PASTA_SRC = join(PASTA_WEB, 'src')
const PASTA_DEMO = join(PASTA_SRC, 'componentes', 'demo-telefone')
const PASTA_DIST = join(PASTA_WEB, 'dist')
const PASTA_ASSETS = join(PASTA_DIST, 'assets')

function importsDeValorDoArquivo(texto: string): string[] {
  const semComentarios = texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')
  const semImportType = semComentarios.replace(/^\s*(?:import|export)\s+type\s+[^;]+;?/gm, '')
  const achados = new Set<string>()
  for (const m of semImportType.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
    achados.add(m[1])
  }
  return [...achados]
}

function resolverRelativo(arquivoAtual: string, especificador: string): string | null {
  if (!especificador.startsWith('.')) return null
  const base = resolve(dirname(arquivoAtual), especificador)
  for (const candidato of [base, `${base}.ts`, `${base}.tsx`, join(base, 'index.ts'), join(base, 'index.tsx')]) {
    if (existsSync(candidato) && /\.(ts|tsx)$/.test(candidato)) return candidato
  }
  return null
}

function caminharGrafoTransitivo(raizes: string[]): { visitados: Set<string>; arestas: Array<{ de: string; para: string }> } {
  const visitados = new Set<string>()
  const arestas: Array<{ de: string; para: string }> = []
  const fila = [...raizes]
  while (fila.length > 0) {
    const atual = fila.shift()!
    if (visitados.has(atual)) continue
    visitados.add(atual)
    const texto = readFileSync(atual, 'utf8')
    const relAtual = relative(PASTA_SRC, atual).replaceAll('\\', '/')
    for (const esp of importsDeValorDoArquivo(texto)) {
      const resolvido = resolverRelativo(atual, esp)
      if (resolvido) {
        const relDestino = relative(PASTA_SRC, resolvido).replaceAll('\\', '/')
        arestas.push({ de: relAtual, para: relDestino })
        fila.push(resolvido)
      } else {
        arestas.push({ de: relAtual, para: esp })
      }
    }
  }
  return { visitados, arestas }
}

function importsEstaticosDoBundle(codigo: string): string[] {
  const achados = new Set<string>()
  for (const m of codigo.matchAll(/\bfrom\s*["']\.\/([^"']+\.js)["']/g)) achados.add(m[1])
  for (const m of codigo.matchAll(/\bimport\s*["']\.\/([^"']+\.js)["']/g)) achados.add(m[1])
  return [...achados]
}

function importsDinamicosDoBundle(codigo: string): string[] {
  const achados = new Set<string>()
  for (const m of codigo.matchAll(/import\(\s*["']\.\/([^"']+\.js)["']\s*\)/g)) achados.add(m[1])
  return [...achados]
}

function fechoDoBundle(raizes: string[]): Map<string, string> {
  const lidos = new Map<string, string>()
  const fila = [...raizes]
  while (fila.length > 0) {
    const nome = fila.shift()!
    if (lidos.has(nome)) continue
    const caminho = join(PASTA_ASSETS, nome)
    const codigo = existsSync(caminho) ? readFileSync(caminho, 'utf8') : ''
    lidos.set(nome, codigo)
    fila.push(...importsEstaticosDoBundle(codigo))
  }
  return lidos
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  document.documentElement.style.removeProperty('scroll-padding-bottom')
  espioes.createClient.mockReset()
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
  document.documentElement.style.removeProperty('scroll-padding-bottom')
})

describe('isolamento do grafo de módulos da demo (direto, transitivo e build)', () => {
  it('fronteira direta: nenhum arquivo de demo-telefone importa Supabase, cliente, sessao, ProvedorRotina ou madrugada', () => {
    const arquivos = readdirSync(PASTA_DEMO).filter((nome) => /\.tsx?$/.test(nome) && !nome.includes('.test.'))
    expect(arquivos.length).toBeGreaterThanOrEqual(6)

    const proibidos = /@supabase\/|supabase\.ts|dados\/cliente|componentes\/conta\/sessao|ProvedorRotina|dadosRotina|madrugada\.ts/
    const violacoes: string[] = []
    for (const nome of arquivos) {
      const texto = readFileSync(join(PASTA_DEMO, nome), 'utf8')
      for (const origem of importsDeValorDoArquivo(texto)) {
        if (proibidos.test(origem)) violacoes.push(`${nome} -> ${origem}`)
        if (/dados\/(conta|rotina)\.ts$/.test(origem)) {
          violacoes.push(`${nome} -> import de valor de ${origem}`)
        }
      }
    }
    expect(violacoes).toEqual([])
  })

  it('caminhada transitiva nos fontes: zero adaptadores *.supabase.ts ou sessão; única aresta até cliente.ts vem do módulo compartilhado dados/comum.ts', () => {
    const raizes = readdirSync(PASTA_DEMO)
      .filter((nome) => /\.tsx?$/.test(nome) && !nome.includes('.test.'))
      .map((nome) => join(PASTA_DEMO, nome))

    const { arestas } = caminharGrafoTransitivo(raizes)
    const adaptadoresSupabase = arestas.filter((a) => /\.supabase\.ts$/.test(a.para))
    const sessaoOuProvedor = arestas.filter((a) => /componentes\/conta\/sessao|ProvedorRotina|madrugada\.ts/.test(a.para))
    const arestasParaCliente = arestas.filter((a) => a.para === 'dados/cliente.ts')
    const arestasParaSdk = arestas.filter((a) => a.para.startsWith('@supabase/'))

    expect(adaptadoresSupabase).toEqual([])
    expect(sessaoOuProvedor).toEqual([])
    // A única via conhecida até o bootstrap de nuvem passa pelo módulo compartilhado dados/comum.ts -> dados/cliente.ts.
    expect(arestasParaCliente.every((a) => a.de === 'dados/comum.ts')).toBe(true)
    expect(arestasParaSdk.every((a) => a.de === 'dados/cliente.ts')).toBe(true)
  })

  it.skipIf(!existsSync(join(PASTA_DIST, 'index.html')))(
    'no build: DemoTelefoneMotor fica fora da entrada, seu fecho estático não tem Supabase e nenhuma aresta dinâmica do SDK parte da demo ou dos motores de memória',
    () => {
      const html = readFileSync(join(PASTA_DIST, 'index.html'), 'utf8')
      const raizesEntrada = [...html.matchAll(/(?:src|href)=["'][^"']*\/assets\/([^"']+\.js)["']/g)].map((m) => basename(m[1]))
      const fechoEntrada = fechoDoBundle(raizesEntrada)
      const nomesEntrada = [...fechoEntrada.keys()]
      expect(nomesEntrada.some((n) => /DemoTelefoneMotor|motorDemo/i.test(n))).toBe(false)

      const chunksDemo = readdirSync(PASTA_ASSETS).filter((n) => /^DemoTelefoneMotor-.*\.js$/.test(n))
      expect(chunksDemo).toHaveLength(1)
      const fechoDemo = fechoDoBundle(chunksDemo)

      for (const [nome, codigo] of fechoDemo) {
        expect(nome).not.toMatch(/supabase/i)
        expect(codigo, nome).not.toMatch(/GoTrueClient|RealtimeClient|createClient\(/)

        // Verifica arestas dinâmicas: só o chunk compartilhado comum-*.js pode apontar para o SDK sob demanda.
        if (!/^comum-/.test(nome)) {
          for (const dinamico of importsDinamicosDoBundle(codigo)) {
            const caminhoDin = join(PASTA_ASSETS, dinamico)
            const codigoDin = existsSync(caminhoDin) ? readFileSync(caminhoDin, 'utf8') : ''
            expect(codigoDin, `${nome} -> ${dinamico}`).not.toMatch(/GoTrueClient|RealtimeClient/)
          }
        }
      }
    },
  )
})

describe('fronteira sob demanda, ativação nativa de links e isolamento de efeitos globais', () => {
  it('abrir a Início não carrega o motor da demo até o visitante tocar em Experimentar', async () => {
    const antes = espioes.motorCarregado
    const roteador = createMemoryRouter(criarRotasProntas(), { initialEntries: ['/'] })
    render(<RouterProvider router={roteador} />)
    await screen.findByRole('heading', { level: 1 })
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0))
    })
    expect(espioes.motorCarregado).toBe(antes)
    expect(screen.getAllByRole('button', { name: /^Experimentar/ })).toHaveLength(4)
  })

  it('links dentro da demo nunca emitem /app/... no href e bloqueiam Ctrl/Cmd/Shift-clique e clique do meio preservando o clique normal', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', 'https://demo-isolamento.invalid')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'chave-ficticia-isolamento')
    const fetchEspiao = vi.fn(() => Promise.reject(new Error('rede bloqueada')))
    vi.stubGlobal('fetch', fetchEspiao)

    const tituloAntes = document.title
    const urlAntes = window.location.href
    const historicoAntes = window.history.length
    const setLocal = vi.spyOn(Storage.prototype, 'setItem')
    const getLocal = vi.spyOn(Storage.prototype, 'getItem')

    const roteador = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <div>
              <TelefoneDemo fluxo="historico" />
              <TelefoneDemo fluxo="hoje" />
            </div>
          ),
        },
      ],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={roteador} />)

    setLocal.mockClear()
    getLocal.mockClear()

    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Histórico' }))
    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Hoje à noite' }))
    const painelHistorico = await screen.findByRole('group', { name: 'Tela interativa do Histórico' })
    const painelHoje = await screen.findByRole('group', { name: 'Tela interativa de Hoje à noite' })

    const linksHistorico = await within(painelHistorico).findAllByRole('link', { name: /Fralda, Xixi/i })
    const linkVerSessao = await within(painelHoje).findByRole('link', { name: 'Ver sessão' })

    // Nenhum <a> dentro da demo pode carregar destino real `/app/...`.
    for (const ancora of [...painelHistorico.querySelectorAll('a[href]'), ...painelHoje.querySelectorAll('a[href]')]) {
      const href = ancora.getAttribute('href') ?? ''
      expect(href).not.toMatch(/^\/app\b/)
      expect(href).toBe('#demo-previa')
    }

    // Ctrl-clique, Cmd-clique, Shift-clique e clique do meio (auxclick) são interceptados sem navegar.
    for (const alvo of [linksHistorico[0], linkVerSessao]) {
      const ctrl = new MouseEvent('click', { bubbles: true, cancelable: true, ctrlKey: true, button: 0 })
      alvo.dispatchEvent(ctrl)
      expect(ctrl.defaultPrevented).toBe(true)

      const meta = new MouseEvent('click', { bubbles: true, cancelable: true, metaKey: true, button: 0 })
      alvo.dispatchEvent(meta)
      expect(meta.defaultPrevented).toBe(true)

      const aux = new MouseEvent('auxclick', { bubbles: true, cancelable: true, button: 1 })
      alvo.dispatchEvent(aux)
      expect(aux.defaultPrevented).toBe(true)
    }

    // Clique primário normal continua funcionando dentro do roteador isolado (detalhe e volta).
    fireEvent.click(linksHistorico[0])
    await within(painelHistorico).findByText('Detalhe do registro')
    fireEvent.click(within(painelHistorico).getByRole('link', { name: 'Voltar' }))
    await within(painelHistorico).findAllByRole('link', { name: /Fralda, Xixi/i })

    // Clique primário normal em "Ver sessão" também fica contido no telefone.
    fireEvent.click(linkVerSessao)
    await within(painelHoje).findByText(/Toque em Encerrar para somar/i)

    expect(espioes.createClient).not.toHaveBeenCalled()
    expect(fetchEspiao).not.toHaveBeenCalled()
    expect(setLocal).not.toHaveBeenCalled()
    expect(getLocal).not.toHaveBeenCalled()
    expect(localStorage.length).toBe(0)
    expect(sessionStorage.length).toBe(0)
    expect(window.location.href).toBe(urlAntes)
    expect(window.history.length).toBe(historicoAntes)
    expect(document.title).toBe(tituloAntes)
  })

  it('duas demos abertas com BarraRegistroRapido embutida nunca alteram nem apagam scroll-padding-bottom do html e CartaoSessao não monta ilustrações ocultas', async () => {
    document.documentElement.style.setProperty('scroll-padding-bottom', '24px')

    const roteador = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <div>
              <TelefoneDemo fluxo="historico" />
              <TelefoneDemo fluxo="hoje" />
            </div>
          ),
        },
      ],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={roteador} />)

    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Histórico' }))
    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Hoje à noite' }))
    const painelHistorico = await screen.findByRole('group', { name: 'Tela interativa do Histórico' })
    const painelHoje = await screen.findByRole('group', { name: 'Tela interativa de Hoje à noite' })

    // Valor pré-existente no <html> permanece intacto com ambas montadas.
    expect(document.documentElement.style.scrollPaddingBottom).toBe('24px')

    // CartaoSessao embutido não monta <Ilustracao> eager oculta.
    const cartaoSessao = painelHoje.querySelector('[data-andamento]')!
    expect(cartaoSessao.querySelector('[data-desenho]')).toBeNull()
    expect(cartaoSessao.querySelectorAll('img')).toHaveLength(0)

    // Fechar a primeira demo não apaga scroll-padding-bottom nem perturba a segunda.
    fireEvent.click(within(painelHistorico).getByRole('button', { name: /Voltar à imagem/i }))
    expect(document.documentElement.style.scrollPaddingBottom).toBe('24px')

    // Fechar a segunda demo também preserva o scroll-padding-bottom do hospedeiro.
    fireEvent.click(within(painelHoje).getByRole('button', { name: /Voltar à imagem/i }))
    expect(document.documentElement.style.scrollPaddingBottom).toBe('24px')
  })

  it('padrões canônicos de BarraRegistroRapido e CartaoSessao permanecem intactos quando usados sem as props de embutimento', () => {
    const roteador = createMemoryRouter(
      [
        {
          path: '/',
          element: (
            <div>
              <CartaoSessao
                sessao={{ id: 's1', tipo: 'sono', inicio: Date.now() - 60_000, pessoa: 'Ícaro' }}
                agora={Date.now()}
                aoEncerrar={() => undefined}
              />
              <BarraRegistroRapido
                nome="Heloísa"
                textoNoLugarDosBotoes={null}
                carregando={false}
                ocupados={new Set()}
                sessaoAtiva={null}
                confirmacao={null}
                aoIniciar={() => undefined}
                aoFralda={() => undefined}
                aoMais={() => undefined}
                aoAcionar={() => undefined}
              />
            </div>
          ),
        },
      ],
      { initialEntries: ['/'] },
    )
    const { container } = render(<RouterProvider router={roteador} />)
    expect(container.querySelector('[data-barra-registrar]')?.className).toContain('barra-fixa')
    expect(container.querySelector('[data-andamento] [data-desenho]')).not.toBeNull()
  })
})
