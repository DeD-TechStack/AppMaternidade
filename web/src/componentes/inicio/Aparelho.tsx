import type { ReactNode } from 'react'

interface Props {
  /** O que a tela mostra, para o leitor de tela: a figura é uma imagem com este nome. Sem ele, é a cópia de outra tinta. */
  rotulo?: string
  /** `dia`: corpo de cacau, sobre o papel. `noite`: corpo cinza-quente, sobre o cacau. */
  corpo: 'dia' | 'noite'
  className?: string
  children: ReactNode
}

/**
 * A moldura de aparelho do Início: vista de frente, sem perspectiva, sem pedestal e sem sombra. Dentro dela
 * vão os componentes do próprio app, parados (`inert`): é uma figura, não uma tela para usar.
 */
export function Aparelho({ rotulo, corpo, className, children }: Props) {
  return (
    <div
      className={['ap', className].filter(Boolean).join(' ')}
      data-corpo={corpo}
      data-aparelho=""
      {...(rotulo ? { role: 'img', 'aria-label': rotulo } : { 'aria-hidden': true })}
    >
      <div className="ap-tela" inert aria-hidden="true">
        {children}
      </div>
    </div>
  )
}
