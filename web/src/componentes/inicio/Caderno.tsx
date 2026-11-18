import { useId, useRef } from 'react'
import { motion, useScroll, useTransform } from 'motion/react'
import { usePrefereMovimentoReduzido } from '../../movimento/reduzido.ts'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

/**
 * O dia seguinte, no chão de areia: o que o app faz que o caderno não faz, numa lista de linhas (sem tabela,
 * sem cartão), e a nota que a avó deixou às 22:40, grande, atravessando as duas colunas. A avó com o carrinho
 * fica de pé na beira de baixo da faixa; com movimento, ela chega andando conforme a página rola.
 */
export function Caderno() {
  const id = useId()
  const secao = useRef<HTMLElement>(null)
  const reduzido = usePrefereMovimentoReduzido()
  const { scrollYProgress } = useScroll({ target: secao, offset: ['start end', 'end start'] })
  const passo = useTransform(scrollYProgress, [0, 0.55, 1], ['-70%', '0%', '0%'])
  const { titulo, linhas } = INICIO.tabela
  const { texto, autor } = INICIO.citacao

  return (
    <section ref={secao} className="cs-caderno" aria-labelledby={id}>
      <div className="cs-quadro cs-cad-grade">
        <h2 id={id} className="cs-h2 cs-cad-titulo">
          <span>{titulo[0]}</span> <span>{titulo[1]}</span>
        </h2>
        <ul className="cs-cad-lista">
          {linhas
            .filter((linha) => linha.app && !linha.caderno)
            .map((linha) => (
              <li key={linha.necessidade}>{linha.necessidade}</li>
            ))}
        </ul>
        <figure className="cs-cad-nota">
          <blockquote>
            <p>{texto}</p>
          </blockquote>
          <figcaption>{autor}</figcaption>
        </figure>
        <motion.div className="cs-cad-avo" style={reduzido ? undefined : { x: passo }}>
          <Traco nome="avo-carrinho" />
        </motion.div>
      </div>
    </section>
  )
}
