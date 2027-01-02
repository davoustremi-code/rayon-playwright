# Plan de test - API Rayon

## Application Overview

Plan de test de l'API de la boutique Rayon (les adresses en /api/ qui renvoient du JSON). Périmètre : produits et catégories, suggestions de recherche, connexion / déconnexion / création de compte, panier et codes promo, commandes, favoris, newsletter, outils de test (remise à zéro, boîte mail) et méthodes HTTP refusées. Les cas viennent du module API de CAS-DE-TEST.md (même ID). Les appels sont faits sans navigateur, sauf API-30 qui vérifie le résultat dans le site. Chaque test a ses propres cookies : un nouveau panier vide et aucune connexion au départ. Les cas qui créent des données (compte, favoris, newsletter) utilisent un nouveau compte ou un nouvel e-mail généré avec Faker, pour ne pas toucher aux données d'Alex. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 33 scénarios (6 P1, 14 P2, 13 P3).

**Avancement :** 33 / 33 cas automatisés (P1 : 6/6, P2 : 14/14, P3 : 13/13) dans `tests/api/` (API-30 est dans `tests/cart.spec.ts`, car il a besoin d'un navigateur). Les 33 sont verts (API-21 depuis la correction de l'anomalie sur le site, voir `specs/anomalies.md`). La 2e partie de API-27 (remise à zéro avec le jeton) se fait à la main.

## Test Scenarios

### 1. Index de l'API

#### API-01 – Index de l'API (P3) ✅

**File:** `tests/api/tools.spec.ts`

```gherkin
Scénario: L'index de l'API répond avec son nom et la liste des adresses
  Quand j'appelle l'index de l'API (GET /api/index.php) ✅
  Alors la réponse a le code 200 ✅
  Et le nom de l'API est « API Rayon » ✅
  Et la réponse liste les adresses disponibles ✅
```

### 2. Produits et catégories

#### API-02 – Liste des produits paginée (P1) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: La liste des produits est paginée par 12
  Quand je demande la liste des produits (GET /api/products.php) ✅
  Alors la réponse a le code 200 ✅
  Et il y a 139 produits en tout, 12 par page, sur 12 pages ✅
  Et la page renvoyée est la page 1 ✅
  Et elle contient 12 produits, chacun avec un id, un nom, un prix et un stock ✅
```

#### API-03 – Produits d'un sous-rayon (P2) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: Les produits du sous-rayon Audio
  Quand je demande les produits du sous-rayon « audio » ✅
  Alors la réponse a le code 200 ✅
  Et il y a 6 produits en tout ✅
```

#### API-04 – Détail d'un produit (P2) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: Le détail du produit 1
  Quand je demande le produit 1 ✅
  Alors la réponse a le code 200 ✅
  Et le produit s'appelle « Smartphone Nexo 15 » avec la référence « RY-10007 » ✅
  Et la réponse contient la description, les caractéristiques et les avis ✅
```

#### API-05 – Produit inexistant (P2) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: Demander un produit qui n'existe pas
  Quand je demande le produit 9999 ✅
  Alors la réponse a le code 404 ✅
  Et l'erreur est « Produit introuvable. » ✅
```

#### API-06 – Catégorie inexistante (P3) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: Demander les produits d'une catégorie qui n'existe pas
  Quand je demande les produits de la catégorie « inconnue » ✅
  Alors la réponse a le code 404 ✅
  Et l'erreur est « Catégorie inconnue. » ✅
```

#### API-07 – Filtres et tri des produits (P3) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: Les filtres et le tri de la liste des produits
  Quand je demande les produits triés par prix croissant ✅
  Alors le 1er produit est moins cher que le dernier ✅
  Quand je demande seulement les produits en stock ✅
  Alors le 1er et le dernier produit sont en stock ✅
  Quand je demande seulement les produits en promotion ✅
  Alors le 1er produit a un ancien prix plus haut que son prix ✅
```

*Remarque : les vérifications portent sur la première page de résultats (12 produits). Vérifier chaque produit un par un se fait à la main.*

#### API-08 – Liste des catégories (P3) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: La liste des rayons et sous-rayons
  Quand je demande la liste des catégories (GET /api/categories.php) ✅
  Alors la réponse a le code 200 ✅
  Et il y a 8 rayons ✅
  Et le 1er rayon est « High-tech », avec 4 sous-rayons ✅
