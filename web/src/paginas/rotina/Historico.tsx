import { useContext, useEffect, useRef, useState } from 'react'
import { parsePath, UNSAFE_DataRouterContext, useLocation, useNavigate } from 'react-router'
import { Trash2 } from 'lucide-react'
import { ALVO_APP } from '../../componentes/app/alvo.ts'
import { Botao } from '../../componentes/base/Botao.tsx'
import { Coluna, Colunas, Pilha } from '../../componentes/base/layout/index.ts'
import { PainelVazio } from '../../componentes/estado/PainelVazio.tsx'
import { AvisoDeFuso } from '../../componentes/rotina/AvisoDeFuso.tsx'
import { AvisoDeLista } from '../../componentes/rotina/AvisoDeLista.tsx'
import { AvisoDoPapel } from '../../componentes/rotina/AvisoDoPapel.tsx'
import { FiltrosDoHistorico } from '../../componentes/rotina/FiltrosDoHistorico.tsx'
import { LinhaDoDia, voltaAoRegistro } from '../../componentes/rotina/LinhaDoDia.tsx'
import { LinkDaRotina } from '../../componentes/rotina/LinkDaRotina.tsx'
import { SecaoDoHoje } from '../../componentes/rotina/SecaoDoHoje.tsx'
import { SemanaDoHistorico } from '../../componentes/rotina/SemanaDoHistorico.tsx'
import { SeletorDeDia } from '../../componentes/rotina/SeletorDeDia.tsx'
import { TelaRotina } from '../../componentes/rotina/TelaRotina.tsx'
import { TotaisDoDia } from '../../componentes/rotina/TotaisDoDia.tsx'
import { useRotina, type AcaoDaConfirmacao, type BebeAtivo } from '../../componentes/rotina/contexto.ts'
import { diaPorExtenso, seteDiasAte, somarDias } from '../../componentes/rotina/diasDoHistorico.ts'
import { lerParametros, urlDoHistorico, type Vista } from '../../componentes/rotina/parametrosHistorico.ts'
import { temAlgoParaSomar, totaisDoPeriodo, totaisPorDiaDaSemana } from '../../componentes/rotina/totaisHistorico.ts'
import { textoDoPapel } from '../../componentes/rotina/textoDoPapel.ts'
import { useAcoesDaRotina } from '../../componentes/rotina/useAcoesDaRotina.ts'
import { useSecao } from '../../componentes/rotina/useSecao.ts'
import { ESTADOS, HISTORICO, TITULOS } from '../../conteudo/rotina.ts'
import type { Resultado } from '../../dados/comum.ts'
import { diaDaFamilia, janelaDoDia, lerAparelho } from '../../dados/rotina.dia.ts'
import { LIMITES, type Lista, type Registro, type TipoRegistro } from '../../dados/rotina.tipos.ts'
import { focoDoEstado } from '../../prototipo/foco.ts'
import { useAgora } from '../../prototipo/useAgora.ts'
import { useTituloDaTela } from '../../prototipo/useTituloDaTela.ts'

const UM_MINUTO = 60_000
const SEPARADOR = '|'

interface DoDia {
  registros: Lista<Registro>
  sessoes: Lista<Registro>
}

const porInicio = (a: Registro, b: Registro) => Date.parse(a.inicio) - Date.parse(b.inicio) || (a.id < b.id ? -1 : 1)

/** `05/11`: o dia e o mês de um `AAAA-MM-DD`. */
const diaEMes = (dia: string) => `${dia.slice(8, 10)}/${dia.slice(5, 7)}`

function alvoNoCentroDoLink(link: HTMLAnchorElement): Element | null {
  const { left, top, width, height } = link.getBoundingClientRect()
  const x = left + width / 2
  const y = top + height / 2
  if (width <= 0 || height <= 0 || x < 0 || x >= window.innerWidth || y < 0 || y >= window.innerHeight) return null
  return document.elementFromPoint ? document.elementFromPoint(x, y) : link
}

const seletorDoCabecalho = 'header[data-cabecalho]'

function topoDoLinkSobCabecalho(link: HTMLAnchorElement): boolean {
  const cabecalho = document.querySelector(seletorDoCabecalho)?.getBoundingClientRect()
  if (!cabecalho) return false
  const { left, top, width, height } = link.getBoundingClientRect()
  const x = left + width / 2
  return x >= cabecalho.left && x < cabecalho.right && top < cabecalho.bottom && top + height / 2 >= cabecalho.bottom
}

