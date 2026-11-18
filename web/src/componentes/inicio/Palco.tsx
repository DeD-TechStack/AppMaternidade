import { useId, useRef } from 'react'
import { motion, useScroll, useTransform, type MotionStyle } from 'motion/react'
import { usePrefereMovimentoReduzido } from '../../movimento/reduzido.ts'
import { INICIO } from '../../conteudo/textos.ts'
import { Aparelho } from './Aparelho.tsx'
import { TelaHistorico } from './Telas.tsx'
import { useConsulta } from './movimentoDaCasa.tsx'
import './inicio.css'

const ROTULO_DA_TELA =
  'Tela do Histórico do AppMaternidade: os registros do dia da Helo, cada um com a hora e o nome de quem anotou.'

/**
 * A troca de turno: o mesmo cômodo, uma dobra abaixo, sem desenho. Na parede do dia, o aparelho com o
 * Histórico de verdade, de pé na linha do chão, no meio da parede. Na parede da noite, só letra: a frase, o
 * texto e a nota que a avó deixou às 22:40 para quem chega.
 *
 * Com movimento, em janela larga e alta, o palco fica preso e a parede da noite avança sobre a do dia conforme
 * a página rola (`--avanco`, de 0 a 1): ao passar pelo aparelho, a tela muda para o tema madrugada do app. Sem
 * movimento (ou em janela baixa ou estreita) o palco é uma dobra parada, com a emenda no lugar. No celular a
 * dobra é toda noite e a tela fica no tema claro, dentro do corpo da noite.
 */
export function Palco() {
  const id = useId()
  const secao = useRef<HTMLElement>(null)
  const reduzido = usePrefereMovimentoReduzido()
  const cabe = useConsulta('(min-width: 1024px) and (min-height: 900px)')
  const preso = cabe && !reduzido
  const { scrollYProgress } = useScroll({ target: secao, offset: ['start start', 'end end'] })
  const avanco = useTransform(scrollYProgress, [0, 0.1, 0.85, 1], [0, 0, 1, 1])
  const { titulo, texto } = INICIO.turno
  const { texto: nota, autor } = INICIO.citacao
  const estilo = (preso ? { '--avanco': avanco } : { '--avanco': 0 }) as unknown as MotionStyle

  return (
    <section ref={secao} className="cs-palco" aria-labelledby={id} data-preso={preso ? '' : undefined}>
      <motion.div className="cs-palco-fixo" style={estilo}>
        <div className="cs-parede cs-dia">
          <Aparelho corpo="dia" altura="conteudo" className="cs-ap" rotulo={ROTULO_DA_TELA}>
            <TelaHistorico />
          </Aparelho>
          <span className="cs-chao" />
        </div>

        <div className="cs-parede cs-noite" aria-hidden="true">
          <Aparelho corpo="noite" altura="conteudo" className="cs-ap">
            <TelaHistorico noite />
          </Aparelho>
          <span className="cs-chao" />
        </div>

        <div className="cs-frente cs-palco-texto">
          <h2 id={id} className="cs-h2 cs-h2-grande">
            <span>{titulo[0]}</span> <span>{titulo[1]}</span>
          </h2>
          <p className="cs-corpo">{texto}</p>
          <figure className="cs-nota">
            <blockquote>
              <p>{nota}</p>
            </blockquote>
            <figcaption>{autor}</figcaption>
          </figure>
        </div>
      </motion.div>
    </section>
  )
}
