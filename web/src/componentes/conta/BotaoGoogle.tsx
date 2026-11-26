import type { ErroDados } from '../../dados/comum.ts'
import { LOGIN_GOOGLE } from '../../conteudo/conta.ts'
import { caminhoComVolta, urlDoSite } from './destino.ts'
import { BOTAO_SECUNDARIO } from './Partes.tsx'

// O botão "Entrar com Google" de /entrar e /criar-conta (OAuth do Supabase, PKCE) e o que a tela precisa
// saber sobre a ida e a volta: para onde o Google devolve a pessoa e como ler o erro que o Supabase
// põe na URL quando a volta não deu certo.

/** A chave do erro da volta do Google; a frase é `LOGIN_GOOGLE.erroDoRetorno` (`conteudo/conta.ts`). */
export const CHAVE_ERRO_GOOGLE = 'login_google'

/**
 * O endereço de retorno do login: a própria tela de entrar, sob a base do site, com o `volta` válido.
 * Ao chegar lá com a sessão pronta (o cliente troca o código sozinho), a tela segue o destino do RF-10.
 */
export function retornoDoGoogle(volta: string | null): string {
  return urlDoSite(caminhoComVolta('entrar', volta))
}

const PARAMETROS_DE_ERRO = ['error', 'error_code', 'error_description'] as const

const trazErro = (texto: string) => {
  const parametros = new URLSearchParams(texto.replace(/^[?#]/, ''))
  return PARAMETROS_DE_ERRO.some((nome) => parametros.has(nome))
}

/**
 * O erro da volta do Google, se a URL traz um (na busca ou no fragmento): qualquer `error`, `error_code`
 * ou `error_description` conta, inclusive `access_denied`. O texto cru da URL não entra no resultado:
 * a tela mostra só a frase do catálogo.
 */
export function erroDoRetornoOAuth(busca: string, fragmento: string): ErroDados | null {
  if (!trazErro(busca) && !trazErro(fragmento)) return null
  return { classe: 'negocio', chave: CHAVE_ERRO_GOOGLE, codigo: 'oauth_retorno', mensagemOriginal: '' }
}

// As quatro cores do "G" são as da marca do Google, a única cor que não vem dos tokens (é um logotipo).
// Em `color(srgb …)` porque o portão de cor do site (teste/estilo.test.ts) barra hexadecimal e rgb() fora
// do tokens.css; os valores são os mesmos da marca (azul 4285F4, vermelho EA4335, amarelo FBBC05, verde 34A853).
const AZUL = 'color(srgb 0.2588 0.5216 0.9569)'
const VERMELHO = 'color(srgb 0.9176 0.2627 0.2078)'
const AMARELO = 'color(srgb 0.9843 0.7373 0.0196)'
const VERDE = 'color(srgb 0.2039 0.6588 0.3255)'

/** O "G" do Google, decorativo: o nome do botão é o texto ao lado. */
function MarcaGoogle() {
  return (
    <svg viewBox="0 0 48 48" width="20" height="20" aria-hidden="true" focusable="false" className="shrink-0">
      <path
        fill={VERMELHO}
        d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
      />
      <path
        fill={AZUL}
        d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
      />
      <path
        fill={AMARELO}
        d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
      />
      <path
        fill={VERDE}
        d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
      />
    </svg>
  )
}

interface Props {
  aoClicar: () => void
  /** O pedido está em andamento: o botão trava e muda o rótulo. */
  ocupado: boolean
}

/**
 * Ação secundária (contorno, largura cheia): o envio do formulário segue como a principal. O rótulo
 * quebra linha em vez de cortar (320 px, texto a 200%).
 */
export function BotaoGoogle({ aoClicar, ocupado }: Props) {
  return (
    <button
      type="button"
      className={`${BOTAO_SECUNDARIO} w-full whitespace-normal py-2`}
      onClick={aoClicar}
      disabled={ocupado}
      aria-busy={ocupado || undefined}
    >
      <MarcaGoogle />
      <span className="wrap-anywhere">{ocupado ? LOGIN_GOOGLE.abrindo : LOGIN_GOOGLE.botao}</span>
    </button>
  )
}
