import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { criarRotasProntas } from '../../teste/rotasProntas.ts'
import { TelefoneDemo } from './TelefoneDemo.tsx'

// Testes de isolamento e fronteira sob demanda da demo nos telefones:
// - Nenhum módulo Supabase no grafo de fontes ou nos chunks de build da demo.
// - Nenhum acesso a localStorage, sessionStorage, fetch, window.location ou document.title.
// - Mesmo comportamento com e sem VITE_SUPABASE_* definidos.
// - Motor da demo ausente do fecho estático da Início e não carregado antes do toque em "Experimentar".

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
const PASTA_DEMO = join(PASTA_WEB, 'src', 'componentes', 'demo-telefone')
const PASTA_DIST = join(PASTA_WEB, 'dist')
const PASTA_ASSETS = join(PASTA_DIST, 'assets')

function importsDoArquivo(texto: string): string[] {
  const semComentarios = texto.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1')
  const achados: string[] = []
  for (const m of semComentarios.matchAll(/(?:from|import)\s*\(?\s*['"]([^'"]+)['"]/g)) {
    achados.push(m[1])
  }
  return achados
}

function importsEstaticosDoBundle(codigo: string): string[] {
  const achados = new Set<string>()
  for (const m of codigo.matchAll(/\bfrom\s*["']\.\/([^"']+\.js)["']/g)) achados.add(m[1])
  for (const m of codigo.matchAll(/\bimport\s*["']\.\/([^"']+\.js)["']/g)) achados.add(m[1])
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
  espioes.createClient.mockReset()
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
  localStorage.clear()
  sessionStorage.clear()
})

describe('isolamento do grafo de módulos da demo (sem Supabase)', () => {
  it('nenhum arquivo de demo-telefone importa Supabase, dados/cliente.ts, sessao.tsx ou provedores globais', () => {
    const arquivos = readdirSync(PASTA_DEMO).filter((nome) => /\.tsx?$/.test(nome) && !nome.includes('.test.'))
    expect(arquivos.length).toBeGreaterThanOrEqual(6)

    const proibidos = /@supabase\/|supabase\.ts|dados\/cliente|componentes\/conta\/sessao|ProvedorRotina|dadosRotina|madrugada\.ts/
    const violacoes: string[] = []
    for (const nome of arquivos) {
      const texto = readFileSync(join(PASTA_DEMO, nome), 'utf8')
      for (const origem of importsDoArquivo(texto)) {
        if (proibidos.test(origem)) violacoes.push(`${nome} -> ${origem}`)
      }
      // Também não pode importar valores de dados/conta.ts ou dados/rotina.ts (apenas `import type`).
      const semTipos = texto.replace(/import\s+type\s+[^;]+/g, '')
      if (/from\s+['"][^'"]*dados\/(conta|rotina)\.ts['"]/.test(semTipos)) {
        violacoes.push(`${nome} -> import de valor de dados/conta.ts ou dados/rotina.ts`)
      }
    }
    expect(violacoes).toEqual([])
  })

  it.skipIf(!existsSync(join(PASTA_DIST, 'index.html')))(
    'no build, DemoTelefoneMotor não entra no fecho estático da entrada e seu fecho não contém código do Supabase',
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
      }
    },
  )
})

describe('fronteira sob demanda e isolamento em tempo de execução', () => {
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

  it('funciona identicamente com VITE_SUPABASE_* definidos, sem chamar createClient, fetch, storage, URL ou título', async () => {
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
      [{ path: '/', element: <TelefoneDemo fluxo="historico" /> }],
      { initialEntries: ['/'] },
    )
    render(<RouterProvider router={roteador} />)

    // Limpa eventuais leituras internas do RouterProvider hospedeiro antes de medir a demo.
    setLocal.mockClear()
    getLocal.mockClear()

    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Histórico' }))
    await screen.findByRole('group', { name: 'Tela interativa do Histórico' })

    // Abre detalhe interno pelo Link da LinhaDoDia e volta — roteador isolado não toca na URL nem no histórico.
    const links = await screen.findAllByRole('link', { name: /Fralda, Xixi/i })
    fireEvent.click(links[0])
    await screen.findByText('Detalhe do registro')
    fireEvent.click(screen.getByRole('link', { name: 'Voltar' }))
    await screen.findByRole('group', { name: 'Tela interativa do Histórico' })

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
})
