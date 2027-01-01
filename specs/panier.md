# Plan de test - Panier et codes promo Rayon

## Application Overview

Plan de test de la page panier de la boutique Rayon. Périmètre : panier vide, ajout rapide, contenu d'une ligne, calcul des totaux, modification de quantité, suppression, vidage, options différentes, seuil de livraison offerte (50 €), conservation pendant la navigation, accès à la commande, et codes promo (BIENVENUE10, RAYON20, LIVRAISON, codes refusés ou retirés à la connexion). Les cas viennent des modules PAN et PRO de CAS-DE-TEST.md (même ID). Hypothèse de départ : visiteur non connecté, cookies acceptés, panier vide. Le panier est lié au navigateur : chaque test part d'un panier vide et ne modifie pas les données du site, sauf PAN-16 qui change le prix du produit réservé aux tests. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 31 scénarios (12 P1, 16 P2, 3 P3).

**Avancement :** 31 / 31 cas automatisés (P1 : 12/12, P2 : 16/16, P3 : 3/3) dans `tests/cart.spec.ts` (PAN-16 est dans `tests/adminproduct.spec.ts`). Tous sont verts depuis la correction des anomalies PAN-07 et PRO-14 sur le site.

## Test Scenarios

### 1. Contenu du panier

#### PAN-01 – Panier vide (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Panier vide
  Étant donné que je n'ai rien ajouté au panier
  Quand j'ouvre le panier ✅
  Alors le texte « Votre panier est vide » et le bouton « Découvrir les produits » sont affichés ✅
  Et aucun chiffre n'apparaît sur l'icône du panier ✅
```

#### PAN-02 – Ajout rapide depuis une carte produit (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Ajout rapide depuis une carte produit
  Étant donné que je suis sur la page du sous-rayon « Décoration »
  Quand je clique sur « Ajouter » pour le produit « Vase en grès Terra » ✅
  Alors le message « Ajouté au panier » s'affiche avec « Vase en grès Terra » et le lien « Voir le panier » ✅
  Et le compteur du panier indique 1 ✅
  Et le message disparaît tout seul au bout de 4 secondes environ ✅
```

#### PAN-03 – Une ligne du panier affiche ses informations (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Une ligne du panier affiche ses informations
  Étant donné que j'ai ajouté 2 « Lampe de bureau Arco LED » au panier
  Quand j'ouvre le panier ✅
  Alors la ligne affiche le nom du produit, qui mène à sa fiche ✅
  Et elle affiche « Prix unitaire : 59,00 € », la quantité 2 et le total de la ligne 118,00 € ✅
```

#### PAN-04 – Calcul des totaux du panier (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Calcul des totaux du panier
  Étant donné que j'ai ajouté 2 « Lampe de bureau Arco LED » et 1 « Vase en grès Terra » au panier
  Quand j'ouvre le panier ✅
  Alors le sous-total est 157,00 € ✅
  Et la livraison standard est « Offerte » ✅
  Et le total TTC est 157,00 € ✅
  Et le texte « La livraison standard est offerte. » est affiché ✅
```

#### PAN-09 – Même produit avec des options différentes (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Même produit avec des options différentes
  Étant donné que j'ai ajouté le « Smartphone Orbe A54 » en 128 Go / Noir
  Et que j'ai ajouté le « Smartphone Orbe A54 » en 256 Go / Noir ✅
  Quand j'ouvre le panier ✅
  Alors le panier contient 2 lignes différentes, chacune avec ses options ✅
```

#### PAN-10 – Même produit avec les mêmes options (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Même produit avec les mêmes options
  Étant donné que j'ai ajouté deux fois le « Smartphone Orbe A54 » en 128 Go / Noir
  Quand j'ouvre le panier ✅
  Alors le panier contient une seule ligne avec la quantité 2 ✅
```

### 2. Modifier le panier

