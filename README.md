# Bossa Leblon — Landing page

Site estático (HTML + CSS + JS puro, sem bibliotecas). Abre direto no navegador
e pode ir para qualquer hospedagem (Hostinger, Netlify, Vercel, GitHub Pages…).

## Estrutura

```
index.html        → marcação da página (comentada por seção)
css/style.css     → todo o visual (tokens no topo, índice numerado)
js/imoveis.js     → DADOS: WhatsApp, Instagram e a lista de imóveis  ← edite aqui
js/main.js        → lógica: cards, filtro, mapa, ficha, links do WhatsApp
img/              → logos, favicon e a pasta de fotos dos imóveis
```

## Checklist para publicar

1. **Contato** — em `js/imoveis.js`: `whatsapp` (só números, com 55 + DDD),
   `whatsappTexto` (como aparece no rodapé), `instagram` e `email`.
2. **Imóveis** — os 4 apartamentos reais já estão em `js/imoveis.js`. Um campo
   com `null` (hóspedes, quartos, banheiros, área) simplesmente não aparece no site.
3. **Fotos e vídeos** — uma pasta por imóvel em `img/imoveis/<id>/` com
   `01.jpg`, `02.jpg`… (a primeira é a capa; use `serie("<id>", total)`).
   Vídeos `.mp4` vão no campo `videos`: tocam sem som, com botão de velocidade.
   Na ficha, toda mídia aparece inteira no mesmo quadro (fundo desfocado).
   `capaPosicao` escolhe que parte da capa aparece no card. A pasta `img/aptos/`
   é só o material original e não precisa ir para a hospedagem.
4. **Mapa e pontos de referência** — o mapa é o Google Maps incorporado (sem chave).
   O campo `maps` de cada imóvel diz o que o mapa procura; os pontos de referência
   ficam no objeto `REF`, no topo de `js/imoveis.js`.
5. **Instagram e e-mail** — deixe `""` para esconder do rodapé.

## Recursos

- Cada imóvel tem link próprio: `seusite.com/#dias-ferreira` abre direto a ficha.
- Mensagem do WhatsApp já sai com o nome do imóvel, e com entrada, saída, noites e
  hóspedes quando o visitante preenche a ficha.
- Filtro por número de hóspedes, com estado vazio que oferece reservar dois imóveis.
- Ficha com calendário próprio (entrada e saída no mesmo calendário, dias passados
  bloqueados, contagem de noites) e hóspedes com botões − / +. As datas escolhidas
  continuam ao trocar de apartamento.
- Acessível: navegação por teclado, foco visível, `prefers-reduced-motion`, textos alternativos.
