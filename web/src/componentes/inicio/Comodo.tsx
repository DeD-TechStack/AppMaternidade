import { useEffect, useId, useRef } from 'react'
import { Link } from 'react-router'
import { motion, useScroll, useTransform } from 'motion/react'
import { usePrefereMovimentoReduzido } from '../../movimento/reduzido.ts'
import { Botao } from '../base/Botao.tsx'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

/**
 * A abertura, "a casa acesa": um cômodo só, com a parede do dia (papel) e a parede da noite (cacau), e uma
 * linha de chão que atravessa as duas. O h1 é uma linha de lado a lado e a emenda passa onde a frase vira:
 * "A rotina do bebê," fica no dia e "dividida com carinho." na noite. De dia, a avó chega com o carrinho; de
 * noite, o pai está com a bebê no colo; no meio, o texto e o botão. Uma regra de tinta só: a letra e o traço
 * levam a tinta da parede em que estão. O único mel da dobra é o botão.
 *
 * As duas paredes são duas camadas do mesmo tamanho, cada uma com a cena inteira na sua tinta; a da noite é
 * recortada na emenda (`--costura`). O h1 é um só: a cópia da camada da noite fica fora da árvore de
 * acessibilidade. Com movimento, a avó dá uns passos em direção à emenda conforme a página rola.
 */
export function Comodo() {
  const id = useId()
  const acao = useRef<HTMLSpanElement>(null)
  const reduzido = usePrefereMovimentoReduzido()
  const { scrollY } = useScroll()
  const passo = useTransform(scrollY, [0, 520], [0, 30])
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
  const andar = reduzido ? undefined : { x: passo }

  return (
    <section className="cs-comodo" aria-labelledby={id} data-comodo="">
      <div className="cs-parede cs-dia">
        <h1 id={id} className="cs-h1">
          {frase}
        </h1>
        <motion.div className="cs-avo" style={andar}>
          <Traco nome="avo-carrinho" />
        </motion.div>
        <span className="cs-chao" />
      </div>

      <div className="cs-parede cs-noite cs-noite-da-abertura">
        <p className="cs-h1" aria-hidden="true">
          {frase}
        </p>
        <motion.div className="cs-avo" style={andar}>
          <Traco nome="avo-carrinho" decorativo />
        </motion.div>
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
