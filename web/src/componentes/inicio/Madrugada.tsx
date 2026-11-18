import { useId } from 'react'
import { Link } from 'react-router'
import { INICIO } from '../../conteudo/textos.ts'
import { Aparelho } from './Aparelho.tsx'
import { TelaHojeNoite } from './Telas.tsx'
import { Traco } from './Traco.tsx'
import { Luz } from './movimentoDaCasa.tsx'
import './inicio.css'

const ROTULO_DA_TELA =
  'Tela Hoje do AppMaternidade no modo madrugada: o último registro da noite e o botão amarelo de iniciar mamada na metade de baixo.'

/**
 * A madrugada: uma cena só, de lado a lado, numa linha de chão. A mãe na cadeira de balanço, o abajur ao lado
 * dela e, dentro da luz do abajur, o aparelho com o Hoje do app no tema madrugada: o mel da luz é o mesmo do
 * botão de iniciar mamada na tela. É a única luz da página; o que está dentro do cone passa a ser traço de
 * cacau. A frase fica no alto, à esquerda, sobre a parede. Sem botão cheio: o caminho é um link de texto.
 */
export function Madrugada() {
  const id = useId()
  const { titulo, lide, botao } = INICIO.madrugada
  return (
    <section className="cs-madrugada" aria-labelledby={id}>
      <div className="cs-quadro cs-mad-quadro">
        <div className="cs-mad-texto">
          <h2 id={id} className="cs-h2 cs-h2-grande">
            <span>{titulo[0]}</span> <span>{titulo[1]}</span>
          </h2>
          <p className="cs-lide">{lide}</p>
          <Link to={botao.destino} className="cs-link">
            {botao.rotulo}
          </Link>
        </div>
        <div className="cs-cena cs-mad-cena">
          <Traco nome="mae-noite" className="cs-mad-traco" />
          <Luz className="cs-luz-abajur">
            <Traco nome="mae-noite" decorativo className="cs-mad-traco" />
          </Luz>
        </div>
        <Aparelho corpo="noite" className="cs-mad-ap" rotulo={ROTULO_DA_TELA}>
          <TelaHojeNoite />
        </Aparelho>
      </div>
      <span className="cs-chao cs-mad-chao" />
    </section>
  )
}
