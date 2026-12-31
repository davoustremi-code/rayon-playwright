# Plan de test - Back-office Rayon

## Application Overview

Plan de test du back-office de la boutique Rayon (admin/). Les cas viennent du module ADM de CAS-DE-TEST.md (même ID). Pour l'instant, ce plan contient les 3 cas P1 (l'accès au back-office et l'expédition d'une commande) et 11 cas P2 (ADM-03, ADM-04, ADM-08, ADM-11, ADM-12, ADM-13, ADM-18, ADM-20, ADM-21, ADM-22 et ADM-23). Les autres cas P2 et P3 seront ajoutés plus tard. Hypothèse de départ : cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total du module : 23 scénarios (3 P1, 12 P2, 8 P3).

**Avancement :** 14 / 23 cas automatisés (P1 : 3/3, P2 : 11/12, P3 : 0/8) dans `tests/admin.spec.ts`, `tests/adminproduct.spec.ts` et `tests/admintheme.spec.ts` (ADM-01 est dans `tests/security.spec.ts`)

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

### 2. Tableau de bord

#### ADM-03 – Tableau de bord de l'administration (P2) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Afficher le tableau de bord de l'administration
  Étant donné que je suis connecté avec le compte admin ✅
  Quand je survole « Bonjour Sophie » et que je clique sur « Administration » ✅
  Alors le bandeau « Mode administrateur » est visible ✅
  Et le chiffre d'affaires, les commandes, les commandes à expédier et les clients sont affichés ✅
  Et les tableaux « Dernières commandes » et « Stock faible ou épuisé » sont affichés ✅
```

*Remarque : la valeur des chiffres n'est pas vérifiée, elle change à chaque commande passée par les autres tests.*

### 3. Commandes

#### ADM-04 – Filtrer les commandes par statut (P2) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Filtrer les commandes par statut
  Étant donné que je suis connecté avec le compte admin ✅
  Quand j'ouvre « Commandes » ✅
  Et que je choisis le statut « Livrée » et que je clique sur « Filtrer » ✅
  Alors seules des commandes « Livrée » sont affichées ✅
  Et la commande RY-2026-0001 est dans la liste ✅
```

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

#### ADM-18 – Annuler une commande depuis l'admin remet le stock et prévient le client (P2) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Annuler une commande depuis l'admin remet le stock et prévient le client
  Étant donné qu'un nouveau client a commandé 1 « Hamac double coton » ✅
  Et que je suis connecté avec le compte admin ✅
  Quand j'ouvre sa commande dans le back-office ✅
  Et que je choisis « Annulée » en laissant cochée « Prévenir le client par e-mail » ✅
  Et que je clique sur « Mettre à jour » ✅
  Alors le message « Statut mis à jour : Annulée. » s'affiche ✅
  Et le stock du hamac augmente de 1 ✅
  Et le client reçoit l'e-mail « Votre commande RY-... est annulée » ✅
```

*Remarque : le cahier utilisait RY-2026-0003 et la glacière, mais d'autres tests s'en servent. Le test crée donc sa propre commande, avec un produit qu'aucun autre test n'achète. Il est lancé seulement sur Chromium.*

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

### 4. Produits

#### ADM-08 – Créer un produit (P2) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Créer un produit
  Étant donné que je suis connecté avec le compte admin ✅
  Quand j'ouvre « Produits » puis « Nouveau produit » ✅
  Et que je remplis le formulaire en décochant « En ligne » ✅
  Et que j'enregistre ✅
  Alors le message « Produit créé. » s'affiche ✅
  Et le produit est dans la liste du back-office avec son prix, son stock et « En ligne : Non » ✅
  Quand je recherche ce produit dans la boutique ✅
  Alors aucun produit n'est trouvé ✅
```

*Remarque : le produit est créé hors ligne pour ne pas changer le nombre de produits de la boutique (139). La mise en ligne d'un produit est vérifiée avec ADM-11 et ADM-12. Le site ne permet pas de supprimer un produit : chaque lancement en laisse un, hors ligne. Il est lancé seulement sur Chromium.*

*Remarque : la création d'un produit donnait une erreur 500, c'est corrigé sur le site depuis le 30/12/2026.*

#### ADM-11 – Mettre un produit en rupture de stock (P2) ✅

**File:** `tests/adminproduct.spec.ts`

```gherkin
Scénario: Mettre un produit en rupture de stock
  Étant donné que je suis connecté avec le compte admin ✅
  Et que « Produit réservé aux tests » est en ligne avec un stock de 5 ✅
  Quand j'ouvre sa fiche dans la boutique ✅
  Alors elle affiche « En stock » et le bouton « Ajouter au panier » ✅
  Quand je modifie son stock à 0 dans l'admin ✅
  Alors le message « Produit enregistré. » s'affiche ✅
  Et sa fiche affiche « Rupture de stock » et le bouton « Indisponible » ✅
```

#### ADM-12 – Retirer un produit de la boutique (P2) ✅

**File:** `tests/adminproduct.spec.ts`

