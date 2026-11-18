import type { CSSProperties } from 'react'
import { DESCRICAO_ILUSTRACAO, DIMENSAO_ILUSTRACAO, type NomeIlustracao } from '../campo/Ilustracao.tsx'
import { urlPublica } from '../campo/urlPublica.ts'

interface Props {
  nome: NomeIlustracao
  /** Sem texto alternativo: a cópia de outra tinta do mesmo desenho, ou um desenho que só acompanha o texto. */
  decorativo?: boolean
  alt?: string
  className?: string
}

/**
 * Um desenho de traço da família (`web/public/ilustracoes`) pintado com a tinta da parede em que está: o WebP
 * entra como máscara e a cor é a `currentColor` do lugar (cacau na parede do dia e dentro da luz, papel na
 * parede da noite). É o mesmo arquivo nos dois casos; só a tinta muda.
 */
export function Traco({ nome, decorativo = false, alt, className }: Props) {
  const { largura, altura } = DIMENSAO_ILUSTRACAO[nome]
  const estilo = {
    '--tr-img': `url("${urlPublica(`/ilustracoes/${nome}@2x.webp`)}")`,
    '--tr-prop': `${largura} / ${altura}`,
  } as CSSProperties
  return (
    <span
      className={['tr', className].filter(Boolean).join(' ')}
      style={estilo}
      data-ilustracao={nome}
      {...(decorativo ? { 'aria-hidden': true } : { role: 'img', 'aria-label': alt ?? DESCRICAO_ILUSTRACAO[nome] })}
    />
  )
}
