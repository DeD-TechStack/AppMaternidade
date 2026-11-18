import { useId } from 'react'
import { INICIO } from '../../conteudo/textos.ts'
import { Traco } from './Traco.tsx'
import './inicio.css'

/**
 * O dia seguinte, no chão de areia. Aqui a letra é a imagem: o que o app faz que o caderno não faz, em quatro
 * linhas grandes (sem tabela, sem cartão). À direita, a babá no tapete com a bebê, de pé na borda de baixo da
 * faixa, ao lado da linha que fala dela.
 */
export function Caderno() {
  const id = useId()
  const { titulo, linhas } = INICIO.tabela

  return (
    <section className="cs-caderno" aria-labelledby={id}>
      <div className="cs-quadro cs-cad-grade">
        <div className="cs-cad-texto">
          <h2 id={id} className="cs-h2">
            {titulo[0]} {titulo[1]}
          </h2>
          <ul className="cs-cad-lista">
            {linhas
              .filter((linha) => linha.app && !linha.caderno)
              .map((linha) => (
                <li key={linha.necessidade}>{linha.necessidade}</li>
              ))}
          </ul>
        </div>
        <Traco nome="baba-tapete" className="cs-cad-baba" />
      </div>
    </section>
  )
}
