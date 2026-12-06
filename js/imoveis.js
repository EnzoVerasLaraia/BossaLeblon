/* =============================================================
   BOSSA LEBLON — DADOS DO SITE
   -------------------------------------------------------------
   Este é o ÚNICO arquivo que precisa ser editado para:
     • trocar o WhatsApp, o Instagram e o e-mail de contato
     • adicionar, remover ou editar imóveis
     • apontar as fotos e os vídeos de cada imóvel
     • editar os pontos de referência do mapa
   ============================================================= */

/* Atalho para listas de fotos numeradas:
   serie("dias-ferreira", 3) → ["img/imoveis/dias-ferreira/01.jpg", "…/02.jpg", "…/03.jpg"] */
const serie = (pasta, total) =>
  Array.from({ length: total }, (_, i) => `img/imoveis/${pasta}/${String(i + 1).padStart(2, "0")}.jpg`);

/* -----------------------------------------------------------
   PONTOS DE REFERÊNCIA
   nome → como aparece no site
   onde → linha de apoio (endereço curto)
   maps → o que o Google Maps procura ao clicar
   ----------------------------------------------------------- */
const REF = {
  praia:     { nome: "Praia do Leblon",           onde: "Av. Delfim Moreira",                 maps: "Praia do Leblon, Rio de Janeiro" },
  postos:    { nome: "Praia do Leblon (Postos 11 e 12)", onde: "Av. Delfim Moreira",          maps: "Posto 12, Praia do Leblon, Rio de Janeiro" },
  mirante:   { nome: "Mirante do Leblon",         onde: "Fim da Av. Delfim Moreira",          maps: "Mirante do Leblon, Rio de Janeiro" },
  shopping:  { nome: "Shopping Leblon",           onde: "Av. Afrânio de Melo Franco, 290",    maps: "Shopping Leblon, Av. Afrânio de Melo Franco, 290, Rio de Janeiro" },
  metro:     { nome: "Metrô Antero de Quental",   onde: "Linha 4 · Av. Ataulfo de Paiva",     maps: "Estação Antero de Quental, Leblon, Rio de Janeiro" },
  argumento: { nome: "Livraria Argumento",        onde: "Rua Dias Ferreira, 417",             maps: "Livraria Argumento, Rua Dias Ferreira, 417, Leblon, Rio de Janeiro" },
  belmonte:  { nome: "Boteco Belmonte",           onde: "Rua Dias Ferreira, 521",             maps: "Boteco Belmonte, Rua Dias Ferreira, 521, Leblon, Rio de Janeiro" },
  fratelli:  { nome: "Fratelli (clássico italiano)", onde: "Av. General San Martin, 983",     maps: "Fratelli, Av. General San Martin, 983, Leblon, Rio de Janeiro" },
  bracarense:{ nome: "Bar Bracarense",            onde: "Rua José Linhares, 85",              maps: "Bar Bracarense, Rua José Linhares, 85, Leblon, Rio de Janeiro" },
};

