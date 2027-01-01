# Plan de test - Sécurité Rayon

## Application Overview

Plan de test de la sécurité de base de la boutique Rayon. Périmètre : pages réservées aux clients connectés, commandes et adresses d'un autre client, redirection après connexion, textes dangereux dans la recherche (script et injection SQL), script dans un message de contact, formulaire envoyé sans jeton de sécurité, prix envoyé par le client, cookie de session, client bloqué pendant sa session, blocage après 10 connexions ratées et déconnexion des autres appareils après un changement de mot de passe. Les cas viennent du module SEC de CAS-DE-TEST.md (même ID). Les tests qui modifient un compte utilisent un nouveau client créé par le test. Hypothèse de départ : visiteur non connecté, cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 13 scénarios (5 P1, 4 P2, 4 P3).

**Avancement :** 10 / 13 cas automatisés (P1 : 5/5, P2 : 4/4, P3 : 1/4) dans `tests/security.spec.ts`. SEC-06 et SEC-08 se font à la main ; SEC-09 attend les tests du back-office.

## Test Scenarios

### 1. Pages réservées

#### SEC-01 – Les pages réservées exigent une connexion (P1) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Un visiteur non connecté est renvoyé vers la connexion
  Étant donné que je ne suis pas connecté
  Quand j'ouvre la page « Mon compte » ✅
  Alors la page de connexion s'affiche avec « Connectez-vous pour accéder à cette page. » ✅
  Quand j'ouvre la page de commande ✅
  Alors la page de connexion s'affiche avec « Connectez-vous pour accéder à cette page. » ✅
  Quand j'ouvre la confirmation de la commande RY-2026-0001 ✅
  Alors la page de connexion s'affiche avec « Connectez-vous pour accéder à cette page. » ✅
  Quand j'ouvre le back-office ✅
  Alors la page de connexion s'affiche ✅
```

*Remarque : pour le back-office, la page de connexion s'affiche sans le message « Connectez-vous pour accéder à cette page. ».*

#### SEC-02 – Un client ne voit pas les commandes d'un autre client (P1) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Le client ne peut pas ouvrir la commande de Marie
  Étant donné que je suis connecté avec le compte client ✅
  Quand j'ouvre le détail de la commande RY-2026-0004, qui appartient à Marie ✅
  Alors le message « Commande introuvable » s'affiche ✅
  Quand j'ouvre la confirmation de la commande RY-2026-0004 ✅
  Alors la page d'erreur 404 s'affiche ✅
```

#### SEC-05 – Redirection vers un site externe bloquée (P2) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Après la connexion, le site ne renvoie pas vers un autre site
  Étant donné que j'ouvre la connexion avec une page de retour vers https://exemple.com ✅
  Quand je me connecte avec le compte client ✅
  Alors la page « Mon compte » du site s'affiche ✅
```

#### SEC-12 – Un client ne peut pas modifier ou supprimer l'adresse d'un autre client (P1) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: L'adresse d'un autre client est protégée
  Étant donné qu'un nouveau client a une adresse « Domicile » ✅
  Et que je suis connecté avec le compte client ✅
  Quand j'ouvre le formulaire de modification avec le numéro de son adresse ✅
  Alors le formulaire « Nouvelle adresse » s'affiche vide ✅
  Quand j'envoie une demande de modification de son adresse avec la ville « Pirate » ✅
  Et que j'envoie une demande de suppression de son adresse ✅
  Et que le nouveau client se reconnecte et ouvre « Mes adresses » ✅
  Alors son adresse est toujours là et n'a pas changé ✅
```

*Remarque : le site n'affiche pas de bouton sur l'adresse d'un autre client, les demandes sont donc envoyées directement. Il répond « Adresse supprimée. » même quand il n'a rien supprimé : on vérifie avec le compte du propriétaire.*

### 2. Saisies envoyées au site

#### SEC-03 – Pas d'exécution de script dans la recherche (P2) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Un script tapé dans la recherche n'est pas exécuté
  Quand je recherche « <script>alert(1)</script> » ✅
  Alors aucune fenêtre ne s'ouvre ⬜
  Et le titre affiche « Résultats pour « <script>alert(1)</script> » » tel quel ✅
```

#### SEC-04 – Injection SQL dans la recherche (P2) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Une injection SQL dans la recherche ne donne aucun résultat
  Quand je recherche « ' OR 1=1 -- » ✅
  Alors la page « Résultats pour « ' OR 1=1 -- » » s'affiche normalement ✅
  Et elle indique « 0 produit » ✅
```

