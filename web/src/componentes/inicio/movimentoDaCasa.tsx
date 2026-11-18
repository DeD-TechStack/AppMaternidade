import { useRef, useSyncExternalStore, type ReactNode } from 'react'
import { useInView } from 'motion/react'

/** Acompanha uma consulta de mídia (largura e altura da janela). Sem `matchMedia`, vale `false`. */
export function useConsulta(consulta: string): boolean {
  return useSyncExternalStore(
    (aviso) => {
      if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {}
      const lista = window.matchMedia(consulta)
      lista.addEventListener('change', aviso)
      return () => lista.removeEventListener('change', aviso)
    },
    () => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(consulta).matches : false),
    () => false,
  )
}

interface LuzProps {
  className?: string
  children?: ReactNode
}

/**
 * A luz de papel recortado: um recorte de mel sobre a parede da noite. O que está dentro dela é desenhado de
 * novo com tinta de cacau (a cópia do desenho vem em `children`, na mesma posição). Sem movimento, sem script
 * ou com movimento reduzido a luz já está acesa; com movimento, ela acende quando a cena entra na janela.
 */
export function Luz({ className, children }: LuzProps) {
  const ref = useRef<HTMLDivElement>(null)
  const emVista = useInView(ref, { amount: 0.35, once: true })
  return (
    <div
      ref={ref}
      className={['cs-luz', className].filter(Boolean).join(' ')}
      data-interruptor=""
      data-acesa={emVista ? '' : undefined}
      aria-hidden="true"
    >
      {children}
    </div>
  )
}