window.BOSSA = {

  /* -----------------------------------------------------------
     CONFIGURAÇÃO GERAL
     ----------------------------------------------------------- */
  config: {
    // WhatsApp no formato internacional, só números: 55 + DDD + número
    whatsapp: "5521987940707",

    // Como o número aparece escrito no rodapé
    whatsappTexto: "(21) 98794-0707",

    // Link do Instagram (deixe "" para esconder)
    instagram: "https://www.instagram.com/inoveshortstay/",

    // E-mail de contato no rodapé (deixe "" para esconder)
    email: "moussatche51@gmail.com",

    // Mensagens gerais (botões que não são de um imóvel específico)
    mensagemGeral: "Olá, Bossa Leblon! Vi o site e gostaria de saber mais sobre os apartamentos.",
    mensagemGrupo: "Olá, Bossa Leblon! Somos um grupo maior e gostaríamos de saber se é possível reservar dois apartamentos juntos.",

    // O que o mapa mostra antes de o visitante escolher um apartamento
    mapaInicial: "Leblon, Rio de Janeiro"
  },

  /* -----------------------------------------------------------
     IMÓVEIS
     Campos de cada imóvel:
       id          → identificador único, sem espaço (vira o link #id)
       nome        → nome de exibição
       rua         → rua SEM número (por privacidade e segurança)
       hospedes    → número máximo de hóspedes (null = esconde)
       quartos     → 0 = studio (null = esconde)
       suites      → true se todos os quartos são suítes
       banheiros   → (null = esconde)
       area        → m² (opcional, use null para esconder)
       praia       → distância da praia em texto curto (opcional)
       resumo      → 1 linha para o card
       descricao   → 2 a 4 frases para a ficha
       comodidades → lista curta
       fotos       → caminhos das fotos. A 1ª é a capa.
       capaPosicao → (opcional) qual parte da capa aparece no card,
                     ex.: "center 20%" para mostrar a parte de cima
       videos      → (opcional) vídeos .mp4. Tocam sem som, com
                     botão para acelerar (1× · 1,5× · 2×)
       referencias → pontos de referência (veja REF acima)
       maps        → o que o Google Maps procura para este imóvel
     ----------------------------------------------------------- */
  imoveis: [
    {
      id: "dias-ferreira",
      nome: "Apartamento Dias Ferreira",
      rua: "Rua Dias Ferreira",
      hospedes: 7,
      quartos: 4,
      suites: true,
      banheiros: 4,
      area: null,
      praia: null,
      resumo: "Quatro suítes para até 7 pessoas na rua dos restaurantes do Leblon.",
      descricao: "Apartamento amplo com quatro suítes, ideal para famílias e grupos de até 7 pessoas. Fica na Rua Dias Ferreira, cercado de restaurantes, cafés e da Livraria Argumento, a poucos minutos a pé da praia e do Shopping Leblon.",
      comodidades: ["4 suítes", "Wi-Fi", "Ar-condicionado", "Cozinha completa"],
      fotos: serie("dias-ferreira", 21),
      referencias: [REF.argumento, REF.belmonte, REF.mirante, REF.shopping, REF.praia],
      maps: "Rua Dias Ferreira, Leblon, Rio de Janeiro"
    },
    {
      id: "general-san-martin",
      nome: "Apartamento General San Martin",
      rua: "Av. General San Martin",
      hospedes: 6,
      quartos: 4,
      suites: true,
      banheiros: 4,
      area: null,
      praia: "Perto dos Postos 11 e 12",
      resumo: "Quatro suítes e uma sala ampla com mesa de pingue-pongue.",
      descricao: "Quatro suítes para até 6 hóspedes, com sala ampla integrada à varanda envidraçada e mesa de pingue-pongue. Perto da praia (Postos 11 e 12), do metrô Antero de Quental e de clássicos do bairro como o Fratelli e o Bracarense.",
      comodidades: ["4 suítes", "Wi-Fi", "Ar-condicionado", "Cozinha completa", "Mesa de pingue-pongue", "Varanda envidraçada"],
      fotos: serie("general-san-martin", 2),
      videos: [
        "img/imoveis/general-san-martin/video-01.mp4",
        "img/imoveis/general-san-martin/video-02.mp4",
        "img/imoveis/general-san-martin/video-03.mp4"
      ],
      referencias: [REF.postos, REF.metro, REF.fratelli, REF.bracarense, REF.mirante, REF.shopping],
      maps: "Avenida General San Martin, Leblon, Rio de Janeiro"
    },
    {
      id: "humberto-de-campos",
      nome: "Apartamento Humberto de Campos",
      rua: "Rua Humberto de Campos",
      hospedes: 6,
      quartos: 4,
      suites: true,
      banheiros: 4,
      area: null,
      praia: null,
      resumo: "Quatro suítes, sala de jantar e varanda com jardim.",
      descricao: "Apartamento espaçoso com quatro suítes para até 6 hóspedes. Sala de estar e de jantar integradas à varanda com jardim. A poucos passos do metrô Antero de Quental e do Belmonte, perto da praia e do Shopping Leblon.",
      comodidades: ["4 suítes", "Wi-Fi", "Ar-condicionado", "Cozinha completa", "Varanda com jardim"],
      fotos: serie("humberto-de-campos", 7),
      capaPosicao: "center 12%",
      referencias: [REF.belmonte, REF.metro, REF.mirante, REF.shopping, REF.praia],
      maps: "Rua Humberto de Campos, Leblon, Rio de Janeiro"
    },
    {
      id: "venancio-flores",
      nome: "Apartamento Venâncio Flores",
      rua: "Rua General Venâncio Flores",
      hospedes: 4,
      quartos: 2,
      suites: false,
      banheiros: 2,
      area: null,
      praia: null,
      resumo: "Dois quartos para até 4 pessoas, com sala integrada à cozinha.",
      descricao: "Apartamento decorado e bem iluminado para até 4 hóspedes: dois quartos, dois banheiros, sala integrada à cozinha americana, mesa de trabalho e lavanderia. Na Rua General Venâncio Flores, perto da praia e do Shopping Leblon.",
      comodidades: ["Ar-condicionado", "Cozinha completa", "Máquina de lavar", "Espaço de trabalho", "TV", "Ventilador de teto"],
      fotos: serie("venancio-flores", 24),
      referencias: [REF.metro, REF.mirante, REF.shopping, REF.praia],
      maps: "Rua General Venâncio Flores, Leblon, Rio de Janeiro"
    }
  ]
};
