// @vitest-environment jsdom
import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { FASES, IDEIAS } from '../../conteudo/desenvolvimento/itens.ts'
import { ROTULOS_FONTES } from '../../conteudo/desenvolvimento/pagina.ts'
import { Fases } from './Fases.tsx'
import '../../teste/setup.ts'

describe('foco no histórico das fases', () => {
  const cedo = 'desenv-ideias-2-4m'
  const tarde = 'desenv-ideias-8-10m'
  const rota = '/desenvolvimento/'
  const urlInicial = window.location.href
  const estadoInicial: unknown = window.history.state

  afterEach(() => window.history.replaceState(estadoInicial, '', urlInicial))

  function preparar() {
    window.history.replaceState(null, '', `${rota}#${cedo}`)
    const navegacao = Object.assign(new EventTarget(), { currentEntry: { sameDocument: true } })
    vi.stubGlobal('navigation', navegacao)
    const { container } = render(<Fases />)
    function alvo(id: string): HTMLElement {
      return container.querySelector<HTMLElement>(`#${id}`)!
    }
    const fonte = (id: string) => within(alvo(id)).getAllByRole('link')[0]
    const mudarEntrada = (id: string, { tipo = 'traverse', mesmaPagina = true, de = window.location.href } = {}) => {
      window.history.replaceState(null, '', `${rota}#${id}`)
      navegacao.currentEntry.sameDocument = mesmaPagina
      navegacao.dispatchEvent(Object.assign(new Event('currententrychange'), {
        navigationType: tipo,
        from: { url: de, sameDocument: true },
      }))
      fireEvent(window, new HashChangeEvent('hashchange'))
    }
    return { alvo, fonte, mudarEntrada }
  }

  it('restaura o foco ao avançar e ao voltar depois de entrar nas fontes', () => {
    const { alvo, fonte, mudarEntrada } = preparar()
    alvo(cedo).focus()
    mudarEntrada(tarde)
    expect.soft(document.activeElement).toBe(alvo(tarde))

    // O navegador dá foco à primeira fonte com Tab; o replay em Chrome verifica esse passo real.
    fonte(tarde).focus()
    mudarEntrada(cedo)
    expect.soft(document.activeElement).toBe(alvo(cedo))
    const indice = screen.getByRole('navigation', { name: IDEIAS.rotuloSeletor })
    expect(within(indice).getByRole('link', { current: 'location' }).getAttribute('href')).toBe(`#${cedo}`)
  })

  it('não tira o foco de uma fonte já restaurada na fase de destino', () => {
    const { fonte, mudarEntrada } = preparar()
    const fonteRestaurada = fonte(tarde)
    fonteRestaurada.focus()
    mudarEntrada(tarde)
    expect(document.activeElement).toBe(fonteRestaurada)
  })

  it.each([
    ['uma nova âncora nativa', tarde, { tipo: 'push' }],
    ['outra rota', tarde, { de: new URL(`/app/desenvolvimento#${cedo}`, urlInicial).href }],
    ['outro documento', tarde, { mesmaPagina: false }],
    ['uma âncora fora das fases', 'tummy-time', {}],
    ['uma fase inexistente', 'desenv-ideias-inexistente', {}],
    ['um hash vazio', '', {}],
  ] as const)('não toma o foco para %s', (_caso, id, opcoes) => {
    const { alvo, mudarEntrada } = preparar()
    alvo(cedo).focus()
    mudarEntrada(id, opcoes)
    expect(document.activeElement).toBe(alvo(cedo))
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
