import { useId, useRef } from 'react'
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react'
import { usePrefereMovimentoReduzido } from '../../movimento/reduzido.ts'
import { Botao } from '../base/Botao.tsx'
import type { NomeIlustracao } from '../campo/Ilustracao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

// A família inteira, na ordem do dia: a avó de manhã, a babá à tarde, o pai na troca, a mãe de noite.
const FAMILIA: ReadonlyArray<{ nome: NomeIlustracao; de: number }> = [
  { nome: 'avo-carrinho', de: -72 },
  { nome: 'baba-tapete', de: -28 },
  { nome: 'pai-colo', de: 28 },
  { nome: 'mae-noite', de: 72 },
]

function Pessoa({ nome, de, avanco, parado }: { nome: NomeIlustracao; de: number; avanco: MotionValue<number>; parado: boolean }) {
  const x = useTransform(avanco, [0, 1], [de, 0])
  return (
    <div className="cs-fec-celula">
      <motion.div className="cs-fec-pessoa" data-pessoa={nome} style={parado ? undefined : { x }}>
        <Traco nome={nome} decorativo />
      </motion.div>
    </div>
  )
}

/**
 * O fechamento: a noite de novo, a frase em papel e o botão de mel (a ação cheia desta dobra, e o único mel).
 * Embaixo, a família inteira na mesma linha de chão, em traço de papel: quem cuidou da bebê ao longo do dia.
 * Com movimento, as quatro figuras se juntam conforme a faixa entra na janela.
 */
export function Fechamento() {
  const id = useId()
  const secao = useRef<HTMLElement>(null)
  const reduzido = usePrefereMovimentoReduzido()
  const { scrollYProgress } = useScroll({ target: secao, offset: ['start end', 'end end'] })
  const avanco = useTransform(scrollYProgress, [0.25, 1], [0, 1])
  const { titulo, primario } = INICIO.fechamento
  return (
    <section ref={secao} className="cs-fechamento" aria-labelledby={id}>
      <div className="cs-quadro cs-fec-quadro">
        <div className="cs-fec-texto">
          <h2 id={id} className="cs-h2 cs-h2-grande">
            <span>{titulo[0]}</span> <span>{titulo[1]}</span>
          </h2>
          <Botao variante="mel" to={primario.destino}>
            {primario.rotulo}
          </Botao>
        </div>
        <div
          className="cs-fec-familia"
          role="img"
          aria-label="Desenho de traço: a avó com o carrinho, a babá no tapete, o pai com a bebê no colo e a mãe na cadeira de balanço, lado a lado."
        >
          {FAMILIA.map((pessoa) => (
            <Pessoa key={pessoa.nome} {...pessoa} avanco={avanco} parado={reduzido} />
          ))}
        </div>
      </div>
    </section>
  )
}
