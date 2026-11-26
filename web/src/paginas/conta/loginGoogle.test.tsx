import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react'
import { LOGIN_GOOGLE, TEXTOS_ERRO } from '../../conteudo/conta.ts'
import type { Resultado } from '../../dados/comum.ts'
import { erroDaChave } from '../../dados/conta.erros.ts'
import { criarDadosContaMemoria } from '../../dados/conta.memoria.ts'
import { criarFixtureDeTeste, renderizarComDados } from '../../teste/renderizarComDados.tsx'

// "Entrar com Google" em /entrar e /criar-conta (OAuth do Supabase, PKCE): o botão só existe com
// banco; o clique pede o login ao banco uma vez, com o retorno sob a base do site; e o erro que o
// Supabase põe na URL ao voltar aparece com a frase do catálogo, nunca com o texto cru. Sem rede:
// a memória é injetada e `entrarComGoogle` é um espião.

const BASE = `${window.location.origin}${import.meta.env.BASE_URL}`
const TELAS = ['/entrar', '/criar-conta'] as const
const ERRO_DA_URL =
  'error=access_denied&error_code=bad_oauth_callback&error_description=Texto+cru+do+provedor'

beforeEach(() => {
  sessionStorage.clear()
  localStorage.clear()
})

afterEach(() => {
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

function comBanco() {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => {
      throw new Error('o teste chamou a rede')
    }),
  )
  vi.stubEnv('VITE_SUPABASE_URL', 'https://exemplo.invalid')
  vi.stubEnv('VITE_SUPABASE_ANON_KEY', 'chave-ficticia')
}

type RespostaDoLogin = Resultado<null> | Promise<Resultado<null>>

/** A memória dos testes, com `entrarComGoogle` espiado (nada vai à rede). */
function memoriaComEspiao(resposta: RespostaDoLogin = { ok: true, valor: null }) {
  const dados = criarDadosContaMemoria(criarFixtureDeTeste(Date.now()))
  const espiao = vi.spyOn(dados, 'entrarComGoogle').mockImplementation(() => Promise.resolve(resposta))
  return { dados, espiao }
}

const botaoGoogle = () => screen.queryByRole('button', { name: LOGIN_GOOGLE.botao })
const area = (container: HTMLElement) => container.querySelector('[data-area="login-social"]')
const textoDaPagina = () => document.body.textContent ?? ''

describe('com banco: o botão', () => {
  for (const tela of TELAS) {
    it(`${tela}: aparece na área do login social, acima do formulário, e o envio do formulário segue o principal`, async () => {
      comBanco()
      const { dados } = memoriaComEspiao()
      const { container } = renderizarComDados(tela, { dados })
      const botao = await screen.findByRole('button', { name: 'Entrar com Google' })
      expect(area(container)!.contains(botao)).toBe(true)
      expect(botao.getAttribute('type')).toBe('button')
      const formulario = container.querySelector('form')!
      expect(botao.compareDocumentPosition(formulario) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
      expect(formulario.contains(botao)).toBe(false)
      // O envio do formulário é a ação principal; o do Google é o secundário.
      const envio = within(formulario).getByRole('button', { name: tela === '/entrar' ? 'Entrar' : 'Criar conta' })
      expect(envio.className).toContain('cm-botao-primario')
      expect(botao.className).toContain('cm-botao-contorno')
      // O separador é texto, sem controle.
      const separador = within(area(container) as HTMLElement).getByText(LOGIN_GOOGLE.ou)
      expect(separador.closest('button, a, input')).toBeNull()
    })

    it(`${tela}: o clique pede o login uma vez, com o retorno em ${BASE}entrar`, async () => {
      comBanco()
      const { dados, espiao } = memoriaComEspiao()
      renderizarComDados(tela, { dados })
      fireEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
      await waitFor(() => expect(espiao).toHaveBeenCalledTimes(1))
      expect(espiao).toHaveBeenCalledWith(`${BASE}entrar`)
    })

    it(`${tela}: o volta válido viaja no retorno; um volta inválido é ignorado`, async () => {
      comBanco()
      const valido = memoriaComEspiao()
      const primeira = renderizarComDados(`${tela}?volta=%2Fapp%2Fhoje`, { dados: valido.dados })
      fireEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
      await waitFor(() => expect(valido.espiao).toHaveBeenCalledTimes(1))
      expect(valido.espiao).toHaveBeenCalledWith(`${BASE}entrar?volta=%2Fapp%2Fhoje`)
      primeira.unmount()

      const invalido = memoriaComEspiao()
      renderizarComDados(`${tela}?volta=https%3A%2F%2Fmal.invalid%2F`, { dados: invalido.dados })
      fireEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
      await waitFor(() => expect(invalido.espiao).toHaveBeenCalledTimes(1))
      expect(invalido.espiao).toHaveBeenCalledWith(`${BASE}entrar`)
    })

    it(`${tela}: em andamento, o botão e o envio do formulário ficam travados e dizem "Abrindo o Google…"`, async () => {
      comBanco()
      let liberar!: (resultado: Resultado<null>) => void
      const pendente = new Promise<Resultado<null>>((resolver) => {
        liberar = resolver
      })
      const { dados, espiao } = memoriaComEspiao(pendente)
      const { container } = renderizarComDados(tela, { dados })
      fireEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))

      const ocupado = (await screen.findByRole('button', { name: LOGIN_GOOGLE.abrindo })) as HTMLButtonElement
      expect(ocupado.disabled).toBe(true)
      expect(ocupado.getAttribute('aria-busy')).toBe('true')
      const envio = container.querySelector('form button[type="submit"]') as HTMLButtonElement
      expect(envio.disabled).toBe(true)
      fireEvent.click(ocupado)
      expect(espiao).toHaveBeenCalledTimes(1)

      await act(async () => liberar({ ok: true, valor: null }))
      await waitFor(() => expect(botaoGoogle()).not.toBeNull())
    })

    it(`${tela}: o erro do clique usa o catálogo, leva o foco ao resumo e deixa tentar de novo`, async () => {
      comBanco()
      const { dados, espiao } = memoriaComEspiao({ ok: false, erro: erroDaChave('rede') })
      renderizarComDados(tela, { dados })
      fireEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))

      const alerta = await screen.findByRole('alert')
      expect(alerta.textContent).toContain(TEXTOS_ERRO.rede)
      await waitFor(() => expect(document.activeElement).toBe(alerta))
      expect(within(alerta).getByRole('button', { name: 'Tentar de novo' })).toBeTruthy()
      expect((botaoGoogle() as HTMLButtonElement).disabled).toBe(false)

      fireEvent.click(within(alerta).getByRole('button', { name: 'Tentar de novo' }))
      await waitFor(() => expect(espiao).toHaveBeenCalledTimes(2))
    })

    it(`${tela}: um erro sem linha própria no catálogo mostra a frase de "desconhecido", sem o texto original`, async () => {
      comBanco()
      const erro = { ...erroDaChave('desconhecido'), mensagemOriginal: 'segredo do provedor' }
      const { dados } = memoriaComEspiao({ ok: false, erro })
      renderizarComDados(tela, { dados })
      fireEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
      const alerta = await screen.findByRole('alert')
      expect(alerta.textContent).toContain(TEXTOS_ERRO.desconhecido)
      expect(textoDaPagina()).not.toContain('segredo do provedor')
    })
  }
})

