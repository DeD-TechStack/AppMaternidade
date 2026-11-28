import { Component, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { DEMO_CASCA, type FluxoDemoTelefone } from './textosCasca.ts'
import { useInertNaFaixa } from './useInertNaFaixa.ts'
import './demoTelefone.css'

export type { FluxoDemoTelefone }

interface PropsMotorDemo {
  fluxo: FluxoDemoTelefone
  aoFechar: () => void
  emCena?: boolean
}

type CarregadorMotor = () => Promise<{ default: ComponentType<PropsMotorDemo> }>

interface TelefoneDemoProps {
  fluxo: FluxoDemoTelefone
  className?: string
  children?: ReactNode
  emCena?: boolean
  carregarMotor?: CarregadorMotor
}

const carregarMotorPadrao: CarregadorMotor = () => import('./DemoTelefoneMotor.tsx')

function CapturaPadrao({ fluxo }: { fluxo: FluxoDemoTelefone }) {
  const base = `${import.meta.env.BASE_URL}composicao/a/${fluxo === 'hoje' ? 'hoje-n' : fluxo}`
  return (
    <figure className="co-fone">
      <img
        src={`${base}-780w.webp`}
        srcSet={`${base}-780w.webp 780w, ${base}-1170w.webp 1170w`}
        sizes="(min-width: 69em) 360px, 78vw"
        width={390}
        height={844}
        alt={DEMO_CASCA.nomes[fluxo]}
        loading="lazy"
        decoding="async"
      />
    </figure>
  )
}

class ContencaoErroDemo extends Component<{ aoFalhar: () => void; children: ReactNode }, { falhou: boolean }> {
  state = { falhou: false }
  static getDerivedStateFromError = () => ({ falhou: true })
  componentDidCatch() {
    this.props.aoFalhar()
  }
  render() {
    return this.state.falhou ? null : this.props.children
  }
}

export function TelefoneDemo({ fluxo, className, children, emCena = false, carregarMotor = carregarMotorPadrao }: TelefoneDemoProps) {
  const [fase, setFase] = useState<'ociosa' | 'carregando' | 'pronta' | 'erro'>('ociosa')
  const [Motor, setMotor] = useState<ComponentType<PropsMotorDemo> | null>(null)
  const [tentandoDeNovo, setTentandoDeNovo] = useState(false)
  const envoltoriaRef = useRef<HTMLDivElement>(null)
  const gatilhoRef = useRef<HTMLButtonElement>(null)
  const molduraRef = useRef<HTMLElement>(null)
  const montadoRef = useRef(true)
  const devolverFocoRef = useRef(false)

  const ativa = fase === 'pronta' && Motor !== null
  const foraDaTela = useInertNaFaixa(envoltoriaRef, ativa)
  const revelarNoTrilho = emCena && foraDaTela

  // Tab pode revelar o telefone sem deixar nenhum controle parcialmente visível receber foco.
  const mostrarNaFaixa = (elemento: HTMLDivElement) => {
    const palco = elemento.closest<HTMLElement>('.co-palco')
    const trilho = palco?.parentElement
    if (!palco || !trilho) return
    const progresso = Number.parseFloat(getComputedStyle(elemento).getPropertyValue('--co-foco-progresso'))
    const topo = Number.parseFloat(getComputedStyle(palco).top)
    if (!Number.isFinite(progresso) || !Number.isFinite(topo)) return
    const inicio = trilho.getBoundingClientRect().top + window.scrollY - topo
    const percurso = trilho.clientHeight - palco.clientHeight
    window.scrollTo({ top: inicio + progresso * percurso, behavior: 'instant' })
  }

  useEffect(() => {
    montadoRef.current = true
    return () => {
      montadoRef.current = false
    }
  }, [])

  const fechar = useCallback(() => {
    if (emCena) {
      molduraRef.current?.focus({ preventScroll: true })
      return
    }
    devolverFocoRef.current = true
    setFase('ociosa')
  }, [emCena])

  const aoFalharRender = useCallback(() => {
    devolverFocoRef.current = !emCena || !!molduraRef.current?.contains(document.activeElement)
    setMotor(null)
    setFase('erro')
  }, [emCena])

  const abrir = useCallback(() => {
    if (fase === 'carregando') return
    if (Motor) return setFase('pronta')
    setFase('carregando')
    void carregarMotor()
      .then((m) => {
        if (!montadoRef.current) return
        setMotor(() => m.default)
        setFase('pronta')
      })
      .catch(() => {
        if (montadoRef.current) setFase('erro')
      })
  }, [Motor, carregarMotor, fase])

  useEffect(() => {
    if (!emCena || fase !== 'ociosa') return
    const alvo = envoltoriaRef.current
    if (!alvo) return
    if (typeof IntersectionObserver === 'undefined') {
      let cancelada = false
      queueMicrotask(() => { if (!cancelada) abrir() })
      return () => { cancelada = true }
    }
    const observador = new IntersectionObserver((entradas) => {
      if (!entradas.some((entrada) => entrada.isIntersecting)) return
      observador.disconnect()
      abrir()
    }, { rootMargin: '35% 25%' })
    observador.observe(alvo)
    return () => observador.disconnect()
  }, [abrir, emCena, fase])

  useEffect(() => {
    if (!devolverFocoRef.current || fase === 'carregando') return
    if (!ativa || emCena) {
      devolverFocoRef.current = false
      const alvo = ativa ? molduraRef.current : gatilhoRef.current
      alvo?.focus({ preventScroll: true })
    }
  }, [ativa, emCena, fase])

  const carregando = fase === 'carregando'

  return (
    <div
      ref={envoltoriaRef}
      className={`dt-envoltoria ${className ?? ''}`}
      role={emCena ? 'region' : undefined}
      aria-label={emCena ? DEMO_CASCA.nomes[fluxo] : undefined}
      tabIndex={emCena ? (revelarNoTrilho || (!ativa && fase !== 'erro') ? 0 : -1) : undefined}
      onFocus={(evento) => {
        const elemento = evento.currentTarget
        if (!revelarNoTrilho || evento.target !== elemento || !elemento.matches(':focus-visible')) return
        requestAnimationFrame(() => {
          if (document.activeElement === elemento) mostrarNaFaixa(elemento)
        })
      }}
      data-demo-fluxo={fluxo}
      data-demo-em-cena={emCena ? '' : undefined}
      data-demo-ativa={ativa ? '' : undefined}
      data-demo-recorte={revelarNoTrilho ? '' : undefined}
    >
      {ativa && Motor ? (
        <>
          <figure
            ref={molduraRef}
            className="co-fone dt-moldura-ativa"
            aria-label={emCena ? DEMO_CASCA.nomes[fluxo] : undefined}
            tabIndex={emCena ? -1 : undefined}
            inert={foraDaTela || undefined}
          >
            <div className="dt-tela-caixa">
              <ContencaoErroDemo aoFalhar={aoFalharRender}>
                <Motor fluxo={fluxo} aoFechar={fechar} emCena={emCena} />
              </ContencaoErroDemo>
            </div>
          </figure>
          {emCena && foraDaTela ? (
            <div className="dt-poster-recorte" aria-hidden="true">
              {children ?? <CapturaPadrao fluxo={fluxo} />}
            </div>
          ) : null}
        </>
      ) : emCena ? (
        <div className="dt-poster" inert={foraDaTela || undefined}>
          {children ?? <CapturaPadrao fluxo={fluxo} />}
          {fase === 'erro' || (carregando && tentandoDeNovo) ? (
            <div className="dt-prontidao">
              <p role="status">{carregando ? DEMO_CASCA.abrindoFluxo(fluxo) : DEMO_CASCA.erroCarga}</p>
              <button
                ref={gatilhoRef}
                type="button"
                className="dt-gatilho alvo-toque"
                aria-disabled={carregando || undefined}
                onClick={() => {
                  if (carregando) return
                  devolverFocoRef.current = true
                  setTentandoDeNovo(true)
                  abrir()
                }}
              >
                {DEMO_CASCA.tentarDeNovo}
              </button>
            </div>
          ) : carregando ? (
            <p role="status" className="dt-prontidao">{DEMO_CASCA.abrindoFluxo(fluxo)}</p>
          ) : null}
        </div>
      ) : (
        <>
          <div className="dt-barra-gatilho" inert={foraDaTela || undefined}>
            <button
              ref={gatilhoRef}
              type="button"
              className="dt-gatilho alvo-toque"
              aria-label={carregando ? DEMO_CASCA.abrindoFluxo(fluxo) : DEMO_CASCA.experimentarFluxo(fluxo)}
              aria-busy={carregando || undefined}
              aria-disabled={carregando || undefined}
              onClick={abrir}
            >
              {carregando ? DEMO_CASCA.carregando : DEMO_CASCA.experimentar}
            </button>
            {fase === 'erro' ? (
              <p role="status" className="dt-erro-carga">
                {DEMO_CASCA.erroCarga}
              </p>
            ) : null}
          </div>
          {children ?? <CapturaPadrao fluxo={fluxo} />}
        </>
      )}
    </div>
  )
}