function focarLinkRestaurado(link: HTMLAnchorElement) {
  let alvo = alvoNoCentroDoLink(link)
  // Preserve a rolagem do POP, salvo quando o cabeçalho encobre a linha, ainda que só o topo.
  if (alvo?.closest(seletorDoCabecalho) || (link.contains(alvo) && topoDoLinkSobCabecalho(link))) {
    link.closest('li')?.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
    alvo = alvoNoCentroDoLink(link)
  }
  if (link.contains(alvo)) link.focus({ preventScroll: true })
}

export function Historico() {
  const { ativo } = useRotina()
  if (!ativo) return null
  return <HistoricoDoBebe ativo={ativo} />
}

function HistoricoDoBebe({ ativo }: { ativo: BebeAtivo }) {
  const { dados, fecharConfirmacao, confirmacao } = useRotina()
  const acoes = useAcoesDaRotina()
  const { principal, focarTitulo } = useTituloDaTela()
  const navigate = useNavigate()
  const location = useLocation()
  const roteador = useContext(UNSAFE_DataRouterContext)?.router
  const [volta] = useState(() => roteador && voltaAoRegistro.get(roteador))
  const retomou = useRef(false)
  const agora = useAgora(UM_MINUTO)

  const bebeId = ativo.bebe.id
  const fuso = ativo.familia.fuso
  const hoje = diaDaFamilia(agora, fuso)
  const aparelho = lerAparelho(agora).fuso
  // Quem só vê (observador) ou lê um bebê arquivado recebe o texto do papel; ninguém grava neste histórico.
  const somenteLeitura = ativo.arquivado || ativo.papel === 'observador'
  const { dia, tipos, vista, canonica } = lerParametros(location.search, hoje)
  // Guarda o dia resolvido mesmo quando a URL usa o padrão de hoje, que pode mudar com o detalhe aberto.
  const { search: buscaDoHistorico = '' } = parsePath(urlDoHistorico({ dia, tipos, vista }))
  const retorno = volta?.localizacao === roteador?.state.location && volta?.busca === buscaDoHistorico ? volta : null

  useEffect(() => {
    if (roteador && volta && voltaAoRegistro.get(roteador) === volta) voltaAoRegistro.delete(roteador)
  }, [roteador, volta])

  // O foco no título dos links internos não deve rolar a entrada restaurada num POP do detalhe.
  useEffect(() => {
    if (!retorno && focoDoEstado(location.state) === 'titulo') focarTitulo()
  }, [retorno, location.key, location.state, focarTitulo])

  const acionar = (acao: AcaoDaConfirmacao) => {
    if (acao.chave !== 'tentar_de_novo') fecharConfirmacao()
    if (acao.chave === 'tentar_de_novo' ? confirmacao?.origem : !acao.para) focarTitulo()
    acao.executar()
  }

  // Qualquer parâmetro que não vale vira o padrão, e a URL é trocada pela forma canônica (substitui a entrada).
  useEffect(() => {
    if (location.search !== canonica) void navigate(`/app/historico${canonica}`, { replace: true })
  }, [location.search, canonica, navigate])

  // A chave composta refaz a leitura quando o dia ou a vista mudam (e recomeça a seção vazia).
  const chaveDoDia = vista === 'dia' ? [bebeId, 'dia', dia].join(SEPARADOR) : null
  const chaveDaSemana = vista === 'semana' ? [bebeId, 'semana', dia].join(SEPARADOR) : null

  const doDia = useSecao<DoDia>(chaveDoDia, async (chave): Promise<Resultado<DoDia>> => {
    const [bebe, , diaLido] = chave.split(SEPARADOR)
    const { de, ate } = janelaDoDia(diaLido, fuso)
    const [registros, sessoes] = await Promise.all([dados.doDia(bebe, diaLido), dados.sessoesDaJanela(bebe, de, ate)])
    if (!registros.ok) return registros
    if (!sessoes.ok) return sessoes
    return { ok: true, valor: { registros: registros.valor, sessoes: sessoes.valor } }
  })

  const daSemana = useSecao<DoDia>(chaveDaSemana, async (chave): Promise<Resultado<DoDia>> => {
    const [bebe, , fimLido] = chave.split(SEPARADOR)
    const dias = seteDiasAte(fimLido)
    const de = janelaDoDia(dias[0], fuso).de
    const ate = janelaDoDia(dias[6], fuso).ate
    const [registros, sessoes] = await Promise.all([dados.doIntervalo(bebe, de, ate), dados.sessoesDaJanela(bebe, de, ate)])
    if (!registros.ok) return registros
    if (!sessoes.ok) return sessoes
    return { ok: true, valor: { registros: registros.valor, sessoes: sessoes.valor } }
  })

  const ir = (escolha: { dia?: string; tipos?: readonly TipoRegistro[]; vista?: Vista }, substituir = false) =>
    void navigate(urlDoHistorico({ dia: escolha.dia ?? dia, tipos: escolha.tipos ?? tipos, vista: escolha.vista ?? vista }), {
      replace: substituir,
    })

  const relativo = dia === hoje ? 'hoje' : dia === somarDias(hoje, -1) ? 'ontem' : null
  const semana = seteDiasAte(dia)
  const linha =
    vista === 'dia'
      ? HISTORICO.linhaDoBebe(ativo.bebe.nome, HISTORICO.diaPorExtenso(diaPorExtenso(dia), relativo))
      : HISTORICO.linhaDaSemana(ativo.bebe.nome, diaEMes(semana[0]), diaEMes(semana[6]))
  const secaoAtual = vista === 'dia' ? doDia : daSemana
  useEffect(() => {
    if (!retorno || retomou.current || secaoAtual.estado === 'carregando') return
    // As linhas já entraram no DOM. Deixe o navegador assentar a rolagem antes de medir.
    let quadro = requestAnimationFrame(() => {
      quadro = requestAnimationFrame(() => {
        retomou.current = true
        if (document.activeElement !== document.body) return
        const link = principal.current?.querySelector<HTMLAnchorElement>(`[data-registros-do-dia] [data-registro="${retorno.id}"] a`)
        if (!link) focarTitulo()
        else focarLinkRestaurado(link)
      })
    })
    return () => cancelAnimationFrame(quadro)
  }, [retorno, secaoAtual.estado, principal, focarTitulo])
  const autorDe = (registro: Registro) => acoes.nomeDoAutor(registro.criadoPor, registro.familiaId)

  function conteudoDoDia(lido: DoDia) {
    const { de, ate } = janelaDoDia(dia, fuso)
    const visiveis = lido.registros.itens.filter((registro) => tipos.includes(registro.tipo)).sort(porInicio)
    const incompleta = lido.registros.incompleta || lido.sessoes.incompleta
    const totais = totaisDoPeriodo(lido.registros.itens, lido.sessoes.itens, Date.parse(de), Date.parse(ate), tipos)
    return (
      <Pilha vao="bloco">
        {lido.registros.incompleta ? <AvisoDeLista limite={LIMITES.doDia} dado="doDia" /> : null}
        {lido.sessoes.incompleta ? <AvisoDeLista limite={LIMITES.sessoesDaJanela} dado="sessoes" /> : null}
        {incompleta ? (
          <Pilha as="section" vao="pilha" aria-labelledby="historico-resumo" data-resumo-do-dia="">
            <h2 id="historico-resumo" className="text-titulo-4 font-titulo font-semibold">
              {HISTORICO.resumoDoDia}
            </h2>
            <p className="text-(--cor-texto-2)">{ESTADOS.demaisParaSomar}</p>
          </Pilha>
        ) : temAlgoParaSomar(totais) ? (
          <TotaisDoDia totais={totais} />
        ) : null}
        <Pilha as="section" vao="pilha" aria-labelledby="historico-registros" data-registros-do-dia="">
          <h2 id="historico-registros" className="text-titulo-4 font-titulo font-semibold">
            {HISTORICO.registrosDoDia}
          </h2>
          {visiveis.length === 0 ? (
            <PainelVazio texto={HISTORICO.semRegistros} />
          ) : (
            <ul className="border-y border-(--cor-fio-suave)">
              {visiveis.map((registro) => (
                <LinhaDoDia
                  key={registro.id}
                  registro={registro}
                  fuso={fuso}
                  autor={autorDe(registro)}
                  para={`/app/registro/${registro.id}`}
                  buscaDoHistorico={buscaDoHistorico}
                />
              ))}
            </ul>
          )}
        </Pilha>
      </Pilha>
    )
  }

  function conteudoDaSemana(lido: DoDia) {
    const incompleta = lido.registros.incompleta || lido.sessoes.incompleta
    const dias = totaisPorDiaDaSemana(lido.registros.itens, lido.sessoes.itens, semana, fuso)
    const vazia = lido.registros.itens.length === 0 && lido.sessoes.itens.length === 0
    return (
      <Pilha vao="pilha">
        {lido.registros.incompleta ? <AvisoDeLista limite={LIMITES.doIntervalo} dado="semana" /> : null}
        {lido.sessoes.incompleta ? <AvisoDeLista limite={LIMITES.sessoesDaJanela} dado="sessoes" /> : null}
        {incompleta ? (
          <p className="text-(--cor-texto-2)">{ESTADOS.demaisParaSomar}</p>
        ) : (
          <>
            {vazia ? <PainelVazio texto={HISTORICO.semRegistrosNaSemana} /> : null}
            <SemanaDoHistorico dias={dias} urlDoDia={(diaDaLinha) => urlDoHistorico({ dia: diaDaLinha, tipos, vista: 'dia' })} />
          </>
        )}
      </Pilha>
    )
  }

  const secao =
    vista === 'dia' ? (
      <SecaoDoHoje secao={doDia} titulo={HISTORICO.registrosDoDia} papel={ativo.papel}>
        {conteudoDoDia}
      </SecaoDoHoje>
    ) : (
      <SecaoDoHoje secao={daSemana} titulo={HISTORICO.resumoDaSemana} papel={ativo.papel}>
        {conteudoDaSemana}
      </SecaoDoHoje>
    )
  // Sem nenhum dado para mostrar, o aviso do erro e o "Tentar de novo" vêm antes das vistas e dos filtros, na primeira tela.
  const falhouSemDados = secaoAtual.estado === 'erro' && secaoAtual.dados === null

  return (
    <TelaRotina
      tela="historico"
      principal={principal}
      acionar={acionar}
      titulo={TITULOS.historico}
      linha={linha}
      ocupada={secaoAtual.estado === 'carregando'}
      lateral={
        <div className="pb-2">
          <LinkDaRotina to="/app/lixeira" variante="contorno" icone={<Trash2 />}>
            {HISTORICO.lixeira}
          </LinkDaRotina>
        </div>
      }
    >
      <Pilha vao="bloco">
        {falhouSemDados ? secao : null}
        {somenteLeitura || aparelho !== fuso ? (
          <Pilha vao="pilha">
            {somenteLeitura ? <AvisoDoPapel texto={textoDoPapel(ativo)} /> : null}
            {aparelho !== fuso ? <AvisoDeFuso aparelho={aparelho} familia={fuso} /> : null}
          </Pilha>
        ) : null}
        {/* As bases em rem empilham as colunas quando o texto cresce, sem comprimir os registros. */}
        <Colunas className="flex flex-wrap" vao="bloco" alinhar="inicio" data-grade-do-historico="">
          <Pilha className="flex-[1_1_24rem]" vao="pilha" dataH="coluna" data-controles-do-historico="">
            <div role="group" aria-label={HISTORICO.vistas} className="flex flex-wrap gap-2" data-vistas="">
              <Botao variante={vista === 'dia' ? 'primario' : 'contorno'} tamanho="app" className={ALVO_APP} aria-pressed={vista === 'dia'} onClick={() => ir({ vista: 'dia' })}>
                {HISTORICO.dia}
              </Botao>
              <Botao
                variante={vista === 'semana' ? 'primario' : 'contorno'}
                tamanho="app"
                className={ALVO_APP}
                aria-pressed={vista === 'semana'}
                onClick={() => ir({ vista: 'semana' })}
              >
                {HISTORICO.semana}
              </Botao>
            </div>
            <SeletorDeDia dia={dia} hoje={hoje} aoEscolher={(novo) => ir({ dia: novo })} />
            {vista === 'dia' ? <FiltrosDoHistorico tipos={tipos} aoMudar={(novos) => ir({ tipos: novos }, true)} /> : null}
          </Pilha>
          {falhouSemDados ? null : <Coluna className="flex-[2_1_36rem]" data-conteudo-do-historico="">{secao}</Coluna>}
        </Colunas>
      </Pilha>
    </TelaRotina>
  )
}
