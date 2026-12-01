# VISTO: olhada final das seis páginas de texto (somente leitura)

Referências lidas: `.oc/contrato/DESIGN.md`, `.oc/contrato/F1_publica.png`, `.oc/contrato/F2_publica.png`.
Skills: frontend-design (a make-interfaces-feel-better não foi aplicada: nenhuma edição, então não houve passe de polimento).
Nenhum comando de captura foi rodado e nenhum arquivo foi editado, além deste.

## Imagens lidas (14)

1440:
- `.oc/olhar/cortes/regras_claro_1440_01.png`
- `.oc/olhar/cortes/regras_claro_1440_02.png`
- `.oc/olhar/cortes/privacidade_claro_1440_01.png`
- `.oc/olhar/cortes/termos_claro_1440_01.png`
- `.oc/olhar/cortes/exclusao_claro_1440_01.png`
- `.oc/olhar/cortes/contato_claro_1440_01.png`
- `.oc/olhar/cortes/sobre_claro_1440_01.png`

390:
- `.oc/olhar/cortes/regras_claro_390_01.png`
- `.oc/olhar/cortes/privacidade_claro_390_01.png`
- `.oc/olhar/cortes/termos_claro_390_01.png`
- `.oc/olhar/cortes/exclusao_claro_390_01.png`
- `.oc/olhar/cortes/contato_claro_390_01.png`
- `.oc/olhar/cortes/sobre_claro_390_01.png`

## O que vi, por página

Padrão comum às seis: cabeçalho paper com wordmark, links e "Criar conta" cocoa. H1 em Literata com a segunda linha inteira em itálico, como manda o DESIGN. Coluna de texto estreita à esquerda. À direita (1440), painel de areia com a ilustração de traço preto e o índice "Nesta página", com links sublinhados. Em 390, o painel de areia vem logo abaixo do título, com o índice recolhido (chevron). Sem estouro horizontal em 390 em nenhuma das seis.

- **Regras da comunidade**
  - 1440: H1 "Regras da comunidade / *Para quando ela abrir.*", texto de abertura maior (cerca de 22 px), régua e "Antes de publicar". Ilustração das duas mãos passando o celular e índice de quatro links visível na dobra.
  - 1440 slice 02: lista numerada de 1 a 7 legível, com hierarquia boa. O painel de índice termina no topo do corte e a coluna direita fica vazia por todo o resto (cerca de 780 px).
  - 390: H1 em quatro linhas de mesmo tamanho ("Regras / da comunidade / *Para quando / ela abrir.*"), então a quebra entre a linha roman e a itálica fica menos legível. Painel de areia com ilustração, índice recolhido, texto de abertura e "Antes de publicar" no fim da dobra.
- **Privacidade**
  - 1440: H1 "Privacidade / *O que o site vai guardar.*" e aviso em pílula de areia ("só dados fictícios"). Seção "Quem responde pelos dados" com o link "Contato" em oliva-tinta e sublinhado, visível mas mais fraco que o texto. Ilustração da mãe ninando e índice de quatro links, o último colado na borda inferior. Um marcador de lista aparece na última linha da dobra, sem corte no meio.
  - 390: H1 em três linhas, painel com ilustração, aviso em pílula e início da primeira seção. Sem corte no meio de linha na dobra.
- **Termos de uso**
  - 1440: H1 "Termos de uso / *As regras de uso do site.*", aviso em pílula, "O que é o AppMaternidade" e "Quem pode usar". Ilustração do pai com o bebê e índice de quatro links. A primeira linha do parágrafo de "Quem pode usar" fica cortada pela metade na borda inferior (y≈893).
  - 390: painel com ilustração, aviso e início do parágrafo de "O que é o AppMaternidade". A linha do rodapé do corte está meio cortada (terceira linha do parágrafo).
- **Exclusão de conta**
  - 1440: H1 "Exclusão de conta / *Como pedir a exclusão.*" e direto "Como pedir", sem texto de abertura. Ilustração da avó com carrinho e índice de quatro links. A lista de "O que vai ser apagado" é cortada pela metade na borda (a segunda linha do marcador em y≈893).
  - 390: painel com ilustração e "Como pedir". Uma linha do parágrafo seguinte aparece cortada pela metade no fim da dobra.
- **Contato**
  - 1440: H1 "Contato / *Fale conosco.*". O e-mail em corpo maior e sublinhado é claramente clicável. "Em uma urgência" traz o link "Regras da comunidade" legível. Painel com ilustração da mulher e do bebê com o ursinho e índice de só três links; o painel termina dentro da dobra e fecha limpo. Há um vazio à direita do H1 (a coluna do painel só começa abaixo, y≈352).
  - 390: painel logo após o H1, "Fale conosco" com o e-mail, "Em uma urgência" com texto que corta na última linha da dobra. Nada estoura.
- **Sobre**
  - 1440: H1 "Sobre / *Quem faz e para quem.*", texto de abertura maior, "Para quem é" e "O que ele faz" com sub-título "Rotina". Ilustração do bebê no tapete e índice de quatro links. A linha de "Rotina" é cortada pela metade no pé.
  - 390: H1 em três linhas, painel, texto de abertura e "Para quem é" com a primeira linha do parágrafo no fim. Sem estouro.

## Defects

1. **Sem painel saturado (mel) na primeira dobra, nas seis páginas.** O DESIGN (seção 7) exige "one honey panel per fold" e proíbe "cream + serif without a saturated panel in the same fold". A composição `F1_publica.png` tem painel mel com cena. Aqui o painel é de areia (`#EADDC5`) com ilustração, então a dobra fica toda em tons de creme e parece mais documento que produto.
2. **Falta o conteúdo de produto na dobra.** A composição mostra card real da interface e CartaoFlutuante dentro do painel. Aqui só há a ilustração e o índice. A única peça de "produto" é o aviso de dados fictícios em Privacidade e Termos.
3. **Corte no meio de linha na dobra de 1440.** Termos (parágrafo de "Quem pode usar"), Exclusão (item de lista) e Sobre ("Rotina" e a linha seguinte) terminam com meia linha na borda inferior. Em 390 acontece o mesmo em Termos, Exclusão e Contato.
4. **Vazio grande na coluna direita no fim do índice (1440).** Em Regras, o painel de índice acaba logo no começo do segundo corte e o resto da página (~780 px) fica sem nada à direita. O painel não acompanha a leitura (não vi comportamento fixo nos cortes).
5. **Vazio acima do painel em Contato (1440).** À direita do H1 curto, e acima do painel, há uma faixa ampla sem conteúdo (cerca de 250 px de altura por 600 de largura).
6. **Corpo do texto parece menor que a escala do DESIGN.** O texto das seções mede por volta de 16 px (linhas a cada 28 px), enquanto o DESIGN fixa corpo do site em 18/27. Só o texto de abertura chega perto disso. A leitura continua boa (contraste AA e medida curta), mas é um desvio.
7. **Itálico do H1 em 390 se confunde com o título.** Em Regras (quatro linhas) e Exclusão (quatro linhas), as duas linhas roman e as duas itálicas têm o mesmo tamanho e entrelinha, sem espaço entre elas. A separação "título / subtítulo em itálico" só se lê pela fonte.
8. **Link "Contato" no corpo (Privacidade 1440) é discreto.** Cor oliva-tinta com sublinhado fino, perto do peso do texto. Vê-se que é link, mas bem menos que o e-mail em Contato. Fraco, não quebrado.

Sem estouro horizontal, sem texto sobreposto e sem corte de índice em 390. Contraste e sublinhado dos links de índice estão bons.
