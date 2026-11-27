import { useEffect, useState, type RefObject } from 'react'

// Na faixa presa em 1440 (.co-fita), as cenas 1 a 3 ocupam 300 cqw e deslizam sob rolagem vertical.
// Enquanto um telefone dentro de .co-fita estiver fora da janela horizontal, os controles dele
// recebem o atributo nativo `inert`, evitando que Tab chegue a um painel invisível.
// Fora da faixa presa (390, Firefox sem scroll-timeline, movimento reduzido, cenas 4-5) retorna false.

const CONSULTA_FAIXA_PRESA =
  '(min-width: 69em) and (min-aspect-ratio: 1/1) and (min-height: 40em) and (prefers-reduced-motion: no-preference)'

function faixaPresaAtiva(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  if (typeof CSS === 'undefined' || typeof CSS.supports !== 'function') return false
  if (!CSS.supports('(animation-timeline: view()) and (animation-range: entry)')) return false
  return window.matchMedia(CONSULTA_FAIXA_PRESA).matches
}

export function useInertNaFaixa(ref: RefObject<HTMLElement | null>, ativa: boolean): boolean {
  const [foraDaTela, setForaDaTela] = useState(false)

  useEffect(() => {
    const elemento = ref.current
    if (!elemento || !elemento.closest('.co-fita')) return

    let quadro = 0
    const conferir = () => {
      quadro = 0
      if (!faixaPresaAtiva()) {
        setForaDaTela(false)
        return
      }
      const palco = elemento.closest<HTMLElement>('.co-palco')
      const palcoRect = palco ? palco.getBoundingClientRect() : null
      const visEsq = Math.max(0, palcoRect && palcoRect.width > 0 ? palcoRect.left : 0)
      const visDir = Math.min(window.innerWidth, palcoRect && palcoRect.width > 0 ? palcoRect.right : window.innerWidth)

      // Mede o alvo interativo real (tela ativa ou barra do gatilho); qualquer recorte parcial mantém `inert` (WCAG 2.4.11).
      const alvo = elemento.querySelector<HTMLElement>('.dt-moldura-ativa, .dt-barra-gatilho') ?? elemento
      const rect = alvo.getBoundingClientRect()
      // Em jsdom ou elemento sem layout (width === 0), nunca prende como fora da tela.
      if (rect.width === 0) {
        setForaDaTela(false)
        return
      }
      const fora = rect.left < visEsq || rect.right > visDir
      setForaDaTela(fora)
    }

    const agendar = () => {
      if (quadro !== 0) return
      quadro = window.requestAnimationFrame(conferir)
    }

    conferir()
    window.addEventListener('scroll', agendar, { passive: true })
    window.addEventListener('resize', agendar, { passive: true })

    return () => {
      if (quadro !== 0) window.cancelAnimationFrame(quadro)
      window.removeEventListener('scroll', agendar)
      window.removeEventListener('resize', agendar)
    }
  }, [ref, ativa])

  return foraDaTela
}