#### PAN-05 – Modifier la quantité d'une ligne (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Modifier la quantité d'une ligne
  Étant donné que j'ai ajouté 1 « Lampe de bureau Arco LED » au panier
  Et que j'ai ouvert le panier ✅
  Quand je clique sur « Augmenter la quantité » ✅
  Alors la quantité passe à 2 après un court rechargement ✅
  Et le total de la ligne et le total TTC passent à 118,00 € ✅
```

#### PAN-06 – La quantité du panier est bornée par le stock (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: La quantité du panier est bornée par le stock
  Étant donné que j'ai ajouté 2 « Balance de cuisine Précis » au panier, qui n'en a que 2 en stock
  Quand j'ouvre le panier ✅
  Alors le bouton « Augmenter la quantité » de la ligne est désactivé ✅
```

#### PAN-07 – Supprimer une ligne (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Supprimer une ligne
  Étant donné que j'ai ajouté « Vase en grès Terra » et « Lampe de bureau Arco LED » au panier
  Et que j'ai ouvert le panier ✅
  Quand je clique sur « Supprimer » sur la ligne du vase ✅
  Alors le message « « Vase en grès Terra » a été retiré du panier. » s'affiche ✅
  Et il reste une seule ligne ✅
  Et le compteur du panier indique 1 ✅
```

*Remarque : anomalie trouvée pendant l'automatisation. La ligne était bien supprimée, mais le message « « Vase en grès Terra » a été retiré du panier. » ne s'affichait pas. Cela arrivait pour les produits sans options (le vase, la lampe…). Corrigé sur le site le 16/12/2026. Détail dans specs/anomalies.md.*

#### PAN-08 – Vider le panier après confirmation (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Vider le panier après confirmation
  Étant donné que j'ai ajouté 2 produits différents au panier
  Et que j'ai ouvert le panier ✅
  Quand je clique sur « Vider le panier » ✅
  Alors le navigateur demande « Vider complètement votre panier ? » ✅
  Quand j'annule ✅
  Alors le panier ne change pas ✅
  Quand je clique de nouveau sur « Vider le panier » et que j'accepte ✅
  Alors le message « Votre panier a été vidé. » s'affiche ✅
  Et le panier est vide ✅
```

### 3. Livraison offerte

#### PAN-11 – Livraison payante juste sous le seuil de 50 € (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Livraison payante juste sous le seuil de 50 €
  Étant donné que j'ai ajouté « Glacière rigide 25 L » à 49 € au panier
  Quand j'ouvre le panier ✅
  Alors le texte « Plus que 1,00 € pour profiter de la livraison offerte. » est affiché ✅
  Et la livraison standard coûte 4,90 € ✅
  Et le total TTC est 53,90 € ✅
```

#### PAN-12 – Livraison offerte à exactement 50 € (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Livraison offerte à exactement 50 €
  Étant donné que j'ai ajouté « Bougie parfumée Figue », « Baume à lèvres karité (x3) » et « Cadre photo Duo » au panier
  Quand j'ouvre le panier ✅
  Alors le sous-total est 50,00 € ✅
  Et le texte « La livraison standard est offerte. » est affiché ✅
  Et le total TTC est 50,00 € ✅
```

### 4. Navigation depuis le panier

#### PAN-13 – Le panier est conservé pendant la navigation (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Le panier est conservé pendant la navigation
  Étant donné que j'ai ajouté un produit au panier
  Quand je vais dans un autre rayon et que je recharge la page ✅
  Alors le compteur du panier indique toujours 1 ✅
  Et le panier contient toujours le produit ✅
```

#### PAN-14 – Le bouton « Continuer mes achats » ramène à l'accueil (P3) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Le bouton « Continuer mes achats » ramène à l'accueil
  Étant donné que j'ai ajouté un produit au panier
  Et que j'ai ouvert le panier ✅
  Quand je clique sur « Continuer mes achats » ✅
  Alors la page d'accueil s'affiche ✅
```

