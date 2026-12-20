# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Vite + React (estático, Vercel/GitHub Pages). Supabase: banco, login e Edge Function. `.pptx` gerado no navegador com pptxgenjs. Confirmado pelo usuário.

## Users

Equipe da Pascom (paróquia). Montam os slides da missa de cada semana, geralmente com pressa antes da celebração, em notebook. Pessoas leigas em design.

## Product Purpose

Montar o `.pptx` da missa sem editar slide a slide. Escolhe as músicas de cada parte, o app gera os slides no padrão da paróquia. Sucesso: arquivo pronto para projetar em poucos minutos.

## Positioning

Acervo próprio de músicas e padrões da paróquia, no formato exato dos slides que a Pascom já usa (modelo `missa 10-10.pptm`).

## Operating Context

- Partes da missa na ordem do modelo: capa, oração vocacional, entrada, perdão, glória, salmo, aclamação, credo/preces, ofertório, santo, doxologia, cordeiro, comunhão, final.
- Textos fixos (Santo, Cordeiro, respostas do prefácio, oração vocacional) ficam salvos e editáveis.
- Slides: 16:9, texto branco em caixa alta, Arial 44 negrito (músicas) e Calibri 60 negrito (respostas), sem imagens exceto capa e final.

## Capabilities and Constraints

- Fundo animado: cada comunidade mostra a história do seu padroeiro (6 cenas, bonecos em SVG, para crianças). Botão discreto no canto abre o modo só assistir, com narração por voz e controles; some o editor.

- Paróquia Apóstolo São Pedro (matriz em Itaipava, Itajaí) e 12 comunidades de Itaipava até Limoeiro, todas responsabilidade da matriz. Cada uma escolhe/envia seu logo; sem logo usa o brasão da paróquia.
- Capa padrão: logo, faixa na cor litúrgica com a data, dia litúrgico e saudação. Só mudam data, cor e logo; cor e dia litúrgico sugeridos pela data.
- Oração eucarística: escolhe I–VIII e as respostas do povo entram prontas; ou texto livre no lugar (diácono, sem consagração); doxologia opcional.

- Escolher, adicionar, remover e reordenar músicas por parte.
- Música fora do acervo: pessoa cola o link do site da letra; Edge Function `buscar-letra` lê a página (sem IA) e o app monta os slides. Sempre revisar antes de salvar. Antes, checar se já existe (título + letra).
- Escolha de música por busca (nome, primeira estrofe ou refrão), sem lista de opções.
- Qualquer pessoa gera a missa; só login (e-mail Supabase) cadastra/edita músicas.
- Saída final: `.pptx`. Macro VBA do modelo fica de fora.
- Mais situações de missa virão depois; primeiro o fluxo do modelo.

## Evidence on Hand

`G:\Desktop\Slides Missa\missa 10-10.pptm` (108 slides). Sem conta Supabase/chave de API confirmadas ainda.

## Product Principles

- Letra pronta no padrão: ninguém reformata slide.
- Revisar antes de salvar: letra lida de site nunca entra sem conferência humana. Sem IA.
- Acervo cresce a cada missa: reaproveitar antes de criar.
- Funcionar em notebook comum, sem instalação.
