# Plan de test - Back-office Rayon

## Application Overview

Plan de test du back-office de la boutique Rayon (admin/). Les cas viennent du module ADM de CAS-DE-TEST.md (même ID). Pour l'instant, ce plan contient les 3 cas P1 (l'accès au back-office et l'expédition d'une commande) et ADM-20 (réactiver une commande annulée). Les autres cas P2 et P3 seront ajoutés plus tard. Hypothèse de départ : cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total du module : 20 scénarios (3 P1, 9 P2, 8 P3).

**Avancement :** 4 / 20 cas automatisés (P1 : 3/3, P2 : 1/9, P3 : 0/8) dans `tests/admin.spec.ts` (ADM-01 est dans `tests/security.spec.ts`)

## Test Scenarios

### 1. Accès

#### ADM-01 – Un visiteur ne peut pas accéder au back-office (P1) ✅

**File:** `tests/security.spec.ts`

*Déjà vérifié dans SEC-01 (voir `specs/securite.md`).*

#### ADM-02 – Un client ne peut pas accéder au back-office (P1) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Un client ne peut pas accéder au back-office
  Étant donné que je suis connecté avec le compte client ✅
  Quand j'ouvre l'adresse admin/ ✅
  Alors la page affiche « Accès réservé aux administrateurs. » ✅
  Et le code HTTP est 403 ✅
```

### 2. Commandes

#### ADM-06 – Expédier une commande en prévenant le client (P1) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Expédier une commande en prévenant le client
  Étant donné qu'un nouveau client a passé une commande ✅
  Et que je suis connecté avec le compte admin ✅
  Quand j'ouvre sa commande dans le back-office ✅
  Et que je choisis « Expédiée » en laissant cochée « Prévenir le client par e-mail » ✅
  Et que je clique sur « Mettre à jour » ✅
  Alors le message « Statut mis à jour : Expédiée. » s'affiche ✅
  Et le client reçoit l'e-mail « Votre commande RY-... est en route » avec un numéro de suivi ✅
  Quand je me connecte avec le compte du client et que j'ouvre la commande ✅
  Alors elle est « Expédiée » et le bouton « Annuler la commande » n'est plus là ✅
```

*Remarque : le cahier utilise RY-2026-0003, mais cette commande d'Alex doit rester « En préparation » pour CPT-01 et CPT-02. Le test crée donc sa propre commande. Il est lancé seulement sur Chromium.*

#### ADM-20 – Réactiver une commande annulée retire le produit du stock (P2) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Réactiver une commande annulée retire le produit du stock
  Étant donné qu'un nouveau client a commandé 1 « Plaid en laine Alpage » ✅
  Et que je suis connecté avec le compte admin ✅
  Quand je passe sa commande à « Annulée » ✅
  Alors le stock du plaid augmente de 1 ✅
  Quand je remets la commande « En préparation » ✅
  Alors le stock du plaid redescend de 1 ✅
```

*Remarque : le site ne retirait pas le stock, c'est corrigé depuis le 28/12/2026. À la fin, le test annule la commande pour rendre le plaid au stock. Il est lancé seulement sur Chromium.*
