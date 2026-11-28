import { act, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProvedorDadosConta, useDadosConta } from '../componentes/conta/sessao.tsx'
import { SENHA_DEMONSTRACAO } from '../dados/conta.demonstracao.ts'
import type { DadosConta } from '../dados/conta.ts'
import { criarClienteFalso } from './renderizarComDados.tsx'
import { criarRotasProntas } from './rotasProntas.ts'

// LIB-ROUTES: uma visita anônima nova a uma página pública não carrega nada privado (em tempo de execução).
//  - Modo Supabase, sem sessão guardada e sem link de autenticação na URL: o pacote do Supabase nem é pedido.
//  - Com uma sessão guardada (`sb-...-auth-token`): o pacote é pedido na hora, como sempre foi.
//  - Modo memória: a visita não carrega o motor da rotina, a fixture da demonstração ou os avisos em memória.
//    Quando um telefone da Início se aproxima da área visível, ele carrega só o motor, com dados próprios.
// Os módulos do motor são espionados sem trocar o código deles: o espião registra a primeira carga do módulo.

// Contadores simples (não `vi.fn`): o `vi.restoreAllMocks()` do setup, depois de cada teste, apagaria o histórico de um
// espião, e a carga de um módulo estático acontece antes do primeiro teste.
const espioes = vi.hoisted(() => ({
  createClient: vi.fn(),
  cargas: { rotinaMemoria: 0, rotinaDemonstracao: 0, avisosMemoria: 0 },
}))

vi.mock('@supabase/supabase-js', () => ({ createClient: espioes.createClient }))
vi.mock('../dados/rotina.memoria.ts', async (importarOriginal) => {
  espioes.cargas.rotinaMemoria += 1
  return importarOriginal()
})
vi.mock('../dados/rotina.demonstracao.ts', async (importarOriginal) => {
  espioes.cargas.rotinaDemonstracao += 1
  return importarOriginal()
})
vi.mock('../dados/avisos.memoria.ts', async (importarOriginal) => {
  espioes.cargas.avisosMemoria += 1
  return importarOriginal()
})

let contaFalsa = criarClienteFalso({ usuario: null })
const observadas = new Map<Element, (visivel: boolean) => void>()

beforeEach(() => {
  window.localStorage.clear()
  window.sessionStorage.clear()
  vi.stubGlobal('scrollTo', vi.fn())
  // O jsdom não calcula visibilidade; sem observador, os telefones usariam o fallback de carga imediata.
  observadas.clear()
  vi.stubGlobal('IntersectionObserver', class {
    readonly alvos = new Set<Element>()
    readonly avisar: IntersectionObserverCallback
    constructor(avisar: IntersectionObserverCallback) { this.avisar = avisar }
    observe(alvo: Element) {
      this.alvos.add(alvo)
      observadas.set(alvo, (isIntersecting) => this.avisar(
        [{ target: alvo, isIntersecting, intersectionRatio: isIntersecting ? 1 : 0 } as IntersectionObserverEntry],
        this as unknown as IntersectionObserver,
      ))
    }
    disconnect() {
      for (const alvo of this.alvos) observadas.delete(alvo)
      this.alvos.clear()
    }
  })
  // Com o observador presente, a cena do berço também consulta a mídia. O cenário aqui não é o desktop largo.
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  contaFalsa = criarClienteFalso({ usuario: null })
  espioes.createClient.mockReset()
  espioes.createClient.mockImplementation(() => contaFalsa.cliente)
})

afterEach(() => {
  vi.unstubAllEnvs()
  window.localStorage.clear()
})

// Deixa as promessas e os `import()` em curso terminarem (sem relógio falso: os testes deste arquivo usam o real).
async function assentar() {
  for (let passo = 0; passo < 8; passo++) {
    await act(async () => {
      await new Promise((resolver) => setTimeout(resolver, 0))
    })
  }
}

function abrir(caminho: string) {
  const roteador = createMemoryRouter(criarRotasProntas(), { initialEntries: [caminho] })
  return render(<RouterProvider router={roteador} />)
}

function usarBanco(sufixo: string) {
  // Um par de variáveis novo por caso: o cliente e a instância de dados da página são guardados por par.
  vi.stubEnv('VITE_SUPABASE_URL', `https://visita-${sufixo}.invalid`)
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', `chave-${sufixo}`)
}

