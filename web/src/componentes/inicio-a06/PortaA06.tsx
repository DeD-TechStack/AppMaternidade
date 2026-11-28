import './porta-a06.css'

export function PortaA06({ arte, alt }: { arte: string; alt: string }) {
  return (
    <figure className="co-placa co-porta co-a06">
      <div className="co-a06-campo">
        <img className="co-a06-porta" src={`${arte}/a06/porta.webp`} width={981} height={1602} alt={alt} loading="lazy" decoding="async" />
        <img className="co-a06-mao" src={`${arte}/a06/mao-chave.webp`} width={1672} height={941} alt="" loading="lazy" decoding="async" />
      </div>
    </figure>
  )
}
