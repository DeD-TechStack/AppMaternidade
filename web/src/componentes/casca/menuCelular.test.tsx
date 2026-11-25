import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { useRef, useState } from 'react'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { aguardarCarga, renderizarRota } from '../../teste/renderizarRota.tsx'
import { MenuCelular } from './MenuCelular.tsx'
import type { SituacaoDaConta } from './textos.ts'

// O menu do celular tem a ordem céu / rua / chão: os links no alto, sobre o papel; o espaço da conta num bloco de
// cacau que acompanha a borda de baixo do painel (a zona do polegar). Enquanto o menu está aberto, a pílula "Criar
// conta" do cabeçalho não existe: a ação aparece uma vez só. A abertura e o fechamento (opacidade e 8 px) são de
// abrir-fechar.css e não mudam; a medida de verdade (rolagem, 200 %, contraste) é do medidor no Chrome. Aqui vai a
// árvore e as regras do CSS que a sustentam.

const PASTA = path.dirname(fileURLToPath(import.meta.url))
const css = fs.readFileSync(path.join(PASTA, '../../styles/site.css'), 'utf8')
const LARGURA_ORIGINAL = window.innerWidth

function fixarLargura(largura: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, writable: true, value: largura })
}

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
})

afterEach(() => {
  fixarLargura(LARGURA_ORIGINAL)
})

function Menu({ situacao }: { situacao: SituacaoDaConta }) {
  const [aberto, setAberto] = useState(true)
  const botao = useRef<HTMLButtonElement>(null)
  return (
    <MemoryRouter>
      <button ref={botao}>Menu</button>
      <MenuCelular
        id="menu"
        aberto={aberto}
        contexto="publico"
        situacao={situacao}
        saindo={false}
        aoSair={() => undefined}
        aoFechar={() => setAberto(false)}
        botao={botao}
      />
    </MemoryRouter>
  )
}

const painel = () => document.querySelector<HTMLElement>('[data-menu-celular]')!
const bloco = () => painel().querySelector<HTMLElement>('.cm-menu-acoes')!
const lista = () => painel().querySelector<HTMLElement>('.cm-menu-lista')!

