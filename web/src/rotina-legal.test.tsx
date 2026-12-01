import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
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
    ['/exclusao-de-conta', 'Exclusão de conta'],
    ['/regras-da-comunidade', 'Regras da comunidade'],
    ['/contato', 'Contato'],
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
    ['/termos', 'O que é o AppMaternidade', 'secao-o-que-e-o-appmaternidade'],
    ['/privacidade', 'Que dados o site vai guardar', 'secao-que-dados-o-site-vai-guardar'],
  ])('mantém o foco do fragmento e do índice em %s', async (caminho, titulo, fragmento) => {
    const router = rota(`${caminho}#${fragmento}`)
    render(<RouterProvider router={router} />)
    const secao = await screen.findByRole('heading', { level: 2, name: titulo })
    await waitFor(() => expect(document.activeElement).toBe(secao))

    const indice = screen.getByRole('navigation', { name: 'Nesta página' })
    const link = within(indice).getByRole('link', { name: titulo })
    expect(link.getAttribute('href')).toBe(`#${fragmento}`)
    expect(router.state.location.pathname).toBe(basename + caminho)
    expect(router.state.location.hash).toBe(`#${fragmento}`)
    link.focus()
    fireEvent.click(link)
    expect(document.activeElement).toBe(secao)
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

  it.each([
    ['/termos', 'Termos de uso', 'O que é o AppMaternidade', 'secao-o-que-e-o-appmaternidade', '/contato', 'Contato'],
    ['/termos', 'Termos de uso', 'O que é o AppMaternidade', 'secao-o-que-e-o-appmaternidade', '/exclusao-de-conta', 'Exclusão de conta'],
    ['/termos', 'Termos de uso', 'O que é o AppMaternidade', 'secao-o-que-e-o-appmaternidade', '/regras-da-comunidade', 'Regras da comunidade'],
    ['/privacidade', 'Privacidade', 'Que dados o site vai guardar', 'secao-que-dados-o-site-vai-guardar', '/contato', 'Contato'],
    ['/privacidade', 'Privacidade', 'Que dados o site vai guardar', 'secao-que-dados-o-site-vai-guardar', '/exclusao-de-conta', 'Exclusão de conta'],
  ])('segue link e volta com foco de %s (%s), seção %s #%s, para %s (%s)', async (
    origem, tituloOrigem, tituloSecao, fragmento, destino, tituloDestino,
  ) => {
    const router = rota(`${origem}#${fragmento}`)
    render(<RouterProvider router={router} />)
    await screen.findByRole('heading', { level: 1, name: tituloOrigem })
    const links = within(screen.getByRole('main')).getAllByRole('link', { name: tituloDestino })
      .filter((link) => !link.getAttribute('href')?.startsWith('#'))
    expect(links).toHaveLength(1)
    const [link] = links
    expect(link.getAttribute('href')).toBe(basename + destino)
    fireEvent.click(link)

    const chegada = await screen.findByRole('heading', { level: 1, name: tituloDestino })
    expect(router.state.location.pathname).toBe(basename + destino)
    await waitFor(() => expect(document.activeElement).toBe(chegada))

    await act(() => router.navigate(-1))
    expect((await screen.findByRole('heading', { level: 1, name: tituloOrigem })).textContent).toBe(tituloOrigem)
    expect(router.state.location.pathname + router.state.location.hash).toBe(`${basename}${origem}#${fragmento}`)
    const secao = await screen.findByRole('heading', { level: 2, name: tituloSecao })
    await waitFor(() => expect(document.activeElement).toBe(secao))
  })

  it('mantém Contato fictício e segue a ajuda em Regras antes de voltar', async () => {
    const router = rota('/contato')
    render(<RouterProvider router={router} />)
    const acao = await screen.findByRole('button', { name: 'Escrever para nós' })
    const aviso = screen.getByText('E-mail fictício.')
    expect(aviso.closest('[hidden], [aria-hidden="true"]')).toBeNull()
    expect(getComputedStyle(aviso).display).not.toBe('none')
    expect(getComputedStyle(aviso).visibility).not.toBe('hidden')
    expect(acao.getAttribute('aria-describedby')).toBe(aviso.id)
    expect(acao.getAttribute('aria-disabled')).toBe('true')
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull()
    const local = router.state.location
    expect(fireEvent.click(acao)).toBe(false)
    expect(router.state.location).toBe(local)

    const regras = screen.getByRole('link', { name: 'Regras da comunidade' })
    expect(regras.getAttribute('href')).toBe(basename + '/regras-da-comunidade#secao-ajuda-agora')
    fireEvent.click(regras)
    const ajuda = await screen.findByRole('heading', { level: 2, name: 'Se você precisa de ajuda agora' })
    await waitFor(() => expect(document.activeElement).toBe(ajuda))
    expect(router.state.location.pathname + router.state.location.hash).toBe(basename + '/regras-da-comunidade#secao-ajuda-agora')

    await act(() => router.navigate(-1))
    expect(await screen.findByRole('heading', { level: 1, name: 'Contato' })).toBeTruthy()
    expect(router.state.location.pathname).toBe(basename + '/contato')
  })
})
