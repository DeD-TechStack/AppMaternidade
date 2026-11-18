import { useId } from 'react'
import { Acordeao } from '../campo/Acordeao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

/**
 * As perguntas no `Acordeao` da base: cada pergunta é um botão de verdade num h3, com `aria-expanded` e
 * `aria-controls`, e a resposta é uma região nomeada pela pergunta. Faixa de papel: à esquerda o título e,
 * embaixo dele, a bebê de bruços no tapete, que levanta a cabeça para olhar quem chega; à direita a lista.
 */
export function PerguntasInicio() {
  const id = useId()
  const { titulo, itens } = INICIO.perguntas
  return (
    <section className="cs-perguntas" aria-labelledby={id}>
      <div className="cs-quadro cs-per-grade">
        <div className="cs-per-cabeca">
          <h2 id={id} className="cs-h2">
            <span>{titulo[0]}</span> <span>{titulo[1]}</span>
          </h2>
          <Traco nome="tummy-time" className="cs-per-traco" />
        </div>
        <Acordeao itens={itens} className="cs-faq" />
      </div>
    </section>
  )
}
