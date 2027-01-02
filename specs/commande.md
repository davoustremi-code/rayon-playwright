# Plan de test - Tunnel de commande et paiement Rayon

## Application Overview

Plan de test du tunnel de commande de la boutique Rayon (étapes Adresse, Livraison, Paiement) et de la confirmation de commande. Périmètre : choix ou saisie de l'adresse, erreurs du formulaire d'adresse, modes de livraison et leurs prix, passage d'une étape à l'autre, récapitulatif, paiement par carte (acceptée, refusée, erreurs de saisie) ou PayPal, confirmation, e-mail, stock et suivi de la commande dans le compte. Les cas viennent des modules CMD et PAY de CAS-DE-TEST.md (même ID). Données : les cas qui ne passent pas de commande utilisent le compte client du fichier .env (Alex) ; les cas qui créent une commande ou enregistrent une adresse utilisent un nouveau client créé avec Faker, pour ne pas changer l'historique d'Alex. Les commandes payées ne sont passées que sur Chromium, car chaque commande baisse le stock des produits. Hypothèse de départ : cookies acceptés. Priorités : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 40 scénarios (12 P1, 16 P2, 12 P3).

**Avancement :** 39 / 40 cas automatisés (P1 : 12/12, P2 : 16/16, P3 : 11/12) dans `tests/checkout.spec.ts` (PAY-17 et PAY-21 sont dans `tests/adminproduct.spec.ts`). PAY-07 se fait à la main.

*Remarque : chaque lancement passe environ 10 commandes (surtout la « Lampe de bureau Arco LED »). Faire une remise à zéro du site de temps en temps pour remettre le stock à son niveau de départ.*

## Test Scenarios

### 1. Étape Adresse

#### CMD-01 – Les étapes du tunnel sont affichées (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Les étapes du tunnel sont affichées
  Étant donné que je suis connecté avec le compte client
  Quand j'ajoute un produit au panier ✅
  Et que j'ouvre le panier puis « Passer la commande » ✅
  Alors le titre « Finaliser ma commande » s'affiche ✅
  Et les 3 étapes sont affichées : Adresse, Livraison, Paiement ✅
  Et l'étape en cours est « Adresse » ✅
```

#### CMD-02 – Panier vide : retour au panier (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Panier vide : retour au panier
  Étant donné que je suis connecté avec le compte client
  Et que mon panier est vide ✅
  Quand j'ouvre directement la page de commande ✅
  Alors la page « Panier » s'affiche avec le message « Votre panier est vide. » ✅
```

#### CMD-03 – L'adresse par défaut est présélectionnée (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: L'adresse par défaut est présélectionnée
  Étant donné que je suis connecté avec le compte client
  Et que j'ai ajouté « Lampe de bureau Arco LED » au panier ✅
  Quand je passe la commande ✅
  Alors la carte « Domicile » est cochée ✅
  Quand je clique sur « Continuer vers la livraison » ✅
  Alors l'étape Livraison affiche « Livraison à : Alex Martin, 12 rue des Lilas, 91120 Palaiseau » ✅
  Et l'étape Adresse est marquée terminée ✅
```

#### CMD-04 – Choisir une autre adresse enregistrée (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Choisir une autre adresse enregistrée
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Adresse de la commande ✅
  Quand je coche la carte « Bureau » ✅
  Et que je continue vers la livraison ✅
  Alors l'étape Livraison affiche « Livraison à : Alex Martin, 8 avenue de la Gare, 75015 Paris » ✅
```

#### CMD-05 – Le formulaire de nouvelle adresse n'apparaît qu'à la demande (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Le formulaire de nouvelle adresse n'apparaît qu'à la demande
  Étant donné que je suis connecté avec le compte client
  Quand j'arrive à l'étape Adresse de la commande ✅
  Alors le formulaire « Nouvelle adresse » est masqué ✅
  Quand je coche « Nouvelle adresse » ✅
  Alors le formulaire s'affiche ✅
```

#### CMD-06 – Livrer à une nouvelle adresse et l'enregistrer (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Livrer à une nouvelle adresse et l'enregistrer
  Étant donné que je suis connecté avec un nouveau compte client
  Et que je suis à l'étape Adresse de la commande ✅
  Quand je remplis le formulaire de nouvelle adresse ✅
  Et que je coche « Enregistrer cette adresse dans mon compte » ✅
  Et que je continue vers la livraison ✅
  Alors l'étape Livraison affiche la nouvelle adresse ✅
  Quand j'ouvre « Mon compte », rubrique « Mes adresses » ✅
  Alors l'adresse apparaît sous le nom « Adresse 1 » ✅
```

