/* =============================================================
   BOSSA LEBLON — DADOS DO SITE
   -------------------------------------------------------------
   Este é o ÚNICO arquivo que precisa ser editado para:
     • trocar o número do WhatsApp e o Instagram
     • adicionar, remover ou editar imóveis
     • apontar as fotos de cada imóvel

   ⚠ Os 4 imóveis abaixo são EXEMPLOS de estrutura.
     Substitua nomes, ruas, números e textos pelos dados reais.
   ============================================================= */

window.BOSSA = {

  /* -----------------------------------------------------------
     CONFIGURAÇÃO GERAL
     ----------------------------------------------------------- */
  config: {
    // WhatsApp no formato internacional, só números: 55 + DDD + número
    whatsapp: "5521900000000",

    // Como o número aparece escrito no rodapé
    whatsappTexto: "(21) 90000-0000",

    // Link do Instagram (deixe "" para esconder)
    instagram: "https://instagram.com/bossaleblon",

    // Mensagens gerais (botões que não são de um imóvel específico)
    mensagemGeral: "Olá, Bossa Leblon! Vi o site e gostaria de saber mais sobre os apartamentos.",
    mensagemGrupo: "Olá, Bossa Leblon! Somos um grupo maior e gostaríamos de saber se é possível reservar dois apartamentos juntos."
  },

  /* -----------------------------------------------------------
     IMÓVEIS
     Campos de cada imóvel:
       id          → identificador único, sem espaço (vira o link #id)
       nome        → nome de exibição
       rua         → rua SEM número (por privacidade e segurança)
       hospedes    → número máximo de hóspedes
       quartos     → 0 = studio
       banheiros
       area        → m² (opcional, use null para esconder)
       praia       → distância da praia em texto curto (opcional)
       resumo      → 1 linha para o card
       descricao   → 2 a 4 frases para a ficha
       comodidades → lista curta
       fotos       → caminhos das fotos. A 1ª é a capa.
                     Sugestão: img/imoveis/<id>/01.jpg, 02.jpg…
                     (JPG ou WebP, ~1600px de largura, até 300 KB)
       mapa        → posição do pino no mapa ilustrado (x 0–1000, y 0–640)
       maps        → endereço ou link para o Google Maps
     ----------------------------------------------------------- */
  imoveis: [
    {
      id: "frente-mar",
      nome: "Frente-mar Delfim Moreira",
      rua: "Av. Delfim Moreira",
      hospedes: 6,
      quartos: 3,
      banheiros: 2,
      area: 140,
      praia: "Em frente à praia",
      resumo: "Sala com janela para o mar e três quartos para a família.",
      descricao: "Apartamento amplo na avenida da praia, com sala integrada voltada para o mar. Três quartos, cozinha completa e roupa de cama e banho incluídas.",
      comodidades: ["Vista para o mar", "Ar-condicionado nos quartos", "Wi-Fi", "Cozinha completa", "Roupa de cama e banho", "Portaria 24h"],
      fotos: [
        "img/imoveis/frente-mar/01.jpg",
        "img/imoveis/frente-mar/02.jpg",
        "img/imoveis/frente-mar/03.jpg"
      ],
      mapa: { x: 640, y: 470 },
      maps: "Avenida Delfim Moreira, Leblon, Rio de Janeiro"
    },
    {
      id: "studio-dias-ferreira",
      nome: "Studio Dias Ferreira",
      rua: "Rua Dias Ferreira",
      hospedes: 2,
      quartos: 0,
      banheiros: 1,
      area: 38,
      praia: "4 quadras da praia",
      resumo: "Studio para casal na rua dos restaurantes do Leblon.",
      descricao: "Studio compacto e bem resolvido, perfeito para casal. Fica na rua mais conhecida de restaurantes e cafés do bairro.",
      comodidades: ["Cama queen", "Ar-condicionado", "Wi-Fi", "Smart TV", "Cozinha compacta"],
      fotos: [
        "img/imoveis/studio-dias-ferreira/01.jpg",
        "img/imoveis/studio-dias-ferreira/02.jpg"
      ],
      mapa: { x: 420, y: 226 },
      maps: "Rua Dias Ferreira, Leblon, Rio de Janeiro"
    },
    {
      id: "terraco-general-urquiza",
      nome: "Terraço General Urquiza",
      rua: "Rua General Urquiza",
      hospedes: 4,
      quartos: 2,
      banheiros: 2,
      area: 95,
      praia: "2 quadras da praia",
      resumo: "Dois quartos e um terraço para o fim de tarde.",
      descricao: "Cobertura com terraço privativo, dois quartos e dois banheiros. Rua tranquila, a poucos minutos a pé da praia e do comércio.",
      comodidades: ["Terraço privativo", "Ar-condicionado", "Wi-Fi", "Máquina de lavar", "Cozinha completa", "Vaga de garagem"],
      fotos: [
        "img/imoveis/terraco-general-urquiza/01.jpg",
        "img/imoveis/terraco-general-urquiza/02.jpg",
        "img/imoveis/terraco-general-urquiza/03.jpg"
      ],
      mapa: { x: 530, y: 362 },
      maps: "Rua General Urquiza, Leblon, Rio de Janeiro"
    },
    {
      id: "ataulfo-de-paiva",
      nome: "Apartamento Ataulfo de Paiva",
      rua: "Av. Ataulfo de Paiva",
      hospedes: 5,
      quartos: 2,
      banheiros: 1,
      area: 80,
      praia: "3 quadras da praia",
      resumo: "No eixo de lojas e mercados, com tudo a pé.",
      descricao: "Dois quartos bem iluminados na avenida principal do bairro, perto de mercados, farmácias e do metrô.",
      comodidades: ["Ar-condicionado", "Wi-Fi", "Cozinha completa", "Berço sob pedido", "Elevador"],
      fotos: [
        "img/imoveis/ataulfo-de-paiva/01.jpg",
        "img/imoveis/ataulfo-de-paiva/02.jpg"
      ],
      mapa: { x: 760, y: 304 },
      maps: "Avenida Ataulfo de Paiva, Leblon, Rio de Janeiro"
    }
  ]
};
