import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useMatches } from 'react-router'
import { AREA_DA_ROTINA, useLuaDaCasca } from '../rotina/madrugada.ts'
import { navegacaoConta } from '../../rotas/conta.tsx'
import { navegacaoRotina } from '../../rotas/rotina.tsx'
import type { ErroDados } from '../../dados/comum.ts'
import { ResumoErro } from './Partes.tsx'
import { ProvedorSessao, useSessao } from './sessao.tsx'
import './rotina-conta.css'

export function CascaRotinaConta() {
  return (
    <div className="rotina-conta">
      <ProvedorSessao />
    </div>
  )
}

export function NavegacaoRotinaConta() {
  const { sair } = useSessao()
  const [saindo, setSaindo] = useState(false)
  const [falha, setFalha] = useState<ErroDados | null>(null)
  const resumo = useRef<HTMLDivElement>(null)
  const { madrugada, alternar } = useLuaDaCasca()
  const naRotina = useMatches().some(({ handle }) => (handle as { area?: unknown } | undefined)?.area === AREA_DA_ROTINA)

  useEffect(() => {
    if (falha) resumo.current?.focus()
  }, [falha])

  async function aoSair() {
    if (saindo) return
    setSaindo(true)
    setFalha(null)
    const resultado = await sair()
    if (!resultado.ok) setFalha(resultado.erro)
    setSaindo(false)
  }

  return (
    <>
      <nav aria-label="Rotina e conta" className="flex flex-wrap items-center gap-x-4 px-4">
        <Link className="alvo-toque inline-flex items-center" to="/">Início</Link>
        {[...navegacaoRotina, ...navegacaoConta].map(({ chave, destino, rotulo }) => (
          <NavLink key={chave} className="alvo-toque inline-flex items-center" to={destino}>{rotulo}</NavLink>
        ))}
        <NavLink className="alvo-toque inline-flex items-center" to="/app/conta">Conta</NavLink>
        <NavLink className="alvo-toque inline-flex items-center" to="/app/avisos">Avisos</NavLink>
        <button className="alvo-toque" type="button" disabled={saindo} onClick={() => void aoSair()}>
          {saindo ? 'Saindo…' : 'Sair'}
        </button>
        {naRotina ? (
          <button className="alvo-toque" type="button" aria-pressed={madrugada} onClick={alternar}>Modo madrugada</button>
        ) : null}
      </nav>
      {falha ? <ResumoErro erro={falha} refResumo={resumo} repetivel aoTentarDeNovo={() => void aoSair()} /> : null}
      <Outlet />
    </>
  )
}
