import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useSearchParams } from 'react-router'
import { AreaDoLoginSocial } from '../../componentes/conta/AreaDoLoginSocial.tsx'
import { BotaoGoogle, erroDoRetornoOAuth, retornoDoGoogle } from '../../componentes/conta/BotaoGoogle.tsx'
import { Campo, CampoSenha } from '../../componentes/conta/Campos.tsx'
import { caminhoComVolta, destinoDepoisDeEntrar, urlDoSite, voltaValida } from '../../componentes/conta/destino.ts'
import { useEnvio } from '../../componentes/conta/envio.ts'
import { useFocoNoResumo } from '../../componentes/conta/foco.ts'
import { fusoDoAparelho } from '../../componentes/conta/fusos.ts'
import { NOME_DA_CONTA_MAX } from '../../componentes/conta/limitesDeNome.ts'
import { MolduraPublica } from '../../componentes/conta/MolduraPublica.tsx'
import { BOTAO_PRINCIPAL, Carregando, LINK_ALVO, RegiaoStatus, ResumoErro } from '../../componentes/conta/Partes.tsx'
import { useDadosConta, useSessao } from '../../componentes/conta/sessao.tsx'
import { erroDoEmail } from '../../componentes/conta/validarEmail.ts'
import { AVISO_BANCO_DEMONSTRACAO, COMUM, CRIAR_CONTA, LOGIN_GOOGLE, MANCHETES, TITULOS, textoDoErro } from '../../conteudo/conta.ts'
import { modoDados } from '../../dados/comum.ts'

