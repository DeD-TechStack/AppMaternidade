import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { COMUM_COMUNIDADE, FORMULARIO_TOPICO, TEXTOS_ERRO_COMUNIDADE, TX } from '../../conteudo/comunidade.ts'
import { ELENCO, criarElenco } from '../../dados/comunidade.elenco.ts'
import { criarDadosComunidadeMemoria, simularFalha } from '../../dados/comunidade.memoria.ts'
import { criarDadosContaMemoria } from '../../dados/conta.memoria.ts'
import { criarFixtureDeTeste } from '../../teste/renderizarComDados.tsx'
import { pressionar, tabular } from '../conta/tabular.ts'
import { fixtureDeContasDoElenco, renderizarComunidade } from './apoio.tsx'

function pendente() {
  let resolve!: () => void
  const promise = new Promise<void>((resolver) => {
    resolve = resolver
  })
  return { promise, resolve }
}

it('publicação pendente preserva foco e status; o erro oferece uma só ação de envio e a tentativa publica uma vez', async () => {
  const contas = criarDadosContaMemoria(fixtureDeContasDoElenco(criarFixtureDeTeste(Date.UTC(2026, 10, 27, 17))))
  contas.sessaoParaTeste(ELENCO.outro.email)
  const comunidade = criarDadosComunidadeMemoria(criarElenco(), ELENCO.outro.conta)
  const criarOriginal = comunidade.criarTopico.bind(comunidade)
  const primeira = pendente()
  const segunda = pendente()
  const criar = vi.spyOn(comunidade, 'criarTopico')
    .mockImplementationOnce(async (...args) => {
      await primeira.promise
      simularFalha(comunidade, 'criarTopico', 'tente_de_novo')
      return criarOriginal(...args)
    })
    .mockImplementationOnce(async (...args) => {
      await segunda.promise
      return criarOriginal(...args)
    })
  const titulo = 'Tópico de teste de publicação'
  const corpo = 'Conteúdo sintético do tópico.'
  renderizarComunidade('/app/comunidade/sono/novo', { contas, comunidade })
  fireEvent.change(await screen.findByRole('textbox', { name: /^Título/u }), { target: { value: titulo } })
  fireEvent.change(screen.getByRole('textbox', { name: /^Texto do tópico/u }), { target: { value: corpo } })
  const verPrevia = screen.getByRole('button', { name: FORMULARIO_TOPICO.verPrevia })
  verPrevia.focus()
  pressionar(verPrevia, 'Enter')
  const cabecaDaPrevia = screen.getByRole('heading', { name: FORMULARIO_TOPICO.previa })
  expect(document.activeElement).toBe(cabecaDaPrevia)
  const publicar = screen.getByRole('button', { name: FORMULARIO_TOPICO.publicar }) as HTMLButtonElement
  expect(tabular()).toBe(publicar)
  const previa = publicar.closest<HTMLElement>('[data-previa]')!
  const status = within(previa).queryByRole('status')
  expect.soft(status?.textContent, 'região de status já montada antes do envio').toBe('')

  pressionar(publicar, 'Enter')
  await waitFor(() => expect(criar).toHaveBeenCalledTimes(1))
  expect.soft(within(previa).queryByRole('status'), 'mesma região durante o envio').toBe(status)
  expect.soft(status?.textContent).toBe(COMUM_COMUNIDADE.enviando)
  expect.soft(document.activeElement === publicar && !publicar.disabled, 'controle de envio em foco e alcançável').toBe(true)
  expect.soft(publicar.getAttribute('aria-disabled')).toBe('true')
  expect((screen.getByRole('button', { name: FORMULARIO_TOPICO.voltarEEditar }) as HTMLButtonElement).disabled).toBe(true)
  pressionar(publicar, 'Enter')
  pressionar(publicar, ' ')
  expect(criar).toHaveBeenCalledTimes(1)

  primeira.resolve()
  const alerta = await screen.findByRole('alert')
  await waitFor(() => expect(document.activeElement).toBe(alerta))
  expect(alerta.textContent).toContain(TEXTOS_ERRO_COMUNIDADE.tente_de_novo)
  expect.soft(status?.textContent).toBe('')
  expect.soft(screen.queryByRole('button', { name: FORMULARIO_TOPICO.publicar })).toBeNull()
  expect(within(previa).getByText(corpo)).toBeTruthy()
  const tentar = within(alerta).getByRole('button', { name: COMUM_COMUNIDADE.tentarDeNovo })
  expect(tabular()).toBe(tentar)
  pressionar(tentar, 'Enter')
  await waitFor(() => expect(criar).toHaveBeenCalledTimes(2))
  const envio = screen.queryByRole('button', { name: FORMULARIO_TOPICO.publicar })
  expect.soft(envio !== null && document.activeElement === envio, 'foco preservado durante a tentativa').toBe(true)
  expect.soft(status?.textContent).toBe(COMUM_COMUNIDADE.enviando)
  expect(screen.queryByRole('alert')).toBeNull()

  segunda.resolve()
  await screen.findByRole('heading', { name: titulo, level: 1 })
  expect(screen.getByText(TX.tx06)).toBeTruthy()
  expect(screen.getByText(corpo)).toBeTruthy()
  expect(criar).toHaveBeenCalledTimes(2)
})
