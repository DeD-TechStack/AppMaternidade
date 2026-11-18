import { useId } from 'react'
import { Botao } from '../base/Botao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import { Luz } from './movimentoDaCasa.tsx'
import './inicio.css'

/**
 * O fechamento: a noite de novo, a frase grande em papel e o botão de mel (a ação cheia desta dobra). A bebê
 * de bruços no tapete fica dentro de um facho de luz: o mesmo desenho, em papel no escuro e em cacau na luz.
 */
export function Fechamento() {
  const id = useId()
  const { titulo, primario } = INICIO.fechamento
  return (
    <section className="cs-fechamento" aria-labelledby={id} data-h="secao">
      <div className="cs-quadro cs-fec-quadro">
        <div className="cs-fec-texto">
          <h2 id={id} className="cs-exibicao">
            <span>{titulo[0]}</span> <span>{titulo[1]}</span>
          </h2>
          <Botao variante="mel" to={primario.destino}>
            {primario.rotulo}
          </Botao>
        </div>
        <div className="cs-cena cs-fec-cena">
          <Traco nome="tummy-time" className="cs-cena-traco" />
          <Luz className="cs-luz-facho">
            <Traco nome="tummy-time" decorativo className="cs-cena-traco" />
          </Luz>
        </div>
      </div>
    </section>
  )
}
