import { fireEvent, render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { ProvedorDadosConta } from './componentes/conta/sessao.tsx'
import { CONTA } from './conteudo/conta.ts'
import { criarRotasDoSite } from './rotas.tsx'
import { criarMundoDeTeste } from './teste/rotina.fixture.ts'

const basename = '/AppMaternidade'

function rota(caminho: string) {
  return createMemoryRouter(criarRotasDoSite(), { basename, initialEntries: [basename + caminho] })
}

describe('Leitura legal na raiz do Pages', () => {
  it.each([
    ['/termos', 'Termos de uso'],
    ['/privacidade', 'Privacidade'],
  ])('abre %s diretamente e em uma nova carga', async (caminho, titulo) => {
    const primeira = rota(caminho)
    const vista = render(<RouterProvider router={primeira} />)
    expect((await screen.findByRole('heading', { level: 1, name: titulo })).textContent).toBe(titulo)
    expect(primeira.state.location.pathname).toBe(basename + caminho)
    vista.unmount()
    primeira.dispose()

    const recarga = rota(caminho)
    render(<RouterProvider router={recarga} />)
    expect((await screen.findByRole('heading', { level: 1, name: titulo })).textContent).toBe(titulo)
  })

  it.each([
    ['Termos de uso', '/termos', 'Termos de uso'],
    ['Política de privacidade', '/privacidade', 'Privacidade'],
  ])('segue o link de cadastro %s no subcaminho', async (rotulo, caminho, titulo) => {
    const dados = criarMundoDeTeste().conta
    await dados.sair()
    const router = rota('/criar-conta?volta=%2Fapp%2Fhoje')
    render(<ProvedorDadosConta dados={dados}><RouterProvider router={router} /></ProvedorDadosConta>)
    const link = await screen.findByRole('link', { name: rotulo })
    expect(link.getAttribute('href')).toBe(basename + caminho)
    fireEvent.click(link)
    expect((await screen.findByRole('heading', { level: 1, name: titulo })).textContent).toBe(titulo)
    expect(router.state.location.pathname).toBe(basename + caminho)
  })

  it('segue o link de privacidade da Conta logada', async () => {
    const dados = criarMundoDeTeste().conta
    const router = rota('/app/conta')
    render(<ProvedorDadosConta dados={dados}><RouterProvider router={router} /></ProvedorDadosConta>)
    const link = await screen.findByRole('link', { name: CONTA.privacidade.politica })
    expect(link.getAttribute('href')).toBe(basename + '/privacidade')
    fireEvent.click(link)
    expect((await screen.findByRole('heading', { level: 1, name: 'Privacidade' })).textContent).toBe('Privacidade')
    expect(router.state.location.pathname).toBe(basename + '/privacidade')
  })
})
