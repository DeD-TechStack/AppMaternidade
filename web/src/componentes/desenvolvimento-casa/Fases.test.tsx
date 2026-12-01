// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FASES, IDEIAS } from '../../conteudo/desenvolvimento/itens.ts'
import { ROTULOS_FONTES } from '../../conteudo/desenvolvimento/pagina.ts'
import { Fases } from './Fases.tsx'
import '../../teste/setup.ts'

describe('foco no histórico das fases', () => {
  const origem = FASES[1].id
  const destino = FASES[4].id
  const rota = '/desenvolvimento/'
  const urlInicial = window.location.href
  const estadoInicial: unknown = window.history.state

  afterEach(() => window.history.replaceState(estadoInicial, '', urlInicial))

  function preparar() {
    window.history.replaceState(null, '', `${rota}#${origem}`)
    const urlAnterior = window.location.href
    const navegacao = Object.assign(new EventTarget(), {
      currentEntry: { index: 2, sameDocument: true },
    })
    vi.stubGlobal('navigation', navegacao)
    render(<Fases />)
    const faseAnterior = document.getElementById(origem)!
    faseAnterior.focus()

    const navegar = (
      hash: string,
      { tipo = 'traverse', indiceAnterior = 1, de = urlAnterior, mesmaPagina = true } = {},
    ) => {
      window.history.replaceState(null, '', `${rota}#${hash}`)
      navegacao.currentEntry.sameDocument = mesmaPagina
      navegacao.dispatchEvent(Object.assign(new Event('currententrychange'), {
        navigationType: tipo,
        from: { url: de, index: indiceAnterior, sameDocument: true },
      }))
      fireEvent(window, new HashChangeEvent('hashchange'))
    }

    return { faseAnterior, navegar }
  }

  it('ao avançar no mesmo documento, põe o foco na fase restaurada', () => {
    const { navegar } = preparar()
    navegar(destino)

    expect(document.activeElement?.id).toBe(destino)
    const indice = screen.getByRole('navigation', { name: IDEIAS.rotuloSeletor })
    expect(within(indice).getByRole('link', { current: 'location' }).getAttribute('href')).toBe(`#${destino}`)
  })

  it.each([
    ['um link direto', destino, { tipo: 'push' }],
    ['Voltar', destino, { indiceAnterior: 3 }],
    ['outra rota', destino, { de: new URL(`/app/desenvolvimento#${origem}`, urlInicial).href }],
    ['outro documento', destino, { mesmaPagina: false }],
    ['uma fase inexistente', 'desenv-ideias-inexistente', {}],
    ['uma âncora que não é de fase', 'tummy-time', {}],
    ['um hash vazio', '', {}],
  ] as const)('não toma o foco para %s', (_caso, hash, opcoes) => {
    const { faseAnterior, navegar } = preparar()
    navegar(hash, opcoes)

    expect(document.activeElement).toBe(faseAnterior)
  })
})

describe('índice nativo das fases', () => {
  it('oferece um link visível por fase, na ordem, para cada ID existente e único', () => {
    const { container } = render(<Fases />)
    const indice = screen.getByRole('navigation', { name: IDEIAS.rotuloSeletor })
    expect(within(indice).getByText(IDEIAS.rotuloSeletor)).toBeTruthy()
    const links = within(indice).getAllByRole('link')
    expect(links.map((link) => link.textContent)).toEqual(FASES.map((fase) => fase.titulo))
    for (const [i, fase] of FASES.entries()) {
      expect(links[i].getAttribute('href')).toBe(`#${fase.id}`)
      expect(links[i].tagName).toBe('A')
      expect(links[i].tabIndex).toBe(0)
      const destinos = container.querySelectorAll(`[id="${fase.id}"]`)
      expect(destinos).toHaveLength(1)
      expect(within(destinos[0] as HTMLElement).getByRole('heading', { level: 3 }).textContent).toBe(fase.titulo)
    }
    const lista = container.querySelector('[data-fases]')!
    expect(indice.compareDocumentPosition(lista) & Node.DOCUMENT_POSITION_FOLLOWING).not.toBe(0)
  })

  it('marca o estado selecionado visível na navegação de fases ao clicar em outra fase', () => {
    const { container } = render(<Fases />)
    const indice = screen.getByRole('navigation', { name: IDEIAS.rotuloSeletor })
    const links = within(indice).getAllByRole('link')

    expect(links[0].getAttribute('aria-current')).toBe('location')
    expect(links[0].hasAttribute('data-fase-ativa')).toBe(true)
    expect(links[2].getAttribute('aria-current')).toBeNull()

    fireEvent.click(links[2])

    expect(links[0].getAttribute('aria-current')).toBeNull()
    expect(links[2].getAttribute('aria-current')).toBe('location')
    expect(links[2].hasAttribute('data-fase-ativa')).toBe(true)
    const faseAlvo = container.querySelector<HTMLElement>(`#${FASES[2].id}`)!
    expect(faseAlvo.hasAttribute('data-fase-selecionada')).toBe(true)
    expect(faseAlvo.getAttribute('tabindex')).toBe('-1')
    expect(container.querySelectorAll('.dc-fases > li[tabindex="-1"]')).toHaveLength(FASES.length)
  })

  it('preserva uma lista aberta com janela etária, itens, fontes e datas originais na mesma ordem', () => {
    const { container } = render(<Fases />)
    const listas = container.querySelectorAll('[data-fases]')
    expect(listas).toHaveLength(1)
    const fases = [...listas[0].children] as HTMLElement[]
    expect(fases.map((fase) => fase.id)).toEqual(FASES.map((fase) => fase.id))
    for (const [i, fase] of fases.entries()) {
      expect(within(fase).getByText(FASES[i].faixa)).toBeTruthy()
      expect(within(fase).getByRole('heading', { level: 3, name: FASES[i].titulo })).toBeTruthy()
      expect([...fase.querySelectorAll('.dc-itens > li')].map((item) => item.textContent)).toEqual(FASES[i].itens)
      expect(
        within(fase)
          .getAllByRole('link')
          .map((link) => ({
            nome: link.textContent,
            url: link.getAttribute('href'),
          })),
      ).toEqual(FASES[i].fontes.map(({ nome, url }) => ({ nome, url })))
      expect(within(fase).getByText(`${ROTULOS_FONTES.consultadas} ${FASES[i].consultadoEm}`)).toBeTruthy()
    }
    expect(container.querySelector('[hidden], [inert], [aria-hidden="true"], [role="tab"], [role="tablist"], select, details')).toBeNull()
  })
})
