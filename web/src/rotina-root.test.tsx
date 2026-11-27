import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { ProvedorDadosConta } from './componentes/conta/sessao.tsx'
import { ProvedorDadosRotina } from './componentes/rotina/dadosRotina.tsx'
import { COMUM, ENTRAR } from './conteudo/conta.ts'
import { CHAMADA } from './conteudo/textos.ts'
import { SENHA_DEMONSTRACAO } from './dados/conta.demonstracao.ts'
import { criarRotasDoSite } from './rotas.tsx'
import { PESSOAS } from './teste/renderizarComDados.tsx'
import { criarMundoDeTeste } from './teste/rotina.fixture.ts'

const base = '/AppMaternidade'

describe('Rotina na raiz do Pages', () => {
  it('mantém o Início e a volta do 404 no subcaminho', async () => {
    const router = createMemoryRouter(criarRotasDoSite(), { basename: base, initialEntries: [base + '/rota-inexistente'] })
    render(<RouterProvider router={router} />)
    const voltar = screen.getByRole('link', { name: 'Voltar ao início' })
    expect(voltar.getAttribute('href')).toBe(base)
    fireEvent.click(voltar)
    expect((await screen.findByRole('link', { name: CHAMADA.link })).getAttribute('href')).toBe(base + '/app/hoje')
  })

  it('redireciona uma visita anônima e volta à Rotina após entrar em memória', async () => {
    const mundo = criarMundoDeTeste()
    await mundo.conta.sair()
    const destino = '/app/hoje?origem=teste'
    const router = createMemoryRouter(criarRotasDoSite(), { basename: base, initialEntries: [base + destino] })
    render(
      <ProvedorDadosConta dados={mundo.conta}>
        <ProvedorDadosRotina dados={mundo.rotina}>
          <RouterProvider router={router} />
        </ProvedorDadosRotina>
      </ProvedorDadosConta>,
    )
    await waitFor(() => expect(router.state.location.pathname).toBe(base + '/entrar'))
    expect(new URLSearchParams(router.state.location.search).get('volta')).toBe(destino)
    expect(screen.queryByRole('heading', { name: 'Hoje' })).toBeNull()
    fireEvent.change(await screen.findByLabelText(`${COMUM.rotuloEmail} ${COMUM.obrigatorio}`), {
      target: { value: PESSOAS.juliana.email },
    })
    fireEvent.change(screen.getByLabelText(`${COMUM.rotuloSenha} ${COMUM.obrigatorio}`), {
      target: { value: SENHA_DEMONSTRACAO },
    })
    fireEvent.click(screen.getByRole('button', { name: ENTRAR.botao }))
    expect(await screen.findByRole('heading', { name: 'Hoje' })).toBeTruthy()
    expect(router.state.location.pathname + router.state.location.search).toBe(base + destino)
    expect(screen.getByRole('link', { name: 'Conta' }).getAttribute('href')).toBe(base + '/app/conta')
  })

  it('espera a sessão na partida e mantém Privacidade pública depois de sair', async () => {
    const mundo = criarMundoDeTeste()
    const sessao = await mundo.conta.sessaoAtual()
    let resolverSessao!: (valor: typeof sessao) => void
    const pendente = new Promise<typeof sessao>((resolve) => {
      resolverSessao = resolve
    })
    const lerSessao = vi.spyOn(mundo.conta, 'sessaoAtual').mockReturnValueOnce(pendente)
    const router = createMemoryRouter(criarRotasDoSite(), { basename: base, initialEntries: [base + '/app/conta'] })
    render(<ProvedorDadosConta dados={mundo.conta}><RouterProvider router={router} /></ProvedorDadosConta>)

    await waitFor(() => expect(lerSessao).toHaveBeenCalled())
    expect(screen.getByRole('main', { busy: true })).toBeTruthy()
    expect(screen.queryByRole('button', { name: ENTRAR.botao })).toBeNull()
    expect(screen.queryByRole('link', { name: 'Conta' })).toBeNull()
    expect(router.state.location.pathname).toBe(base + '/app/conta')

    await act(async () => resolverSessao(sessao))
    fireEvent.click(await screen.findByRole('button', { name: 'Sair' }))
    await waitFor(() => expect(router.state.location.pathname).toBe(base + '/entrar'))
    expect(router.state.location.state).toEqual({ mensagem: 'saiu' })
    expect(screen.queryByRole('link', { name: 'Conta' })).toBeNull()

    await act(() => router.navigate('/privacidade'))
    expect((await screen.findByRole('heading', { level: 1, name: 'Privacidade' })).textContent).toBe('Privacidade')
    expect(router.state.location.pathname).toBe(base + '/privacidade')
  })
})
