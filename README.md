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

1. **WhatsApp** — em `js/imoveis.js`, troque `whatsapp` (só números, com 55 + DDD)
   e `whatsappTexto` (como aparece no rodapé).
2. **Imóveis** — os 4 imóveis são exemplos. Para cada imóvel real, preencha
   nome, rua (sem número), hóspedes, quartos, banheiros, área, distância da praia,
   resumo, descrição e comodidades.
3. **Fotos** — crie uma pasta por imóvel em `img/imoveis/<id>/` e coloque
   `01.jpg`, `02.jpg`… A primeira é a capa. Ideal: 1600px de largura, até 300 KB
   (exporte em JPG 80% ou WebP). Enquanto a foto não existe, aparece um placeholder.
4. **Mapa** — ajuste `mapa: { x, y }` de cada imóvel para o pino cair no lugar certo
   do mapa ilustrado (x de 0 a 1000, da esquerda para a direita; y de 0 a 640, de cima
   para baixo). O campo `maps` aceita o endereço ou um link do Google Maps.
5. **Instagram** — ajuste ou deixe `""` para esconder.

## Recursos

- Cada imóvel tem link próprio: `seusite.com/#frente-mar` abre direto a ficha.
- Mensagem do WhatsApp já sai com o nome do imóvel, e com entrada, saída, noites e
  hóspedes quando o visitante preenche a ficha.
- Filtro por número de hóspedes, com estado vazio que oferece reservar dois imóveis.
- Acessível: navegação por teclado, foco visível, `prefers-reduced-motion`, textos alternativos.
