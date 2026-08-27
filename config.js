window.MISSAO_VI_CONFIG = {
  productName: "Sistema Inteligente Missão VI",

  // SEO: preencha siteUrl com o domínio final antes de publicar.
  siteUrl: "https://cherryai-br.github.io/missao-gta6/",
  seoTitle: "Como se preparar para comprar GTA 6 (GTA VI) | Missão VI",
  seoDescription: "Organize sua missão para comprar GTA 6 (GTA VI) no lançamento com um sistema inteligente. Inclua o PS5 como objetivo opcional e acompanhe sua evolução.",
  seoImage: "https://www.rockstargames.com/VI/_next/static/media/poster_full.0az_iud2g3y4j.jpg?akim=1&imdensity=1&imwidth=1920",
  seoIndexingEnabled: true,

  // Oferta principal e checkout normal.
  // O preço normal foi ajustado para R$ 47,00 para que a condição temporária de R$ 27,00 seja verdadeira e coerente.
  offerPrice: "R$ 47,00",
  checkoutUrl: "https://wa.me/5511916072188?text=Ol%C3%A1%2C%20gostaria%20de%20finalizar%20a%20compra%20do%20Sistema%20Inteligente%20Miss%C3%A3o%20VI.%20Quero%20confirmar%20os%20detalhes%20do%20pagamento%20e%20prosseguir%20com%20a%20aquisi%C3%A7%C3%A3o.",
  releaseDate: "2026-11-19T00:00:00-03:00",
  supportUrl: "https://wa.me/5511916072188",

  // Vídeo de fundo do cabeçalho. Use arquivos MP4 leves e otimizados.
  // Se os campos ficarem vazios, a imagem atual continuará sendo usada sem quebrar a página.
  heroVideoDesktop: "https://www.youtube.com/watch?v=78lzrJLo1K0",
  heroVideoMobile: "https://www.youtube.com/watch?v=78lzrJLo1K0",
  heroVideoPoster: "https://www.adrenaline.com.br/wp-content/uploads/2025/05/Adiamento-GTA-6-Efeitos-Industria-Games-912x569.jpg",

  // Vídeo principal da seção abaixo do cabeçalho.
  // Aceita link comum do YouTube, youtu.be, Shorts, Live ou somente o ID.
  missionVideoYoutubeUrl: "",
  // Alternativa local, por exemplo: "videos/missao-vi.mp4".
  missionVideoLocalUrl: "video01.mp4",
  // Capa da seção do vídeo. Troque esta imagem sempre que quiser sem mexer no HTML.
  missionVideoPoster: "https://www.adrenaline.com.br/wp-content/uploads/2025/05/Adiamento-GTA-6-Efeitos-Industria-Games-912x569.jpg",
  missionVideoCoverImage: "https://www.rockstargames.com/VI/_next/static/media/poster_full.0az_iud2g3y4j.jpg?akim=1&imdensity=1&imwidth=1920",

  // Imagens de fundo dos depoimentos. Use caminhos locais na pasta do projeto.
  // Isso mantém o carrossel e o HTML sem mexer em nada do site.
  testimonialImages: [
    "images01.jpg",
    "images.jpg",
    "images (2).jpg",
    "images (3).jpg",
    "Design-sem-nome-6-2-1024x576.webp",
    "alem-de-lucia-e-jason-saiba-quem-sao-os-novos-personagens-de-gta-6-7.jpg",
    "images01.jpg",
    "images.jpg",
    "images (2).jpg",
    "images (3).jpg"
  ],

  // Introdução antes da abertura do site.
  // Ela só será exibida quando pelo menos um vídeo abaixo ou o vídeo principal estiver configurado.
  introEnabled: true,
  introShowOncePerSession: true,
  introVideoYoutubeUrl: "",
  introVideoLocalUrl: "introducao.mp4",
  introVideoPoster: "https://www.rockstargames.com/VI/_next/static/media/poster_full.0az_iud2g3y4j.jpg?akim=1&imdensity=1&imwidth=1920",
  introAutoEnterOnLocalVideoEnd: true,

  // Efeito sonoro original de interface, criado no navegador e sem usar áudio protegido de GTA.
  clickSoundsEnabled: true,
  clickSoundVolume: 0.055,

  // Música de fundo real do site. Coloque o arquivo .mp3 dentro da pasta do projeto e adicione a URL aqui.
  // Exemplo: "assets/musica-fundo.mp3"
  siteMusicUrl: "MUSICA GTA 6.mp3",
  siteMusicVolume: 0.45,

  // Modal de oferta temporária.
  // Use somente quando o preço normal, o desconto e o checkout especial forem reais.
  timedOfferEnabled: true,
  timedOfferDelaySeconds: 40,
  timedOfferDurationSeconds: 600,
  timedOfferOriginalPrice: "R$ 47,00",
  timedOfferSpecialPrice: "R$ 27,00",
  timedOfferCheckoutUrl: "https://wa.me/5511916072188?text=Ol%C3%A1%2C%20tenho%20interesse%20na%20oferta%20especial%20do%20Sistema%20Inteligente%20Miss%C3%A3o%20VI.%20Gostaria%20de%20finalizar%20minha%20compra%20e%20confirmar%20o%20pagamento.",

  // Cookies e armazenamento. Os opcionais controlam Pixel, GTM, Apps Script e n8n.
  cookieConsentEnabled: true,
  cookieConsentVersion: "2026-07-v1",
  cookiePreferenceDays: 180,

  // Modal de oferta ao clicar no botão da oferta e, opcionalmente, após o tempo configurado.
  timedOfferOpenOnPurchaseClick: true,
  timedOfferAutoOpen: true,
  timedOfferCampaignId: "oferta-27-v1",

  // Integrações. Preencha apenas com os dados reais da sua operação.
  metaPixelId: "",
  tiktokPixelId: "",
  googleTagManagerId: "",
  appsScriptUrl: "",
  n8nWebhookUrl: "",

  disclaimer: "Projeto independente. Não afiliado, patrocinado ou endossado pela Rockstar Games, Take-Two Interactive ou Sony Interactive Entertainment."
};
