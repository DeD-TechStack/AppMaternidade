import { Menu, Moon } from 'lucide-react'
import { BotaoIniciarMamada } from '../app/BotaoIniciarMamada.tsx'
import { NOME_SITE } from '../casca/textos.ts'
import { DesdeUltimoRegistro } from '../rotina/BlocosDoHoje.tsx'
import { diaPorExtenso } from '../rotina/diasDoHistorico.ts'
import { LinhaDoDia } from '../rotina/LinhaDoDia.tsx'
import { HISTORICO, HOJE, TITULOS } from '../../conteudo/rotina.ts'
import type { DetalhesRegistro, Registro, TipoRegistro } from '../../dados/rotina.tipos.ts'

// O dia das telas do Início: quarta-feira, 18/11/2026, na hora local de quem vê (a tela mostra a hora local,
// como o app). Os nomes são os da família das linhas do dia a dia (Ju, Ícaro e a avó Carla; a bebê é a Helo).
const DIA = '2026-11-18'
const FUSO = 'America/Sao_Paulo'
const BEBE = 'Helo'
const as = (hora: number, minuto: number) => new Date(2026, 10, 18, hora, minuto).toISOString()

type RegistroDaFigura = Registro & { autor: string }

function registro(
  id: string,
  tipo: TipoRegistro,
  inicio: [number, number],
  minutos: number | null,
  detalhes: DetalhesRegistro,
  autor: string,
): RegistroDaFigura {
  const comeco = as(inicio[0], inicio[1])
  const fim = minutos === null ? null : as(inicio[0], inicio[1] + minutos)
  return {
    id,
    familiaId: 'familia',
    bebeId: 'helo',
    tipo,
    inicio: comeco,
    fim,
    detalhes,
    nota: null,
    origem: 'ao_vivo',
    fuso: FUSO,
    deslocamentoMin: -180,
    criadoPor: autor,
    encerradoPor: fim ? autor : null,
    versao: 1,
    recebidoEm: fim ?? comeco,
    atualizadoEm: fim ?? comeco,
    excluidoEm: null,
    excluidoPor: null,
    autor,
  }
}

// O dia da Helo até a troca: a Ju e a avó Carla de dia, o Ícaro das 17:30 em diante. Do mais novo ao mais antigo.
// Cada resumo cabe numa linha da tela de 320 px (sem o lado da mamada nem o conteúdo da mamadeira).
const DO_DIA: readonly RegistroDaFigura[] = [
  registro('r7', 'fralda', [17, 30], null, { conteudo: 'coco' }, 'Ícaro'),
  registro('r6', 'mamada', [16, 0], 15, {}, 'Ju'),
  registro('r5', 'sono', [13, 20], 50, {}, 'Carla'),
  registro('r4', 'mamadeira', [11, 45], null, { ml: 120 }, 'Carla'),
  registro('r3', 'sono', [9, 30], 70, {}, 'Carla'),
]

// A noite: o que os outros anotaram desde as 19:00, para quem abre o app às 23:10.
const DA_NOITE: readonly RegistroDaFigura[] = [
  registro('n2', 'fralda', [19, 50], null, { conteudo: 'xixi' }, 'Ícaro'),
]

const nada = () => {}

/** A barra do topo do app no celular: o menu, o nome e a lua do modo madrugada. */
function BarraDoApp() {
  return (
    <div className="tl-barra">
      <Menu aria-hidden="true" className="size-6" strokeWidth={1.75} />
      <span className="tl-marca">{NOME_SITE}</span>
      <Moon aria-hidden="true" className="size-5" strokeWidth={1.75} />
    </div>
  )
}

/** O título de uma tela do app, com as classes do `TituloDaTela`; aqui são parágrafos, para a página ter um `h1` só. */
function TituloDaFigura({ titulo, linha }: { titulo: string; linha: string }) {
  return (
    <div className="tl-titulo">
      <p className="text-titulo-1 font-titulo font-semibold">{titulo}</p>
      {/* O hífen de "quarta-feira" não quebra a linha (o app faz o mesmo no título das telas). */}
      <p className="tl-linha font-titulo font-medium">{linha.replace(/-/g, '‑')}</p>
    </div>
  )
}

/**
 * O Histórico do dia 18/11, com as linhas do app (`LinhaDoDia`): quem anotou, o quê e a que horas. `noite`
 * veste o tema madrugada do app (as mesmas variáveis de `tema.css`).
 */
export function TelaHistorico({ noite = false }: { noite?: boolean }) {
  return (
    <div className="tl" data-tela-figura="historico" data-tema-local={noite ? 'madrugada' : undefined}>
      <BarraDoApp />
      <TituloDaFigura
        titulo={TITULOS.historico}
        linha={HISTORICO.linhaDoBebe(BEBE, HISTORICO.diaPorExtenso(diaPorExtenso(DIA), 'hoje'))}
      />
      <div className="tl-bloco">
        <p className="text-titulo-4 font-titulo font-semibold">{HISTORICO.registrosDoDia}</p>
        <ul className="border-y border-(--cor-fio-suave)">
          {DO_DIA.map((item) => (
            <LinhaDoDia key={item.id} registro={item} fuso={FUSO} autor={item.autor} para="/app/historico" />
          ))}
        </ul>
      </div>
    </div>
  )
}

/**
 * O Hoje às 23:10, no tema madrugada: o que os outros anotaram desde as 19:00 e, na metade de baixo da tela, o
 * botão de mel de iniciar mamada do app, com a hora da última.
 */
export function TelaHojeNoite() {
  const agora = Date.parse(as(23, 10))
  return (
    <div className="tl" data-tela-figura="hoje" data-tema-local="madrugada">
      <BarraDoApp />
      <TituloDaFigura titulo={TITULOS.hoje} linha={HOJE.linhaDoBebe(BEBE, '3 meses')} />
      <DesdeUltimoRegistro
        marcoEm={Date.parse(as(19, 0))}
        registros={DA_NOITE}
        fuso={FUSO}
        autorDe={(item) => item.criadoPor ?? ''}
        agora={agora}
      />
      <BotaoIniciarMamada aoIniciar={nada} ultima={HOJE.ultimaMamada('19:20', 'Ju')} className="tl-mamada" />
    </div>
  )
}
