# Plan de test - Recherche Rayon

## Application Overview

Plan de test de la barre de recherche (en haut de toutes les pages) et de la page de résultats de la boutique Rayon. Périmètre : suggestions pendant la saisie, utilisation au clavier, page de résultats (par nom, marque, référence, plusieurs mots, sans résultat). Les cas viennent du module REC de CAS-DE-TEST.md (même ID). Hypothèse de départ : visiteur non connecté sur la page d'accueil, cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 15 scénarios (2 P1, 6 P2, 7 P3).

**Avancement :** 15 / 15 cas automatisés (P1 : 2/2, P2 : 6/6, P3 : 7/7) dans `tests/search.spec.ts`

## Test Scenarios

### 1. Suggestions pendant la saisie

#### REC-01 – Les suggestions apparaissent pendant la saisie (P1) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Les suggestions apparaissent pendant la saisie
  Étant donné que je suis sur la page d'accueil
  Quand je tape « casque » dans la barre de recherche, sans valider ✅
  Alors le texte « Recherche en cours… » s'affiche un court instant ✅
  Et les suggestions « Casque vélo Urbain » et « Casque sans fil Sonora Q40 » s'affichent, chacune avec son sous-rayon et son prix ✅
  Et la dernière ligne indique « Voir les 2 résultats » ✅
```

#### REC-02 – Aucune suggestion en dessous de 2 caractères (P3) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Aucune suggestion en dessous de 2 caractères
  Étant donné que je suis sur la page d'accueil
  Quand je tape « c » dans la barre de recherche ✅
  Alors aucune liste de suggestions n'apparaît ✅
```

#### REC-03 – Les suggestions signalent l'absence de résultat (P2) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Les suggestions signalent l'absence de résultat
  Étant donné que je suis sur la page d'accueil
  Quand je tape « zzzz » dans la barre de recherche ✅
  Alors la liste affiche « Aucun produit ne correspond à « zzzz ». » ✅
```

#### REC-12 – Les suggestions sont limitées à 5 (P2) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Les suggestions sont limitées à 5
  Étant donné que je suis sur la page d'accueil
  Quand je tape « table » dans la barre de recherche, sans valider ✅
  Alors exactement 5 suggestions sont affichées ✅
  Et la dernière ligne indique « Voir les 9 résultats » ✅
```

*Remarque : « table » trouve aussi des ordinateurs « portable », car la recherche trouve un mot à l'intérieur d'un autre mot. Pertinence discutable, non bloquant.*

#### REC-04 – Cliquer sur une suggestion ouvre la fiche produit (P2) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Cliquer sur une suggestion ouvre la fiche produit
  Étant donné que je suis sur la page d'accueil
  Quand je tape « casque » dans la barre de recherche ✅
  Et que je clique sur la suggestion « Casque sans fil Sonora Q40 » ✅
  Alors la fiche du produit « Casque sans fil Sonora Q40 » s'affiche ✅
```

#### REC-13 – Le lien « Voir les N résultats » ouvre la page de résultats (P3) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Le lien « Voir les N résultats » ouvre la page de résultats
  Étant donné que je suis sur la page d'accueil
  Quand je tape « table » dans la barre de recherche ✅
  Et que je clique sur « Voir les 9 résultats » ✅
  Alors la page « Résultats pour « table » » s'affiche avec le compteur « 9 produits » ✅
  Et la barre de recherche contient toujours « table » ✅
```

#### REC-05 – Les suggestions se pilotent au clavier (P3) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Les suggestions se pilotent au clavier
  Étant donné que je suis sur la page d'accueil
  Quand je tape « casque » dans la barre de recherche ✅
  Et que j'appuie sur la flèche du bas ✅
  Alors la première suggestion « Casque vélo Urbain » est sélectionnée ✅
  Quand j'appuie sur Entrée ✅
  Alors la fiche du produit « Casque vélo Urbain » s'affiche ✅
  Quand je reviens en arrière, que je retape « casque » et que j'appuie sur Échap ✅
  Alors la liste des suggestions se ferme ✅
```

#### REC-15 – Cliquer en dehors ferme les suggestions (P3) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Cliquer en dehors ferme les suggestions
  Étant donné que je suis sur la page d'accueil
  Et que les suggestions pour « casque » sont affichées ✅
  Quand je clique sur le titre principal de la page ✅
  Alors la liste des suggestions n'est plus visible ✅
```

### 2. Page de résultats

#### REC-06 – Valider la recherche affiche la page de résultats (P1) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Valider la recherche affiche la page de résultats
  Étant donné que je suis sur la page d'accueil
  Quand je tape « casque » dans la barre de recherche ✅
  Et que j'appuie sur Entrée ✅
  Alors la page « Résultats pour « casque » » s'affiche avec le compteur « 2 produits » ✅
  Et la liste « Trier par » indique « Pertinence » ✅
```

#### REC-07 – Recherche par marque (P2) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Recherche par marque
  Étant donné que je suis sur la page d'accueil
  Quand je recherche « Sonora » ✅
  Alors 3 produits sont affichés, tous de la marque « Sonora » ✅
```

#### REC-08 – Recherche par référence produit (P3) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Recherche par référence produit
  Étant donné que je suis sur la page d'accueil
  Quand je recherche la référence « RY-10007 » ✅
  Alors un seul produit est affiché : « Smartphone Nexo 15 » ✅
```

#### REC-09 – Recherche avec plusieurs mots (P2) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Recherche avec plusieurs mots
  Étant donné que je suis sur la page d'accueil
  Quand je recherche « casque sonora » ✅
  Alors un seul produit est affiché : « Casque sans fil Sonora Q40 » ✅
```

*Remarque : tous les mots recherchés doivent être présents dans le produit.*

#### REC-10 – La recherche ignore les majuscules et les accents (P3) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: La recherche ignore les majuscules et les accents
  Étant donné que je suis sur la page d'accueil
  Quand je recherche « ECOUTEURS » ✅
  Alors le produit « Écouteurs Sonora Buds 3 » fait partie des résultats ✅
```

#### REC-11 – Recherche sans résultat (P2) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Recherche sans résultat
  Étant donné que je suis sur la page d'accueil
  Quand je recherche « xyzabc » ✅
  Alors la page « Résultats pour « xyzabc » » s'affiche avec « 0 produit » ✅
  Et le conseil « Vérifiez l'orthographe ou essayez un terme plus général… » est affiché ✅
  Et le message « Aucun produit ne correspond » est affiché ✅
```

#### REC-14 – Valider une recherche d'un seul caractère est bloqué (P3) ✅

**File:** `tests/search.spec.ts`

```gherkin
Scénario: Valider une recherche d'un seul caractère est bloqué
  Étant donné que je suis sur la page d'accueil
  Quand je tape « c » dans la barre de recherche ✅
  Et que j'appuie sur Entrée ✅
  Alors la page de résultats ne s'ouvre pas ✅
  Et je reste sur la page d'accueil ✅
```
