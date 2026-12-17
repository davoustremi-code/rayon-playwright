# Plan de test - Cookies Rayon

## Application Overview

Plan de test de la bannière de cookies et de la fenêtre « Vos préférences de cookies » de la boutique Rayon. Périmètre : affichage à la première visite, « Tout accepter », « Tout refuser », choix personnalisé, bouton « Annuler », lien « Gérer les cookies » du pied de page, durée de conservation du choix (6 mois). Les cas viennent du module COO de CAS-DE-TEST.md (même ID). Le choix est vérifié dans le cookie rayon_consent du navigateur. Aucune donnée du site n'est modifiée. Hypothèse de départ : nouveau navigateur, sans aucun cookie. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 8 scénarios (2 P1, 2 P2, 4 P3).

**Avancement :** 8 / 8 cas automatisés (P1 : 2/2, P2 : 2/2, P3 : 4/4) dans `tests/cookiebanner.spec.ts`. 7 sont verts ; COO-08 est rouge à cause d'une anomalie connue (voir `specs/anomalies.md`).

## Test Scenarios

### 1. Bannière

#### COO-01 – La bannière de cookies s'affiche à la première visite (P1) ✅

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: La bannière de cookies s'affiche à la première visite
  Étant donné que je n'ai encore jamais visité le site
  Quand j'ouvre l'accueil ✅
  Alors la bannière « On utilise quelques cookies » apparaît en bas de page ✅
  Et elle propose les boutons « Personnaliser », « Tout refuser » et « Tout accepter » ✅
```

#### COO-02 – Tout accepter ferme la bannière et mémorise le choix (P1) ✅

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: Tout accepter ferme la bannière et mémorise le choix
  Étant donné que je n'ai encore jamais visité le site
  Et que j'ouvre l'accueil ✅
  Quand je clique sur « Tout accepter » ✅
  Alors la bannière disparaît ✅
  Quand je recharge la page ✅
  Alors la bannière ne revient pas ✅
  Et le choix enregistré accepte la mesure d'audience et la publicité ✅
```

#### COO-03 – Tout refuser ferme la bannière et mémorise le refus (P2) ✅

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: Tout refuser ferme la bannière et mémorise le refus
  Étant donné que je n'ai encore jamais visité le site
  Et que j'ouvre l'accueil ✅
  Quand je clique sur « Tout refuser » ✅
  Alors la bannière disparaît ✅
  Et le choix enregistré refuse la mesure d'audience et la publicité ✅
```

#### COO-07 – Le consentement est conservé 6 mois (P3) ✅

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: Le consentement est conservé 6 mois
  Étant donné que je n'ai encore jamais visité le site
  Et que j'ouvre l'accueil ✅
  Quand je clique sur « Tout accepter » ✅
  Alors mon choix est conservé environ 180 jours ✅
```

### 2. Fenêtre des préférences

#### COO-04 – Personnaliser enregistre un choix partiel (P2) ✅

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: Personnaliser enregistre un choix partiel
  Étant donné que je n'ai encore jamais visité le site
  Et que j'ouvre l'accueil ✅
  Quand je clique sur « Personnaliser » ✅
  Alors la fenêtre « Vos préférences de cookies » s'ouvre ✅
  Et la case « Nécessaires » est cochée et non modifiable ✅
  Quand je coche seulement « Mesure d'audience » ✅
  Et que je clique sur « Enregistrer mes choix » ✅
  Alors le message « Vos préférences de cookies sont enregistrées. » s'affiche ✅
  Et le choix enregistré accepte la mesure d'audience mais refuse la publicité ✅
```

#### COO-05 – Annuler dans la fenêtre des préférences ne mémorise rien (P3) ✅

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: Annuler dans la fenêtre des préférences ne mémorise rien
  Étant donné que je n'ai encore jamais visité le site
  Et que j'ouvre l'accueil ✅
  Quand je clique sur « Personnaliser » ✅
  Et que je clique sur « Annuler » ✅
  Alors la fenêtre se ferme ✅
  Et la bannière reste affichée ✅
  Et aucun choix n'est enregistré ✅
```

#### COO-06 – Le lien « Gérer les cookies » rouvre les préférences (P3) ✅

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: Le lien « Gérer les cookies » rouvre les préférences
  Étant donné que j'ai accepté les cookies
  Quand je clique sur « Gérer les cookies » dans le pied de page ✅
  Alors la fenêtre « Vos préférences de cookies » s'ouvre ✅
```

#### COO-08 – La fenêtre des préférences reflète le choix enregistré (P3) ❌

**File:** `tests/cookiebanner.spec.ts`

```gherkin
Scénario: La fenêtre des préférences reflète le choix enregistré
  Étant donné que j'ai cliqué sur « Tout accepter »
  Quand je clique sur « Gérer les cookies » dans le pied de page ✅
  Alors la fenêtre « Vos préférences de cookies » s'ouvre ✅
  Et les cases « Mesure d'audience » et « Publicité personnalisée » sont cochées ❌
```

*Remarque : anomalie connue. La fenêtre s'ouvre toujours avec les cases décochées. Si l'utilisateur enregistre, son choix précédent est écrasé sans qu'il s'en rende compte.*
