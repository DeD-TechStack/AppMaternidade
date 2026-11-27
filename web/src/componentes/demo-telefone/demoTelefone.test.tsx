import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { rodarAxe } from '../../teste/axe.ts'
import { aguardarCarga, renderizarRota } from '../../teste/renderizarRota.tsx'
import { TelefoneDemo, type FluxoDemoTelefone } from './TelefoneDemo.tsx'

// Testes de comportamento, teclado, `inert` na faixa presa, movimento reduzido e acessibilidade dos 4 fluxos.

const MATCHMEDIA_ORIGINAL = window.matchMedia
const CSS_ORIGINAL = globalThis.CSS

function montarFluxo(fluxo: FluxoDemoTelefone) {
  const roteador = createMemoryRouter(
    [{ path: '/', element: <TelefoneDemo fluxo={fluxo} /> }],
    { initialEntries: ['/'] },
  )
  return render(<RouterProvider router={roteador} />)
}

beforeEach(() => {
  localStorage.clear()
  sessionStorage.clear()
  vi.stubGlobal('scrollTo', vi.fn())
})

afterEach(() => {
  vi.unstubAllGlobals()
  Object.defineProperty(window, 'matchMedia', { configurable: true, writable: true, value: MATCHMEDIA_ORIGINAL })
  Object.defineProperty(globalThis, 'CSS', { configurable: true, writable: true, value: CSS_ORIGINAL })
  document.documentElement.removeAttribute('data-tema')
})

