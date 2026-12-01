import { PostgrestClient } from '@supabase/postgrest-js'
import type { AuthChangeEvent, SupabaseClient } from '@supabase/supabase-js'
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, expect, it, vi } from 'vitest'
import { GuardaSessao } from '../componentes/conta/guarda.tsx'
import { ProvedorDadosConta, ProvedorSessao } from '../componentes/conta/sessao.tsx'
import { criarDadosContaSupabase } from '../dados/conta.supabase.ts'
import { Comecar } from '../paginas/conta/Comecar.tsx'

// Keep the real app adapter and PostgREST parser. Substitute only its upstream Auth and transport.
// The auth-shaped fixture carries a user and a generation number, never keys, credentials or tokens.
vi.mock('../dados/cliente.ts', () => ({
  bancoConfigurado: () => true,
  obterCliente: () => { throw new Error('The integration fixture must not construct a real client') },
}))

afterEach(() => { cleanup(); vi.unstubAllGlobals() })
const A = '11111111-1111-4111-8111-111111111111'
const ISO = '2026-10-01T00:00:00Z'
const NAME = 'Família sintética de integração'
const ORIGIN = 'https://family-fixture.invalid'
const CREATE = 'POST /rest/v1/rpc/criar_familia'
const LIST = 'GET /rest/v1/vinculos'
const ACCOUNT = 'GET /rest/v1/contas'
const url = '/previa/app/comecar'
const checkName = /\b(conferir|verificar|reler|recarregar)\b/i
const uncertainty = /(?:confirmar|confirme|confirmação|resposta|incert[ao]|pode ter).{0,100}(?:salv[ao]|grav[ao]|família)|(?:salv[ao]|grav[ao]|família).{0,100}(?:confirm|incert)|resposta.{0,100}confir/i

