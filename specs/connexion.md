# Plan de test - Connexion Rayon

## Application Overview

Plan de test de la page de connexion et de la déconnexion de la boutique Rayon. Périmètre : connexion réussie, identifiants faux ou vides, compte bloqué, e-mail en majuscules, retour à la page demandée, menu du compte, déconnexion, option « Rester connecté » et lien vers l'inscription. Les cas viennent du module CNX de CAS-DE-TEST.md (même ID). Comptes utilisés : le compte client et le compte bloqué du fichier .env (aucune donnée n'est modifiée). Hypothèse de départ : visiteur non connecté, cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 13 scénarios (4 P1, 5 P2, 4 P3).

**Avancement :** 12 / 13 cas automatisés (P1 : 4/4, P2 : 5/5, P3 : 3/4) dans `tests/login.spec.ts` (CNX-01 est aussi dans `tests/smoke.spec.ts`)

## Test Scenarios

### 1. Se connecter

#### CNX-01 – Connexion réussie (P1) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Connexion réussie
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre « Se connecter » ✅
  Et que je saisis l'e-mail et le mot de passe du compte client ✅
  Et que je clique sur « Se connecter » ✅
  Alors la page « Mon compte » s'affiche avec le message « Bonjour Alex, vous êtes connecté. » ✅
  Et l'en-tête affiche « Bonjour Alex » ✅
```

#### CNX-02 – Mot de passe incorrect (P1) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Mot de passe incorrect
  Étant donné que je suis sur la page « Se connecter »
  Quand je saisis l'e-mail du compte client avec un mauvais mot de passe ✅
  Et que je valide ✅
  Alors le message « E-mail ou mot de passe incorrect. » s'affiche ✅
  Et les deux champs sont signalés en erreur ✅
```

#### CNX-03 – E-mail inconnu (P2) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: E-mail inconnu
  Étant donné que je suis sur la page « Se connecter »
  Quand je saisis un e-mail qui n'a pas de compte ✅
  Et que je valide ✅
  Alors le message est exactement le même : « E-mail ou mot de passe incorrect. » ✅
```

*Remarque : c'est voulu, pour ne pas révéler si un compte existe (sécurité).*

#### CNX-04 – Champs vides (P2) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Champs vides
  Étant donné que je suis sur la page « Se connecter »
  Quand je clique sur « Se connecter » sans rien saisir ✅
  Alors le message « Saisissez votre e-mail et votre mot de passe. » s'affiche ✅
```

#### CNX-05 – Compte bloqué (P1) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Compte bloqué
  Étant donné que je suis sur la page « Se connecter »
  Quand je saisis les identifiants du compte bloqué ✅
  Et que je valide ✅
  Alors le message « Ce compte est bloqué. Contactez le service client. » s'affiche ✅
  Et je reste déconnecté ✅
```

#### CNX-06 – E-mail saisi en majuscules (P3) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: E-mail saisi en majuscules
  Étant donné que je suis sur la page « Se connecter »
  Quand je saisis l'e-mail du compte client en majuscules avec le bon mot de passe ✅
  Et que je valide ✅
  Alors la connexion réussit ✅
```

#### CNX-07 – Retour à la page demandée après connexion (P2) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Retour à la page demandée après connexion
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre directement la page « Mes favoris » ✅
  Alors la page « Se connecter » s'affiche d'abord ✅
  Quand je me connecte avec le compte client ✅
  Alors la page « Mes favoris » s'affiche ✅
```

#### CNX-13 – Le lien « Créer mon compte » mène à l'inscription (P3) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Le lien « Créer mon compte » mène à l'inscription
  Étant donné que je suis sur la page « Se connecter »
  Quand je clique sur « Créer mon compte » ✅
  Alors la page « Créer mon compte » s'affiche ✅
```

#### CNX-12 – L'option « Rester connecté » prolonge la session (P3) ⬜

**File:** `tests/login.spec.ts`

```gherkin
Scénario: L'option « Rester connecté » prolonge la session
  Étant donné que je suis sur la page « Se connecter »
  Quand je me connecte avec le compte client en cochant « Rester connecté » ⬜
  Alors le cookie de session du site expire environ 30 jours plus tard ⬜
```

*Remarque : sans la case, le cookie de session disparaît à la fermeture du navigateur. À vérifier à la main, dans la date d'expiration du cookie rayon_session (outils de développement du navigateur).*

### 2. Une fois connecté

#### CNX-08 – Un utilisateur connecté ne voit pas la page de connexion (P3) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Un utilisateur connecté ne voit pas la page de connexion
  Étant donné que je suis connecté avec le compte client
  Quand j'ouvre directement la page de connexion ✅
  Alors la page « Mon compte » s'affiche à la place ✅
```

#### CNX-09 – Le menu du compte s'ouvre au survol (P2) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Le menu du compte s'ouvre au survol
  Étant donné que je suis connecté avec le compte client
  Quand je passe la souris sur « Bonjour Alex » dans l'en-tête ✅
  Alors le menu affiche « Mon compte », « Mes commandes », « Mes favoris » et « Se déconnecter » ✅
  Mais il ne contient pas « Administration » ✅
```

#### CNX-10 – Déconnexion (P1) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Déconnexion
  Étant donné que je suis connecté avec le compte client
  Et que j'ai ajouté un produit au panier ✅
  Quand je passe la souris sur « Bonjour Alex » ✅
  Et que je clique sur « Se déconnecter » ✅
  Alors la page d'accueil s'affiche avec le message « Vous êtes déconnecté. À bientôt ! » ✅
  Et l'en-tête affiche « Se connecter » ✅
  Et le panier est vide ✅
```

#### CNX-11 – Une page protégée redemande la connexion après déconnexion (P2) ✅

**File:** `tests/login.spec.ts`

```gherkin
Scénario: Une page protégée redemande la connexion après déconnexion
  Étant donné que je suis connecté avec le compte client
  Quand je me déconnecte ✅
  Et que j'ouvre directement la page « Mon compte » ✅
  Alors la page « Se connecter » s'affiche ✅
```
