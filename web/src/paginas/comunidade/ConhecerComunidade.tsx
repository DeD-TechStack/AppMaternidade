import { useContext, useEffect, useRef, type ContextType, type MouseEvent } from 'react'
import { Link, UNSAFE_DataRouterContext, useHref, useLocation } from 'react-router'
import { Botao } from '../../componentes/base/Botao.tsx'
import { Cartao } from '../../componentes/base/layout/Cartao.tsx'
import { Pilha } from '../../componentes/base/layout/Pilha.tsx'
import { Selo, AvisoDeSaude } from '../../componentes/comunidade/Avisos.tsx'
import { Faixa } from '../../componentes/comunidade/Faixa.tsx'
import { TituloDaTela } from '../../componentes/comunidade/Quadro.tsx'
import { LINK_ALVO } from '../../componentes/conta/Partes.tsx'
import { CONHECER_COMUNIDADE as TEXTO } from '../../conteudo/comunidade.ts'
import { fixtureComunidadeDemonstracao } from '../../dados/comunidade.demonstracao.ts'
import './comunidade.css'

// Projeção de exibição da fixture fictícia de produção. Nenhum adaptador, sessão,
// perfil, vínculo, identificador ou registro real participa desta leitura pública.
const espacos = (fixtureComunidadeDemonstracao.espacos ?? []).map(({ nome }) => nome)
const exemplos = (fixtureComunidadeDemonstracao.topicos ?? [])
  .filter(({ estado }) => estado === 'visivel')
  .map(({ titulo, corpo }) => ({ titulo, corpo }))

const CAMINHO_DAS_REGRAS = '/regras-da-comunidade'
type Roteador = NonNullable<ContextType<typeof UNSAFE_DataRouterContext>>['router']
const retornosDasRegras = new WeakMap<Roteador, { chave: string; x: number; y: number }>()

export function ConhecerComunidade() {
  const roteador = useContext(UNSAFE_DataRouterContext)?.router
  const { key } = useLocation()
  const destinoDasRegras = useHref(CAMINHO_DAS_REGRAS)
  const linkDasRegras = useRef<HTMLAnchorElement>(null)
  const retorno = roteador && retornosDasRegras.get(roteador)
  const restaurarFoco = retorno?.chave === key

  function lembrarAtivacaoDasRegras(evento: MouseEvent<HTMLAnchorElement>) {
    if (!roteador || evento.defaultPrevented || evento.button !== 0 || evento.detail !== 0 ||
      evento.currentTarget !== document.activeElement || evento.metaKey || evento.ctrlKey || evento.altKey || evento.shiftKey) return

    // Só vale para o POP direto entre as duas entradas desta navegação.
    const origem = { chave: key, x: window.scrollX, y: window.scrollY }
    let chaveDasRegras: string | undefined
    const parar = roteador.subscribe(({ historyAction, location }) => {
      if (chaveDasRegras === undefined && location.key === key) return
      if (chaveDasRegras === undefined && historyAction === 'PUSH' && location.pathname === destinoDasRegras) {
        chaveDasRegras = location.key
        return
      }
      if (location.key === chaveDasRegras) return
      parar()
      if (historyAction === 'POP' && chaveDasRegras !== undefined && location.key === key) {
        retornosDasRegras.set(roteador, origem)
        const limpar = roteador.subscribe(({ location: seguinte }) => {
          if (seguinte.key === key) return
          retornosDasRegras.delete(roteador)
          limpar()
        })
      }
    })
  }

  useEffect(() => {
    if (!retorno || retorno.chave !== key) return
    // O navegador pode restaurar a rolagem depois do popstate.
    const quadro = requestAnimationFrame(() => {
      const link = linkDasRegras.current
      if (!link) return
      link.focus({ preventScroll: true })
      function estaNaVista(alvo: HTMLAnchorElement) {
        const { top, bottom } = alvo.getBoundingClientRect()
        const vista = window.visualViewport
        const topoDaVista = vista?.offsetTop ?? 0
        const alturaDaVista = vista?.height ?? window.innerHeight
        const topoUtil = Math.max(topoDaVista, parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0)
        return top >= topoUtil && bottom <= topoDaVista + alturaDaVista
      }
      if (estaNaVista(link)) return
      // A casca também rola ao topo em trocas de página. Recupere a posição da ativação se necessário.
      if (window.scrollX !== retorno.x || window.scrollY !== retorno.y) {
        window.scrollTo({ left: retorno.x, top: retorno.y, behavior: 'instant' })
      }
      if (!estaNaVista(link)) link.scrollIntoView({ block: 'nearest', behavior: 'instant' })
    })
    return () => cancelAnimationFrame(quadro)
  }, [retorno, key])

  return (
    <main className="wrap-anywhere">
      <Faixa>
        <Pilha vao="bloco">
          <Pilha vao="grupo" className="conhecer-comunidade-abertura">
            <Selo />
            {restaurarFoco ? (
              // Neste POP, o título não deve competir pelo foco nem zerar a rolagem.
              <h1 className="cm-h2 text-titulo-1 alvo-foco wrap-anywhere" tabIndex={-1}>{TEXTO.titulo}</h1>
            ) : <TituloDaTela>{TEXTO.titulo}</TituloDaTela>}
            <p className="cm-lide text-abertura max-w-leitura">{TEXTO.lide}</p>
            <AvisoDeSaude />
          </Pilha>
          <Pilha as="section" vao="pilha" aria-labelledby="conhecer-espacos">
            <h2 id="conhecer-espacos" className="cm-h3 text-titulo-3">{TEXTO.espacos}</h2>
            <ul className="conhecer-comunidade-assuntos max-w-leitura">
              {espacos.map((nome) => <li key={nome}>{nome}</li>)}
            </ul>
          </Pilha>
          <Pilha as="section" vao="pilha" aria-labelledby="conhecer-exemplos">
            <h2 id="conhecer-exemplos" className="cm-h3 text-titulo-3">{TEXTO.exemplos}</h2>
            <p className="max-w-leitura" role="note">{TEXTO.aviso}</p>
            {exemplos.map(({ titulo, corpo }) => (
              <Cartao as="article" key={titulo} className="max-w-leitura border border-[var(--cor-fio-suave)] bg-[var(--cor-cartao)]">
                <Pilha>
                  <p className="text-pequeno">{TEXTO.exemplo}</p>
                  <h3 className="cm-h4 text-titulo-4">{titulo}</h3>
                  <p>{corpo}</p>
                </Pilha>
              </Cartao>
            ))}
          </Pilha>
          <Pilha className="items-start">
            <p className="max-w-leitura">{TEXTO.acesso}</p>
            <Botao to="/app/comunidade">{TEXTO.participar}</Botao>
            <Link ref={linkDasRegras} to={CAMINHO_DAS_REGRAS} onClick={lembrarAtivacaoDasRegras} className={LINK_ALVO}>{TEXTO.regras}</Link>
          </Pilha>
        </Pilha>
      </Faixa>
    </main>
  )
}