it('keeps one committed family write when its reply is lost and the first-access session renews during reconciliation', async () => {
  expect(process.permission?.has('net')).toBe(false)
  const ambientFetch = vi.fn(() => { throw new Error('Only the in-process PostgREST transport is allowed') })
  vi.stubGlobal('fetch', ambientFetch)
  const trace: string[] = []
  const unexpected: string[] = []
  const families: { id: string; nome: string; fuso: string; criada_em: string }[] = []
  let readBackIds: string[] = []
  let generation = 1
  let listReads = 0
  const user = { id: A, user_metadata: {} }
  const session = { user }
  const calls = (operation: string) => trace.filter((x) => x.startsWith(`${operation} `)).length
  let restore!: () => void
  const restoring = new Promise<void>((resolve) => { restore = resolve })
  let rejectOldRead!: (response: Response) => void
  const oldRead = new Promise<Response>((resolve) => { rejectOldRead = resolve })
  const listeners = new Set<(event: AuthChangeEvent, value: typeof session) => void>()
  const auth = {
    async getSession() {
      trace.push(`Auth.getSession g${generation}`)
      await restoring
      return { data: { session }, error: null }
    },
    onAuthStateChange(callback: (event: AuthChangeEvent, value: typeof session) => void) {
      listeners.add(callback)
      return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } }
    },
    signOut() { unexpected.push('Auth.signOut'); throw new Error('Unexpected logout') },
  }
  const postgrest = new PostgrestClient(`${ORIGIN}/rest/v1`, {
    fetch: async (input, init) => {
      const request = new URL(input instanceof Request ? input.url : String(input))
      const operation = `${init?.method ?? 'GET'} ${request.pathname}`
      trace.push(`${operation} g${generation}`)
      if (request.origin === ORIGIN && operation === ACCOUNT && request.searchParams.get('id') === `eq.${A}`) {
        return Response.json([{ id: A, nome_privado: 'Pessoa sintética', fuso: 'UTC', criada_em: ISO }])
      }
      if (request.origin === ORIGIN && operation === CREATE && typeof init?.body === 'string') {
        const { nome, fuso } = JSON.parse(init.body) as { nome: string; fuso: string }
        if (nome === NAME && fuso === 'UTC') {
          const id = `22222222-2222-4222-8222-${String(families.length + 1).padStart(12, '0')}`
          families.push({ id, nome, fuso, criada_em: ISO })
          trace.push(`commit ${id}`)
          if (families.length === 1) {
            trace.push('creation reply lost after commit')
            throw new TypeError('Failed to fetch')
          }
          return Response.json(id) // Do not mask a duplicate if the app blindly repeats this POST.
        }
      }
      if (request.origin === ORIGIN && operation === LIST && request.searchParams.get('conta_id') === `eq.${A}`) {
        listReads += 1
        if (listReads === 2) return oldRead // reconciliation, not the initial empty list
        readBackIds = families.map(({ id }) => id)
        return Response.json(families.map((family) => ({ id: `link-${family.id}`, papel: 'responsavel', valido_ate: null, familias: family })))
      }
      unexpected.push(operation)
      throw new Error('Call outside the fixture contract')
    },
  })
  const dados = criarDadosContaSupabase({
    auth, from: postgrest.from.bind(postgrest), rpc: postgrest.rpc.bind(postgrest),
  } as unknown as SupabaseClient)
  const router = createMemoryRouter([{
    element: <ProvedorDadosConta dados={dados}><ProvedorSessao /></ProvedorDadosConta>,
    children: [
      { path: '/entrar', element: <h1>Entrada</h1> },
      { element: <GuardaSessao />, children: [{ path: '/app/comecar', element: <Comecar /> }] },
    ],
  }], { basename: '/previa', initialEntries: [url] })
  const navigation: string[] = []
  const unsubscribe = router.subscribe((state) => navigation.push(state.location.pathname))
  render(<RouterProvider router={router} />)

  try {
    await waitFor(() => expect(trace).toEqual(['Auth.getSession g1']))
    expect(screen.queryByRole('button', { name: 'Criar uma família' })).toBeNull()
    await act(async () => { restore() })
    fireEvent.click(await screen.findByRole('button', { name: 'Criar uma família' }))
    expect(calls(ACCOUNT)).toBe(1)
    expect(calls(LIST)).toBe(1)
    expect(readBackIds).toEqual([])
    fireEvent.change(screen.getByRole('textbox', { name: 'Nome da família' }), { target: { value: NAME } })
    fireEvent.click(screen.getByRole('button', { name: 'Criar família' }))
    await waitFor(() => expect(calls(LIST)).toBe(2))
    const committed = families[0]?.id
    expect(families).toHaveLength(1)
    expect(calls(CREATE)).toBe(1)
    expect(trace.indexOf('creation reply lost after commit')).toBeLessThan(trace.lastIndexOf(`${LIST} g1`))
    expect((screen.getByRole('button', { name: /Salvando/i }) as HTMLButtonElement).disabled).toBe(true)

    await act(async () => {
      generation = 2
      trace.push('Auth TOKEN_REFRESHED g2, same account')
      for (const listener of listeners) listener('TOKEN_REFRESHED', session)
    })
    await act(async () => {
      trace.push('first reconciliation reply: 401 from old generation')
      rejectOldRead(Response.json({ code: 'PGRST301', message: 'JWT expired', details: null, hint: null }, { status: 401 }))
    })
    const alert = await screen.findByRole('alert')
    const alertText = alert.querySelector('p')?.textContent?.trim() ?? alert.textContent ?? ''
    expect(trace).toContain('Auth.getSession g2')
    expect(router.state.location.pathname).toBe(url)
    expect(navigation).not.toContain('/previa/entrar')
    expect(calls(CREATE)).toBe(1)
    expect(calls(LIST)).toBe(2)
    expect(screen.queryByRole('heading', { name: 'Agora, o primeiro bebê' })).toBeNull()

    const explicitCheck = screen.queryByRole('button', { name: checkName })
    const next = explicitCheck ?? within(alert).getByRole('button', { name: 'Tentar de novo' })
    console.log('BEFORE_CHECK', JSON.stringify({ alertText, next: next.textContent?.trim(), posts: calls(CREATE), reads: calls(LIST), route: router.state.location.pathname, committed }))
    // Soft assertions retain proof of the current action's actual behavior even if its copy is wrong.
    expect.soft(alertText, 'The unknown creation outcome must survive the read error').toMatch(uncertainty)
    expect.soft(alertText, 'Do not imply that the write failed').not.toMatch(/não deu certo desta vez/i)
    expect.soft(explicitCheck, 'Name the next step as a read/check, not as an ambiguous retry').not.toBeNull()

    await act(async () => { fireEvent.click(next) })
    await waitFor(() => expect(calls(CREATE) > 1 || calls(LIST) > 2).toBe(true))
    const create = screen.queryByRole('button', { name: 'Criar família' }) as HTMLButtonElement | null
    const open = screen.queryByRole('link', { name: 'Ir para a família' })
    console.log('AFTER_CHECK', JSON.stringify({ trace, posts: calls(CREATE), reads: calls(LIST), rows: families.length, readBackIds, open: open?.getAttribute('href') ?? null, createEnabled: !!create && !create.disabled, baby: !!screen.queryByRole('heading', { name: 'Agora, o primeiro bebê' }), unexpected }))
    expect(calls(CREATE), 'One creation POST across submit, refresh, and check').toBe(1)
    expect(calls(LIST)).toBe(3)
    expect(trace).toContain(`${LIST} g2`)
    expect(readBackIds).toEqual([committed])
    expect(families).toHaveLength(1)
    expect(router.state.location.pathname).toBe(url)
    expect(open?.getAttribute('href')).toBe('/previa/app/familia')
    expect(screen.queryByRole('heading', { name: 'Agora, o primeiro bebê' })).toBeNull()
    expect.soft(!!create && !create.disabled, 'Do not re-arm a new create while the original write is unresolved').toBe(false)
  } finally {
    unsubscribe()
    router.dispose()
    expect(unexpected).toEqual([])
    expect(ambientFetch).not.toHaveBeenCalled()
  }
})
