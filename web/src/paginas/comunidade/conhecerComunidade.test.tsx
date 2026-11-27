import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ProvedorDadosConta } from '../../componentes/conta/sessao.tsx'
import { bancoConfigurado } from '../../dados/cliente.ts'
import { criarDadosContaMemoria } from '../../dados/conta.memoria.ts'
import { fixtureComunidadeDemonstracao } from '../../dados/comunidade.demonstracao.ts'
import { criarRotas } from '../../rotas.tsx'
import { criarClienteFalso, criarFixtureDeTeste, PESSOAS, renderizarComDados } from '../../teste/renderizarComDados.tsx'

const obterCliente = vi.hoisted(() => vi.fn())
vi.mock('../../dados/cliente.ts', async (original) => ({
  ...(await original<typeof import('../../dados/cliente.ts')>()),
  obterCliente,
}))

beforeEach(() => {
  vi.stubEnv('VITE_SUPABASE_URL', 'https://exemplo.invalid')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'chave-publica-de-teste')
  obterCliente.mockReset()
  obterCliente.mockResolvedValue(criarClienteFalso({ usuario: null }).cliente)
  vi.stubGlobal('fetch', vi.fn(() => { throw new Error('Rede proibida neste teste') }))
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => vi.unstubAllEnvs())

const linkDasRegras = () => within(screen.getByRole('main')).getByRole<HTMLAnchorElement>('link', { name: 'Regras da comunidade' })

function entrarNasRegrasPeloTeclado() {
  const link = linkDasRegras()
  link.focus()
  fireEvent.keyDown(link, { key: 'Enter' })
  // O jsdom não gera o click de ativação do link ao receber Enter.
  expect(fireEvent.click(link, { detail: 0 })).toBe(false)
}

// Usa a árvore real, inclusive lazy e basename. Só o teste de continuidade usa uma sessão fictícia.
function abrirIntroducao(base: string, sessao: 'juliana' | null = null) {
  const dados = criarDadosContaMemoria(sessao ? criarFixtureDeTeste(Date.now()) : {
    usuarios: [], contas: [], familias: [], vinculos: [], bebes: [], convites: [],
  })
  if (sessao) dados.sessaoParaTeste(PESSOAS[sessao].email)
  const roteador = createMemoryRouter(criarRotas(), {
    basename: base,
    initialEntries: [`${base}comunidade`],
  })
  return {
    ...render(<ProvedorDadosConta dados={dados}><RouterProvider router={roteador} /></ProvedorDadosConta>),
    roteador,
  }
}

