import '../inicio-composicao/composicao.css'
import './naoEncontradaCasa.css'

/**
 * A rua da 404: a mesma placa da rua do fecho do Início (1672 x 642), em pé sobre a linha do chão, rente à borda direita.
 * Só uma janela acesa: a camada de luz inteira da rua vai por baixo de um `clip-path` (naoEncontradaCasa.css) que deixa
 * só a janela de cima e da esquerda do prédio pequeno e distante. A camada acende uma vez ao carregar (`co-acende`); com
 * movimento reduzido ela já nasce acesa. A imagem é a única da página e leva a descrição do deck; a camada de luz é
 * decorativa (`alt` vazio). Carrega na hora: é a imagem da primeira dobra. Os dois endereços partem da base do site
 * (`import.meta.env.BASE_URL`, lida na hora de desenhar).
 */
export function RuaApagada({ alt }: { alt: string }) {
  const raiz = import.meta.env.BASE_URL
  return (
    <div className="co-placa co-rua nf-rua">
      <img src={`${raiz}composicao/a/rua.webp`} width={1672} height={642} alt={alt} loading="eager" fetchPriority="high" decoding="async" />
      <img
        className="co-luz nf-luz"
        src={`${raiz}cenas/inicio-faixas/a05-rua-luz-1672w.png`}
        width={1672}
        height={642}
        alt=""
        loading="eager"
        decoding="async"
      />
    </div>
  )
}