describe('modo Supabase: visita anônima a uma página pública', () => {
  it('/ sem sessão guardada não pede o pacote do Supabase', async () => {
    usarBanco('inicio')
    abrir('/')
    await screen.findByRole('heading', { level: 1 })
    await assentar()
    expect(espioes.createClient).not.toHaveBeenCalled()
  })

  it('/como-funciona sem sessão guardada não pede o pacote do Supabase', async () => {
    usarBanco('como-funciona')
    abrir('/como-funciona')
    await screen.findByRole('heading', { level: 1, name: 'Deixa que eu anoto.' })
    await assentar()
    expect(espioes.createClient).not.toHaveBeenCalled()
  })

  it('com uma sessão guardada (sb-...-auth-token), / pede o pacote e lê a sessão', async () => {
    usarBanco('guardada')
    window.localStorage.setItem('sb-test-auth-token', JSON.stringify({ access_token: 'x' }))
    abrir('/')
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(espioes.createClient).toHaveBeenCalled())
    await assentar()
    expect(contaFalsa.auth.getSession).toHaveBeenCalled()
    expect(contaFalsa.auth.onAuthStateChange).toHaveBeenCalled()
  })
})

describe('modo memória: visita anônima a uma página pública', () => {
  it('/como-funciona e / mantêm as cargas em zero até um telefone da Início se aproximar', async () => {
    const semCargas = { rotinaMemoria: 0, rotinaDemonstracao: 0, avisosMemoria: 0 }
    const comoFunciona = abrir('/como-funciona')
    await screen.findByRole('heading', { level: 1, name: 'Deixa que eu anoto.' })
    await assentar()
    await act(() => vi.dynamicImportSettled())
    expect(espioes.cargas).toEqual(semCargas)
    comoFunciona.unmount()

    abrir('/')
    await screen.findByRole('heading', { level: 1, name: 'Ela mamou que horas?' })
    await assentar()
    await act(() => vi.dynamicImportSettled())
    expect(espioes.cargas).toEqual(semCargas)
    expect(espioes.createClient).not.toHaveBeenCalled()

    const telefone = screen.getByRole('region', { name: 'Histórico', exact: true })
    const notificar = observadas.get(telefone)
    expect(notificar).toBeTypeOf('function')

    await act(async () => notificar?.(false))
    await act(() => vi.dynamicImportSettled())
    expect(espioes.cargas).toEqual(semCargas)
    expect(screen.queryAllByRole('group', { name: /^Tela interativa / })).toEqual([])

    await act(async () => notificar?.(true))
    const tela = await screen.findByRole('group', { name: 'Tela interativa do Histórico' })
    await act(() => vi.dynamicImportSettled())
    expect(telefone.contains(tela)).toBe(true)
    expect(screen.getAllByRole('group', { name: /^Tela interativa / })).toEqual([tela])
    expect(espioes.cargas).toEqual({ ...semCargas, rotinaMemoria: 1 })
    expect(espioes.createClient).not.toHaveBeenCalled()
  })

  it('entrar na demonstração e exportar pela Conta, antes de qualquer visita à rotina, leva os registros da rotina', async () => {
    let dados: DadosConta | null = null
    function Captura() {
      dados = useDadosConta()
      return null
    }
    render(
      <ProvedorDadosConta>
        <Captura />
      </ProvedorDadosConta>,
    )
    expect(dados).not.toBeNull()
    const conta = dados as unknown as DadosConta

    const entrada = await conta.entrar('juliana@exemplo.invalid', SENHA_DEMONSTRACAO)
    expect(entrada.ok).toBe(true)

    const exportacao = await conta.exportarDados()
    expect(exportacao.ok).toBe(true)
    if (!exportacao.ok) return
    const json = exportacao.valor as { familias: Array<{ registros: unknown[]; notas: unknown[] }> }
    const registros = json.familias.flatMap((familia) => familia.registros)
    const notas = json.familias.flatMap((familia) => familia.notas)
    expect(registros.length).toBeGreaterThan(0)
    expect(notas.length).toBeGreaterThan(0)
  })
})