describe('modo demonstração (sem banco): o botão não existe', () => {
  for (const tela of TELAS) {
    it(`${tela}: nem o botão, nem a área, nem o separador, e o formulário segue igual`, async () => {
      const { container } = renderizarComDados(tela)
      await screen.findByRole('button', { name: tela === '/entrar' ? 'Entrar' : 'Criar conta' })
      expect(botaoGoogle()).toBeNull()
      expect(screen.queryByRole('button', { name: LOGIN_GOOGLE.abrindo })).toBeNull()
      expect(area(container)).toBeNull()
      expect(textoDaPagina()).not.toContain('Google')
      expect(textoDaPagina()).not.toContain(LOGIN_GOOGLE.ou)
    })

    it(`${tela}: um erro de OAuth na URL não mostra a frase do Google quando não há banco`, async () => {
      renderizarComDados(`${tela}?${ERRO_DA_URL}`)
      await screen.findByRole('heading', { level: 1 })
      expect(textoDaPagina()).not.toContain(LOGIN_GOOGLE.erroDoRetorno)
      expect(textoDaPagina()).not.toContain('Texto cru')
    })
  }
})

describe('com banco: o erro que o Supabase põe na URL ao voltar', () => {
  const FORMAS: Array<[string, (tela: string) => string]> = [
    ['na busca', (tela) => `${tela}?${ERRO_DA_URL}`],
    ['no fragmento', (tela) => `${tela}#${ERRO_DA_URL}`],
    ['na busca, junto do volta', (tela) => `${tela}?volta=%2Fapp%2Fhoje&${ERRO_DA_URL}`],
    ['só o erro, sem descrição', (tela) => `${tela}?error=server_error`],
  ]

  for (const tela of TELAS) {
    for (const [forma, caminho] of FORMAS) {
      it(`${tela}, ${forma}: mostra a frase do catálogo, com o foco nela, e nunca o texto cru`, async () => {
        comBanco()
        const { dados } = memoriaComEspiao()
        renderizarComDados(caminho(tela), { dados })
        const alerta = await screen.findByRole('alert')
        expect(alerta.textContent).toBe(LOGIN_GOOGLE.erroDoRetorno)
        await waitFor(() => expect(document.activeElement).toBe(alerta))
        for (const cru of ['Texto cru', 'access_denied', 'bad_oauth_callback', 'server_error', 'error_description']) {
          expect(textoDaPagina(), cru).not.toContain(cru)
        }
        // O botão continua ali, para tentar de novo.
        expect(botaoGoogle()).not.toBeNull()
      })
    }

    it(`${tela}: sem erro na URL não há alerta, e ?code= de uma volta com sucesso também não`, async () => {
      comBanco()
      const { dados } = memoriaComEspiao()
      renderizarComDados(`${tela}?code=abc123`, { dados })
      await screen.findByRole('button', { name: 'Entrar com Google' })
      expect(screen.queryByRole('alert')).toBeNull()
    })
  }

  it('a frase é a do pedido: tente de novo ou use e-mail e senha', () => {
    expect(LOGIN_GOOGLE.erroDoRetorno).toBe('Não foi possível entrar com o Google. Tente de novo ou use e-mail e senha.')
  })

  it('o clique no botão depois do erro segue o fluxo normal e pede o login de novo', async () => {
    comBanco()
    const { dados, espiao } = memoriaComEspiao()
    renderizarComDados(`/entrar?${ERRO_DA_URL}`, { dados })
    fireEvent.click(await screen.findByRole('button', { name: 'Entrar com Google' }))
    await waitFor(() => expect(espiao).toHaveBeenCalledTimes(1))
  })
})