#### PAN-15 – Commander sans être connecté (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Commander sans être connecté
  Étant donné que je suis un visiteur non connecté
  Et que j'ai ajouté un produit au panier ✅
  Quand je clique sur « Passer la commande » dans le panier ✅
  Alors la page « Se connecter » s'affiche avec le message « Connectez-vous pour accéder à cette page. » ✅
  Quand je me connecte avec le compte client ✅
  Alors l'étape « Adresse » de la commande s'affiche ✅
  Et le panier contient toujours le produit ✅
```

#### PAN-16 – Le prix change alors que le produit est au panier (P2) ✅

**File:** `tests/adminproduct.spec.ts`

```gherkin
Scénario: Le prix change alors que le produit est au panier
  Étant donné que l'administrateur a mis le produit réservé aux tests en ligne à 20 € ✅
  Et qu'un visiteur l'a ajouté à son panier ✅
  Alors le sous-total du visiteur est 20,00 € ✅
  Quand l'administrateur passe le prix à 30 € ✅
  Et que le visiteur recharge son panier ✅
  Alors le sous-total est 30,00 € ✅
```

*Remarque : ce test est lancé après tous les autres, avec ADM-11 et ADM-12 (projet `admin-produit`), car le produit est en ligne quelques secondes. À la fin, il remet le produit hors ligne avec un prix de 1 €, même s'il échoue.*

### 5. Codes promo

#### PRO-01 – Appliquer le code BIENVENUE10 (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Appliquer le code BIENVENUE10
  Étant donné que j'ai ajouté 2 « Lampe de bureau Arco LED » au panier (2 × 59 €)
  Et que j'ai ouvert le panier ✅
  Quand je saisis BIENVENUE10 dans « Code promo » et que je clique sur « Appliquer » ✅
  Alors le message « Code BIENVENUE10 appliqué : -10 % sur toute la commande. » s'affiche ✅
  Et la réduction est de -11,80 € ✅
  Et le total TTC est 106,20 € ✅
  Et le champ du code est remplacé par le code appliqué et un lien « Retirer » ✅
```

#### PRO-02 – Le code fonctionne en minuscules (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Le code fonctionne en minuscules
  Étant donné que j'ai un produit dans le panier
  Quand j'applique le code « bienvenue10 » écrit en minuscules ✅
  Alors le code est accepté et affiché « BIENVENUE10 » ✅
```

#### PRO-03 – RAYON20 refusé sous 100 € (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: RAYON20 refusé sous 100 €
  Étant donné que j'ai ajouté 1 « Lampe de bureau Arco LED » (59 €) au panier
  Quand j'applique le code RAYON20 ✅
  Alors le message « Ce code est valable dès 100,00 € d'achat. » s'affiche ✅
  Et aucune réduction n'est appliquée ✅
```

#### PRO-04 – RAYON20 accepté à exactement 100 € (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: RAYON20 accepté à exactement 100 €
  Étant donné que j'ai ajouté 4 « Coussin velours Moss » (25 €) au panier
  Quand j'applique le code RAYON20 ✅
  Alors le sous-total est 100,00 € ✅
  Et la réduction est de -20,00 € ✅
  Et la livraison standard est « Offerte » ✅
  Et le total TTC est 80,00 € ✅
```

#### PRO-05 – RAYON20 retiré si le panier repasse sous 100 € (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: RAYON20 retiré si le panier repasse sous 100 €
  Étant donné que j'ai appliqué RAYON20 sur 4 « Coussin velours Moss »
  Quand je diminue la quantité à 3 ✅
  Alors le message « Le code RAYON20 a été retiré : ce code est valable dès 100,00 € d'achat. » s'affiche ✅
  Et il n'y a plus de ligne « Réduction » ✅
  Et le total TTC est 75,00 € ✅
```

#### PRO-06 – Le code LIVRAISON offre la livraison standard (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Le code LIVRAISON offre la livraison standard
  Étant donné que j'ai ajouté « Balance de cuisine Précis » (19 €) au panier
  Quand j'applique le code LIVRAISON ✅
  Alors le message « Code LIVRAISON appliqué : livraison standard offerte. » s'affiche ✅
  Et la livraison standard est « Offerte » ✅
  Et le total TTC est 19,00 € ✅
