# Plan de test - Page Catalogue (rayon et sous-rayon) Rayon

## Application Overview

Plan de test de la page d'un rayon ou d'un sous-rayon de la boutique Rayon (exemple : High-tech, Smartphones). Périmètre : affichage du rayon, pastilles des sous-rayons, pagination, tri, filtres (prix, marque, disponibilité, note), cartes produit et cas d'erreur. Les cas viennent du module CAT de CAS-DE-TEST.md (même ID). Hypothèse de départ : visiteur non connecté, cookies acceptés, écran d'ordinateur. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 24 scénarios (4 P1, 13 P2, 7 P3).

**Avancement :** 24 / 24 cas automatisés (P1 : 4/4, P2 : 13/13, P3 : 7/7) dans `tests/catalog.spec.ts` (CAT-01 est dans `tests/smoke.spec.ts`)

## Test Scenarios

### 1. Affichage du rayon

#### CAT-01 – La page d'un rayon s'affiche (P1) ✅

**File:** `tests/smoke.spec.ts`

```gherkin
Scénario: La page d'un rayon s'affiche
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « High-tech » dans le menu des rayons ✅
  Alors la page « High-tech » s'affiche avec le sous-titre « Smartphones, ordinateurs, son et image » ✅
  Et le compteur indique « 23 produits » ✅
  Et 12 produits sont affichés ✅
  Et le fil d'Ariane indique Accueil / High-tech ✅
  Et la pastille « Tout » est sélectionnée ✅
```

#### CAT-02 – Les pastilles filtrent par sous-rayon (P1) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Les pastilles filtrent par sous-rayon
  Étant donné que je suis sur la page du rayon « High-tech »
  Quand je clique sur la pastille « Smartphones » ✅
  Alors la page « Smartphones » s'affiche ✅
  Et le compteur indique « 6 produits » ✅
  Et la pastille « Smartphones » est sélectionnée ✅
```

### 2. Pagination

#### CAT-03 – La pagination fonctionne (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: La pagination fonctionne
  Étant donné que je suis sur la page du rayon « High-tech »
  Quand je clique sur la page 2 ✅
  Alors 11 produits sont affichés ✅
  Et la page 2 est indiquée comme page en cours ✅
  Et il n'y a pas de flèche « Page suivante » ✅
  Quand je clique sur « Page précédente » ✅
  Alors la page 1 s'affiche de nouveau avec 12 produits ✅
```

#### CAT-21 – Un numéro de page trop grand affiche la dernière page (P3) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Un numéro de page trop grand affiche la dernière page
  Étant donné que je suis un visiteur
  Quand j'ouvre directement la page 99 du rayon « High-tech » ✅
  Alors la page 2, qui est la dernière, est indiquée comme page en cours ✅
  Et 11 produits sont affichés ✅
```

### 3. Tri

#### CAT-04 – Tri par prix croissant (P1) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Tri par prix croissant
  Étant donné que je suis sur la page du rayon « High-tech »
  Quand je choisis « Prix croissant » dans « Trier par » ✅
  Alors les prix sont classés du moins cher au plus cher ✅
  Et le premier produit est « Enceinte Bluetooth Pulse Mini » à 59,00 € ✅
```

#### CAT-05 – Tri par prix décroissant (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Tri par prix décroissant
  Étant donné que je suis sur la page du rayon « High-tech »
  Quand je choisis « Prix décroissant » dans « Trier par » ✅
  Alors les prix sont classés du plus cher au moins cher ✅
  Et le premier produit est « Ordinateur portable Voltix Pro 16 » à 1 899,00 € ✅
```

#### CAT-06 – Tri par meilleures notes (P3) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Tri par meilleures notes
  Étant donné que je suis sur la page du rayon « Mode »
  Quand je choisis « Meilleures notes » dans « Trier par » ✅
  Alors les notes des produits sont classées de la plus haute à la plus basse ✅
```

