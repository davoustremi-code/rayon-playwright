# Plan de test - Mot de passe oublié Rayon

## Application Overview

Plan de test de la réinitialisation du mot de passe sur la boutique Rayon. Périmètre : demande d'un lien, e-mail reçu, choix d'un nouveau mot de passe, e-mail de confirmation, liens déjà utilisés ou inventés, adresses sans compte, invalides ou bloquées, limite du nombre d'e-mails, erreurs du nouveau mot de passe. Les cas viennent du module MDP de CAS-DE-TEST.md (même ID). Données : les cas qui changent vraiment un mot de passe ou qui comptent les e-mails utilisent un nouveau compte créé avec Faker, pour ne jamais toucher aux comptes de Marie ou d'Alex ; les autres cas utilisent le compte de Marie et le compte bloqué du fichier .env. Les e-mails sont lus avec l'API de test du site. Hypothèse de départ : visiteur non connecté, cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 13 scénarios (3 P1, 4 P2, 6 P3).

**Avancement :** 12 / 13 cas automatisés (P1 : 3/3, P2 : 4/4, P3 : 5/6) dans `tests/forgotpassword.spec.ts`. MDP-11 est un cas manuel (il faut attendre plus d'une heure).

## Test Scenarios

### 1. Demander un lien

#### MDP-01 – Demander un lien de réinitialisation (P1) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Demander un lien de réinitialisation
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre « Se connecter » puis « Mot de passe oublié ? » ✅
  Et que je saisis l'e-mail de Marie ✅
  Et que je clique sur « Envoyer le lien » ✅
  Alors le titre « Vérifiez votre boîte mail » s'affiche ✅
  Et le message « Si un compte existe pour cette adresse, vous allez recevoir un lien pour choisir un nouveau mot de passe. Il est valable 1 heure. » s'affiche ✅
```

#### MDP-02 – L'e-mail de réinitialisation contient un lien (P1) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: L'e-mail de réinitialisation contient un lien
  Étant donné que j'ai demandé un lien pour un nouveau compte ✅
  Quand je consulte les e-mails de réinitialisation de ce compte ✅
  Alors un seul e-mail a été envoyé ✅
  Et son sujet est « Réinitialisation de votre mot de passe » ✅
  Et il contient un lien de réinitialisation personnel ✅
```

*Remarque : les e-mails sont lus avec l'API de test du site (aucun e-mail ne part vraiment vers une adresse @rayon.test).*

#### MDP-07 – Adresse sans compte : même message, aucun e-mail (P2) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Adresse sans compte : même message, aucun e-mail
  Étant donné que je suis sur la page « Mot de passe oublié »
  Quand je demande un lien pour une adresse qui n'a pas de compte ✅
  Alors le message « Vérifiez votre boîte mail » s'affiche, comme pour un vrai compte ✅
  Et aucun e-mail n'est envoyé à cette adresse ✅
```

*Remarque : c'est voulu, pour ne pas révéler si un compte existe (sécurité). L'adresse est générée avec Faker pour être sûr qu'elle n'a pas de compte.*

#### MDP-08 – Adresse au format invalide (P3) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Adresse au format invalide
  Étant donné que je suis sur la page « Mot de passe oublié »
  Quand je saisis « marie » sans arobase ✅
  Et que je clique sur « Envoyer le lien » ✅
  Alors le message « Saisissez une adresse e-mail valide. » s'affiche ✅
```

#### MDP-10 – Aucun e-mail pour un compte bloqué (P3) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Aucun e-mail pour un compte bloqué
  Étant donné que je suis sur la page « Mot de passe oublié »
  Quand je demande un lien pour le compte bloqué ✅
  Alors le message « Vérifiez votre boîte mail » s'affiche ✅
  Mais aucun e-mail de réinitialisation n'est envoyé ✅
```

#### MDP-13 – Pas plus de 5 e-mails par heure pour un compte (P2) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Le nombre d'e-mails est limité pour un même compte
  Étant donné que j'ai créé un nouveau compte ✅
  Quand je demande 6 fois un lien pour ce compte ✅
  Alors le message « Vérifiez votre boîte mail » s'affiche à chaque fois ✅
  Mais seulement 5 e-mails sont envoyés ✅
```

*Remarque : lancé sur Chromium uniquement. Le message ne change pas après la limite, pour ne pas révéler si un compte existe. La limite de 100 demandes par heure pour une même adresse IP n'est pas automatisée, car les autres tests seraient bloqués.*

### 2. Choisir un nouveau mot de passe

#### MDP-03 – Réinitialiser le mot de passe de bout en bout (P1) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Réinitialiser le mot de passe de bout en bout
  Étant donné que j'ai un compte client
  Quand je demande un lien pour mon compte ✅
  Et que j'ouvre le lien reçu par e-mail ✅
  Alors la page « Nouveau mot de passe » indique « Pour le compte {mon e-mail} » ✅
  Quand je saisis et confirme « Nouveau2026! » ✅
  Et que je clique sur « Enregistrer le mot de passe » ✅
  Alors la page « Se connecter » affiche « Votre mot de passe a été modifié. Vous pouvez vous connecter. » ✅
  Quand je me connecte avec le nouveau mot de passe ✅
  Alors la connexion réussit ✅
  Quand je me déconnecte puis que j'essaie l'ancien mot de passe ✅
  Alors le message « E-mail ou mot de passe incorrect. » s'affiche ✅
```

#### MDP-04 – Un e-mail confirme le changement de mot de passe (P2) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Un e-mail confirme le changement de mot de passe
  Étant donné que j'ai un compte client
  Quand je réinitialise mon mot de passe avec le lien reçu ✅
  Alors je reçois un e-mail « Votre mot de passe a été modifié » ✅
```

#### MDP-05 – Un lien déjà utilisé ne fonctionne plus (P2) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Un lien déjà utilisé ne fonctionne plus
  Étant donné que j'ai réinitialisé mon mot de passe avec un lien
  Quand je rouvre le même lien ✅
  Alors le titre « Lien expiré » s'affiche ✅
  Et le message « Ce lien de réinitialisation n'est plus valable… » s'affiche ✅
  Et le bouton « Demander un nouveau lien » est proposé ✅
```

#### MDP-06 – Un lien inventé ne fonctionne pas (P3) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Un lien inventé ne fonctionne pas
  Étant donné que je suis un visiteur non connecté
  Quand j'ouvre un lien de réinitialisation avec un code inventé (« abc123 ») ✅
  Alors le titre « Lien expiré » s'affiche ✅
```

#### MDP-09 – Nouveau mot de passe non conforme (P3) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Nouveau mot de passe non conforme
  Étant donné que j'ai ouvert un lien de réinitialisation valide
  Quand je saisis « abc » dans les deux champs ✅
  Et que je valide ✅
  Alors le message « Le mot de passe doit contenir : 8 caractères minimum, une majuscule, un chiffre. » s'affiche ✅
```

#### MDP-12 – Confirmation différente lors de la réinitialisation (P3) ✅

**File:** `tests/forgotpassword.spec.ts`

```gherkin
Scénario: Confirmation différente lors de la réinitialisation
  Étant donné que j'ai ouvert un lien de réinitialisation valide
  Quand je saisis « Nouveau2026! » puis « Nouveau2026? » en confirmation ✅
  Et que je clique sur « Enregistrer le mot de passe » ✅
  Alors le message « Les deux mots de passe ne sont pas identiques. » s'affiche ✅
  Et le mot de passe n'est pas modifié ✅
```

#### MDP-11 – Le lien expire au bout d'une heure (P3) ⬜

*Cas manuel, non automatisé : il faut attendre plus d'une heure.*

```gherkin
Scénario: Le lien expire au bout d'une heure
  Étant donné que j'ai demandé un lien de réinitialisation
  Quand j'attends plus d'une heure ⬜
  Et que j'ouvre le lien ⬜
  Alors le titre « Lien expiré » s'affiche ⬜
```
