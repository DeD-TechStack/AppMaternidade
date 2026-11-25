import { useEffect, useRef, useState, type RefObject } from 'react'
import { Link, NavLink } from 'react-router'
import { EntradaAvisos } from '../avisos/EntradaAvisos.tsx'
import { Botao } from '../base/Botao.tsx'
import { duracaoDeSaida, semMovimento } from '../comunidade/Dialogo.tsx'
import {
  DESTINO_CONTA,
  DESTINO_CRIAR_CONTA,
  DESTINO_ENTRAR,
  ITENS_DO_CABECALHO,
  ROTULO_CONTA,
  ROTULO_CRIAR_CONTA,
  ROTULO_ENTRAR,
  ROTULO_SAINDO,
  ROTULO_SAIR,
  type Contexto,
  type SituacaoDaConta,
} from './textos.ts'

const FOCAVEIS = 'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

/** O ponto de quebra do cabeçalho: de 1100 para cima valem os links de computador, e o menu não existe. */
const PONTO_DE_QUEBRA = 1100
const CONSULTA_COMPUTADOR = `(min-width: ${PONTO_DE_QUEBRA}px)`

/** A janela já passou do ponto de quebra? No jsdom (sem layout) é a largura que decide. */
const naLarguraDeComputador = () => window.innerWidth >= PONTO_DE_QUEBRA

interface Props {
  id: string
  aberto: boolean
  contexto: Contexto
  /** O espaço da conta: nada enquanto a sessão carrega, "Conta" e "Sair" com sessão, "Entrar" e "Criar conta" sem. */
  situacao: SituacaoDaConta
  saindo: boolean
  aoSair: () => void
  aoFechar: () => void
  /** O botão que abre o menu: o foco volta a ele ao fechar. */
  botao: RefObject<HTMLButtonElement | null>
}

/**
 * O menu abaixo de 1100 px: um painel de papel de altura cheia logo abaixo do cabeçalho, com os links em
 * Literata no alto (céu e rua) e o espaço da conta num bloco de cacau colado à borda de baixo do painel (o chão, na
 * zona do polegar): "Criar conta" em mel e "Entrar" em contorno de papel no site público; Avisos, "Conta" e "Sair"
 * com sessão. Enquanto o menu está aberto, o cabeçalho não mostra a pílula "Criar conta". É uma
 * divulgação (disclosure): o foco vai ao primeiro item ao abrir, o Tab segue do último item para a página
 * (sem prender o foco), o Esc fecha devolvendo o foco ao botão do menu e o menu fecha sozinho ao passar de 1100.
 */
export function MenuCelular({ id, aberto, contexto, situacao, saindo, aoSair, aoFechar, botao }: Props) {
  const painel = useRef<HTMLDivElement>(null)

  // A saída: ao fechar, o conteúdo fica na tela (inerte e escondido para o leitor de tela) enquanto o painel faz o
  // fade de styles/abrir-fechar.css, e só depois some. Sem movimento (reduzido ou sem `matchMedia`), some na hora.
  const [abertoAntes, setAbertoAntes] = useState(aberto)
  const [fechando, setFechando] = useState(false)
  if (aberto !== abertoAntes) {
    setAbertoAntes(aberto)
    setFechando(!aberto && !semMovimento())
  }
  useEffect(() => {
    if (!fechando) return
    const relogio = window.setTimeout(() => setFechando(false), duracaoDeSaida())
    return () => window.clearTimeout(relogio)
  }, [fechando])

  // Ao abrir, o foco vai ao primeiro item.
  useEffect(() => {
    if (!aberto) return
    painel.current?.querySelector<HTMLElement>(FOCAVEIS)?.focus()
  }, [aberto])

  // Ao passar do ponto de quebra o menu fecha (o foco não volta ao botão, que some ali).
  useEffect(() => {
    if (!aberto) return
    const aoRedimensionar = () => {
      if (naLarguraDeComputador()) aoFechar()
    }
    const aoMudarConsulta = (evento: { matches: boolean }) => {
      if (evento.matches) aoFechar()
    }
    const consulta = typeof window.matchMedia === 'function' ? window.matchMedia(CONSULTA_COMPUTADOR) : null
    if (consulta && typeof consulta.addEventListener === 'function') consulta.addEventListener('change', aoMudarConsulta)
    window.addEventListener('resize', aoRedimensionar)
    return () => {
      window.removeEventListener('resize', aoRedimensionar)
      if (consulta && typeof consulta.removeEventListener === 'function') consulta.removeEventListener('change', aoMudarConsulta)
    }
  }, [aberto, aoFechar])

  // Só o Esc é do menu: o Tab segue a ordem natural do documento (o painel é o último do cabeçalho).
  useEffect(() => {
    if (!aberto) return
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key !== 'Escape') return
      evento.preventDefault()
      aoFechar()
      botao.current?.focus()
    }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [aberto, aoFechar, botao])

  return (
    <div id={id} ref={painel} className="cm-menu-celular" data-menu-celular="" hidden={!aberto}>
      {aberto || fechando ? (
        <div className="cm-menu-corpo" inert={!aberto} aria-hidden={aberto ? undefined : true}>
          {/* Céu e rua: os links, sobre o papel, no alto. */}
          <div className="cm-area cm-menu-ruas">
            <ul className="cm-menu-lista">
              {ITENS_DO_CABECALHO[contexto].map((item) => (
                <li key={item.para}>
                  <NavLink to={item.para} end className="cm-menu-link cm-h3" onClick={aoFechar}>
                    {item.rotulo}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
          {/* Chão: o espaço da conta, num bloco de cacau que acompanha a borda de baixo do painel. */}
          {situacao === 'visitante' && contexto === 'publico' ? (
            <div className="cm-menu-acoes">
              <Botao variante="mel" to={DESTINO_CRIAR_CONTA}>
                {ROTULO_CRIAR_CONTA}
              </Botao>
              <Botao variante="contorno" to={DESTINO_ENTRAR}>
                {ROTULO_ENTRAR}
              </Botao>
            </div>
          ) : null}
          {situacao === 'com_sessao' ? (
            <div className="cm-menu-acoes">
              <EntradaAvisos variante="menu" aoFechar={aoFechar} />
              {/* Link do mesmo desenho do botão, para fechar o menu também quando a pessoa já está na Conta. */}
              <Link
                to={DESTINO_CONTA}
                className="cm-botao cm-botao-contorno alvo-toque"
                data-botao="contorno"
                data-tamanho="site"
                onClick={aoFechar}
              >
                {ROTULO_CONTA}
              </Link>
              <Botao variante="contorno" desativado={saindo} onClick={aoSair}>
                {saindo ? ROTULO_SAINDO : ROTULO_SAIR}
              </Botao>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
