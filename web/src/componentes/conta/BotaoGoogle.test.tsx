import { describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { LOGIN_GOOGLE } from '../../conteudo/conta.ts'
import { BotaoGoogle, erroDoRetornoOAuth, retornoDoGoogle } from './BotaoGoogle.tsx'

// O botão "Entrar com Google": peso secundário, largura cheia, rótulo que quebra linha, e travado
// enquanto o pedido está em andamento. Aqui também: para onde o Google devolve a pessoa e a leitura do
// erro que o Supabase põe na URL quando a volta não deu certo (o texto cru nunca vai para a tela).

const BASE = `${window.location.origin}${import.meta.env.BASE_URL}`

describe('retornoDoGoogle', () => {
  it('sem volta, é a própria tela de entrar, sob a base do site', () => {
    expect(retornoDoGoogle(null)).toBe(`${BASE}entrar`)
  })

  it('com volta válida, leva o volta na tela de entrar (que decide o destino do RF-10)', () => {
    expect(retornoDoGoogle('/app/hoje')).toBe(`${BASE}entrar?volta=%2Fapp%2Fhoje`)
  })
})

describe('erroDoRetornoOAuth', () => {
  it('sem parâmetro de erro, não há erro (inclusive na volta com sucesso, com ?code=)', () => {
    expect(erroDoRetornoOAuth('', '')).toBeNull()
    expect(erroDoRetornoOAuth('?volta=%2Fapp%2Fhoje', '')).toBeNull()
    expect(erroDoRetornoOAuth('?code=abc123', '')).toBeNull()
    expect(erroDoRetornoOAuth('', '#access_token=x')).toBeNull()
  })

  it('qualquer erro na busca ou no fragmento vira a mesma chave, inclusive access_denied', () => {
    const casos: Array<[string, string]> = [
      ['?error=access_denied&error_code=bad_oauth_callback&error_description=User+denied', ''],
      ['?error=server_error', ''],
      ['?error_code=unexpected_failure', ''],
      ['?error_description=algo', ''],
      ['', '#error=access_denied&error_code=bad_oauth_callback&error_description=Segredo+do+provedor'],
      ['?volta=%2Fapp%2Fhoje&error=qualquer_coisa', ''],
    ]
    for (const [busca, fragmento] of casos) {
      const erro = erroDoRetornoOAuth(busca, fragmento)
      expect(erro, `${busca}${fragmento}`).not.toBeNull()
      expect([erro!.classe, erro!.chave]).toEqual(['negocio', 'login_google'])
    }
  })

  it('o erro devolvido não carrega o texto cru que veio na URL', () => {
    const erro = erroDoRetornoOAuth('?error=access_denied&error_description=Segredo+do+provedor', '')!
    expect(JSON.stringify(erro)).not.toMatch(/Segredo|provedor|access_denied/)
  })
})

describe('BotaoGoogle', () => {
  it('é um botão (type=button) com o rótulo "Entrar com Google" e a marca como desenho decorativo', () => {
    const { container } = render(<BotaoGoogle aoClicar={() => {}} ocupado={false} />)
    const botao = screen.getByRole('button', { name: 'Entrar com Google' })
    expect(botao.getAttribute('type')).toBe('button')
    expect(LOGIN_GOOGLE.botao).toBe('Entrar com Google')
    const marca = container.querySelector('button svg')!
    expect(marca.getAttribute('aria-hidden')).toBe('true')
    expect(marca.getAttribute('focusable')).toBe('false')
    expect(marca.getAttribute('width')).toBeTruthy()
    expect(marca.getAttribute('height')).toBeTruthy()
    expect(marca.querySelectorAll('path')).toHaveLength(4)
  })

  it('tem peso secundário (contorno), largura cheia e deixa o rótulo quebrar linha', () => {
    render(<BotaoGoogle aoClicar={() => {}} ocupado={false} />)
    const classes = screen.getByRole('button').className
    expect(classes).toContain('cm-botao-contorno')
    expect(classes).not.toContain('cm-botao-primario')
    expect(classes).toContain('w-full')
    expect(classes).toContain('whitespace-normal')
  })

  it('o clique chama aoClicar uma vez', () => {
    const aoClicar = vi.fn()
    render(<BotaoGoogle aoClicar={aoClicar} ocupado={false} />)
    fireEvent.click(screen.getByRole('button', { name: 'Entrar com Google' }))
    expect(aoClicar).toHaveBeenCalledTimes(1)
  })

  it('ocupado: rótulo "Abrindo o Google…", desativado, aria-busy e sem clique', () => {
    const aoClicar = vi.fn()
    render(<BotaoGoogle aoClicar={aoClicar} ocupado />)
    const botao = screen.getByRole('button', { name: 'Abrindo o Google…' }) as HTMLButtonElement
    expect(LOGIN_GOOGLE.abrindo).toBe('Abrindo o Google…')
    expect(botao.disabled).toBe(true)
    expect(botao.getAttribute('aria-busy')).toBe('true')
    fireEvent.click(botao)
    expect(aoClicar).not.toHaveBeenCalled()
  })

  it('livre: sem aria-busy', () => {
    render(<BotaoGoogle aoClicar={() => {}} ocupado={false} />)
    expect(screen.getByRole('button').hasAttribute('aria-busy')).toBe(false)
  })
})