#### CAT-13 – Le filtre est conservé quand on change le tri (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Le filtre est conservé quand on change le tri
  Étant donné que je suis sur la page du rayon « Mode » filtrée sur la marque « Pas Léger »
  Quand je choisis « Prix croissant » dans « Trier par » ✅
  Alors le compteur indique toujours « 4 produits » ✅
  Et la pastille du filtre « Pas Léger » est toujours affichée ✅
  Et les prix sont classés du moins cher au plus cher ✅
```

### 4. Filtres

#### CAT-07 – Filtre par marque (P1) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Filtre par marque
  Étant donné que je suis sur la page du rayon « Mode »
  Quand je coche la marque « Pas Léger » ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors le compteur indique « 4 produits » ✅
  Et tous les produits affichés sont de la marque « Pas Léger » ✅
  Et une pastille « Pas Léger » apparaît au-dessus des produits ✅
```

#### CAT-08 – Plusieurs marques se cumulent (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Plusieurs marques se cumulent
  Étant donné que je suis sur la page du rayon « Mode »
  Quand je coche les marques « Pas Léger » et « Strida » ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors le compteur indique « 5 produits » ✅
  Et chaque produit affiché est de la marque « Pas Léger » ou « Strida » ✅
```

#### CAT-23 – Le filtre Marque affiche le nombre de produits par marque (P3) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Le filtre Marque affiche le nombre de produits par marque
  Étant donné que je suis sur la page du rayon « Mode »
  Quand je lis le nombre affiché à côté de la marque « Pas Léger » ✅
  Alors ce nombre est 4 ✅
  Quand je coche « Pas Léger » et que j'applique les filtres ✅
  Alors le compteur indique aussi « 4 produits » ✅
```

#### CAT-24 – Filtre par rayon sur les nouveautés et les promos (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Filtre par rayon sur les nouveautés et les promos
  Étant donné que je suis sur la page d'accueil
  Quand je clique sur « Les nouveautés » ✅
  Alors les filtres proposent les 8 rayons à la place des marques ✅
  Quand je coche le rayon « Cuisine » et que j'applique les filtres ✅
  Alors le compteur indique « 16 produits » et la pastille « Cuisine » apparaît ✅
  Et les produits sont toujours triés par nouveauté ✅
  Quand je reviens à l'accueil et que je clique sur « Voir les promos » ✅
  Et que je choisis « Prix croissant » dans « Trier par » ✅
  Et que je coche le rayon « Cuisine » et que j'applique les filtres ✅
  Alors le compteur indique « 5 produits » ✅
  Et les produits sont toujours triés par prix croissant ✅
```

#### CAT-09 – Filtre par fourchette de prix (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Filtre par fourchette de prix
  Étant donné que je suis sur la page du rayon « High-tech »
  Quand je saisis 100 en prix minimum et 300 en prix maximum ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors le compteur indique « 9 produits » ✅
  Et tous les prix sont compris entre 100,00 € et 300,00 € ✅
```

#### CAT-10 – Les bornes de prix sont incluses (P3) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Les bornes de prix sont incluses
  Étant donné que je suis sur la page du rayon « High-tech »
  Quand je saisis 249 en prix minimum et 249 en prix maximum ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors le compteur indique « 2 produits » ✅
  Et les produits affichés sont « Smartphone Orbe A34 » et « Casque sans fil Sonora Q40 », tous les deux à 249,00 € ✅
```

#### CAT-22 – Un prix minimum supérieur au maximum ne donne aucun résultat (P3) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Un prix minimum supérieur au maximum ne donne aucun résultat
  Étant donné que je suis sur la page du rayon « High-tech »
  Quand je saisis 300 en prix minimum et 100 en prix maximum ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors le compteur indique « 0 produit » ✅
  Et le message « Aucun produit ne correspond » s'affiche avec le bouton « Effacer les filtres » ✅
```

#### CAT-11 – Filtre « Uniquement en stock » (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Filtre « Uniquement en stock »
  Étant donné que je suis sur la page du rayon « High-tech » qui compte 23 produits
  Quand je coche « Uniquement en stock » ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors le compteur indique « 21 produits » ✅
  Et « Smartphone Kairo Lite » et « Platine vinyle Sonora Retro » ne sont plus affichés ✅