describe('fluxos interativos da demo no telefone', () => {
  it('fluxo 1 (Histórico): registra fralda pela barra rápida, aparece no topo com autor e hora, desfaz e reinicia', async () => {
    montarFluxo('historico')
    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Histórico' }))
    const painel = await screen.findByRole('group', { name: 'Tela interativa do Histórico' })

    const lista = await waitFor(() => {
      const ul = painel.querySelector('[data-dt-lista-historico]')
      expect(ul).not.toBeNull()
      expect(ul!.querySelectorAll('li').length).toBe(11)
      return ul!
    })
    // Primeiro item inicial: 17:30 Fralda, Xixi por Ícaro.
    expect(lista.querySelector('li')!.textContent).toContain('17:30')
    expect(lista.querySelector('li')!.textContent).toContain('por Ícaro')

    // Registra uma fralda Cocô pela barra rápida real.
    fireEvent.click(within(painel).getByRole('button', { name: /Registrar fralda de Heloísa/i }))
    fireEvent.click(within(painel).getByRole('button', { name: 'Cocô' }))

    await waitFor(() => {
      const itens = painel.querySelectorAll('[data-dt-lista-historico] li')
      expect(itens).toHaveLength(12)
      expect(itens[0].textContent).toContain('17:36')
      expect(itens[0].textContent).toContain('Cocô')
      expect(itens[0].textContent).toContain('por Ícaro')
    })

    // Registra uma mamada também e vê aparecer no topo.
    fireEvent.click(within(painel).getByRole('button', { name: /Iniciar mamada de Heloísa/i }))
    await waitFor(() => {
      const itens = painel.querySelectorAll('[data-dt-lista-historico] li')
      expect(itens).toHaveLength(13)
      expect(itens[0].textContent).toContain('17:37')
      expect(itens[0].textContent).toContain('Mamada')
      expect(itens[0].textContent).toContain('por Ícaro')
    })

    // Desfazer tira o último registro.
    fireEvent.click(within(painel).getByRole('button', { name: 'Desfazer' }))
    await waitFor(() => {
      expect(painel.querySelectorAll('[data-dt-lista-historico] li')).toHaveLength(12)
    })

    // Reiniciar volta exatamente à semente de 11 registros.
    fireEvent.click(within(painel).getByRole('button', { name: /Reiniciar/ }))
    await waitFor(() => {
      expect(painel.querySelectorAll('[data-dt-lista-historico] li')).toHaveLength(11)
    })
  })

  it('fluxo 2 (Hoje à noite): mantém madrugada local sem tocar no html, encerra sono e atualiza o total do dia, e inicia novo sono', async () => {
    montarFluxo('hoje')
    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Hoje à noite' }))
    const painel = await screen.findByRole('group', { name: 'Tela interativa de Hoje à noite' })

    expect(painel.getAttribute('data-tema-local')).toBe('madrugada')
    expect(document.documentElement.hasAttribute('data-tema')).toBe(false)

    // Sono inicial das 20:30 (1:12:02) em andamento e total concluído inicial = 6 h 35.
    await within(painel).findByText(/Início às 20:30/)
    const lerSonoTotal = () => {
      const resumo = painel.querySelector('[data-resumo]')!
      const itens = [...resumo.querySelectorAll('li')]
      const celulaSono = itens.find((li) => li.textContent?.includes('Sono concluído'))
      return celulaSono?.querySelector('[data-numero-do-dia]')?.textContent?.trim()
    }
    expect(lerSonoTotal()).toBe('6 h 35')

    // Encerra o sono das 20:30 -> total sobe em 1 h 12 (para 7 h 47) e cartão fica sem sessão.
    fireEvent.click(within(painel).getByRole('button', { name: 'Encerrar' }))
    await within(painel).findByText('Nenhuma sessão em andamento.')
    await waitFor(() => expect(lerSonoTotal()).toBe('7 h 47'))

    // Inicia novo sono pela barra rápida e encerra novamente -> total aumenta mais 15 min (para 8 h 02).
    fireEvent.click(within(painel).getByRole('button', { name: /Iniciar sono de Heloísa/i }))
    await within(painel).findByRole('button', { name: 'Encerrar' })
    fireEvent.click(within(painel).getByRole('button', { name: 'Encerrar' }))
    await waitFor(() => expect(lerSonoTotal()).toBe('8 h 02'))
    expect(painel.getAttribute('data-tema-local')).toBe('madrugada')
    expect(document.documentElement.hasAttribute('data-tema')).toBe(false)
  })

  it('fluxo 3 (Cuidado compartilhado): alterna entre Juliana e Ícaro e atualiza membros e "Desde o seu último registro"', async () => {
    montarFluxo('familia')
    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Cuidado compartilhado' }))
    const painel = await screen.findByRole('group', { name: 'Tela interativa de Cuidado compartilhado' })

    // Começa em Juliana (Responsável): vê registros de Ícaro desde 16:20.
    await waitFor(() => expect(painel.querySelector('[data-dt-papel-ativo]')?.textContent).toMatch(/responsável/i))
    await within(painel).findByText(/Desde o seu último registro, às 16:20/i)
    expect(within(painel).getAllByText(/por Ícaro/i).length).toBeGreaterThanOrEqual(1)

    // Troca para Ícaro (Cuidador): linha muda para 18:05 e "Nada novo".
    fireEvent.click(within(painel).getByRole('button', { name: 'Ícaro' }))
    await waitFor(() => expect(painel.querySelector('[data-dt-papel-ativo]')?.textContent).toMatch(/cuidador/i))
    await within(painel).findByText(/Desde o seu último registro, às 18:05/i)
    await within(painel).findByText(/Nada novo desde o seu último registro\./i)

    // Anota uma fralda como Ícaro e volta para Juliana -> novo registro aparece para Juliana.
    fireEvent.click(within(painel).getByRole('button', { name: /Anotar fralda como Ícaro/i }))
    await within(painel).findByText(/Fralda anotada por Ícaro/i)
    fireEvent.click(within(painel).getByRole('button', { name: 'Juliana' }))
    await within(painel).findByText(/Desde o seu último registro, às 16:20/i)
    expect(within(painel).getAllByText(/Fralda, Xixi/i).length).toBeGreaterThanOrEqual(2)
  })

  it('fluxo 4 (Notas): abre o formulário real FormularioNota, salva uma nota curta e ela entra no topo da lista', async () => {
    montarFluxo('notas')
    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Notas' }))
    const painel = await screen.findByRole('group', { name: 'Tela interativa de Notas' })

    await within(painel).findByText('Pomada só à noite.')
    await within(painel).findByText('Fraldas P no armário de cima.')

    fireEvent.click(within(painel).getByRole('button', { name: /Nova nota/i }))
    const campo = await within(painel).findByRole('textbox')
    fireEvent.change(campo, { target: { value: 'Pediatra na sexta às 10h.' } })
    fireEvent.click(within(painel).getByRole('button', { name: 'Salvar' }))

    await waitFor(() => {
      const itens = painel.querySelectorAll('[data-dt-lista-notas] li')
      expect(itens).toHaveLength(3)
      expect(itens[0].textContent).toContain('Pediatra na sexta às 10h.')
    })
  })
})

