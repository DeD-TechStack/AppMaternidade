import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import { Botao } from '../base/Botao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

// O h1 parte ao meio na emenda, nas duas linhas: a metade da esquerda fica na parede do dia e a da direita na
// parede da noite. Lido inteiro, é a promessa de textos.ts ("A rotina do bebê, dividida com carinho.").
function partir(linha: string, palavras: number): [string, string] {
  const todas = linha.split(' ')
  return [todas.slice(0, palavras).join(' '), todas.slice(palavras).join(' ')]
}

/**
 * A abertura, "a casa acesa": um cômodo só, com a parede do dia (papel) e a parede da noite (cacau), e uma
 * linha de chão que atravessa as duas. A emenda passa pelo meio do h1 e separa as duas figuras: de dia, a babá
 * no tapete com a bebê; de noite, o pai que chega e pega a bebê no colo. Uma regra de tinta só: o traço e a
 * letra levam a tinta da parede em que estão (cacau no papel, papel no cacau). O único mel da dobra é o botão.
 *
 * As duas paredes são duas camadas do mesmo tamanho, cada uma com a cena inteira na sua tinta; a da noite é
 * recortada na emenda (`--costura`). O h1 é um só: a cópia da camada da noite fica fora da árvore de
 * acessibilidade.
 */
export function Comodo() {
  const id = useId()
  const acao = useRef<HTMLSpanElement>(null)
  const { titulo, lide, primario, secundario } = INICIO.heroi

  // Uma ação cheia por dobra: enquanto o botão da abertura está na janela, o "Criar conta" do cabeçalho fica
  // só no contorno (o estado padrão desta página, no CSS). Quando o botão sai, a classe devolve o cheio.
  useEffect(() => {
    const alvo = acao.current
    const raiz = document.documentElement
    if (!alvo || typeof IntersectionObserver === 'undefined') return
    const olho = new IntersectionObserver(
      (entradas) => raiz.classList.toggle('in-acao-fora', !entradas[entradas.length - 1].isIntersecting),
      { rootMargin: '-72px 0px 0px 0px' },
    )
    olho.observe(alvo)
    return () => {
      olho.disconnect()
      raiz.classList.remove('in-acao-fora')
    }
  }, [])

  const linhas = [partir(titulo[0], 2), partir(titulo[1], 1)]
  const frase = linhas.map(([esquerda, direita], indice) => (
    <span key={esquerda} className="cs-h1-linha">
      {indice > 0 ? ' ' : null}
      <span className="cs-h1-e">{esquerda}</span> <span className="cs-h1-d">{direita}</span>
    </span>
  ))

  return (
    <section className="cs-comodo" aria-labelledby={id} data-comodo="">
      <div className="cs-parede cs-dia">
        <h1 id={id} className="cs-h1">
          {frase}
        </h1>
        <Traco nome="baba-tapete" className="cs-baba" />
        <span className="cs-chao" />
      </div>

      <div className="cs-parede cs-noite cs-noite-da-abertura">
        <p className="cs-h1" aria-hidden="true">
          {frase}
        </p>
        <Traco nome="baba-tapete" decorativo className="cs-baba" />
        <Traco nome="pai-colo" className="cs-pai" />
        <span className="cs-chao" />
      </div>

      <div className="cs-frente">
        <p className="cs-lide">{lide}</p>
        <div className="cs-acoes">
          <span ref={acao} className="cs-acao">
            <Botao variante="mel" to={primario.destino}>
              {primario.rotulo}
            </Botao>
          </span>
          <Link to={secundario.destino} className="cs-link">
            {secundario.rotulo}
          </Link>
        </div>
      </div>
    </section>
  )
}