#### SEC-06 – Formulaire envoyé sans jeton de sécurité (P3) ⬜

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Vider le panier sans le jeton de sécurité est refusé
  Étant donné que j'ai une « Lampe de bureau Arco LED » dans mon panier ⬜
  Quand j'envoie la demande « Vider le panier » sans le jeton de sécurité ⬜
  Alors la page renvoyée affiche « Votre session a expiré. Merci de recommencer. » ⬜
  Quand j'ouvre le panier ⬜
  Alors la lampe est toujours dans le panier ⬜
```

*Remarque : à faire à la main (par exemple avec Postman) : on ne peut pas retirer le jeton depuis l'écran du site.*

#### SEC-07 – Le prix envoyé par le client est ignoré (P3) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Le site utilise le vrai prix du produit
  Quand j'ajoute une « Lampe de bureau Arco LED » au panier par l'API en envoyant un prix de 1 € ✅
  Alors le sous-total du panier est de 59 €, le vrai prix de la lampe ✅
```

#### SEC-13 – Un script dans un message de contact n'est pas exécuté (P1) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: L'administrateur voit le script comme du texte
  Quand j'envoie un message de contact avec « <script>alert(1)</script> » dans le nom et dans le message ✅
  Et que je me connecte avec le compte admin ✅
  Et que j'ouvre « Messages contact » ✅
  Alors le nom et le message s'affichent tels quels ✅
```

*Remarque : lancé sur Chromium uniquement, car le message reste dans le back-office. Le même cas avec un avis n'est pas automatisé : l'avis serait visible par tous et ne peut pas être supprimé depuis le back-office.*

### 3. Protection du compte

#### SEC-10 – Connexion bloquée après 10 échecs (P1) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Un compte est bloqué 15 minutes après 10 mots de passe faux
  Étant donné que j'ai créé un nouveau compte et que je suis déconnecté ✅
  Quand j'essaie 10 fois de me connecter avec un mauvais mot de passe ✅
  Alors le message « E-mail ou mot de passe incorrect. » s'affiche à chaque essai ✅
  Quand j'essaie avec le bon mot de passe ✅
  Alors le message « Trop de tentatives. Réessayez dans 15 minutes. » s'affiche ✅
  Quand je me connecte avec le compte client ✅
  Alors la connexion réussit ✅
```

*Remarque : lancé sur Chromium uniquement, car le site bloque aussi une adresse IP après 50 échecs. Le déblocage au bout de 15 minutes n'est pas testé (trop long à attendre).*

#### SEC-11 – Changer son mot de passe déconnecte les autres appareils (P2) ✅

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Les autres appareils sont déconnectés après un changement de mot de passe
  Étant donné que je suis connecté avec un nouveau compte sur deux appareils ✅
  Quand je change mon mot de passe sur le premier appareil ✅
  Alors le message « Votre mot de passe a été modifié. » s'affiche ✅
  Quand j'ouvre « Mon compte » sur le deuxième appareil ✅
  Alors la page de connexion s'affiche avec « Connectez-vous pour accéder à cette page. » ✅
  Quand j'ouvre « Mon compte » sur le premier appareil ✅
  Alors je suis toujours connecté ✅
  Quand je me reconnecte sur le deuxième appareil avec le nouveau mot de passe ✅
  Alors la connexion réussit ✅
```

### 4. Session

#### SEC-08 – Le cookie de session est protégé (P3) ⬜

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Le cookie de session n'est pas lisible par les scripts de la page
  Quand je me connecte avec le compte client ⬜
  Alors le cookie de session rayon_session est en HttpOnly ⬜
  Et son attribut SameSite vaut « Lax » ⬜
```

*Remarque : à vérifier à la main, dans les cookies du navigateur (outils de développement). Le site envoie bien « HttpOnly » et « SameSite=Lax ».*

#### SEC-09 – Un client bloqué pendant sa session est déconnecté (P3) ⬜

**File:** `tests/security.spec.ts`

```gherkin
Scénario: Un client bloqué par l'administrateur perd sa connexion
  Étant donné que Marie est connectée dans un premier navigateur ⬜
  Et que l'administrateur bloque Marie depuis le back-office dans un second navigateur ⬜
  Quand Marie recharge sa page ⬜
  Alors son en-tête affiche à nouveau « Se connecter » ⬜
```

*Remarque : pas encore automatisé, il passe par le back-office, qui sera testé plus tard. Il faudra débloquer Marie à la fin du test.*