describe('teclado, inert fora da tela, movimento reduzido e acessibilidade', () => {
  it('entra pelo botão Experimentar, fecha por Escape e devolve o foco ao botão', async () => {
    montarFluxo('notas')
    const gatilho = screen.getByRole('button', { name: 'Experimentar Notas' })
    fireEvent.click(gatilho)
    const painel = await screen.findByRole('group', { name: 'Tela interativa de Notas' })

    // Foco entra no controle de sair; Escape devolve à captura estática e foca Experimentar.
    const sair = within(painel).getByRole('button', { name: /Voltar à imagem/i })
    expect(document.activeElement).toBe(sair)

    fireEvent.keyDown(painel, { key: 'Escape' })
    const gatilhoDeVolta = await screen.findByRole('button', { name: 'Experimentar Notas' })
    expect(document.activeElement).toBe(gatilhoDeVolta)
  })

  it('na faixa presa em 1440 (.co-fita), telefone fora da viewport horizontal fica inert e volta ao ficar visível', async () => {
    Object.defineProperty(globalThis, 'CSS', {
      configurable: true,
      writable: true,
      value: { supports: () => true },
    })
    Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: 1440 })
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: () => ({
        matches: true,
        media: '',
        onchange: null,
        addEventListener: () => undefined,
        removeEventListener: () => undefined,
        addListener: () => undefined,
        removeListener: () => undefined,
        dispatchEvent: () => false,
      }),
    })

    let esquerda = 1520
    const { container } = render(
      <div className="co-fita">
        <TelefoneDemo fluxo="historico" className="co-p2-fone" />
      </div>,
    )
    const envoltoria = container.querySelector<HTMLElement>('.dt-envoltoria')!
    vi.spyOn(envoltoria, 'getBoundingClientRect').mockImplementation(
      () => ({ left: esquerda, right: esquerda + 300, top: 100, bottom: 700, width: 300, height: 600, x: esquerda, y: 100, toJSON: () => ({}) }),
    )

    // Fora da tela à direita -> inert ligado.
    await act(async () => {
      window.dispatchEvent(new Event('resize'))
      await new Promise((r) => setTimeout(r, 30))
    })
    expect(container.querySelector('.dt-barra-gatilho')?.hasAttribute('inert')).toBe(true)

    // Rola para dentro da tela -> inert removido.
    esquerda = 1040
    await act(async () => {
      window.dispatchEvent(new Event('scroll'))
      await new Promise((r) => setTimeout(r, 30))
    })
    expect(container.querySelector('.dt-barra-gatilho')?.hasAttribute('inert')).toBe(false)
  })

  it('dentro da Início, abrir uma demo não cria segundo <main> nem segundo <h1> e passa no axe-core', async () => {
    renderizarRota('/', { sessao: null })
    await aguardarCarga()

    fireEvent.click(screen.getByRole('button', { name: 'Experimentar Histórico' }))
    const painel = await screen.findByRole('group', { name: 'Tela interativa do Histórico' })
    await waitFor(() => expect(painel.querySelectorAll('[data-dt-lista-historico] li').length).toBeGreaterThan(0))

    expect(document.querySelectorAll('main')).toHaveLength(1)
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    const resultados = await rodarAxe(painel)
    expect(resultados.violations).toEqual([])
  })

  it('movimento reduzido desliga transições no CSS da demo e mantém o fluxo empilhado acessível', () => {
    const css = readFileSync(join(process.cwd(), 'src', 'componentes', 'demo-telefone', 'demoTelefone.css'), 'utf8')
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\)/)
    expect(css).toMatch(/overscroll-behavior-y:\s*auto/)
  })
})
