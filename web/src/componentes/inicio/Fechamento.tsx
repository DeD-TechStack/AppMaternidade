import { useId } from 'react'
import { Botao } from '../base/Botao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

/**
 * O fechamento: a noite de novo, a frase em papel e o botão de mel (a ação cheia desta dobra, e o único mel).
 * Uma figura só, grande: a bebê de bruços no tapete, em traço de papel, deitada na borda de baixo da faixa e
 * olhando para a frase. É por ela que a família inteira está no mesmo dia.
 */
export function Fechamento() {
  const id = useId()
  const { titulo, primario } = INICIO.fechamento
  return (
    <section className="cs-fechamento" aria-labelledby={id}>
      <div className="cs-quadro cs-fec-quadro">
        <div className="cs-fec-texto">
          <h2 id={id} className="cs-h2 cs-h2-grande">
            <span>{titulo[0]}</span> <span>{titulo[1]}</span>
          </h2>
          <Botao variante="mel" to={primario.destino}>
            {primario.rotulo}
          </Botao>
        </div>
        <Traco nome="tummy-time" className="cs-fec-bebe" />
      </div>
    </section>
  )
}