*Remarque : avec un compte neuf, l'adresse s'appelle « Adresse 1 » (« Adresse 3 » dans le cahier, car le compte d'Alex a déjà 2 adresses). On utilise un compte neuf pour ne pas ajouter d'adresse à Alex à chaque lancement.*

#### CMD-07 – Nouvelle adresse incomplète (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Nouvelle adresse incomplète
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Adresse de la commande ✅
  Quand je coche « Nouvelle adresse » ✅
  Et que je continue vers la livraison sans rien remplir ✅
  Alors le message « Certains champs sont à corriger. » s'affiche ✅
  Et les messages suivants s'affichent :
  Et « Saisissez le prénom. » ✅
  Et « Saisissez le nom. » ✅
  Et « Saisissez l'adresse. » ✅
  Et « Saisissez le code postal. » ✅
  Et « Saisissez la ville. » ✅
```

#### CMD-08 – Code postal à 4 chiffres (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Code postal à 4 chiffres
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Adresse de la commande ✅
  Quand je remplis une nouvelle adresse avec le code postal « 9112 » ✅
  Et que je continue ✅
  Alors le message « Le code postal doit contenir 5 chiffres. » s'affiche ✅
```

#### CMD-09 – Téléphone invalide (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Téléphone invalide
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Adresse de la commande ✅
  Quand je remplis une nouvelle adresse avec le téléphone « 12345 » ✅
  Et que je continue ✅
  Alors le message « Numéro de téléphone invalide (ex. 06 12 34 56 78). » s'affiche ✅
```

#### CMD-10 – Client sans adresse enregistrée (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Client sans adresse enregistrée
  Étant donné que je viens de créer un compte
  Et que j'ai ajouté un produit au panier ✅
  Quand je passe la commande ✅
  Alors le formulaire d'adresse s'affiche directement, sans cartes d'adresse ✅
  Et mon prénom et mon nom sont pré-remplis ✅
```

#### CMD-19 – Le téléphone accepte le format international et les séparateurs (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Le téléphone accepte le format international et les séparateurs
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Adresse de la commande ✅
  Quand je coche « Nouvelle adresse » ✅
  Et que je remplis le formulaire avec le téléphone « +33 6 12 34 56 78 » ✅
  Et que je continue vers la livraison ✅
  Alors aucun message d'erreur ne s'affiche ✅
  Et l'étape Livraison s'affiche avec la nouvelle adresse ✅
```

### 2. Étape Livraison

#### CMD-11 – Les modes de livraison et leurs prix (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Les modes de livraison et leurs prix
  Étant donné que je suis connecté avec le compte client
  Et que j'ai ajouté « Lampe de bureau Arco LED » (59 €) au panier ✅
  Quand je passe la commande jusqu'à l'étape Livraison ✅
  Alors 3 modes sont proposés et aucun n'est coché ✅
  Et « Livraison standard » est « Offerte » ✅
  Et « Livraison express 24 h » coûte 9,90 €
  Et « Point relais » coûte 3,90 €
```

#### CMD-12 – Mode de livraison non choisi (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Mode de livraison non choisi
  Étant donné que je suis à l'étape Livraison de la commande
  Quand je clique sur « Continuer vers le paiement » sans choisir de mode ✅
  Alors le message « Choisissez un mode de livraison. » s'affiche ✅
```

#### CMD-13 – La livraison express s'ajoute au total (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: La livraison express s'ajoute au total
  Étant donné que j'ai « Lampe de bureau Arco LED » (59 €) dans mon panier
  Et que je suis à l'étape Livraison de la commande ✅
  Quand je choisis « Livraison express 24 h » ✅
  Et que je continue vers le paiement ✅
  Alors le récapitulatif affiche « Livraison express 24 h : 9,90 € » ✅
  Et le total TTC est de 68,90 €
  Et le bouton affiche « Payer 68,90 € » ✅
```

#### CMD-14 – Point relais sous le seuil de 50 € (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Point relais sous le seuil de 50 €
  Étant donné que j'ai « Glacière rigide 25 L » (49 €) dans mon panier
  Et que je suis à l'étape Livraison de la commande ✅
  Quand je choisis « Point relais » ✅
  Et que je continue vers le paiement ✅
  Alors le récapitulatif affiche « Point relais : 3,90 € » ✅
  Et le total TTC est de 52,90 €
```

#### CMD-15 – Le code LIVRAISON n'offre pas l'express (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Le code LIVRAISON n'offre pas l'express
  Étant donné que j'ai « Balance de cuisine Précis » (19 €) dans mon panier
  Et que j'ai appliqué le code LIVRAISON ✅
  Quand je passe la commande jusqu'à l'étape Livraison ✅
  Alors « Livraison standard » est « Offerte » ✅
  Mais « Livraison express 24 h » coûte toujours 9,90 €
  Et « Point relais » coûte toujours 3,90 €
```

#### CMD-16 – Impossible de sauter une étape (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Impossible de sauter une étape
  Étant donné que je suis connecté avec le compte client
  Et que j'ai ajouté un produit au panier ✅
  Quand j'ouvre directement l'étape Paiement ✅
  Alors l'étape Adresse s'affiche à la place ✅
```

#### CMD-17 – Revenir à une étape terminée (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Revenir à une étape terminée
  Étant donné que je suis arrivé à l'étape Paiement avec la livraison standard
  Quand je clique sur « Retour » ✅
  Alors l'étape Livraison s'affiche avec la livraison standard toujours cochée ✅
  Quand je clique sur l'étape « Adresse » dans la barre des étapes ✅
  Alors l'étape Adresse s'affiche ✅
```

#### CMD-18 – Le récapitulatif reprend le panier et le code promo (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Le récapitulatif reprend le panier et le code promo
  Étant donné que je suis connecté avec un nouveau compte client
  Et que j'ai 2 « Lampe de bureau Arco LED » dans mon panier avec le code BIENVENUE10 ✅
  Quand je passe la commande jusqu'à l'étape Paiement ✅
  Alors « Ma commande » affiche la lampe avec « Qté 2 » et 118,00 €
  Et la ligne « Réduction (BIENVENUE10) » vaut -11,80 €
  Et le total TTC est de 106,20 €
  Et le lien « Modifier le panier » est présent ✅
```

*Remarque : fait avec un compte neuf, car BIENVENUE10 est réservé à une première commande et Alex a déjà commandé (voir PRO-14).*

### 3. Paiement refusé ou incomplet

#### PAY-02 – Carte refusée par la banque (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Carte refusée par la banque
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Paiement avec la lampe dans mon panier ✅
  Quand je saisis la carte refusée 4000 0000 0000 0002 ✅
  Et que je coche les CGV ✅
  Et que je paie ✅
  Alors le message « Paiement refusé par votre banque. Essayez une autre carte. » s'affiche ✅
  Et je reste à l'étape Paiement avec mon panier intact ✅
  Et aucune commande n'est créée ✅
```

#### PAY-03 – Fonds insuffisants (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Fonds insuffisants
  Étant donné que je suis à l'étape Paiement
  Quand je saisis la carte 4000 0000 0000 9995 ✅
  Et que je coche les CGV ✅
  Et que je paie ✅
  Alors le message « Paiement refusé : fonds insuffisants. » s'affiche ✅
```

#### PAY-04 – Numéro de carte invalide (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Numéro de carte invalide
  Étant donné que je suis à l'étape Paiement
  Quand je saisis le numéro 4242 4242 4242 4241 ✅
  Et que je coche les CGV ✅
  Et que je paie ✅
  Alors le message « Numéro de carte invalide. » s'affiche sous le champ ✅
```

#### PAY-05 – Numéro de carte trop court (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Numéro de carte trop court
  Étant donné que je suis à l'étape Paiement
  Quand je saisis le numéro 4242 4242 ✅
  Et que je coche les CGV ✅
  Et que je paie ✅
  Alors le message « Numéro de carte invalide. » s'affiche ✅
```

#### PAY-06 – Carte expirée (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Carte expirée
  Étant donné que je suis à l'étape Paiement
  Quand je saisis la date d'expiration « 01/24 » ✅
  Et que je coche les CGV ✅
  Et que je paie ✅
  Alors le message « Cette carte a expiré. » s'affiche ✅
```

#### PAY-08 – Date d'expiration au mauvais format (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Date d'expiration au mauvais format
  Étant donné que je suis à l'étape Paiement
  Quand je saisis la date d'expiration « 13/29 » ✅
  Et que je coche les CGV ✅
  Et que je paie ✅
  Alors le message « Date d'expiration invalide (format MM/AA). » s'affiche ✅
```

#### PAY-09 – Code de sécurité à 2 chiffres (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Code de sécurité à 2 chiffres
  Étant donné que je suis à l'étape Paiement
  Quand je saisis le code de sécurité « 12 » ✅
  Et que je coche les CGV ✅
  Et que je paie ✅
  Alors le message « Le code de sécurité contient 3 chiffres. » s'affiche ✅
```

#### PAY-10 – Champs de carte vides (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Champs de carte vides
  Étant donné que je suis à l'étape Paiement
  Quand je coche les CGV sans remplir la carte ✅
  Et que je paie ✅
  Alors les messages suivants s'affichent :
  Et « Saisissez le nom du titulaire. » ✅
  Et « Saisissez le numéro de carte. » ✅
  Et « Date d'expiration invalide (format MM/AA). » ✅
  Et « Le code de sécurité contient 3 chiffres. » ✅
```

#### PAY-11 – CGV non acceptées (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: CGV non acceptées
  Étant donné que je suis connecté avec le compte client
  Et que je suis à l'étape Paiement ✅
  Quand je remplis une carte valide sans cocher les CGV ✅
  Et que je paie ✅
  Alors le message « Vous devez accepter les conditions générales de vente. » s'affiche ✅
  Et aucune commande n'est créée ✅
```

#### PAY-12 – Mise en forme automatique de la carte (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Mise en forme automatique de la carte
  Étant donné que je suis à l'étape Paiement
  Quand je tape 4242424242424242 dans « Numéro de carte » ✅
  Et que je tape 1229 dans « Date d'expiration » ✅
  Alors le numéro s'affiche « 4242 4242 4242 4242 » ✅
  Et la date s'affiche « 12/29 » ✅
```

### 4. Commande payée

#### PAY-01 – Paiement par carte accepté (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Paiement par carte accepté
  Étant donné que je suis connecté avec un nouveau compte client
  Et que je suis à l'étape Paiement avec la lampe (59 €) dans mon panier ✅
  Quand je saisis le titulaire et la carte 4242 4242 4242 4242 ✅
  Et que je coche les CGV ✅
  Et que je clique sur « Payer 59,00 € » ✅
  Alors l'écran « Paiement en cours… » s'affiche pendant environ 1 seconde ⬜
  Et la page affiche « Merci {prénom}, votre commande est confirmée. » ✅
  Et une référence au format RY-AAAA-NNNN s'affiche ✅
  Et « Total payé : 59,00 € » s'affiche ✅
  Et le texte « Un e-mail de confirmation a été envoyé à {mon e-mail}. » est visible ✅
```

*Remarque : l'écran « Paiement en cours… » dure à peine une seconde, trop peu pour que le test le vérifie de façon fiable : à vérifier à l'œil.*

#### PAY-07 – Carte expirant le mois en cours (P3) ⬜

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Carte expirant le mois en cours
  Étant donné que je suis à l'étape Paiement
  Quand je saisis le mois et l'année en cours comme date d'expiration ⬜
  Et que je coche les CGV ⬜
  Et que je paie avec la carte acceptée ⬜
  Alors le paiement est accepté ⬜
```

*Remarque : une carte reste valable jusqu'au dernier jour de son mois d'expiration. À vérifier à la main, car le mois en cours change (exemple : en décembre 2026, saisir 12/26).*

#### PAY-13 – Paiement par PayPal (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Paiement par PayPal
  Étant donné que je suis à l'étape Paiement
  Quand je coche « PayPal » ✅
  Alors le formulaire de carte est masqué ✅
  Quand je coche les CGV ✅
  Et que je paie ✅
  Alors la commande est confirmée ✅
  Quand j'ouvre le détail de la commande dans « Mon compte » ✅
  Alors le paiement indiqué est « PayPal » ✅
```

#### PAY-14 – Après la commande, le panier est vide et le stock diminue (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Après la commande, le panier est vide et le stock diminue
  Étant donné que je note le stock du « Coussin velours Moss »
  Quand je commande 1 « Coussin velours Moss » avec la carte acceptée ✅
  Alors l'icône du panier n'affiche plus de chiffre ✅
  Et le stock du coussin a baissé de 1 ✅
```

*Remarque : produit changé (sécateur → coussin). Le sécateur n'a que 2 exemplaires : le test ne pourrait tourner que 2 fois avant une remise à zéro. Le stock est lu avec l'API des produits avant et après la commande.*

#### PAY-15 – L'e-mail de confirmation de commande est envoyé (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: L'e-mail de confirmation de commande est envoyé
  Étant donné que je viens de passer une commande
  Quand je consulte le dernier e-mail de commande reçu ✅
  Alors son sujet est « Confirmation de votre commande » suivi de la référence de la commande ✅
  Et son texte contient le nom du produit et le total payé ✅
```

#### PAY-16 – La confirmation reprend la réduction (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: La confirmation reprend la réduction
  Étant donné que j'ai 2 « Lampe de bureau Arco LED » dans mon panier avec le code BIENVENUE10
  Quand je commande avec la carte acceptée ✅
  Alors la confirmation affiche « Réduction (BIENVENUE10) : -11,80 € » ✅
  Et « Total payé : 106,20 € » ✅
```

#### PAY-18 – Retour arrière après le paiement (P3) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Retour arrière après le paiement
  Étant donné que je viens de payer une commande
  Quand j'utilise le bouton Précédent du navigateur ✅
  Alors la page « Panier » s'affiche avec le message « Votre panier est vide. » ✅
  Et aucune seconde commande n'est créée ✅
```

#### PAY-19 – Une carte refusée puis une carte acceptée aboutit à une seule commande (P1) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: Une carte refusée puis une carte acceptée aboutit à une seule commande
  Étant donné que je suis à l'étape Paiement avec la lampe (59 €) dans mon panier
  Quand je paie avec la carte refusée ✅
  Alors le message « Paiement refusé par votre banque. Essayez une autre carte. » s'affiche ✅
  Quand je ressaisis la carte acceptée, que je coche les CGV et que je paie ✅
  Alors la page affiche « Merci {prénom}, votre commande est confirmée. » et « Total payé : 59,00 € » ✅
  Quand j'ouvre « Mon compte », rubrique « Mes commandes » ✅
  Alors il n'y a qu'une seule commande ✅
  Et c'est celle dont la référence était affichée à la confirmation ⬜
```

#### PAY-20 – La nouvelle commande est consultable dans le compte (P2) ✅

**File:** `tests/checkout.spec.ts`

```gherkin
Scénario: La nouvelle commande est consultable dans le compte
  Étant donné que je viens de payer avec la carte acceptée
  Et que j'ai noté la référence affichée ⬜
  Quand je clique sur « Suivre ma commande » ✅
  Alors le détail de la commande s'affiche ✅
  Et c'est la même référence ⬜
  Et le statut est « En préparation » ✅
  Et le total est de 59,00 €
```

#### PAY-21 – Le prix change pendant que le client est sur la page de paiement (P1) ✅

**File:** `tests/adminproduct.spec.ts`

```gherkin
Scénario: Le prix change pendant que le client est sur la page de paiement
  Étant donné que je suis un nouveau client à l'étape Paiement, avec un produit à 60 € ✅
  Et que le bouton affiche « Payer 60,00 € » ✅
  Quand l'administrateur passe le prix du produit à 70 € ✅
  Et que je paie sans recharger la page ✅
  Alors le message « Le montant de votre commande a changé. Vérifiez le nouveau total avant de payer. » s'affiche ✅
  Et le bouton affiche « Payer 70,00 € » ✅
  Et aucune commande n'est créée ✅
  Quand je paie le nouveau montant ✅
  Alors la commande est confirmée avec un total de 70,00 € ✅
```

*Remarque : anomalie corrigée sur le site le 01/01/2027 (détail dans specs/anomalies.md). Le test est lancé après tous les autres (projet `admin-produit`), car le produit est en ligne quelques secondes.*

#### PAY-17 – Stock épuisé entre l'ajout au panier et le paiement (P3) ✅

**File:** `tests/adminproduct.spec.ts`

```gherkin
Scénario: Stock épuisé entre l'ajout au panier et le paiement
  Étant donné que je suis un nouveau client à l'étape Paiement, avec 2 « Produit réservé aux tests » dans mon panier ✅
  Et que, dans le back-office, le stock du produit passe à 1 ✅
  Quand je paie avec la carte acceptée ✅
  Alors le message « Stock insuffisant pour « Produit réservé aux tests » (1 disponible(s)). Modifiez votre panier. » s'affiche ✅
  Et aucune commande n'est créée ✅
```

*Remarque : lancé après tous les autres tests, comme PAY-21, car le produit est en ligne quelques secondes.*
