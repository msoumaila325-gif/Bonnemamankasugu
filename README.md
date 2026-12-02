# Bonnemamankasugu — boutique en ligne premium (front-end)

Fusion du prototype (boutique complète) et du site (thiouraye, wusulan, médaillons, rituels, histoire, commande WhatsApp).

## Accueil animé
- Intro : logo lettre par lettre puis rideau (1re visite de la session).
- Hero épinglé : l'arche s'agrandit au défilement, le titre s'écarte, fumée d'encens animée, puis apparition du texte et de la carte produit.
- Bandeau de mots qui accélère avec le défilement.
- Médaillons de catégories, manifeste dont les mots s'allument au défilement.
- Quatre rituels en défilement horizontal épinglé.
- Collection Oud : arche révélée, sceau qui tourne, notes qui s'allument.
- Compteurs, parallaxe, avis, barre de progression, curseur personnalisé (souris).
- Respecte « réduire les animations » du système.

Maquette navigable d'une boutique de parfums, oud et encens à Bamako.
Aucun backend : panier, favoris et commande sont simulés dans le navigateur (localStorage).

## Fichiers
- `index.html` : structure commune (en-tête, menu, pied de page, recherche, panier, WhatsApp)
- `css/app.css` : tout le design (couleurs, typographie, animations, responsive)
- `js/data.js` : **les données** : produits, prix, marques, catégories, livraison, avis de démonstration
- `js/app.js` : pages, navigation, panier, filtres, checkout
- `img/` : photos produits

## Pages (#route)
`#accueil` · `#shop` · `#category-parfums-homme` / `-femme` / `-unisexes` / `oud` / `musc` / `encens` / `bakhoor` / `coffrets` / `nouveautes` / `promotions`
`#product-<id>` · `#wishlist` · `#cart` · `#checkout` · `#confirmation` · `#about` · `#faq` · `#account` · `#livraison` · `#conditions` · `#confidentialite`

## Modifier
- Produits et prix : `js/data.js`, tableau `PRODUCTS` (prix en FCFA ; pour les parfums, `p` = prix du 50 ml).
- Tarifs de livraison : `DELIVERY` et `FREE_SHIPPING_FROM` dans `js/data.js`.
- Numéro WhatsApp : `WHATSAPP` en haut de `js/data.js` (ex. `"22370000000"`). Il sert au panier (« Commander sur WhatsApp »), à la confirmation et au bouton d'aide.

## Lancer
Ouvrir `index.html` dans un navigateur, ou glisser le dossier sur app.netlify.com/drop.

## À remplacer avant la mise en ligne
Produits, prix, avis, marques, adresse, téléphone et email sont des données de démonstration.