```

#### PRO-13 – La livraison offerte se calcule sur le sous-total avant remise (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: La livraison offerte se calcule sur le sous-total avant remise
  Étant donné que j'ai un panier de 50,00 € (« Bougie parfumée Figue », « Baume à lèvres karité (x3) » et « Cadre photo Duo »)
  Quand j'applique le code BIENVENUE10 ✅
  Alors le sous-total est 50,00 € ✅
  Et la réduction est de -5,00 € ✅
  Et la livraison standard reste « Offerte » ✅
  Et le total TTC est 45,00 € ✅
```

#### PRO-07 – Code expiré refusé (P1) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Code expiré refusé
  Étant donné que j'ai un produit dans le panier
  Quand j'applique le code NOEL2025 ✅
  Alors le message « Ce code promo a expiré. » s'affiche ✅
  Et le total ne change pas ✅
```

#### PRO-08 – Code désactivé refusé (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Code désactivé refusé
  Étant donné que j'ai un produit dans le panier
  Quand j'applique le code DESACTIVE ✅
  Alors le message « Ce code promo n'est plus actif. » s'affiche ✅
```

#### PRO-09 – Code inconnu refusé (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Code inconnu refusé
  Étant donné que j'ai un produit dans le panier
  Quand j'applique le code FAUX123 ✅
  Alors le message « Ce code promo n'existe pas. » s'affiche ✅
```

#### PRO-10 – Champ du code vide (P3) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Champ du code vide
  Étant donné que j'ai un produit dans le panier
  Quand je clique sur « Appliquer » sans rien saisir ✅
  Alors le message « Saisissez un code promo. » s'affiche ✅
```

#### PRO-11 – Retirer un code appliqué (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Retirer un code appliqué
  Étant donné que j'ai appliqué BIENVENUE10 sur 2 « Lampe de bureau Arco LED »
  Quand je clique sur « Retirer » ✅
  Alors le message « Le code promo a été retiré. » s'affiche ✅
  Et le champ « Code promo » réapparaît ✅
  Et le total revient à 118,00 € ✅
```

#### PRO-12 – Le code est retiré quand le panier est vidé (P3) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Le code est retiré quand le panier est vidé
  Étant donné que j'ai appliqué BIENVENUE10 sur un panier d'un seul produit
  Quand je supprime ce produit ✅
  Et que j'ajoute un autre produit et que j'ouvre le panier ✅
  Alors aucun code n'est appliqué ✅
  Et le champ « Code promo » est vide et disponible ✅
```

#### PRO-14 – BIENVENUE10 est refusé à un client qui a déjà commandé (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: BIENVENUE10 est refusé à un client qui a déjà commandé
  Étant donné que je suis connecté avec le compte client, qui a déjà passé 3 commandes
  Et que j'ai un produit dans le panier ✅
  Quand j'applique le code BIENVENUE10 ✅
  Alors le code est refusé ✅
  Et aucune réduction n'est appliquée ✅
```

*Remarque : anomalie connue, corrigée sur le site le 16/12/2026. Le site annonce « Première commande ? … Valable une fois » sur l'accueil et « sur votre première commande » dans l'e-mail de bienvenue, mais ne le vérifiait jamais : le code était accepté à chaque commande. Détail dans specs/anomalies.md.*

#### PRO-15 – BIENVENUE10 est retiré à la connexion d'un client qui a déjà commandé (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: BIENVENUE10 est retiré à la connexion d'un client qui a déjà commandé
  Étant donné que je ne suis pas connecté et que j'ai une « Lampe de bureau Arco LED » au panier
  Quand j'applique le code BIENVENUE10 ✅
  Alors la réduction est de 5,90 € et le total de 53,10 € ✅
  Quand je clique sur « Passer la commande » et que je me connecte avec le compte client, qui a déjà passé 3 commandes ✅
  Alors un message annonce que le code a été retiré ✅
  Et le total de la commande est de 59,00 €, sans réduction ✅
```
