import { useCabecalhoNoite } from '../componentes/Layout.tsx'
import { RuaApagada } from '../componentes/nao-encontrada-casa/RuaApagada.tsx'
import { BotaoLargo, PaginaCasa } from '../componentes/secoes/index.ts'
import { TEXTOS_NAO_ENCONTRADA } from '../conteudo/casa/naoEncontrada.ts'
import { NOMES_DE_PAGINA } from '../conteudo/publicas-texto.ts'
import { useTituloDaPagina } from './publicas/useTitulo.ts'

/** O número escrito na parede: decoração, o `h1` já diz que a página não existe. */
const NUMERO_NA_PAREDE = '404'

const ID_TITULO = 'nf-titulo'

/**
 * A rota inexistente (REP-T4), na composição do Início: uma parede de noite, o número 404 escrito nela na cor da própria
 * parede, o `h1`, uma frase e o botão de mel para casa, e a rua em pé sobre a linha do chão, rente à borda direita, com
 * uma única janela acesa. A linha do chão (`--co-breu`) corta a largura toda no pé da primeira dobra, e o rodapé segue.
 */
export function NaoEncontrada() {
  useTituloDaPagina(NOMES_DE_PAGINA.naoEncontrada)
  useCabecalhoNoite()
  return (
    <main>
      <PaginaCasa>
        <div className="co nf">
          <section className="nf-cena" aria-labelledby={ID_TITULO}>
            <span className="co-fantasma nf-fantasma" aria-hidden="true">
              {NUMERO_NA_PAREDE}
            </span>
            <div className="co-texto nf-texto">
              <h1 id={ID_TITULO} className="co-h1">
                {TEXTOS_NAO_ENCONTRADA.titulo}
              </h1>
              <p className="co-lede nf-linha">{TEXTOS_NAO_ENCONTRADA.linha}</p>
              <div className="co-acoes">
                <BotaoLargo rotulo={TEXTOS_NAO_ENCONTRADA.acao} para="/" variante="mel" />
              </div>
            </div>
            <RuaApagada alt={TEXTOS_NAO_ENCONTRADA.alt} />
          </section>
        </div>
      </PaginaCasa>
    </main>
  )
}