```

#### API-09 – Suggestions de recherche (P3) ✅

**File:** `tests/api/products.spec.ts`

```gherkin
Scénario: Les suggestions de recherche demandent au moins 2 lettres
  Quand je cherche « c » ✅
  Alors il n'y a aucun résultat ✅
  Quand je cherche « casque » ✅
  Alors il y a 2 résultats ✅
```

### 3. Connexion et comptes

#### API-10 – Connexion réussie par l'API (P1) ✅

**File:** `tests/api/auth.spec.ts`

```gherkin
Scénario: Le client se connecte par l'API
  Quand je me connecte avec le compte client (POST /api/login.php) ✅
  Alors la réponse a le code 200 ✅
  Et l'e-mail renvoyé est celui du compte client ✅
  Quand je demande l'utilisateur connecté (GET /api/me.php) ✅
  Alors la réponse a le code 200 ✅
  Et le prénom est « Alex » ✅
```

#### API-11 – Connexion refusée par l'API (P1) ✅

**File:** `tests/api/auth.spec.ts`

```gherkin
Scénario: Connexion avec un mauvais mot de passe
  Quand je me connecte avec le compte client et le mot de passe « Faux2026! » ✅
  Alors la réponse a le code 401 ✅
  Et l'erreur est « E-mail ou mot de passe incorrect. » ✅
```

#### API-12 – Connexion d'un compte bloqué par l'API (P2) ✅

**File:** `tests/api/auth.spec.ts`

```gherkin
Scénario: Connexion avec un compte bloqué
  Quand je me connecte avec le compte bloqué ✅
  Alors la réponse a le code 403 ✅
  Et l'erreur est « Ce compte est bloqué. Contactez le service client. » ✅
```

#### API-13 – Utilisateur courant sans connexion (P2) ✅

**File:** `tests/api/auth.spec.ts`

```gherkin
Scénario: Demander l'utilisateur connecté sans être connecté
  Quand je demande l'utilisateur connecté sans m'être connecté ✅
  Alors la réponse a le code 401 ✅
  Et l'erreur est « Authentification requise. » ✅
```

#### API-31 – Déconnexion par l'API (P2) ✅

**File:** `tests/api/auth.spec.ts`

```gherkin
Scénario: Le client se déconnecte par l'API
  Étant donné que je me suis connecté avec le compte client ✅
  Quand je me déconnecte (POST /api/logout.php) ✅
  Alors la réponse a le code 200 ✅
  Quand je demande l'utilisateur connecté ✅
  Alors la réponse a le code 401 ✅
  Et l'erreur est « Authentification requise. » ✅
```

#### API-14 – Création de compte par l'API (P1) ✅

**File:** `tests/api/auth.spec.ts`

```gherkin
Scénario: Créer un compte par l'API
  Quand je crée un compte avec un nouveau client (POST /api/register.php) ✅
  Alors la réponse a le code 201 ✅
  Et l'e-mail renvoyé est celui que j'ai envoyé ✅
  Quand j'envoie la même demande une 2e fois ✅
  Alors la réponse a le code 409, car l'e-mail est déjà utilisé ✅
  Quand je crée un compte avec un autre e-mail et le mot de passe « abc » ✅
  Alors la réponse a le code 422 ✅
  Et une erreur est signalée sur le mot de passe ✅
```

*Remarque : le client est généré avec Faker, un nouveau compte est donc créé à chaque lancement.*

#### API-33 – Création de compte par l'API avec un domaine qui ne reçoit pas d'e-mails (P3) ✅

**File:** `tests/api/auth.spec.ts`

```gherkin
Scénario: Création de compte par l'API avec un domaine qui ne reçoit pas d'e-mails
  Quand je crée un compte avec l'e-mail « alex@gmail.fr » (POST /api/register.php) ✅
  Alors le code de réponse est 422 ✅
  Et l'erreur sur l'e-mail est « Adresse e-mail invalide. » ✅
```

### 4. Panier et codes promo

#### API-15 – Panier vide (P2) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Un nouveau panier est vide
  Quand je demande le panier sans rien avoir ajouté (GET /api/cart.php) ✅
  Alors la réponse a le code 200 ✅
  Et le panier contient 0 article, aucune ligne et un total de 0 ✅
```