```

#### CAT-12 – Filtre par note client (P3) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Filtre par note client
  Étant donné que je suis sur la page du rayon « Cuisine »
  Quand je choisis « 4 et plus » dans « Note des clients » ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors chaque produit affiché a une note de 4 ou plus ✅
  Et les produits sans avis ne sont pas affichés ✅
```

*Remarque : avec les données de départ, il reste 4 produits (notes 5 / 5 / 4,5 / 4).*

#### CAT-14 – Retirer un filtre avec sa pastille (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Retirer un filtre avec sa pastille
  Étant donné que je suis sur la page du rayon « Mode » filtrée sur la marque « Pas Léger »
  Quand je clique sur la pastille « Pas Léger » ✅
  Alors la pastille disparaît ✅
  Et la case de la marque « Pas Léger » n'est plus cochée ✅
  Et le compteur revient à « 20 produits » ✅
```

#### CAT-15 – Effacer tous les filtres (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Effacer tous les filtres
  Étant donné que je suis sur la page du rayon « High-tech » filtrée sur une marque et un prix maximum de 500 €
  Quand je clique sur « Effacer les filtres » ✅
  Alors toutes les pastilles de filtre disparaissent ✅
  Et le compteur revient à « 23 produits » ✅
```

#### CAT-16 – Aucun produit ne correspond aux filtres (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Aucun produit ne correspond aux filtres
  Étant donné que je suis sur la page du rayon « Cuisine »
  Quand je saisis 5000 en prix minimum ✅
  Et que je clique sur « Appliquer les filtres » ✅
  Alors le compteur indique « 0 produit » ✅
  Et le message « Aucun produit ne correspond » s'affiche avec le bouton « Effacer les filtres » ✅
```

#### CAT-17 – Les filtres sont conservés dans l'adresse de la page (P3) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Les filtres sont conservés dans l'adresse de la page
  Étant donné que je suis sur la page du rayon « Mode » filtrée sur la marque « Pas Léger »
  Quand je copie l'adresse de la page et que je l'ouvre dans un nouvel onglet ✅
  Alors le nouvel onglet affiche le même résultat : « 4 produits » et la pastille « Pas Léger » ✅
```

### 5. Cartes produit

#### CAT-18 – Contenu d'une carte produit en promotion (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Contenu d'une carte produit en promotion
  Étant donné que je suis sur la page du sous-rayon « Smartphones »
  Quand je regarde le produit « Smartphone Orbe A54 » ✅
  Alors il affiche la marque « Orbe », son nom, ses étoiles et son nombre d'avis (6) ✅
  Et il affiche le badge « -13 % », le prix 349,00 € et l'ancien prix barré 399,00 € ✅
  Et il propose un bouton « Choisir », car le produit a des options ✅
```

#### CAT-19 – Carte d'un produit en rupture de stock (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Carte d'un produit en rupture de stock
  Étant donné que je suis sur la page du sous-rayon « Smartphones »
  Quand je regarde le produit « Smartphone Kairo Lite » ✅
  Alors il affiche « Rupture de stock » ✅
  Mais il ne propose ni bouton « Ajouter » ni bouton « Choisir » ✅
```

### 6. Erreurs

#### CAT-20 – Un rayon inexistant affiche la page d'erreur (P2) ✅

**File:** `tests/catalog.spec.ts`

```gherkin
Scénario: Un rayon inexistant affiche la page d'erreur
  Étant donné que je suis un visiteur
  Quand j'ouvre l'adresse d'un rayon qui n'existe pas ✅
  Alors la page « Ce rayon est vide » s'affiche ✅
  Et le serveur répond avec le code d'erreur 404 (page introuvable) ⬜
```

*Remarque : le code 404 se vérifie à la main, dans l'onglet Réseau des outils de développement du navigateur (F12).*
