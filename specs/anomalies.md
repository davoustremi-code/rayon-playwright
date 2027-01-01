# Anomalies trouvées sur Rayon

Liste des anomalies rencontrées pendant l'automatisation. Les tests concernés vérifient le comportement attendu. PAN-07, PRO-14, API-21 et COO-08 ont été corrigées sur le site le 16/12/2026 : leurs tests sont maintenant verts. ADM-08 a été corrigée le 30/12/2026 et PAY-21 le 01/01/2027.

| ID du cas | Page | Anomalie | Gravité | Statut | Test |
|---|---|---|---|---|---|
| PAN-07 | Panier | Quand on supprime un produit **sans options** (ex. Vase en grès Terra), la ligne disparaît bien mais le message « « Vase en grès Terra » a été retiré du panier. » ne s'affiche pas. D'après le code du site, un produit à options (ex. Smartphone Orbe A54) n'est pas touché (pas vérifié par un test). | Mineure | Corrigée (16/12/2026) | `tests/cart.spec.ts` (vert) |
| PRO-14 | Panier | Le code BIENVENUE10 est annoncé « Première commande ? … Valable une fois », mais il est accepté pour un client qui a déjà passé 3 commandes. | Majeure | Corrigée (16/12/2026) | `tests/cart.spec.ts` (vert) |
| API-21 | API panier | Avec 1 « Balance de cuisine Précis » (2 en stock) dans le panier, demander 5 par PATCH /api/cart.php répond « Stock insuffisant : quantité ramenée à 1. » au lieu de « … ramenée à 2. ». La ligne se compte elle-même comme une autre ligne du même produit. | Mineure | Corrigée (16/12/2026) | `tests/api/cart.spec.ts` (vert) |
| PDP-19 | Fiche produit | Dans le formulaire d'avis, Playwright n'arrive pas à cliquer sur l'étoile « 1 étoile » (les autres étoiles fonctionnent). Peut-être un élément invisible posé dessus. | À confirmer | À vérifier à la main | contourné (le test met 2 étoiles) |
| COO-08 | Cookies | Quand on rouvre « Gérer les cookies » après avoir tout accepté, les cases « Mesure d'audience » et « Publicité personnalisée » sont décochées. Si on enregistre, le choix précédent est écrasé sans qu'on s'en rende compte. | Mineure | Corrigée (16/12/2026) | `tests/cookiebanner.spec.ts` (vert) |
| ADM-08 | Back-office | Impossible de créer un produit : quand on enregistre le formulaire, le site répond par une erreur 500 et une page vide. | Majeure | Corrigée (30/12/2026) | `tests/admin.spec.ts` (vert) |
| PAY-21 | Paiement | Si le prix d'un produit change pendant que le client est sur la page de paiement, la commande est enregistrée au nouveau prix sans le prévenir : il paie un autre montant que celui du bouton « Payer ». | Majeure | Corrigée (01/01/2027) | `tests/adminproduct.spec.ts` (vert) |

## Détail

### PAN-07 – Message de suppression absent pour un produit sans options

- **Étapes** : ajouter « Vase en grès Terra » et « Lampe de bureau Arco LED » au panier, ouvrir le panier, cliquer sur « Supprimer » sur la ligne du vase.
- **Attendu** : le message « « Vase en grès Terra » a été retiré du panier. » s'affiche.
- **Obtenu** : la ligne est supprimée, aucun message ne s'affiche.
- **Piste** : la ligne d'un produit sans options a pour clé le numéro du produit (ex. « 31 »). Le site compare cette clé au texte envoyé par le formulaire avec une comparaison stricte, qui ne trouve pas la ligne, donc le message n'est jamais créé.
- **Statut** : corrigée sur le site le 16/12/2026, le test passe.

### PRO-14 – BIENVENUE10 accepté plusieurs fois

- **Étapes** : se connecter avec le compte client (3 commandes déjà passées), ajouter un produit, appliquer BIENVENUE10.
- **Attendu** : le code est refusé.
- **Obtenu** : le code est accepté (-10 %).
- **Piste** : le site ne vérifie ni les commandes déjà passées ni si le code a déjà été utilisé.
- **Statut** : corrigée sur le site le 16/12/2026, le test passe.

### COO-08 – La fenêtre des préférences ne reprend pas le choix enregistré

- **Étapes** : ouvrir l'accueil sans cookie, cliquer sur « Tout accepter », puis sur « Gérer les cookies » dans le pied de page.
- **Attendu** : les cases « Mesure d'audience » et « Publicité personnalisée » sont cochées.
- **Obtenu** : les deux cases sont décochées.
- **Piste** : la fenêtre ne relit pas le cookie rayon_consent quand elle s'ouvre.
- **Statut** : corrigée sur le site le 16/12/2026, le test passe.

### API-21 – Quantité ramenée à 1 au lieu du stock disponible

- **Étapes** : POST /api/cart.php avec la balance de cuisine (productId 51, 2 en stock) et quantity 1, puis PATCH /api/cart.php avec la clé reçue et quantity 5.
- **Attendu** : code 422, « Stock insuffisant : quantité ramenée à 2. » et 2 articles dans le panier.
- **Obtenu** : « Stock insuffisant : quantité ramenée à 1. » et 1 article.
- **Piste** : même cause que PAN-07. La clé d'un produit sans options est un nombre (51) dans le panier, mais le texte « 51 » dans la requête. La comparaison stricte les voit différents : la ligne est comptée comme une autre ligne du même produit, et son stock est retiré du maximum. Le panier du site pourrait avoir le même souci quand on change une quantité (pas vérifié par un test).
- **Statut** : corrigée sur le site le 16/12/2026, le test passe.

### ADM-08 – Impossible de créer un produit dans le back-office

- **Étapes** : se connecter avec le compte admin, ouvrir « Produits » puis « Nouveau produit », remplir le formulaire et enregistrer.
- **Attendu** : le message « Produit créé. » s'affiche.
- **Obtenu** : une page vide avec le code 500, et le produit n'est pas créé.
- **Piste** : pour fabriquer l'adresse du produit, le site utilisait la fonction PHP iconv, qui ne marche pas sur le NAS. La modification d'un produit ne l'utilise pas, donc elle marchait.
- **Statut** : corrigée sur le site le 30/12/2026, le test passe.

### PAY-21 – Montant payé différent du montant affiché

- **Étapes** : aller jusqu'à l'étape Paiement avec un produit, changer son prix dans le back-office, puis payer sans recharger la page.
- **Attendu** : le client est prévenu que le montant a changé et aucune commande n'est créée.
- **Obtenu** : la commande est enregistrée au nouveau prix, sans message.
- **Piste** : le site recalculait le total au moment de payer, sans le comparer à celui affiché sur la page. Même souci avec un code promo qui n'est plus valable.
- **Statut** : corrigée sur le site le 01/01/2027, le test passe.
