import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router'
import './src/index.css'
import { rotas } from './src/rotas.tsx'
import { comLimiteDeErro } from './src/rotasComErro.tsx'
import { ProvedorDadosConta } from './src/componentes/conta/sessao.tsx'
import { criarDadosContaMemoria } from './src/dados/conta.memoria.ts'
import { criarFixtureDemonstracao, PESSOAS_DEMONSTRACAO } from './src/dados/conta.demonstracao.ts'
import { Botao } from './src/componentes/base/Botao.tsx'
const dados = criarDadosContaMemoria(criarFixtureDemonstracao(Date.now()))
dados.sessaoParaTeste(PESSOAS_DEMONSTRACAO.responsavel.email)
const router = createBrowserRouter(comLimiteDeErro(rotas))
createRoot(document.getElementById('root')!).render(<ProvedorDadosConta dados={dados}><RouterProvider router={router} /></ProvedorDadosConta>)
createRoot(document.getElementById('proof')!).render(<div style={{background:'var(--cor-fundo)',padding:'12px',display:'flex',gap:'12px'}}><Botao className="proof-dark" variante="contorno">Escuro</Botao><Botao className="proof-honey">Atenção</Botao><div className="cm-painel-mel" style={{padding:'12px'}}><Botao className="proof-panel" variante="texto">Opção</Botao></div></div>)
