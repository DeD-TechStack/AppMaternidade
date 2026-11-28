import { act } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { aguardarCarga, renderizarRota } from '../../teste/renderizarRota.tsx'

it('substitui a vaga do berço pela arte A03 e acende somente L1 uma vez, a 60% de visibilidade', async () => {
  const avisos = new Map<Element, (fracao: number) => void>()
  const limiares = new Map<Element, number | number[] | undefined>()
  vi.stubGlobal('matchMedia', (media: string) => ({
    media, matches: media.includes('(min-width: 69em)'), addEventListener() {}, removeEventListener() {},
  }))
  vi.stubGlobal('IntersectionObserver', class {
    private alvo?: Element
    private avisar: IntersectionObserverCallback
    private opcoes?: IntersectionObserverInit
    constructor(avisar: IntersectionObserverCallback, opcoes?: IntersectionObserverInit) {
      this.avisar = avisar
      this.opcoes = opcoes
    }
    observe(alvo: Element) {
      this.alvo = alvo
      limiares.set(alvo, this.opcoes?.threshold)
      avisos.set(alvo, (fracao) => this.avisar([{ isIntersecting: fracao > 0, intersectionRatio: fracao, target: alvo } as IntersectionObserverEntry], this as unknown as IntersectionObserver))
    }
    disconnect() {
      if (this.alvo) avisos.delete(this.alvo)
    }
  })
  sessionStorage.removeItem('casa-luz-a03')
  try {
    const rota = renderizarRota('/')
    await aguardarCarga()
    const cena = rota.container.querySelector('.co-p3')!
    const placa = cena.querySelector('[data-a03]')!
    expect(placa).not.toBeNull()
    expect(cena.querySelector('[data-aguarda-arte]')).toBeNull()
    const luz = placa.querySelector('[data-luz]')!
    expect(placa.querySelectorAll('[data-luz]')).toHaveLength(1)
    expect(luz.getAttribute('src')).toMatch(/a03-presenca-l1-49w\.webp$/)
    expect(limiares.get(placa)).toBe(0.6)
    expect(placa.getAttribute('data-a03-acesa')).toBeNull()
    act(() => avisos.get(placa)!(0.599))
    expect(placa.getAttribute('data-a03-acesa')).toBeNull()
    act(() => avisos.get(placa)!(0.6))
    expect(placa.hasAttribute('data-a03-acesa')).toBe(true)
    expect(avisos.has(placa)).toBe(false)
    rota.unmount()

    const recarga = renderizarRota('/')
    await aguardarCarga()
    const novaPlaca = recarga.container.querySelector('[data-a03]')!
    expect(novaPlaca.hasAttribute('data-a03-acesa')).toBe(true)
    expect(avisos.has(novaPlaca)).toBe(false)
    recarga.unmount()
  } finally {
    sessionStorage.removeItem('casa-luz-a03')
    vi.unstubAllGlobals()
  }
})
