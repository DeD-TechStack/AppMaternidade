import { useEffect, useRef, useState } from 'react'
import { INI } from '../../conteudo/inicio.ts'
import './cenaBerco.css'

const LARGA = '(min-width: 69em) and (min-aspect-ratio: 1/1)'
const CHAVE_LUZ = 'casa-luz-a03'
const LIMIAR = 0.6
const pasta = `${import.meta.env.BASE_URL}composicao/a/a03`
const arquivo = (nome: string, largura: number) => `${pasta}/a03-${nome}-${largura}w.webp`
const fontes = (nome: string, ...larguras: number[]) => larguras.map((largura) => `${arquivo(nome, largura)} ${largura}w`).join(', ')

function jaAcendeu() {
  try {
    return sessionStorage.getItem(CHAVE_LUZ) === '1'
  } catch {
    return false
  }
}

/** Only the desktop aperture changes; the mobile crop is a still of the crib. */
export function CenaBerco() {
  const placa = useRef<HTMLDivElement>(null)
  const [acesa, acender] = useState(jaAcendeu)

  useEffect(() => {
    if (acesa || !placa.current || typeof IntersectionObserver === 'undefined') return
    const alvo = placa.current
    const consulta = window.matchMedia(`${LARGA} and (prefers-reduced-motion: no-preference)`)
    const observador = new IntersectionObserver((entradas) => {
      if (!consulta.matches || !entradas.some((e) => e.isIntersecting && e.intersectionRatio >= LIMIAR)) return
      observador.disconnect()
      try {
        sessionStorage.setItem(CHAVE_LUZ, '1')
      } catch {
        // In a storage-restricted browser the light still stays on for this mount.
      }
      acender(true)
    }, { threshold: LIMIAR })
    const sincronizar = () => {
      if (consulta.matches) observador.observe(alvo)
      else observador.disconnect()
    }
    sincronizar()
    consulta.addEventListener('change', sincronizar)
    return () => {
      consulta.removeEventListener('change', sincronizar)
      observador.disconnect()
    }
  }, [acesa])

  return (
    <div ref={placa} className="a03-placa" data-a03="" data-a03-acesa={acesa ? '' : undefined}>
      <img className="a03-l0" src={arquivo('luar-l0', 492)} width={492} height={485} alt="" loading="lazy" decoding="async" />
      <img className="a03-janela" src={arquivo('janela-fundo', 225)} srcSet={fontes('janela-fundo', 225, 450)} sizes="min(15.625vw, 225px)" width={225} height={270} alt="" loading="lazy" decoding="async" />
      <picture className="a03-berco">
        <source media={LARGA} srcSet={fontes('berco-meio-desktop', 522, 1044)} sizes="min(36.25vw, 522px)" width={522} height={300} />
        <img src={arquivo('berco-meio-mobile', 390)} srcSet={fontes('berco-meio-mobile', 390, 780, 1170)} sizes="min(100vw, 585px)" width={390} height={260} alt={INI.altCenaBerco} loading="lazy" decoding="async" />
      </picture>
      <img className="a03-abajur" src={arquivo('luz-presenca-frente', 40)} srcSet={fontes('luz-presenca-frente', 40, 80)} sizes="min(2.78vw, 40px)" width={40} height={60} alt="" loading="lazy" decoding="async" />
      <img className="a03-l1" data-luz="" src={arquivo('presenca-l1', 49)} width={49} height={24} alt="" loading="lazy" decoding="async" />
    </div>
  )
}
