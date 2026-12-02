# Bonnemamankasugu — boutique en ligne premium

Maison de senteurs à Bamako : thiouraye, wusulan, oud, musc, encens et parfums.

**Technologies :** Next.js 15 (App Router) · React 19 · TypeScript · CSS sans framework.
Les 59 pages sont pré-générées (statiques) : rapides, bien référencées, hébergement gratuit sur Vercel.

## Lancer en local

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # version de production
npm run typecheck  # vérification TypeScript
```

## Mettre en ligne sur Vercel

vercel.com/new → importer ce dépôt GitHub → **Deploy** (Next.js est détecté automatiquement, rien à régler).
Chaque `git push` met le site à jour.

## Organisation

| Dossier / fichier | Rôle |
|---|---|
| `lib/data.ts` | **Les données** : produits, prix, catégories, livraison, avis, numéro `WHATSAPP` |
| `lib/types.ts` | Types TypeScript (Produit, Panier, Commande…) |
| `lib/store.tsx` | État global : panier, favoris, panneaux, notifications (gardés dans le navigateur) |
| `lib/scrollfx.ts` | Moteur des animations au défilement (hero en arche, rituels horizontaux, Oud, fumée…) |
| `lib/utils.ts` | Prix, FCFA, livraison, messages WhatsApp |
| `components/` | En-tête, pied de page, carte produit, boutique, page produit, panier, commande… |
| `app/` | Les pages (une par dossier) et `globals.css` (tout le design) |
| `public/img/` | Photos produits |

## Pages

`/` · `/boutique` · `/categorie/[thiouraye, wusulan, encens, oud, musc, bakhoor, parfums, parfums-homme, parfums-femme, parfums-unisexes, huiles, maison, coffrets, nouveautes, promotions, encens-oud]` · `/produit/[id]` · `/favoris` · `/panier` · `/commande` · `/confirmation` · `/a-propos` · `/faq` · `/compte` · `/livraison` · `/conditions` · `/confidentialite`

## Modifier

- **Produits et prix** : tableau `PRODUCTS` dans `lib/data.ts` (prix en FCFA ; pour les parfums, `p` = prix du 50 ml). Photo : `imgs: ["photo:nom"]` pour `public/img/nom.jpg`.
- **WhatsApp** : `WHATSAPP` en haut de `lib/data.ts` (format `22370000000`). Utilisé par le panier, la confirmation et le bouton d'aide.
- **Livraison** : `DELIVERY` et `FREE_SHIPPING_FROM` dans `lib/data.ts`.
- **Couleurs** : variables en haut de `app/globals.css`.

## Commandes

Pas encore de paiement en ligne ni de serveur : la commande est enregistrée dans le navigateur
et le client l'envoie sur WhatsApp en un clic (message pré-rempli). Le paiement se fait à la livraison,
par Orange Money ou Moov Money.

## À remplacer avant le lancement

Produits, prix, avis, marques, adresse, téléphone, email et chiffres de la section « Pourquoi nous » sont des exemples.