// /criar-conta (RF-12). Cria o usuário no Auth com o nome nos metadados; com sessão devolvida,
// cria a conta com o nome e o fuso do aparelho e segue para o destino do RF-10. Sem sessão
// (Confirm email ligado), avisa na região de status e não cria a conta. Se a conta falhar depois
// do usuário, a pessoa fica com sessão e conta incompleta e o RF-10 a leva ao passo "Seu nome".
// Com banco, "Entrar com Google" também vale aqui: o Google devolve a pessoa a /entrar, que segue o RF-10
// (a conta incompleta passa pelo passo "Seu nome").
export function CriarConta() {
  const sessao = useSessao()
  const dados = useDadosConta()
  const location = useLocation()
  const [parametros] = useSearchParams()
  const volta = voltaValida(parametros.get('volta'))

  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erros, setErros] = useState<{ nome?: string; email?: string; senha?: string }>({})
  const [confirmacao, setConfirmacao] = useState<string | null>(null)
  const nomeRef = useRef<HTMLInputElement>(null)
  const emailRef = useRef<HTMLInputElement>(null)
  const senhaRef = useRef<HTMLInputElement>(null)
  const { estado, enviar, tentarDeNovo, enviando } = useEnvio()

  const erroDoEnvio = estado.fase === 'erro' ? estado.erro : null
  const campoDoErro = erroDoEnvio?.chave === 'senha_fraca' ? 'senha' : erroDoEnvio?.chave === 'email_invalido' ? 'email' : null
  const resumo = useFocoNoResumo(estado.fase === 'erro' && !campoDoErro ? estado : null)

  // O erro que o Supabase põe na URL ao voltar do Google: a frase do catálogo, nunca o texto cru. Some
  // quando a pessoa começa um envio, que traz o próprio resultado.
  const comBanco = modoDados() === 'supabase'
  const erroDoRetornoDaUrl = useMemo(
    () => (comBanco ? erroDoRetornoOAuth(location.search, location.hash) : null),
    [comBanco, location.search, location.hash],
  )
  const erroDoRetorno = estado.fase === 'ocioso' ? erroDoRetornoDaUrl : null
  const resumoDoRetorno = useFocoNoResumo(erroDoRetorno)

  useEffect(() => {
    if (estado.fase !== 'erro') return
    if (campoDoErro === 'senha') senhaRef.current?.focus()
    if (campoDoErro === 'email') emailRef.current?.focus()
  }, [estado, campoDoErro])

  if (sessao.estado === 'com_sessao') {
    return <Navigate to={destinoDepoisDeEntrar(volta, sessao.conta !== null)} replace />
  }

  function aoEnviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const novos: { nome?: string; email?: string; senha?: string } = {}
    if (!nome.trim()) novos.nome = COMUM.escrevaNome
    const erroDoFormato = erroDoEmail(email)
    if (erroDoFormato) novos.email = erroDoFormato
    if (!senha) novos.senha = COMUM.escrevaSenha
    setErros(novos)
    if (novos.nome) return nomeRef.current?.focus()
    if (novos.email) return emailRef.current?.focus()
    if (novos.senha) return senhaRef.current?.focus()

    const nomeLimpo = nome.trim()
    const emailLimpo = email.trim()
    const retorno = urlDoSite(caminhoComVolta('entrar', volta))
    void enviar({
      aoComecar: () => setConfirmacao(null),
      escrever: () => dados.criarUsuario(emailLimpo, senha, nomeLimpo, retorno),
      aoSucesso: async (criado) => {
        if (!criado) return
        if (!criado.comSessao) {
          setConfirmacao(CRIAR_CONTA.confirmacao(emailLimpo))
          return
        }
        // Qualquer falha aqui deixa a conta incompleta: o passo "Seu nome" a refaz.
        await dados.criarMinhaConta(nomeLimpo, fusoDoAparelho())
        await sessao.recarregarConta()
      },
    })
  }

  // O navegador sai da página para o Google; a sessão chega na volta, a /entrar, que segue o RF-10.
  function entrarComGoogle() {
    void enviar({
      aoComecar: () => setConfirmacao(null),
      escrever: () => dados.entrarComGoogle(retornoDoGoogle(volta)),
      aoSucesso: () => {},
    })
  }

  const carregando = sessao.estado === 'carregando'

  return (
    <MolduraPublica
      titulo={TITULOS.criarConta}
      manchete={MANCHETES.criarConta}
      frase={CRIAR_CONTA.frase}
      ocupado={carregando}
      ligacoes={
        <>
          <span>{CRIAR_CONTA.jaTemConta}</span>
          <Link to={caminhoComVolta('/entrar', volta)} className={LINK_ALVO}>
            {CRIAR_CONTA.entrar}
          </Link>
        </>
      }
    >
      <RegiaoStatus mensagem={confirmacao} />
      {erroDoRetorno ? (
        <ResumoErro erro={erroDoRetorno} texto={LOGIN_GOOGLE.erroDoRetorno} refResumo={resumoDoRetorno} />
      ) : null}
      <AreaDoLoginSocial>{comBanco ? <BotaoGoogle aoClicar={entrarComGoogle} ocupado={enviando} /> : null}</AreaDoLoginSocial>
      {carregando ? (
        <Carregando />
      ) : sessao.estado === 'erro' && sessao.erro ? (
        <ResumoErro erro={sessao.erro} repetivel aoTentarDeNovo={() => void sessao.recarregarConta()} />
      ) : (
        <form onSubmit={aoEnviar} noValidate className="flex flex-col gap-4">
          {erroDoEnvio && !campoDoErro ? (
            <ResumoErro
              erro={erroDoEnvio}
              repetivel={estado.fase === 'erro' && estado.tentarDeNovo}
              aoTentarDeNovo={() => void tentarDeNovo()}
              refResumo={resumo}
            >
              {erroDoEnvio.chave === 'email_em_uso' ? (
                <div className="flex flex-wrap gap-x-4 text-[var(--cor-texto)]">
                  <Link to={caminhoComVolta('/entrar', volta)} className={LINK_ALVO}>
                    {TITULOS.entrar}
                  </Link>
                  <Link to={caminhoComVolta('/recuperar-acesso', volta)} className={LINK_ALVO}>
                    {TITULOS.recuperarAcesso}
                  </Link>
                </div>
              ) : null}
            </ResumoErro>
          ) : null}
          <Campo
            rotulo={COMUM.rotuloNome}
            ajuda={COMUM.ajudaNome}
            maxLength={NOME_DA_CONTA_MAX}
            autoComplete="name"
            valor={nome}
            aoMudar={(valor) => {
              setNome(valor)
              setErros((antes) => ({ ...antes, nome: undefined }))
            }}
            erro={erros.nome}
            refEntrada={nomeRef}
            obrigatorio
          />
          <Campo
            rotulo={COMUM.rotuloEmail}
            tipo="email"
            autoComplete="email"
            valor={email}
            aoMudar={(valor) => {
              setEmail(valor)
              setErros((antes) => ({ ...antes, email: undefined }))
            }}
            erro={erros.email ?? (campoDoErro === 'email' && erroDoEnvio ? textoDoErro(erroDoEnvio) : null)}
            refEntrada={emailRef}
            obrigatorio
          />
          <CampoSenha
            rotulo={COMUM.rotuloSenha}
            ajuda={COMUM.ajudaSenha}
            autoComplete="new-password"
            valor={senha}
            aoMudar={(valor) => {
              setSenha(valor)
              setErros((antes) => ({ ...antes, senha: undefined }))
            }}
            erro={erros.senha ?? (campoDoErro === 'senha' && erroDoEnvio ? textoDoErro(erroDoEnvio) : null)}
            refEntrada={senhaRef}
            obrigatorio
          />
          {/* O aviso do banco de teste vem depois dos campos, junto dos termos, e não acima do primeiro campo (cartão COPY_criar-conta). */}
          {comBanco ? (
            <p data-aviso="banco-de-demonstracao" className="cm-pequeno">
              {AVISO_BANCO_DEMONSTRACAO}
            </p>
          ) : null}
          <div>
            <p className="cm-pequeno text-[var(--cor-texto-2)]">{CRIAR_CONTA.termos.frase}</p>
            <ul className="m-0 flex list-none flex-wrap gap-x-5 p-0">
              <li>
                <Link to="/termos" className={`${LINK_ALVO} cm-pequeno`}>
                  {CRIAR_CONTA.termos.termos}
                </Link>
              </li>
              <li>
                <Link to="/privacidade" className={`${LINK_ALVO} cm-pequeno`}>
                  {CRIAR_CONTA.termos.privacidade}
                </Link>
              </li>
            </ul>
          </div>
          <button type="submit" disabled={enviando} className={BOTAO_PRINCIPAL}>
            {enviando ? COMUM.criandoConta : CRIAR_CONTA.botao}
          </button>
        </form>
      )}
    </MolduraPublica>
  )
}