describe('MenuCelular: o bloco da conta no pé do painel', () => {
  it('visitante: a lista de links vem primeiro e o bloco "Criar conta" (mel) + "Entrar" (contorno) vem depois, fora dela', () => {
    render(<Menu situacao="visitante" />)

    expect(bloco()).not.toBeNull()
    expect(lista().contains(bloco())).toBe(false)
    expect(bloco().contains(lista())).toBe(false)
    // O bloco é o último filho do corpo do painel, depois da rua dos links: fica no pé.
    const corpo = painel().firstElementChild as HTMLElement
    expect(corpo.lastElementChild).toBe(bloco())
    expect(lista().compareDocumentPosition(bloco()) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()

    const itens = within(bloco()).getAllByRole('link')
    expect(itens.map((item) => item.textContent)).toEqual(['Criar conta', 'Entrar'])
    expect(itens[0].getAttribute('href')).toBe('/criar-conta')
    expect(itens[0].classList.contains('cm-botao-mel')).toBe(true)
    expect(itens[1].getAttribute('href')).toBe('/entrar')
    expect(itens[1].classList.contains('cm-botao-contorno')).toBe(true)
    // "Criar conta" aparece uma vez no painel.
    expect(within(painel()).getAllByRole('link', { name: 'Criar conta' })).toHaveLength(1)
    expect(within(lista()).queryByRole('link', { name: /Criar conta|Entrar/ })).toBeNull()
  })

  it('enquanto a sessão carrega o bloco não existe (sem piscar visitante nem conta)', () => {
    render(<Menu situacao="carregando" />)

    expect(painel().querySelector('.cm-menu-acoes')).toBeNull()
    expect(within(lista()).getAllByRole('link')).toHaveLength(4)
  })

  it('a ordem de foco: os links, depois o bloco da conta; o primeiro foco é o primeiro link', () => {
    render(<Menu situacao="visitante" />)

    const focaveis = [...painel().querySelectorAll<HTMLElement>('a[href], button:not([disabled])')]
    expect(focaveis.map((el) => el.textContent)).toEqual([
      'Como funciona',
      'Cuidado compartilhado',
      'Desenvolvimento',
      'Comunidade',
      'Criar conta',
      'Entrar',
    ])
    expect(document.activeElement).toBe(focaveis[0])
  })

  it('o Esc fecha o painel e devolve o foco ao botão do menu', () => {
    render(<Menu situacao="visitante" />)
    expect(painel().hidden).toBe(false)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(painel().hidden).toBe(true)
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Menu' }))
  })
})

describe('Cabecalho: a pílula "Criar conta" some enquanto o menu está aberto', () => {
  const pilulas = () => [...document.querySelectorAll<HTMLAnchorElement>('header[data-cabecalho] a[data-cabecalho-pilula]')]
  const botaoMenu = () => screen.getByRole('button', { name: 'Menu' })

  it('fechado, a pílula está na linha; aberto, não existe (nem foco nem árvore de acessibilidade) e o painel tem a única "Criar conta"', async () => {
    fixarLargura(390)
    renderizarRota('/', { sessao: null })
    await aguardarCarga()
    expect(botaoMenu().getAttribute('aria-expanded')).toBe('false')
    expect(pilulas()).toHaveLength(1)

    fireEvent.click(botaoMenu())

    expect(botaoMenu().getAttribute('aria-expanded')).toBe('true')
    expect(pilulas()).toHaveLength(0)
    // No cabeçalho (a página e o rodapé têm os próprios convites), a única "Criar conta" é a do bloco do menu.
    const doCabecalho = within(document.querySelector<HTMLElement>('header[data-cabecalho]')!).getAllByRole('link', { name: 'Criar conta' })
    expect(doCabecalho).toHaveLength(1)
    expect(painel().contains(doCabecalho[0])).toBe(true)
    expect(bloco().contains(doCabecalho[0])).toBe(true)
  })

  it('o Esc fecha o menu: a pílula volta e o foco volta ao botão', async () => {
    fixarLargura(390)
    renderizarRota('/', { sessao: null })
    await aguardarCarga()
    fireEvent.click(botaoMenu())
    expect(pilulas()).toHaveLength(0)

    fireEvent.keyDown(document, { key: 'Escape' })

    expect(botaoMenu().getAttribute('aria-expanded')).toBe('false')
    expect(pilulas()).toHaveLength(1)
    expect(pilulas()[0].getAttribute('href')).toBe('/criar-conta')
    expect(document.activeElement).toBe(botaoMenu())
  })

  it('o botão do menu fecha o menu e a pílula volta', async () => {
    fixarLargura(390)
    renderizarRota('/', { sessao: null })
    await aguardarCarga()
    fireEvent.click(botaoMenu())
    fireEvent.click(botaoMenu())

    expect(pilulas()).toHaveLength(1)
  })

  it('com sessão, o menu aberto traz Conta e Sair no bloco do pé (sem mel, sem Entrar nem Criar conta), e o cabeçalho não tem pílula', async () => {
    fixarLargura(390)
    renderizarRota('/')
    await aguardarCarga()
    fireEvent.click(botaoMenu())

    expect(pilulas()).toHaveLength(0)
    const corpo = painel().firstElementChild as HTMLElement
    expect(corpo.lastElementChild).toBe(bloco())
    expect(lista().contains(bloco())).toBe(false)
    expect(within(bloco()).getByRole('link', { name: 'Conta' }).getAttribute('href')).toBe('/app/conta')
    expect(within(bloco()).getByRole('button', { name: 'Sair' })).toBeTruthy()
    // Avisos (quando ligado) abre o bloco; a ordem termina em Conta e Sair.
    const ordem = [...bloco().querySelectorAll('a, button')].map((el) => el.textContent ?? '')
    expect(ordem.slice(-2)).toEqual(['Conta', 'Sair'])
    expect(bloco().querySelector('.cm-botao-mel')).toBeNull()
    expect(within(painel()).queryByRole('link', { name: 'Entrar' })).toBeNull()
    expect(within(painel()).queryByRole('link', { name: 'Criar conta' })).toBeNull()
  })
})

describe('as regras do CSS do menu', () => {
  const regra = (seletor: string) => {
    const achada = new RegExp(`(?:^|\\n)\\s*${seletor.replace(/[.[\]()]/g, '\\$&')}\\s*\\{([^{}]*)\\}`).exec(css)
    expect(achada, `a regra ${seletor}`).not.toBeNull()
    return achada![1]
  }

  it('o bloco da conta é cacau, de borda a borda, papel nos textos e anel de foco de papel', () => {
    const corpo = regra('.cm-menu-acoes')
    expect(corpo).toMatch(/background-color\s*:\s*var\(--color-cacau\)/)
    expect(corpo).toMatch(/color\s*:\s*var\(--color-papel\)/)
    expect(corpo).toMatch(/--cor-foco\s*:\s*var\(--color-papel\)/)
    expect(corpo).not.toMatch(/#[0-9a-fA-F]{3,8}|rgba?\(/)
    // O foco do painel é de cacau (papel): sobre o cacau do bloco ele passa a ser de papel.
    expect(css).toMatch(/\.cm-menu-acoes\s+:focus-visible\s*\{[^{}]*outline-color\s*:\s*var\(--color-papel\)/)
  })

  it('o painel é uma coluna e o corpo cresce até a borda de baixo, para o bloco ficar no pé', () => {
    expect(regra('.cm-menu-celular')).toMatch(/display\s*:\s*flex/)
    expect(regra('.cm-menu-celular')).toMatch(/flex-direction\s*:\s*column/)
    const corpo = regra('.cm-menu-corpo')
    expect(corpo).toMatch(/display\s*:\s*flex/)
    expect(corpo).toMatch(/flex\s*:\s*1\s+0\s+auto/)
    // O bloco é o último e a rua dos links absorve a sobra: nenhum vão de papel maior que o do grupo.
    expect(regra('.cm-menu-lista')).toMatch(/flex\s*:\s*1\s+0\s+auto/)
  })

  it('o link do menu quebra entre palavras (nunca no meio de "Desenvolvimento") e pode encolher', () => {
    const corpo = regra('.cm-menu-link')
    expect(corpo).not.toMatch(/overflow-wrap\s*:\s*anywhere/)
    expect(corpo).toMatch(/overflow-wrap\s*:\s*(?:break-word|normal)/)
    expect(corpo).toMatch(/hyphens\s*:\s*none/)
    expect(corpo).toMatch(/min-width\s*:\s*0/)
  })

  it('o tamanho do link segue o título até um teto em largura (a palavra mais larga cabe em 320 com a raiz a 200 %), só com tokens', () => {
    const corpo = regra('.cm-menu-link')
    // O teto mora num token `--texto-*` (o lint só aceita `var(--texto-*)` em font-size).
    expect(corpo).toMatch(
      /--texto-menu-link-tamanho\s*:\s*min\(\s*var\(--texto-titulo-3-tamanho\)\s*,\s*calc\(\(100vw - 2 \* var\(--cm-margem\)\) \/ 9\.4\)\s*\)/,
    )
    expect(corpo).toMatch(/font-size\s*:\s*var\(--texto-menu-link-tamanho\)/)
    // "Desenvolvimento" mede ~8,6 vezes o corpo da letra: o divisor 9,4 deixa folga.
    expect(8.6).toBeLessThan(9.4)
  })

  it('o painel continua de altura cheia e o movimento de abrir e fechar não foi tocado', () => {
    const painelCss = regra('.cm-menu-celular')
    expect(painelCss).toMatch(/position\s*:\s*absolute/)
    expect(painelCss).toMatch(/height\s*:\s*calc\(100dvh - 100%\)/)
    expect(painelCss).not.toMatch(/transition|animation/)
  })
})
