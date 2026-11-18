import { useId } from 'react'
import { Acordeao } from '../campo/Acordeao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import './inicio.css'

/**
 * As perguntas no `Acordeao` da base: cada pergunta é um botão de verdade num h3, com `aria-expanded` e
 * `aria-controls`, e a resposta é uma região nomeada pela pergunta. Faixa de papel curta, sem desenho: o título
 * à esquerda e a lista à direita.
 */
export function PerguntasInicio() {
  const id = useId()
  const { titulo, itens } = INICIO.perguntas
  return (
    <section className="cs-perguntas" aria-labelledby={id}>
      <div className="cs-quadro cs-per-grade">
        <h2 id={id} className="cs-h2">
          <span>{titulo[0]}</span> <span>{titulo[1]}</span>
        </h2>
        <Acordeao itens={itens} className="cs-faq" />
      </div>
    </section>
  )
}
