import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import { Botao } from '../base/Botao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

/**
 * A abertura, "a casa acesa": um cômodo com a parede do dia (papel) e a parede da noite (cacau). A emenda
 * entre as duas passa pelo meio do h1: cada metade da frase leva a tinta da parede em que está. De dia, a babá
 * no tapete; do outro lado da emenda, o pai chega e pega a bebê na luz que vem do cômodo aceso.
 *
 * As duas paredes são duas camadas do mesmo tamanho; a da noite é recortada na emenda (`--costura`). O h1 é
 * um só: a cópia da camada da noite é um parágrafo fora da árvore de acessibilidade.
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

  const frase = (
    <>
      <span className="cs-h1-a">{titulo[0]}</span> <span className="cs-h1-b">{titulo[1]}</span>
    </>
  )

  return (
    <section className="cs-comodo" aria-labelledby={id} data-comodo="">
      <div className="cs-parede cs-dia">
        <div className="cs-piso" />
        <h1 id={id} className="cs-h1">
          {frase}
        </h1>
        <Traco nome="baba-tapete" className="cs-baba" />
      </div>

      <div className="cs-parede cs-noite cs-noite-entra">
        <div className="cs-piso" />
        <p className="cs-h1" aria-hidden="true">
          {frase}
        </p>
        <Traco nome="pai-colo" className="cs-pai" />
        <div className="cs-luz cs-luz-porta" aria-hidden="true">
          <Traco nome="pai-colo" decorativo className="cs-pai" />
        </div>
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
