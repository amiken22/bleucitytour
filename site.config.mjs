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
  whatsapp: '',

  // Raison sociale affichée en pied de page et dans la page confidentialité.
  // Vide = seul le nom de marque est affiché.
  legalName: '',

  // Prix « à partir de » en euros, par excursion. null = « prix sur demande ».
  prices: { tangier: null, marbella: null, malaga: null },

  // Photos : déposer les fichiers dans src/img/ et indiquer le nom ici.
  // null = illustration bleue générée (aucune photo requise).
  photos: { hero: null, tangier: null, marbella: null, malaga: null },

  langs: ['es', 'en', 'fr'],
  defaultLang: 'en',
};
