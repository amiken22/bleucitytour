# bleucitytour.com

Site statique trilingue (ES / EN / FR) — excursions privées à Chefchaouen depuis Tanger et la Costa del Sol (pages Marbella et Malaga, prise en charge partout sur la côte).
Aucune dépendance : `node build.mjs` génère `dist/`.

## Où modifier quoi
| Besoin | Fichier |
|---|---|
| WhatsApp, raison sociale, prix, photos | `site.config.mjs` |
| Textes | `content/es.mjs`, `content/en.mjs`, `content/fr.mjs` |
| Design | `src/styles.css` |
| Réception du formulaire | `functions/api/booking.js` |

## Déploiement (Cloudflare Pages)
1. Pousser ce dossier dans un dépôt GitHub.
2. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → choisir le dépôt.
   - Build command : `node build.mjs`
   - Build output directory : `dist`
3. Chaque `git push` sur `main` redéploie le site automatiquement.

## DNS (domaine chez IONOS)
Un domaine racine sur Cloudflare Pages demande que la zone DNS soit gérée par Cloudflare.
1. Cloudflare → Add a site → `bleucitytour.com` (plan Free). Cloudflare importe les enregistrements existants :
   **vérifier que les MX / SPF de la messagerie IONOS sont bien repris** avant de continuer.
2. IONOS → Domaines → bleucitytour.com → Serveurs de noms → saisir les 2 serveurs de noms donnés par Cloudflare.
3. Cloudflare Pages → projet → Custom domains → ajouter `bleucitytour.com` et `www.bleucitytour.com`.
4. Rediriger `www` vers la racine (Rules → Redirect Rules, 301).

## Formulaire → email
Créer un compte Resend, vérifier le domaine (les enregistrements DNS se posent dans Cloudflare), puis dans
Pages → Settings → Environment variables : `RESEND_API_KEY` (secret), `BOOKING_TO`, `BOOKING_FROM`.
Tant que ce n'est pas configuré, le formulaire propose au client d'envoyer sa demande par email ou WhatsApp.

## SEO après mise en ligne
- Google Search Console : ajouter la propriété de domaine (TXT dans Cloudflare), soumettre `/sitemap.xml`.
- Bing Webmaster Tools : importer depuis Search Console.
- Déjà en place : canonical, hreflang (es/en/fr/x-default), sitemap multilingue, robots.txt,
  Schema.org (TravelAgency, TouristTrip, FAQPage, BreadcrumbList), Open Graph.
