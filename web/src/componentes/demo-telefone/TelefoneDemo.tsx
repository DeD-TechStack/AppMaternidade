import { Component, useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react'
import { DEMO_CASCA, type FluxoDemoTelefone } from './textosCasca.ts'
import { useInertNaFaixa } from './useInertNaFaixa.ts'
import './demoTelefone.css'

export type { FluxoDemoTelefone }

interface PropsMotorDemo {
  fluxo: FluxoDemoTelefone
  aoFechar: () => void
}

type CarregadorMotor = () => Promise<{ default: ComponentType<PropsMotorDemo> }>

interface TelefoneDemoProps {
  /** Qual tela interativa do app montar dentro do telefone quando o visitante ativar a prévia. */
  fluxo: FluxoDemoTelefone
  /** Classe do slot de posicionamento na composição (ex.: co-p2-fone, co-p3-fone, co-so-fone, co-prova-fone). */
  className?: string
  /** Captura estática renderizada antes da interação, durante o carregamento e em caso de falha. */
  children?: ReactNode
  /** Carregador opcional (usado em testes para simular carga lenta ou rejeição do chunk). */
  carregarMotor?: CarregadorMotor
}

// Import dinâmico: o motor, as telas e os dados em memória só são baixados depois do primeiro toque.
const carregarMotorPadrao: CarregadorMotor = () => import('./DemoTelefoneMotor.tsx')

const RAIZ = import.meta.env.BASE_URL

function CapturaPadrao({ fluxo }: { fluxo: FluxoDemoTelefone }) {
  const arquivo = fluxo === 'hoje' ? 'hoje-n' : fluxo
  const base = `${RAIZ}composicao/a/${arquivo}`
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

interface PropsContencao {
  aoFalhar: () => void
  children: ReactNode
}

/** Contenção local: se o motor falhar em tempo de renderização, volta para a imagem sem quebrar a página. */
class ContencaoErroDemo extends Component<PropsContencao, { falhou: boolean }> {
  state = { falhou: false }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  componentDidCatch() {
    this.props.aoFalhar()
  }

  render() {
    return this.state.falhou ? null : this.props.children
  }
}

type FaseDemo = 'ociosa' | 'carregando' | 'pronta' | 'erro'

/**
 * Envolve um telefone estático da composição e o transforma em prévia interativa sob demanda:
 * - Antes do toque, durante a carga do chunk e em caso de erro, mantém intacta a captura estática e seu `alt`.
 * - Após o chunk resolver, monta os componentes reais do app em memória isolada dentro da moldura.
 * - Na faixa presa em 1440 (.co-fita), aplica `inert` enquanto o alvo estiver fora ou parcialmente recortado.
 */
export function TelefoneDemo({ fluxo, className, children, carregarMotor = carregarMotorPadrao }: TelefoneDemoProps) {
  const [fase, setFase] = useState<FaseDemo>('ociosa')
  const [Motor, setMotor] = useState<ComponentType<PropsMotorDemo> | null>(null)
  const envoltoriaRef = useRef<HTMLDivElement>(null)
  const gatilhoRef = useRef<HTMLButtonElement>(null)
  const montadoRef = useRef(true)
  const deveDevolverFoco = useRef(false)

  const ativa = fase === 'pronta' && Motor !== null
  const foraDaTela = useInertNaFaixa(envoltoriaRef, ativa)

  useEffect(() => {
    montadoRef.current = true
    return () => {
      montadoRef.current = false
    }
  }, [])

  const fechar = useCallback(() => {
    deveDevolverFoco.current = true
    setFase('ociosa')
  }, [])

  const aoFalharRender = useCallback(() => {
    deveDevolverFoco.current = true
    setMotor(null)
    setFase('erro')
  }, [])

  const abrir = useCallback(() => {
    if (fase === 'carregando') return
    if (Motor) {
      setFase('pronta')
      return
    }
    setFase('carregando')
    void carregarMotor()
      .then((modulo) => {
        if (!montadoRef.current) return
        setMotor(() => modulo.default)
        setFase('pronta')
      })
      .catch(() => {
        if (!montadoRef.current) return
        setFase('erro')
      })
  }, [fase, Motor, carregarMotor])

  useEffect(() => {
    if (!ativa && deveDevolverFoco.current) {
      deveDevolverFoco.current = false
      gatilhoRef.current?.focus({ preventScroll: true })
    }
  }, [ativa])

  const carregando = fase === 'carregando'

  return (
    <div
      ref={envoltoriaRef}
      className={`dt-envoltoria ${className ?? ''}`}
      data-demo-fluxo={fluxo}
      data-demo-ativa={ativa ? '' : undefined}
    >
      {ativa && Motor ? (
        <figure className="co-fone dt-moldura-ativa" inert={foraDaTela || undefined}>
          <div className="dt-tela-caixa">
            <ContencaoErroDemo aoFalhar={aoFalharRender}>
              <Motor fluxo={fluxo} aoFechar={fechar} />
            </ContencaoErroDemo>
          </div>
        </figure>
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