describe('introdução pública da Comunidade', () => {
  it.each(['/', '/AppMaternidade/previa/'])('com banco configurado e sem sessão, abre em %s sem cliente nem rede', async (base) => {
    vi.stubEnv('BASE_URL', base)
    const { container, roteador } = abrirIntroducao(base)
    const titulo = await screen.findByRole('heading', { level: 1, name: 'Conheça a comunidade' })
    const main = within(screen.getByRole('main'))
    expect(titulo).toBeTruthy()
    expect(container.querySelectorAll('main')).toHaveLength(1)
    expect(container.querySelectorAll('h1')).toHaveLength(1)
    await waitFor(() => expect(document.title).toBe('Comunidade | AppMaternidade'))
    expect(roteador.state.location.pathname).toBe(`${base}comunidade`)
    expect(bancoConfigurado()).toBe(true)
    expect(main.getByText('A comunidade é para trocar experiência. Ela não é atendimento de saúde.')).toBeTruthy()
    for (const { nome } of fixtureComunidadeDemonstracao.espacos!) expect(main.getByText(nome)).toBeTruthy()
    const exemplos = within(main.getByRole('region', { name: 'Exemplos fictícios' }))
    expect(exemplos.getAllByText('Exemplo fictício')).toHaveLength(3)
    for (const { titulo: nome, corpo } of fixtureComunidadeDemonstracao.topicos!) {
      expect(exemplos.getByRole('heading', { name: nome })).toBeTruthy()
      expect(exemplos.getByText(corpo)).toBeTruthy()
    }
    // Nenhum perfil/identificador/aceite/conta da fixture é parte da projeção pública.
    for (const perfil of fixtureComunidadeDemonstracao.perfis!) {
      expect(container.textContent).not.toContain(perfil.apelido)
      expect(container.innerHTML).not.toContain(perfil.contaId)
      expect(container.innerHTML).not.toContain(perfil.id)
    }
    expect(main.getByRole('link', { name: 'Participar da comunidade' }).getAttribute('href')).toBe(`${base}app/comunidade`)
    expect(main.getByRole('link', { name: 'Regras da comunidade' }).getAttribute('href')).toBe(`${base}regras-da-comunidade`)
    expect(within(container.querySelector('footer')!).getByRole('link', { name: 'Regras da comunidade' }).getAttribute('href')).toBe(`${base}regras-da-comunidade`)
    expect(container.querySelector('form, textarea')).toBeNull()
    expect(main.queryByRole('textbox')).toBeNull()
    expect(main.queryByRole('button')).toBeNull()
    expect(obterCliente).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('sem banco, a introdução também permanece somente leitura', async () => {
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    const { container } = abrirIntroducao('/')
    await screen.findByRole('heading', { level: 1, name: 'Conheça a comunidade' })
    expect(container.querySelector('form, textarea')).toBeNull()
    expect(obterCliente).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })

  it('em Pages, participar leva ao login com volta e regras abre no mesmo roteador', async () => {
    const base = '/AppMaternidade/previa/'
    vi.stubEnv('BASE_URL', base)
    const { roteador } = abrirIntroducao(base)
    await screen.findByRole('heading', { name: 'Conheça a comunidade' })
    const principal = () => within(screen.getByRole('main'))
    expect(fireEvent.click(principal().getByRole('link', { name: 'Regras da comunidade' }), { detail: 1 })).toBe(false)
    await screen.findByRole('heading', { level: 1, name: 'Regras da comunidade' })
    expect(roteador.state.location.pathname).toBe(`${base}regras-da-comunidade`)
    await act(async () => { await roteador.navigate(-1) })
    const titulo = await screen.findByRole('heading', { name: 'Conheça a comunidade' })
    await waitFor(() => expect(document.activeElement).toBe(titulo))
    expect(fireEvent.click(principal().getByRole('link', { name: 'Participar da comunidade' }))).toBe(false)
    await waitFor(() => expect(roteador.state.location.pathname).toBe(`${base}entrar`))
    expect(roteador.state.location.search).toBe('?volta=%2Fapp%2Fcomunidade')
    expect(obterCliente).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })

  it.each([
    { base: '/', banco: false, y: 710, restaurada: true },
    { base: '/AppMaternidade/previa/', banco: true, y: 1050, restaurada: false },
  ])('Enter em Regras e Voltar em $base devolvem foco a um link visível', async ({ base, banco, y, restaurada }) => {
    vi.stubEnv('BASE_URL', base)
    if (!banco) vi.stubEnv('VITE_SUPABASE_URL', '')
    const { roteador } = abrirIntroducao(base)
    await screen.findByRole('heading', { name: 'Conheça a comunidade' })
    vi.stubGlobal('scrollY', 1217)
    const medir = vi.spyOn(HTMLAnchorElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, y, 172, 44))
    const trazerParaVista = vi.fn(() => medir.mockReturnValue(new DOMRect(20, 710, 172, 44)))
    Object.defineProperty(HTMLAnchorElement.prototype, 'scrollIntoView', { configurable: true, value: trazerParaVista })
    try {
      entrarNasRegrasPeloTeclado()
      await screen.findByRole('heading', { level: 1, name: 'Regras da comunidade' })
      expect(roteador.state.location.pathname).toBe(`${base}regras-da-comunidade`)
      vi.mocked(window.scrollTo).mockClear()
      if (!restaurada) vi.stubGlobal('scrollY', 0)
      await act(async () => { await roteador.navigate(-1) })
      await screen.findByRole('heading', { name: 'Conheça a comunidade' })
      const link = linkDasRegras()
      await waitFor(() => {
        expect(document.activeElement).toBe(link)
        expect(link.getBoundingClientRect().top).toBeGreaterThanOrEqual(0)
        expect(link.getBoundingClientRect().bottom).toBeLessThanOrEqual(window.innerHeight)
      })
      expect(window.scrollTo).toHaveBeenCalledWith(0, 0) // Rolagem da casca compartilhada.
      if (restaurada) expect(window.scrollTo).toHaveBeenCalledTimes(1)
      else expect(window.scrollTo).toHaveBeenLastCalledWith({ left: 0, top: 1217, behavior: 'instant' })
      expect(trazerParaVista).toHaveBeenCalledTimes(y > window.innerHeight ? 1 : 0)
    } finally {
      Reflect.deleteProperty(HTMLAnchorElement.prototype, 'scrollIntoView')
    }
  })

  it('mantém o foco normal na primeira visita e em Voltar vindo de outra página', async () => {
    const { roteador } = abrirIntroducao('/')
    const titulo = await screen.findByRole('heading', { name: 'Conheça a comunidade' })
    expect(document.activeElement).not.toBe(titulo)
    expect(document.activeElement).not.toBe(linkDasRegras())
    entrarNasRegrasPeloTeclado()
    await screen.findByRole('heading', { level: 1, name: 'Regras da comunidade' })
    await act(async () => { await roteador.navigate('/privacidade') })
    await screen.findByRole('heading', { level: 1, name: 'Privacidade' })
    await act(async () => { await roteador.navigate(-2) })
    const retorno = await screen.findByRole('heading', { name: 'Conheça a comunidade' })
    await waitFor(() => expect(document.activeElement).toBe(retorno))
  })

  it('em Pages, participar preserva a sessão em memória e abre a Comunidade', async () => {
    const base = '/AppMaternidade/previa/'
    vi.stubEnv('BASE_URL', base)
    vi.stubEnv('VITE_SUPABASE_URL', '')
    vi.stubEnv('VITE_SUPABASE_ANON_KEY', '')
    const { roteador } = abrirIntroducao(base, 'juliana')
    const sair = await screen.findByRole('button', { name: 'Sair' })
    fireEvent.click(screen.getByRole('link', { name: 'Participar da comunidade' }))
    await waitFor(() => expect(roteador.state.location.pathname).toBe(`${base}app/comunidade`))
    expect(await screen.findByRole('link', { name: 'Meu perfil público' })).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Sair' })).toBe(sair)
    expect(obterCliente).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })

  it.each([
    '/app/comunidade', '/app/comunidade/sono',
    '/app/comunidade/topico/47000000-0000-4000-8000-000000000021',
    '/app/comunidade/entrar', '/app/comunidade/perfil', '/app/comunidade/denuncias',
    '/app/comunidade/sono/novo',
    '/app/comunidade/topico/47000000-0000-4000-8000-000000000021/editar',
  ])('com banco, %s continua exigindo sessão antes de obter cliente', async (caminho) => {
    const { roteador } = renderizarComDados(caminho, { sessao: null })
    await waitFor(() => expect(roteador.state.location.pathname).toBe('/entrar'))
    expect(roteador.state.location.search).toBe(`?volta=${encodeURIComponent(caminho)}`)
    expect(screen.queryByText('Sonecas curtas de manhã')).toBeNull()
    expect(obterCliente).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
  })
})