#### API-16 – Ajouter au panier par l'API (P1) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Ajouter 2 lampes au panier
  Quand j'ajoute 2 « Lampe de bureau Arco LED » au panier (POST /api/cart.php) ✅
  Alors la réponse a le code 201 ✅
  Et le panier contient 2 articles ✅
  Et le sous-total est de 118 € ✅
  Et la livraison est offerte ✅
  Et le total est de 118 € ✅
```

#### API-17 – Ajout sans les options obligatoires (P2) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Ajouter un smartphone sans choisir le stockage
  Quand j'ajoute le « Smartphone Orbe A54 » sans choisir d'options ✅
  Alors la réponse a le code 422 ✅
  Et l'erreur est « Veuillez choisir : stockage. » ✅
```

#### API-18 – Ajout d'un produit en rupture (P2) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Ajouter un produit en rupture de stock
  Quand j'ajoute le « Smartphone Kairo Lite » en 128 Go noir ✅
  Alors la réponse a le code 422 ✅
  Et l'erreur est « Ce produit est en rupture de stock. » ✅
```

#### API-19 – Ajout d'un produit inexistant (P3) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Ajouter un produit qui n'existe pas
  Quand j'ajoute le produit 9999 au panier ✅
  Alors la réponse a le code 404 ✅
  Et l'erreur est « Ce produit n'existe pas. » ✅
```

#### API-20 – Ajout d'une quantité nulle (P3) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Ajouter un produit avec une quantité de 0
  Quand j'ajoute 0 « Lampe de bureau Arco LED » au panier ✅
  Alors la réponse a le code 422 ✅
  Et l'erreur est « La quantité doit être au moins de 1. » ✅
```

#### API-21 – Modifier une quantité au-delà du stock (P2) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Demander plus d'articles qu'il n'y en a en stock
  Étant donné que j'ai ajouté 1 « Balance de cuisine Précis » au panier (2 en stock) ✅
  Quand je change la quantité à 5 (PATCH /api/cart.php) ✅
  Alors la réponse a le code 422 ✅
  Et l'erreur est « Stock insuffisant : quantité ramenée à 2. » ✅
  Et le panier contient 2 articles ✅
```

*Remarque : anomalie, le site répondait « quantité ramenée à 1 » et laissait 1 article (même cause que PAN-07). Corrigé sur le site le 16/12/2026, voir `specs/anomalies.md`.*

#### API-22 – Retirer une ligne et vider le panier (P3) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Retirer une ligne puis vider le panier
  Étant donné que j'ai ajouté une lampe et un coussin au panier ✅
  Quand je retire la ligne de la lampe (DELETE /api/cart.php) ✅
  Alors la réponse a le code 200 ✅
  Et il reste 1 ligne dans le panier ✅
  Quand je retire une ligne qui n'existe pas ✅
  Alors la réponse a le code 404 ✅
  Quand je vide le panier sans donner de ligne ✅
  Alors la réponse a le code 200 ✅
  Et le panier contient 0 article ✅
```

#### API-23 – Code promo par l'API (P2) ✅

**File:** `tests/api/cart.spec.ts`

```gherkin
Scénario: Appliquer des codes promo par l'API
  Quand j'applique le code « BIENVENUE10 » avec un panier vide (POST /api/coupon.php) ✅
  Alors la réponse a le code 422 ✅
  Et l'erreur est « Votre panier est vide. » ✅
  Quand j'ajoute 2 lampes puis j'applique le code « BIENVENUE10 » ✅
  Alors la réponse a le code 200 ✅
  Et le code « BIENVENUE10 » est enregistré dans le panier ✅
  Et la réduction est de 11,80 € ✅
  Quand j'applique le code « NOEL2025 » ✅
  Alors la réponse a le code 422 ✅
  Et l'erreur est « Ce code promo a expiré. » ✅
```

#### API-30 – Un panier rempli par l'API est visible dans le site (P2) ✅

**File:** `tests/cart.spec.ts`

```gherkin
Scénario: Le panier rempli par l'API apparaît dans le site
  Étant donné que j'ai ajouté une « Lampe de bureau Arco LED » par l'API, avec les cookies du navigateur ✅
  Quand j'ouvre la page du panier ✅
  Alors la ligne « Lampe de bureau Arco LED » est affichée ✅
  Et l'icône du panier affiche 1 ✅
