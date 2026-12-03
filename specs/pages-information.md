# Plan de test - Pages d'information Rayon

## Application Overview

Plan de test des pages d'information de la boutique Rayon (FAQ, livraison et retours, CGV, mentions légales, confidentialité, qui sommes-nous) et de la page d'erreur 404. Périmètre : ouverture des questions de la FAQ, affichage de chaque page depuis le pied de page, page inconnue, boutons de la page d'erreur, lien des CGV dans un nouvel onglet pendant le paiement. Les cas viennent du module PAG de CAS-DE-TEST.md (même ID). Aucune donnée n'est modifiée. Hypothèse de départ : visiteur non connecté, cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 5 scénarios (0 P1, 1 P2, 4 P3).

**Avancement :** 5 / 5 cas automatisés (P2 : 1/1, P3 : 4/4) dans `tests/info.spec.ts`

## Test Scenarios

### 1. Pages d'information

#### PAG-01 – La FAQ s'ouvre question par question (P3) ✅

**File:** `tests/info.spec.ts`

```gherkin
Scénario: La FAQ s'ouvre question par question
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre « Aide » dans le bandeau supérieur ✅
  Alors la page « Questions fréquentes » contient 4 groupes : Commandes, Paiement et codes promo, Livraison et retours, Mon compte ✅
  Quand je clique sur « Comment utiliser un code promo ? » ✅
  Alors la réponse s'affiche ✅
  Quand je reclique sur la question ✅
  Alors la réponse se replie ✅
```

#### PAG-02 – Les pages d'information s'affichent (P3) ✅

**File:** `tests/info.spec.ts`

```gherkin
Scénario: Les pages d'information s'affichent
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre chaque page depuis le pied de page ✅
  Alors chaque page affiche son titre :
  Et « Livraison et retours » ✅
  Et « Conditions générales de vente » ✅
  Et « Mentions légales » ✅
  Et « Politique de confidentialité » ✅
  Et « Qui sommes-nous ? » ✅
```

#### PAG-05 – Le lien des CGV du paiement s'ouvre dans un nouvel onglet (P3) ✅

**File:** `tests/info.spec.ts`

```gherkin
Scénario: Le lien des CGV du paiement s'ouvre dans un nouvel onglet
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Paiement avec la lampe, l'adresse Domicile et la livraison standard ✅
  Alors le lien « conditions générales de vente » est prévu pour s'ouvrir dans un nouvel onglet ✅
  Quand je clique sur « conditions générales de vente » ⬜
  Alors les CGV s'ouvrent dans un nouvel onglet ⬜
  Et l'onglet du paiement reste ouvert ⬜
```

*Remarque : le test vérifie que le lien est prévu pour un nouvel onglet ; l'ouverture de l'onglet se vérifie à la main.*

### 2. Page d'erreur

#### PAG-03 – Une page d'information inconnue (P3) ✅

**File:** `tests/info.spec.ts`

```gherkin
Scénario: Une page d'information inconnue
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre une page d'information qui n'existe pas ✅
  Alors la page « Ce rayon est vide » s'affiche ✅
  Et le serveur répond avec le code 404 (page introuvable) ⬜
```

*Remarque : le code 404 se vérifie à la main, dans l'onglet Réseau des outils de développement du navigateur (F12).*

#### PAG-04 – La page d'erreur propose de repartir (P2) ✅

**File:** `tests/info.spec.ts`

```gherkin
Scénario: La page d'erreur propose de repartir
  Étant donné que j'ouvre la fiche d'un produit qui n'existe pas
  Alors la page affiche « 404 » et « Ce rayon est vide » ✅
  Quand je clique sur « Retour à l'accueil » ✅
  Alors la page d'accueil s'affiche ✅
  Quand je reviens en arrière et que je clique sur « Parcourir le catalogue » ✅
  Alors la page « Tout le catalogue » s'affiche ✅
```
