import { Caderno } from '../componentes/inicio/Caderno.tsx'
import { Comodo } from '../componentes/inicio/Comodo.tsx'
import { Fechamento } from '../componentes/inicio/Fechamento.tsx'
import { Madrugada } from '../componentes/inicio/Madrugada.tsx'
import { Palco } from '../componentes/inicio/Palco.tsx'
import { PerguntasInicio } from '../componentes/inicio/PerguntasInicio.tsx'

/**
 * O Início, na direção "a casa acesa": o cômodo com a parede do dia e a parede da noite (o h1 atravessa a
 * emenda), a troca de turno com o Histórico de verdade no aparelho, a madrugada de cacau com o Hoje do app, o
 * dia seguinte na areia (o caderno e a nota da avó), as perguntas e o fechamento. Tudo o que é só do Início
 * fica em componentes/inicio; os textos vêm de conteudo/textos.ts.
 */
export function Inicio() {
  return (
    <main className="in-pagina">
      <Comodo />
      <Palco />
      <Madrugada />
      <Caderno />
      <PerguntasInicio />
      <Fechamento />
    </main>
  )
}
