import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { DEMO_CASCA, type FluxoDemoTelefone } from './textosCasca.ts'
import { useInertNaFaixa } from './useInertNaFaixa.ts'
import './demoTelefone.css'

export type { FluxoDemoTelefone }

export interface TelefoneDemoProps {
  /** Qual tela interativa do app montar dentro do telefone quando o visitante ativar a prévia. */
  fluxo: FluxoDemoTelefone
  /** Classe do slot de posicionamento na composição (ex.: co-p2-fone, co-p3-fone, co-so-fone, co-prova-fone). */
  className?: string
  /** Captura estática renderizada antes da interação (fallback sem JS e pré-LCP). */
  children?: ReactNode
}

// Import dinâmico: o motor, as telas e os dados em memória só são baixados depois do primeiro toque.
const MotorDemo = lazy(() => import('./DemoTelefoneMotor.tsx'))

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

/**
 * Envolve um telefone estático da composição e o transforma em prévia interativa sob demanda:
 * - Antes do toque (e sem JS), exibe exatamente a captura estática original sem baixar o motor da demo.
 * - Após tocar em "Experimentar", baixa o chunk da demo e monta os componentes reais do app em memória isolada.
 * - Na faixa presa em 1440 (.co-fita), aplica `inert` aos controles enquanto o telefone estiver fora da janela.
 */
export function TelefoneDemo({ fluxo, className, children }: TelefoneDemoProps) {
  const [ativa, setAtiva] = useState(false)
  const envoltoriaRef = useRef<HTMLDivElement>(null)
  const gatilhoRef = useRef<HTMLButtonElement>(null)
  const deveDevolverFoco = useRef(false)
  const foraDaTela = useInertNaFaixa(envoltoriaRef)

  const fechar = useCallback(() => {
    deveDevolverFoco.current = true
    setAtiva(false)
  }, [])

  useEffect(() => {
    if (!ativa && deveDevolverFoco.current) {
      deveDevolverFoco.current = false
      gatilhoRef.current?.focus({ preventScroll: true })
    }
  }, [ativa])

  return (
    <div
      ref={envoltoriaRef}
      className={`dt-envoltoria ${className ?? ''}`}
      data-demo-fluxo={fluxo}
      data-demo-ativa={ativa ? '' : undefined}
    >
      {ativa ? (
        <figure className="co-fone dt-moldura-ativa" inert={foraDaTela || undefined}>
          <div className="dt-tela-caixa">
            <Suspense
              fallback={
                <div className="dt-carregando" role="status">
                  {DEMO_CASCA.carregando}
                </div>
              }
            >
              <MotorDemo fluxo={fluxo} aoFechar={fechar} />
            </Suspense>
          </div>
        </figure>
      ) : (
        <>
          {children ?? <CapturaPadrao fluxo={fluxo} />}
          <div className="dt-barra-gatilho" inert={foraDaTela || undefined}>
            <button
              ref={gatilhoRef}
              type="button"
              className="dt-gatilho alvo-toque"
              aria-label={DEMO_CASCA.experimentarFluxo(fluxo)}
              onClick={() => setAtiva(true)}
            >
              {DEMO_CASCA.experimentar}
            </button>
          </div>
        </>
      )}
    </div>
  )
}
