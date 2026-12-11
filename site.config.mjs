// ─────────────────────────────────────────────────────────────
// Réglages du site — TOUT ce qui dépend de l'entreprise est ici.
// Modifier ce fichier puis pousser : le site se régénère tout seul.
// ─────────────────────────────────────────────────────────────
export default {
  domain: 'https://bleucitytour.com',
  brand: 'Bleu City Tour',
  email: 'info@bleucitytour.com',

  // Numéro WhatsApp au format international SANS + ni espaces (ex. '2126XXXXXXXX').
  // Vide = les boutons WhatsApp sont masqués.
  whatsapp: '212700138624',

  // Société exploitante : affichée comme « Bleu City Tour, nom commercial de <société> ». Vide = seul le nom de marque.
  legalName: 'Marruecos en Privado LLC',

  // Prix « à partir de » en euros. unit : 'vehicle' (par véhicule) ou 'person' (par personne). null = « prix sur demande ».
  // Tanger : tarif de marruecosenprivado.com (160 € par véhicule, 1 à 4 personnes) ; formule tout compris à 37 € par personne dans les textes.
  // Espagne : prix tout compris par personne, base 2 personnes, issu du tableur « Coûts et prix des excursions » (coût + 30 % de commission).
  prices: {
    tangier: { amount: 160, unit: 'vehicle' },
    marbella: { amount: 870, unit: 'person' },
    malaga: { amount: 870, unit: 'person' },
  },

  // Photos réelles de Chefchaouen (licences Unsplash et Pexels : usage commercial libre).
  // Pour utiliser vos propres photos : déposer le fichier dans src/img/ et mettre src: '/img/nom.jpg'.
  photos: {
    hero:     { src: 'https://images.pexels.com/photos/18765300/pexels-photo-18765300.jpeg', by: 'Ehsan H / Pexels' },
    tangier:  { src: 'https://images.unsplash.com/flagged/photo-1555169048-3c4845cfcf1c', by: 'Milad Alizadeh / Unsplash' },
    marbella: { src: 'https://images.unsplash.com/photo-1538600838042-6a0c694ffab5', by: 'Mohammed / Unsplash' },
    malaga:   { src: 'https://images.pexels.com/photos/30369931/pexels-photo-30369931.jpeg', by: 'Othmane Ettalbi / Pexels' },
    cta:      { src: 'https://images.pexels.com/photos/18765299/pexels-photo-18765299.jpeg', by: 'Ehsan H / Pexels' },
  },
  gallery: [
    { src: 'https://images.unsplash.com/photo-1564507004663-b6dfb3c824d5', by: 'Kyriacos Georgiou / Unsplash',
      alt: { es: 'Patio azul con macetas en Chefchaouen', en: 'Blue courtyard with potted plants in Chefchaouen', fr: 'Cour bleue et plantes en pot à Chefchaouen' } },
    { src: 'https://images.unsplash.com/photo-1762538190384-c78b301be187', by: 'Hasmik Ghazaryan Olson / Unsplash',
      alt: { es: 'Calle estrecha con escaleras entre casas azules', en: 'Narrow stepped street between blue houses', fr: 'Ruelle en escalier entre les maisons bleues' } },
    { src: 'https://images.unsplash.com/photo-1730581822492-8a55ce0b7fde', by: 'Marcel L. / Unsplash',
      alt: { es: 'Callejón azul con naranjas colgadas', en: 'Blue alley with hanging oranges', fr: 'Ruelle bleue aux oranges suspendues' } },
    { src: 'https://images.unsplash.com/photo-1778393860327-0d91304da243', by: 'Adam Young / Unsplash',
      alt: { es: 'Puertas tradicionales en fachadas azules', en: 'Traditional doors on blue facades', fr: 'Portes traditionnelles sur des façades bleues' } },
    { src: 'https://images.unsplash.com/photo-1569383746724-6f1b882b8f46', by: 'Pretty Pink / Unsplash',
      alt: { es: 'Casas azules y blancas en la ladera', en: 'Blue and white houses on the hillside', fr: 'Maisons bleues et blanches à flanc de colline' } },
    { src: 'https://images.unsplash.com/photo-1697549884080-eeb4a5e67c6e', by: 'Mauro Lima / Unsplash',
      alt: { es: 'Escalones hacia una casa azul', en: 'Steps leading up to a blue house', fr: 'Marches menant à une maison bleue' } },
    { src: 'https://images.unsplash.com/photo-1772078656547-e5f8933870a0', by: 'Adam Young / Unsplash',
      alt: { es: 'Macetas de colores en un muro azul', en: 'Colourful flowerpots on a blue wall', fr: 'Pots de fleurs colorés sur un mur bleu' } },
    { src: 'https://images.unsplash.com/photo-1770373815846-c4758cfe5e98', by: 'Adam Young / Unsplash',
      alt: { es: 'Callejón azul con escaleras en la medina', en: 'Blue stepped lane in the medina', fr: 'Ruelle bleue en escalier dans la médina' } },
  ],

  // Réception du formulaire : Web3Forms (compte info@bleucitytour.com). La clé d'accès est publique par conception.
  // formEndpoint vide = fonction /api/booking (Resend).
  formEndpoint: 'https://api.web3forms.com/submit',
  formKey: '07eb3e07-4845-493c-9f9c-aeba81de96f3',

  // Clé IndexNow (Bing, et donc les moteurs IA qui s'appuient sur Bing). Le fichier <clé>.txt est généré à la racine.
  indexNowKey: 'daa1c77798b4fa9617de3116b1c4eb9a',

  langs: ['es', 'en', 'fr'],
  defaultLang: 'en',
};
