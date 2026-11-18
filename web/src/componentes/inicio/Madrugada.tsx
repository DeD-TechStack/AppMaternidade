import { useId } from 'react'
import { Link } from 'react-router'
import { INICIO } from '../../conteudo/textos.ts'
import { Aparelho } from './Aparelho.tsx'
import { TelaHojeNoite } from './Telas.tsx'
import { Traco } from './Traco.tsx'
import { Luz } from './movimentoDaCasa.tsx'
import './inicio.css'

const ROTULO_DA_TELA =
  'Tela Hoje do AppMaternidade no modo madrugada: o botão amarelo de iniciar mamada, a nota da avó e os registros da noite.'

/**
 * A madrugada: a casa toda de cacau. A frase grande, a mãe na cadeira de balanço sob a luz do abajur (o
 * desenho de traço em papel no escuro e em cacau dentro da luz) e o aparelho com o Hoje do app no tema
 * madrugada. Sem botão cheio: o caminho é um link de texto.
 */
export function Madrugada() {
  const id = useId()
  const { titulo, lide, botao } = INICIO.madrugada
  return (
    <section className="cs-madrugada" aria-labelledby={id}>
      <div className="cs-quadro cs-mad-quadro">
        <h2 id={id} className="cs-exibicao cs-mad-titulo">
          <span>{titulo[0]}</span> <span>{titulo[1]}</span>
        </h2>
        <div className="cs-mad-texto">
          <p className="cs-lide">{lide}</p>
          <Link to={botao.destino} className="cs-link">
            {botao.rotulo}
          </Link>
        </div>
        <div className="cs-cena cs-mad-cena">
          <Traco nome="mae-noite" className="cs-cena-traco" />
          <Luz className="cs-luz-abajur">
            <Traco nome="mae-noite" decorativo className="cs-cena-traco" />
          </Luz>
        </div>
        <Aparelho corpo="noite" className="cs-mad-ap" rotulo={ROTULO_DA_TELA}>
          <TelaHojeNoite />
        </Aparelho>
      </div>
    </section>
  )
}
