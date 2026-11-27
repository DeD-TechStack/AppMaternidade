import { readFileSync } from 'node:fs'
import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { TEXTOS_NAO_ENCONTRADA } from '../conteudo/casa/naoEncontrada.ts'
import { renderizarRota } from '../teste/renderizarRota.tsx'

// REP-T4, na composição do Início: a página inexistente é uma parede de noite com o 404 escrito nela, o h1, uma frase, um
// botão de mel e a rua em pé sobre a linha do chão, com uma única janela acesa.

const CSS = () => readFileSync('src/componentes/nao-encontrada-casa/naoEncontradaCasa.css', 'utf8')

describe('REP-T4 a página inexistente (a rua da composição)', () => {
  for (const caminho of ['/nao-existe', '/a/b/c']) {
    describe(caminho, () => {
      it('tem um h1 só, com o texto do deck, na escala do h1 do Início, e o título da aba', () => {
        const { container } = renderizarRota(caminho)
        expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
        const h1 = screen.getByRole('heading', { level: 1 })
        expect(h1.textContent).toBe(TEXTOS_NAO_ENCONTRADA.titulo)
        expect(h1.classList.contains('co-h1')).toBe(true)
        expect(h1.classList.contains('cm-exibicao-404')).toBe(false)
        expect(container.querySelector('main')!.contains(h1)).toBe(true)
        expect(document.title).toBe('Página não encontrada | AppMaternidade')
      })

      it('mora num PaginaCasa, na raiz .co da composição, e liga a noite do cabeçalho', () => {
        const { container } = renderizarRota(caminho)
        expect(container.querySelector('main [data-casa] .co')).not.toBeNull()
        expect(container.querySelector('header[data-cabecalho]')!.getAttribute('data-tom')).toBe('noite')
      })

      it('tem um botão de mel só, que leva ao início, e nenhuma outra ação no main', () => {
        const { container } = renderizarRota(caminho)
        const principal = container.querySelector('main')!
        const mel = principal.querySelectorAll('[data-botao-mel]')
        expect(mel).toHaveLength(1)
        expect(mel[0].getAttribute('href')).toBe('/')
        expect(mel[0].textContent).toBe(TEXTOS_NAO_ENCONTRADA.acao)
        expect(principal.querySelectorAll('a, button, input, select, textarea, [role="button"], [tabindex]')).toHaveLength(1)
      })

      it('tem uma imagem só com texto alternativo: a rua, com o alt do deck, o tamanho da placa e prioridade alta', () => {
        const { container } = renderizarRota(caminho)
        const comAlt = container.querySelectorAll('main img[alt]:not([alt=""])')
        expect(comAlt).toHaveLength(1)
        const rua = comAlt[0]
        expect(rua.getAttribute('alt')).toBe(TEXTOS_NAO_ENCONTRADA.alt)
        expect(rua.getAttribute('src')).toBe('/composicao/a/rua.webp')
        expect(rua.getAttribute('width')).toBe('1672')
        expect(rua.getAttribute('height')).toBe('642')
        expect(rua.getAttribute('fetchpriority')).toBe('high')
        expect(rua.getAttribute('loading')).toBe('eager')
        expect(rua.getAttribute('decoding')).toBe('async')
        expect(rua.closest('.co-placa.co-rua')).not.toBeNull()
      })

      it('tem uma camada de luz só, decorativa, na mesma placa, e nada de <picture>, AVIF nem a janela de M11', () => {
        const { container } = renderizarRota(caminho)
        const luzes = container.querySelectorAll('main img.co-luz')
        expect(luzes).toHaveLength(1)
        const luz = luzes[0]
        expect(luz.getAttribute('alt')).toBe('')
        expect(luz.getAttribute('src')).toBe('/cenas/inicio-faixas/a05-rua-luz-1672w.png')
        expect(luz.getAttribute('width')).toBe('1672')
        expect(luz.getAttribute('height')).toBe('642')
        expect(luz.parentElement).toBe(container.querySelector('main .co-rua'))
        expect(container.querySelectorAll('main img')).toHaveLength(2)
        expect(container.querySelector('main picture, main source')).toBeNull()
        for (const imagem of container.querySelectorAll('main img')) {
          expect(imagem.getAttribute('src')).not.toMatch(/m11|nao-encontrada|imagetools|avif/i)
        }
      })

      it('o 404 da parede é decoração: um só, escondido do leitor de tela, com a classe .co-fantasma', () => {
        const { container } = renderizarRota(caminho)
        const fantasmas = container.querySelectorAll('main .co-fantasma')
        expect(fantasmas).toHaveLength(1)
        expect(fantasmas[0].getAttribute('aria-hidden')).toBe('true')
        expect(fantasmas[0].textContent).toBe('404')
        expect(screen.queryByText('404')).not.toBeNull()
        expect(container.querySelectorAll('main [aria-hidden="true"]')).toHaveLength(1)
      })

      it('o texto do main é só as três linhas do deck e o número da parede', () => {
        const { container } = renderizarRota(caminho)
        const principal = container.querySelector('main')!
        const textos = [...principal.querySelectorAll('h1, p, a')].map((el) => el.textContent)
        expect(textos).toEqual([TEXTOS_NAO_ENCONTRADA.titulo, TEXTOS_NAO_ENCONTRADA.linha, TEXTOS_NAO_ENCONTRADA.acao])
        expect(principal.textContent).toBe(
          `404${TEXTOS_NAO_ENCONTRADA.titulo}${TEXTOS_NAO_ENCONTRADA.linha}${TEXTOS_NAO_ENCONTRADA.acao}`,
        )
      })
    })
  }

  it('os dois endereços das imagens partem da base do site (import.meta.env.BASE_URL), sem "/" solto', () => {
    vi.stubEnv('BASE_URL', '/AppMaternidade/')
    try {
      const { container } = renderizarRota('/nao-existe')
      const enderecos = [...container.querySelectorAll('main img')].map((imagem) => imagem.getAttribute('src'))
      expect(enderecos).toEqual([
        '/AppMaternidade/composicao/a/rua.webp',
        '/AppMaternidade/cenas/inicio-faixas/a05-rua-luz-1672w.png',
      ])
    } finally {
      vi.unstubAllEnvs()
    }
  })

  it('clicar no botão leva ao início', () => {
    const { roteador } = renderizarRota('/nao-existe')
    fireEvent.click(screen.getByRole('link', { name: TEXTOS_NAO_ENCONTRADA.acao }))
    expect(roteador.state.location.pathname).toBe('/')
  })

  describe('o CSS da página', () => {
    const sem = () => CSS().replace(/\/\*[\s\S]*?\*\//g, '')

    it('a janela é recortada: um clip-path inset() na camada de luz, e só', () => {
      expect(sem()).toMatch(/\.nf \.nf-luz\s*\{[^}]*clip-path:\s*inset\(/)
    })

    it('nenhuma cor solta (hex, rgb) e nenhum gradiente', () => {
      expect(sem()).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|gradient/)
    })

    it('permite quebrar o texto e o rótulo do botão quando ampliados', () => {
      const css = sem()
      expect(css).toMatch(/\.nf \.nf-texto\s*\{[^}]*overflow-wrap:\s*anywhere;/)
      expect(css).toMatch(/\.nf \.nf-texto \[data-botao-largo\]\s*\{[^}]*white-space:\s*normal;/)
    })

    it('a luz acende uma vez, em 600 ms, só com movimento permitido; com movimento reduzido nasce acesa', () => {
      const css = sem()
      const bloco = /@media \(prefers-reduced-motion: no-preference\)\s*\{([\s\S]*?)\n\}/.exec(css)![1]
      expect(bloco).toMatch(/animation:\s*co-acende 600ms[^;]*both;/)
      expect(bloco).toMatch(/animation-timeline:\s*auto/)
      const fora = css.replace(/@media \(prefers-reduced-motion: no-preference\)\s*\{[\s\S]*?\n\}/, '')
      expect(fora).not.toMatch(/animation|transition/)
    })

    it('a linha do chão é a --co-breu, de ponta a ponta, e a rua mantém os limites em px com o texto ampliado', () => {
      const css = sem()
      expect(css).toMatch(/\.nf-cena::after\s*\{[^}]*inset:\s*auto 0 0;[^}]*background:\s*var\(--co-breu\)/)
      expect(css).toMatch(/\.nf \.nf-cena\s*\{[^}]*--nf-rua:\s*clamp\(560px, 64cqw, 920px\);/)
    })
  })
})
