import type { RouteObject } from 'react-router'
import { Outlet } from 'react-router'
import { Layout } from './componentes/Layout.tsx'
import { Hoje } from './paginas/Hoje.tsx'
import { Inicio } from './paginas/Inicio.tsx'
import { NaoEncontrada } from './paginas/NaoEncontrada.tsx'
import { Sessao } from './paginas/Sessao.tsx'
import type { EstadoPrototipo } from './prototipo/estado.ts'
import { rotasContaLogadas, rotasContaPublicas } from './rotas/conta.tsx'
import { rotasRotinaLogadas } from './rotas/rotina.tsx'

// A árvore do protótipo continua disponível aos testes das telas legadas.
export function criarRotas(estadoInicial?: EstadoPrototipo): RouteObject[] {
  return [
    {
      element: <Layout estadoInicial={estadoInicial} />,
      children: [
        { index: true, element: <Inicio /> },
        { path: 'app/hoje', element: <Hoje /> },
        { path: 'app/sessao', element: <Sessao /> },
        { path: '*', element: <NaoEncontrada /> },
      ],
    },
  ]
}

export function criarRotasDoSite(): RouteObject[] {
  return [
    {
      element: <Layout />,
      hydrateFallbackElement: <main aria-busy="true">Carregando a página…</main>,
      children: [
        { index: true, element: <Inicio /> },
        {
          element: <div className="textos-legais"><Outlet /></div>,
          children: [
            {
              path: 'termos',
              lazy: async () => ({ Component: (await import('./paginas/publicas/Termos.tsx')).Termos }),
            },
            {
              path: 'privacidade',
              lazy: async () => ({ Component: (await import('./paginas/publicas/Privacidade.tsx')).Privacidade }),
            },
            {
              path: 'exclusao-de-conta',
              lazy: async () => ({ Component: (await import('./paginas/publicas/ExclusaoDeConta.tsx')).ExclusaoDeConta }),
            },
            {
              path: 'regras-da-comunidade',
              lazy: async () => ({ Component: (await import('./paginas/publicas/RegrasDaComunidade.tsx')).RegrasDaComunidade }),
            },
            {
              path: 'contato',
              lazy: async () => ({ Component: (await import('./paginas/publicas/Contato.tsx')).Contato }),
            },
          ],
        },
        {
          lazy: async () => ({ Component: (await import('./componentes/conta/CascaRotinaConta.tsx')).CascaRotinaConta }),
          children: [
            ...rotasContaPublicas,
            {
              lazy: async () => ({ Component: (await import('./componentes/conta/guarda.tsx')).GuardaSessao }),
              children: [
                {
                  lazy: async () => ({
                    Component: (await import('./componentes/conta/CascaRotinaConta.tsx')).NavegacaoRotinaConta,
                  }),
                  children: [...rotasContaLogadas, ...rotasRotinaLogadas],
                },
              ],
            },
          ],
        },
        { path: '*', element: <NaoEncontrada /> },
      ],
    },
  ]
}

export const rotas: RouteObject[] = criarRotasDoSite()