```gherkin
Scénario: Retirer un produit de la boutique
  Étant donné que je suis connecté avec le compte admin ✅
  Et que « Produit réservé aux tests » est en ligne ✅
  Quand je le recherche dans la boutique ✅
  Alors la recherche le trouve ✅
  Quand je clique sur « Retirer de la boutique » et que j'accepte la confirmation ✅
  Alors le message « Produit retiré de la boutique (désactivé). » s'affiche ✅
  Et la recherche ne le trouve plus ✅
  Et son ancienne adresse affiche la page d'erreur 404 ✅
```

*Remarque : ADM-11 et ADM-12 utilisent « Produit réservé aux tests », créé dans l'admin et hors ligne par défaut. Ils sont lancés après tous les autres tests, sur Chromium (projet `admin-produit`), car la boutique passe à 140 produits pendant quelques secondes. Si un autre test échoue, ils ne sont pas lancés. Pour les lancer seuls : `npx playwright test --project=admin-produit --no-deps`.*

### 5. Clients

#### ADM-13 – Bloquer puis débloquer un client (P2) ✅

**File:** `tests/admin.spec.ts`

```gherkin
Scénario: Bloquer puis débloquer un client
  Étant donné qu'un nouveau client a créé son compte ✅
  Et que je suis connecté avec le compte admin ✅
  Quand j'ouvre « Clients » et que je clique sur « Bloquer » sur sa ligne ✅
  Alors le message « Statut du compte modifié. » s'affiche et le client est « Bloqué » ✅
  Quand j'essaie de me connecter avec ce client ✅
  Alors le message « Ce compte est bloqué. Contactez le service client. » s'affiche ✅
  Quand je clique sur « Débloquer » avec le compte admin ✅
  Alors le client peut de nouveau se connecter ✅
```

*Remarque : le cahier utilise le compte de Marie, mais il peut servir à un autre test au même moment. Le test crée donc son propre client.*

*Remarque : la page « Clients » affichait tous les comptes d'un coup et le test dépassait le temps limite. C'est corrigé sur le site depuis le 29/12/2026 : elle affiche les 100 derniers comptes, avec une recherche.*

### 6. Thème du site

#### ADM-21 – Activer puis désactiver le décor de Noël (P2) ✅

**File:** `tests/admintheme.spec.ts`

```gherkin
Scénario: Activer puis désactiver le décor de Noël
  Étant donné que je suis connecté avec le compte admin ✅
  Quand je choisis le thème « Noël » et que j'enregistre ✅
  Alors le message « Thème enregistré. » s'affiche ✅
  Et un visiteur voit la guirlande sur l'accueil ✅
  Quand je choisis « Aucun » et que j'enregistre ✅
  Alors le message « Thème enregistré. » s'affiche ✅
  Et le visiteur ne voit plus la guirlande sur l'accueil ✅
```

*Remarque : ce test est lancé après tous les autres, avec ADM-11 et ADM-12 (projet `admin-produit`), car le décor change pour tous les visiteurs. À la fin, il remet le thème sur « Automatique », même s'il échoue.*

#### ADM-22 – Choisir le thème Saint-Valentin puis Pâques (P2) ✅

**File:** `tests/admintheme.spec.ts`

```gherkin
Scénario: Choisir le thème Saint-Valentin puis Pâques
  Étant donné que je suis connecté avec le compte admin ✅
  Quand je choisis le thème « Saint-Valentin » et que j'enregistre ✅
  Alors le message « Thème enregistré. » s'affiche ✅
  Et un visiteur voit la guirlande de la Saint-Valentin sur l'accueil ✅
  Quand je choisis le thème « Pâques » et que j'enregistre ✅
  Alors le message « Thème enregistré. » s'affiche ✅
  Et le visiteur voit la guirlande de Pâques sur l'accueil ✅
```

*Remarque : les deux thèmes ont la même guirlande dans le code, seule l'image change. Le test vérifie donc l'image affichée. Comme ADM-21, il remet le thème sur « Automatique » à la fin.*

#### ADM-23 – Choisir le thème Été, Rentrée puis Halloween (P2) ✅

**File:** `tests/admintheme.spec.ts`

```gherkin
Scénario: Choisir le thème Été, Rentrée puis Halloween
  Étant donné que je suis connecté avec le compte admin ✅
  Quand je choisis le thème « Été » et que j'enregistre ✅
  Alors le message « Thème enregistré. » s'affiche ✅
  Et un visiteur voit la guirlande de l'été sur l'accueil ✅
  Quand je choisis le thème « Rentrée » et que j'enregistre ✅
  Alors le message « Thème enregistré. » s'affiche ✅
  Et le visiteur voit la guirlande de la rentrée sur l'accueil ✅
  Quand je choisis le thème « Halloween » et que j'enregistre ✅
  Alors le message « Thème enregistré. » s'affiche ✅
  Et le visiteur voit la guirlande d'Halloween sur l'accueil ✅
```

*Remarque : même principe qu'ADM-22, le test vérifie l'image de la guirlande. Il remet le thème sur « Automatique » à la fin.*
