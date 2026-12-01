import janela from '../../assets/cenas/nao-encontrada/m11-janela-542w.webp'
import './publicasTexto-root.css'

/** A placa decorativa M11 do molde T2, servida pelo Vite sem transformação. */
export function PlacaDaRua() {
  return (
    <div className="pt-placa" aria-hidden="true">
      <img src={janela} width={542} height={421} alt="" decoding="async" fetchPriority="high" />
    </div>
  )
}