```

*Remarque : lancé sur les 3 navigateurs, car il vérifie le panier dans le site.*

### 5. Commandes, favoris et newsletter

#### API-24 – Commandes du client par l'API (P2) ✅

**File:** `tests/api/account.spec.ts`

```gherkin
Scénario: Les commandes ne sont visibles que par leur client
  Quand je demande les commandes sans être connecté (GET /api/orders.php) ✅
  Alors la réponse a le code 401 ✅
  Quand je me connecte avec le compte client puis je demande mes commandes ✅
  Alors la réponse a le code 200 ✅
  Et il y a 3 commandes ✅
  Quand je demande la commande RY-2026-0004, qui appartient à Marie ✅
  Alors la réponse a le code 404 ✅
```

#### API-32 – Détail d'une commande par l'API (P3) ✅

**File:** `tests/api/account.spec.ts`

```gherkin
Scénario: Le détail d'une commande du client
  Étant donné que je me suis connecté avec le compte client ✅
  Quand je demande la commande RY-2026-0001 ✅
  Alors la réponse a le code 200 ✅
  Et la commande RY-2026-0001 est au statut « livree » pour un total de 647 € ✅
  Et elle contient 2 lignes : 1 « Smartphone Orbe A54 » et 2 « Enceinte connectée Pulse Home » ✅
```

#### API-25 – Favoris par l'API (P3) ✅

**File:** `tests/api/account.spec.ts`

```gherkin
Scénario: Ajouter puis retirer un favori par l'API
  Quand j'ajoute le produit 35 aux favoris sans être connecté (POST /api/wishlist.php) ✅
  Alors la réponse a le code 401 ✅
  Étant donné que je me suis connecté avec un nouveau compte ✅
  Quand j'envoie le produit 35 aux favoris ✅
  Alors le produit est dans les favoris ✅
  Quand j'envoie le produit 35 une 2e fois ✅
  Alors le produit n'est plus dans les favoris ✅
```

*Remarque : le test utilise un nouveau compte créé avec Faker plutôt que celui d'Alex, pour ne pas changer ses 3 favoris.*

#### API-26 – Newsletter par l'API (P3) ✅

**File:** `tests/api/account.spec.ts`

```gherkin
Scénario: S'inscrire à la newsletter par l'API
  Quand j'inscris une nouvelle adresse e-mail (POST /api/newsletter.php) ✅
  Alors la réponse a le code 201 ✅
  Quand j'inscris la même adresse une 2e fois ✅
  Alors la réponse a le code 409 ✅
  Quand j'inscris « alex » ✅
  Alors la réponse a le code 422 ✅
```

### 6. Outils de test et méthodes refusées

#### API-27 – Remise à zéro protégée par le jeton (P1) ✅

**File:** `tests/api/tools.spec.ts`

```gherkin
Scénario: La remise à zéro des données demande le jeton de test
  Quand je demande la remise à zéro sans jeton (POST /api/reset.php) ✅
  Alors la réponse a le code 403 ✅
  Et l'erreur est « Jeton de test invalide (en-tête X-Test-Token). » ✅
  Quand je demande la remise à zéro avec le jeton ⬜
  Alors la réponse a le code 200 ⬜
  Et il y a 139 produits, 4 utilisateurs et 5 commandes ⬜
```

*Remarque : la partie avec le jeton se fait à la main. Lancée avec les autres tests, elle effacerait les comptes et les commandes qu'ils sont en train de créer.*

#### API-28 – Lecture des e-mails de test (P2) ✅

**File:** `tests/api/tools.spec.ts`

```gherkin
Scénario: Lire les e-mails envoyés par le site
  Quand je demande les e-mails sans jeton (GET /api/mails.php) ✅
  Alors la réponse a le code 403 ✅
  Étant donné que j'ai créé un nouveau compte ✅
  Quand je demande les e-mails de bienvenue de ce compte avec le jeton ✅
  Alors il y a 1 e-mail ✅
  Et il a un sujet, un texte et des liens ✅
```

#### API-29 – Méthode HTTP non autorisée (P3) ✅

**File:** `tests/api/tools.spec.ts`

```gherkin
Scénario: Appeler la connexion avec GET au lieu de POST
  Quand j'appelle la connexion avec la méthode GET ✅
  Alors la réponse a le code 405 ✅
  Et l'en-tête Allow indique « POST » ⬜
  Et l'erreur est « Méthode non autorisée. Méthodes acceptées : POST. » ✅
```
