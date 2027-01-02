# Cas de test – boutique Rayon

Référentiel des cas de test du site Rayon (https://rayonshop.duckdns.org), vérifiés un par un contre le code source du site et ses données de démonstration.
Ce fichier est la référence pour la liste des cas. L'avancement de l'automatisation est suivi dans les fichiers du dossier `specs/`.

- **329 cas** : 281 cas d'origine, dont 9 corrigés, et 48 nouveaux.
- Dernière vérification : 1er décembre 2026.
- Les cas marqués **Nouveau** ou **Corrigé** ont été ajoutés ou modifiés lors de cette vérification.
- Deux cas décrivaient une anomalie connue du site (COO-08 et PRO-14) : elles sont corrigées depuis le 16/12/2026, ces cas sont maintenant attendus en OK.

## Conventions

- **ID** : 3 lettres pour le module, puis un numéro. Reprendre l'ID au début du nom du test : `test('PAN-11 – Livraison payante juste sous le seuil de 50 €', …)`.
- **Priorité** : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire.
- **Type** : Passant, Non passant, Limite, Sécurité, Ergonomie.
- **Automatisation** : UI (navigateur), API (requêtes HTTP), UI + API (les deux), Manuel.
- **Modifie les données** : « Oui » si le cas crée ou modifie des données. Le relancer après une remise à zéro (`POST /api/reset.php`) et ne pas l'exécuter en parallèle avec les cas qui lisent les mêmes données.
- Le texte entre « » est le texte exact affiché par le site. Les montants utilisent des espaces insécables (« 1 354,80 € »).
- « Faker » : données générées avec fakerFR.

### Préconditions communes (sauf mention contraire)

- Données remises à zéro avant la campagne.
- Bannière de cookies déjà acceptée (cookie `rayon_consent`), sauf pour le module Cookies.
- Ordinateur, fenêtre de 1400 × 900, sauf pour le module Responsive et accessibilité.
- Paiement en mode simulation, e-mails en mode « log ».
- Comptes : client `client@rayon.test` (Alex Martin), `marie@rayon.test`, `bloque@rayon.test` (bloqué), admin `admin@rayon.test` (Sophie Bernard).

## Résumé

| Module | Cas | P1 | P2 | P3 | Nouveaux | Corrigés |
|---|---:|---:|---:|---:|---:|---:|
| [NAV – Navigation et accueil](#nav--navigation-et-accueil) | 18 | 3 | 6 | 9 | 3 | 0 |
| [COO – Cookies](#coo--cookies) | 8 | 2 | 2 | 4 | 1 | 0 |
| [REC – Recherche](#rec--recherche) | 15 | 2 | 6 | 7 | 4 | 1 |
| [CAT – Catalogue](#cat--catalogue) | 24 | 4 | 13 | 7 | 4 | 0 |
| [PDP – Fiche produit](#pdp--fiche-produit) | 27 | 4 | 13 | 10 | 3 | 1 |
| [PAN – Panier](#pan--panier) | 16 | 8 | 7 | 1 | 1 | 0 |
| [PRO – Codes promo](#pro--codes-promo) | 15 | 4 | 9 | 2 | 3 | 0 |
| [INS – Inscription](#ins--inscription) | 19 | 4 | 8 | 7 | 3 | 0 |
| [CNX – Connexion](#cnx--connexion) | 13 | 4 | 5 | 4 | 0 | 0 |
| [MDP – Mot de passe oublié](#mdp--mot-de-passe-oublie) | 13 | 3 | 4 | 6 | 2 | 0 |
| [CMD – Tunnel de commande](#cmd--tunnel-de-commande) | 19 | 4 | 10 | 5 | 1 | 0 |
| [PAY – Paiement](#pay--paiement) | 21 | 8 | 6 | 7 | 3 | 1 |
| [CPT – Espace client](#cpt--espace-client) | 26 | 2 | 13 | 11 | 3 | 2 |
| [CTC – Contact et newsletter](#ctc--contact-et-newsletter) | 13 | 0 | 7 | 6 | 4 | 0 |
| [PAG – Pages d'information](#pag--pages-dinformation) | 5 | 0 | 1 | 4 | 0 | 1 |
| [ADM – Back-office](#adm--back-office) | 23 | 3 | 12 | 8 | 6 | 3 |
| [API – API REST](#api--api-rest) | 33 | 6 | 14 | 13 | 3 | 0 |
| [SEC – Sécurité](#sec--securite) | 13 | 5 | 4 | 4 | 4 | 0 |
| [RES – Responsive et accessibilité](#res--responsive-et-accessibilite) | 8 | 0 | 3 | 5 | 0 | 0 |
| **Total** | **329** | **66** | **143** | **120** | **48** | **9** |

## Anomalies connues (corrigées)

- **COO-08 – La fenêtre des préférences reflète le choix enregistré** : Anomalie ergonomique connue : la fenêtre s'ouvrait toujours avec les cases décochées (app.js ne relisait pas le cookie rayon_consent). Enregistrer écrasait alors le choix précédent sans que l'utilisateur s'en rende compte.
- **PRO-14 – BIENVENUE10 est refusé à un client qui a déjà commandé** : Anomalie métier : la règle « première commande / valable une fois » était annoncée mais jamais contrôlée (cart.php ne vérifiait ni les commandes passées ni l'usage du code). Le code était accepté à chaque commande.
- **PAY-21 – Le prix change pendant que le client est sur la page de paiement** : Anomalie majeure : si le prix changeait pendant que le client était sur la page de paiement, la commande était enregistrée au nouveau prix sans le prévenir (commande.php ne comparait pas le montant affiché au montant calculé). Corrigée le 01/01/2027.
- **ADM-08 – Créer un produit** : Anomalie majeure : enregistrer un nouveau produit donnait une erreur 500 et une page vide, le produit n'était pas créé (admin/produit.php utilisait la fonction iconv, qui ne marche pas sur le NAS). Corrigée le 30/12/2026.

---

## NAV – Navigation et accueil

### NAV-01 – L'accueil s'affiche

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil du site

**Résultat attendu**

Le titre de l'onglet est « Rayon : la boutique en ligne pour toute la maison ».  
Le titre principal « Tout ce qu'il faut, rayon par rayon. » est visible.  
Les boutons « Voir les promos » et « Les nouveautés » sont visibles.

### NAV-02 – Le menu principal liste les 8 rayons et Promos

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Lire les liens de la barre des rayons

**Résultat attendu**

Les liens apparaissent dans cet ordre : High-tech, Maison & déco, Cuisine, Mode, Sport & outdoor, Beauté & bien-être, Jeux & loisirs, Jardin & bricolage, Promos.

### NAV-03 – Les tuiles d'accès rapide affichent le nombre de produits

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Lire les 8 tuiles à droite du bandeau principal

**Résultat attendu**

High-tech 23, Maison & déco 17, Cuisine 16, Mode 20, Sport & outdoor 20, Beauté & bien-être 13, Jeux & loisirs 15, Jardin & bricolage 15 produits.  
Le total fait 139, comme annoncé dans le bandeau principal.

### NAV-04 – Les sections de l'accueil sont complètes

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Faire défiler la page jusqu'en bas

**Résultat attendu**

« La sélection du moment » contient 8 produits.  
Le bandeau du code BIENVENUE10 est visible.  
« Les plus fortes baisses » contient 4 produits.  
« Nouveautés » contient 10 produits.  
« Les mieux notés par nos clients » contient 4 produits.

### NAV-05 – Le menu d'un rayon s'ouvre au survol

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Survoler le lien « Maison & déco » de la barre des rayons
3. Cliquer sur « Luminaires » dans le panneau qui s'ouvre

**Résultat attendu**

Au survol, le panneau affiche Mobilier, Luminaires, Décoration et « Tout le rayon maison & déco ».  
Après le clic, la page « Luminaires » s'affiche avec 5 produits.

### NAV-06 – Le menu du rayon se ferme quand la souris le quitte

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Survoler « Cuisine »
2. Déplacer la souris vers le titre de la page

**Résultat attendu**

Le panneau de sous-rayons de Cuisine n'est plus visible.

### NAV-07 – Le bouton « Voir les promos » mène aux promotions

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Voir les promos »

**Résultat attendu**

La page « Promotions » s'affiche.  
Chaque produit affiché porte un badge de réduction et un prix barré.

### NAV-08 – Le lien « Promos » du menu mène aux promotions

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir une fiche produit
2. Cliquer sur « Promos » dans la barre des rayons

**Résultat attendu**

La page « Promotions » s'affiche.

### NAV-09 – Le bouton « Les nouveautés » trie par nouveauté

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Les nouveautés »

**Résultat attendu**

La page « Nouveautés » s'affiche et la liste « Trier par » indique « Nouveautés ».

### NAV-10 – Le logo ramène à l'accueil

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir une fiche produit
2. Cliquer sur le logo « rayon. »

**Résultat attendu**

L'accueil s'affiche.

### NAV-11 – Le fil d'Ariane permet de remonter d'un niveau

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Cliquer sur « Smartphones » dans le fil d'Ariane

**Résultat attendu**

La page du sous-rayon « Smartphones » s'affiche avec 6 produits.

### NAV-12 – Le bandeau supérieur affiche les engagements et les liens utiles

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Lire le bandeau sombre en haut de page
3. Cliquer sur « Suivre ma commande »

**Résultat attendu**

Les textes « Livraison offerte dès 50 € d'achat » et « Retours gratuits sous 30 jours » sont visibles, ainsi que les liens Aide, Suivre ma commande et Contact.  
Sans connexion, « Suivre ma commande » mène à la page de connexion.

### NAV-13 – Le pied de page contient les liens attendus

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Faire défiler jusqu'au pied de page

**Résultat attendu**

La colonne « Rayons » contient les 8 rayons.  
La colonne « Aide » contient Questions fréquentes, Livraison et retours, Suivre ma commande, Nous contacter.  
La colonne « Rayon » contient Qui sommes-nous ?, Conditions générales de vente, Mentions légales, Confidentialité, Gérer les cookies.

### NAV-14 – Les icônes des réseaux sociaux ouvrent un nouvel onglet

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Repérer les 6 icônes de réseaux sociaux du pied de page
3. Cliquer sur l'icône Instagram

**Résultat attendu**

Les 6 icônes sont présentes : Instagram, Facebook, TikTok, X, YouTube, Pinterest.  
Le clic ouvre un nouvel onglet dont l'adresse contient instagram.com ; l'onglet du site reste ouvert.  
Ne pas vérifier le contenu du site externe.

### NAV-15 – Les moyens de paiement et engagements sont affichés en bas de page

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Faire défiler jusqu'en bas

**Résultat attendu**

Le bandeau des engagements affiche 4 éléments : Livraison offerte, 30 jours pour changer d'avis, Paiement sécurisé, Une équipe à l'écoute.  
Les moyens de paiement Visa, Mastercard, American Express, PayPal et Apple Pay sont présents.

### NAV-16 – Le lien « Tout le catalogue » affiche tous les produits

`P3` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Tout le catalogue » dans la section « La sélection du moment »

**Résultat attendu**

La page « Tout le catalogue » s'affiche avec le compteur « 139 produits ».  
La liste « Trier par » indique « Les plus populaires ».  
La pagination propose 12 pages.

### NAV-17 – Le lien « Voir le classement » trie par note

`P3` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Voir le classement » dans la section « Les mieux notés par nos clients »

**Résultat attendu**

La page « Tout le catalogue » s'affiche.  
La liste « Trier par » indique « Meilleures notes ».

### NAV-18 – Le mode sombre reste après un rechargement

`P2` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté, site en mode clair

**Données de test** : –

**Étapes**

1. Cliquer sur la lune dans l'en-tête
2. Recharger la page
3. Cliquer sur le soleil

**Résultat attendu**

Le site passe en mode sombre et y reste après le rechargement.  
Un clic sur le soleil le remet en mode clair.

---

## COO – Cookies

### COO-01 – La bannière de cookies s'affiche à la première visite

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil

**Résultat attendu**

La bannière « On utilise quelques cookies » apparaît en bas de page avec les boutons Personnaliser, Tout refuser et Tout accepter.

### COO-02 – Tout accepter ferme la bannière et mémorise le choix

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Tout accepter »
3. Recharger la page

**Résultat attendu**

La bannière disparaît et ne revient pas après le rechargement.  
Le cookie rayon_consent existe et indique analytics à true et ads à true.

### COO-03 – Tout refuser ferme la bannière et mémorise le refus

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Tout refuser »

**Résultat attendu**

La bannière disparaît.  
Le cookie rayon_consent indique analytics à false et ads à false.

### COO-04 – Personnaliser enregistre un choix partiel

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Personnaliser »
3. Cocher « Mesure d'audience » seulement
4. Cliquer sur « Enregistrer mes choix »

**Résultat attendu**

La fenêtre « Vos préférences de cookies » s'ouvre ; la case « Nécessaires » est cochée et non modifiable.  
Après l'enregistrement, le message « Vos préférences de cookies sont enregistrées. » s'affiche.  
Le cookie rayon_consent indique analytics à true et ads à false.

### COO-05 – Annuler dans la fenêtre des préférences ne mémorise rien

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Personnaliser »
3. Cliquer sur « Annuler »

**Résultat attendu**

La fenêtre se ferme, la bannière reste affichée et le cookie rayon_consent n'existe pas.

### COO-06 – Le lien « Gérer les cookies » rouvre les préférences

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Accepter les cookies
2. Cliquer sur « Gérer les cookies » dans le pied de page

**Résultat attendu**

La fenêtre « Vos préférences de cookies » s'ouvre.

### COO-07 – Le consentement est conservé 6 mois

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Tout accepter »
3. Lire la date d'expiration du cookie rayon_consent

**Résultat attendu**

Le cookie expire environ 180 jours après la date du jour.

### COO-08 – La fenêtre des préférences reflète le choix enregistré

`P3` · Ergonomie · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Nouveau contexte de navigateur, sans cookie

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Cliquer sur « Tout accepter »
3. Cliquer sur « Gérer les cookies » dans le pied de page

**Résultat attendu**

La fenêtre « Vos préférences de cookies » s'ouvre avec les cases « Mesure d'audience » et « Publicité personnalisée » cochées.

> **Remarque** : Anomalie ergonomique connue, corrigée le 16/12/2026 : la fenêtre s'ouvrait toujours avec les cases décochées (app.js ne relisait pas le cookie rayon_consent). Enregistrer écrasait alors le choix précédent sans que l'utilisateur s'en rende compte.

---

## REC – Recherche

### REC-01 – Les suggestions apparaissent pendant la saisie

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : casque

**Étapes**

1. Taper « casque » dans la barre de recherche, sans valider

**Résultat attendu**

Le texte « Recherche en cours… » s'affiche brièvement.  
Les suggestions affichent « Casque sans fil Sonora Q40 » et « Casque vélo Urbain », chacune avec son sous-rayon et son prix.  
La dernière ligne indique « Voir les 2 résultats ».

### REC-02 – Aucune suggestion en dessous de 2 caractères

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : c

**Étapes**

1. Taper « c » dans la barre de recherche

**Résultat attendu**

Aucune liste de suggestions n'apparaît.

### REC-03 – Les suggestions signalent l'absence de résultat

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : zzzz

**Étapes**

1. Taper « zzzz » dans la barre de recherche

**Résultat attendu**

La liste affiche « Aucun produit ne correspond à « zzzz ». »

### REC-04 – Cliquer sur une suggestion ouvre la fiche produit

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : casque

**Étapes**

1. Taper « casque »
2. Cliquer sur « Casque sans fil Sonora Q40 » dans les suggestions

**Résultat attendu**

La fiche « Casque sans fil Sonora Q40 » s'affiche.

### REC-05 – Les suggestions se pilotent au clavier

`P3` · Ergonomie · UI · Modifie les données : Non · **Corrigé**

**Préconditions** : Visiteur non connecté

**Données de test** : casque

**Étapes**

1. Taper « casque »
2. Appuyer sur Flèche bas
3. Appuyer sur Entrée
4. Revenir en arrière, retaper « casque » puis appuyer sur Échap

**Résultat attendu**

Flèche bas sélectionne la première suggestion, « Casque vélo Urbain » ; Entrée ouvre sa fiche produit.  
Échap ferme la liste des suggestions.

### REC-06 – Valider la recherche affiche la page de résultats

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : casque

**Étapes**

1. Taper « casque »
2. Appuyer sur Entrée

**Résultat attendu**

Le titre « Résultats pour « casque » » s'affiche avec le compteur « 2 produits ».  
La liste « Trier par » indique « Pertinence ».

### REC-07 – Recherche par marque

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Sonora

**Étapes**

1. Rechercher « Sonora »

**Résultat attendu**

3 produits sont affichés, tous de la marque Sonora.

### REC-08 – Recherche par référence produit

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : RY-10007

**Étapes**

1. Rechercher « RY-10007 »

**Résultat attendu**

Un seul produit est affiché : « Smartphone Nexo 15 ».

### REC-09 – Recherche avec plusieurs mots

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : casque sonora

**Étapes**

1. Rechercher « casque sonora »

**Résultat attendu**

Un seul produit est affiché : « Casque sans fil Sonora Q40 » (tous les mots doivent être présents).

### REC-10 – La recherche ignore les majuscules et les accents

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : ECOUTEURS

**Étapes**

1. Rechercher « ECOUTEURS »

**Résultat attendu**

« Écouteurs Sonora Buds 3 » fait partie des résultats.

### REC-11 – Recherche sans résultat

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : xyzabc

**Étapes**

1. Rechercher « xyzabc »

**Résultat attendu**

Le titre « Résultats pour « xyzabc » » s'affiche avec « 0 produit ».  
Le conseil « Vérifiez l'orthographe ou essayez un terme plus général… » est visible.  
Le bloc « Aucun produit ne correspond » est affiché.

### REC-12 – Les suggestions sont limitées à 5

`P2` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : table

**Étapes**

1. Taper « table » dans la barre de recherche, sans valider

**Résultat attendu**

Exactement 5 suggestions sont affichées.  
La dernière ligne indique « Voir les 9 résultats ».

> **Remarque** : Remarque : « table » trouve aussi des ordinateurs « portable » (la recherche trouve les mots à l'intérieur d'un autre mot). Pertinence discutable, non bloquant.

### REC-13 – Le lien « Voir les N résultats » ouvre la page de résultats

`P3` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : table

**Étapes**

1. Taper « table » dans la barre de recherche
2. Cliquer sur « Voir les 9 résultats »

**Résultat attendu**

Le titre « Résultats pour « table » » s'affiche avec le compteur « 9 produits ».  
Le champ de recherche contient toujours « table ».

### REC-14 – Valider une recherche d'un seul caractère est bloqué

`P3` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : c

**Étapes**

1. Taper « c » dans la barre de recherche
2. Appuyer sur Entrée

**Résultat attendu**

La page de résultats ne s'ouvre pas : l'adresse de la page ne change pas.

### REC-15 – Cliquer en dehors ferme les suggestions

`P3` · Ergonomie · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : casque

**Étapes**

1. Taper « casque » dans la barre de recherche
2. Attendre l'affichage des suggestions
3. Cliquer sur le titre principal de la page

**Résultat attendu**

La liste des suggestions n'est plus visible.

---

## CAT – Catalogue

### CAT-01 – La page d'un rayon s'affiche

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Cliquer sur « High-tech » dans la barre des rayons

**Résultat attendu**

Le titre « High-tech » et le sous-titre « Smartphones, ordinateurs, son et image » sont visibles.  
Le compteur indique « 23 produits » ; 12 cartes produit sont affichées.  
Le fil d'Ariane indique Accueil / High-tech et la pastille « Tout » est active.

### CAT-02 – Les pastilles filtrent par sous-rayon

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon High-tech
2. Cliquer sur la pastille « Smartphones »

**Résultat attendu**

Le titre devient « Smartphones », le compteur indique « 6 produits » et la pastille « Smartphones » est active.

### CAT-03 – La pagination fonctionne

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon High-tech
2. Cliquer sur « Page 2 »
3. Cliquer sur « Page précédente »

**Résultat attendu**

La page 2 affiche 11 produits et le chiffre 2 est marqué comme page courante ; la flèche « suivante » est inactive.  
Le retour affiche à nouveau la page 1 avec 12 produits.

### CAT-04 – Tri par prix croissant

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon High-tech
2. Choisir « Prix croissant » dans « Trier par »

**Résultat attendu**

Les prix sont classés du plus petit au plus grand.  
Le premier produit est « Enceinte Bluetooth Pulse Mini » à 59,00 €.

### CAT-05 – Tri par prix décroissant

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon High-tech
2. Choisir « Prix décroissant »

**Résultat attendu**

Les prix sont classés du plus grand au plus petit.  
Le premier produit est « Ordinateur portable Voltix Pro 16 » à 1 899,00 €.

### CAT-06 – Tri par meilleures notes

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon Mode
2. Choisir « Meilleures notes »

**Résultat attendu**

Les notes affichées sur les cartes sont classées de la plus haute à la plus basse.

### CAT-07 – Filtre par marque

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon Mode
2. Cocher la marque « Pas Léger »
3. Cliquer sur « Appliquer les filtres »

**Résultat attendu**

Le compteur indique « 4 produits » et toutes les cartes affichent la marque Pas Léger.  
Une pastille « Pas Léger » apparaît au-dessus des produits.

### CAT-08 – Plusieurs marques se cumulent

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon Mode
2. Cocher « Pas Léger » et « Strida »
3. Appliquer les filtres

**Résultat attendu**

Le compteur indique « 5 produits » : chaque carte est de marque Pas Léger ou Strida.

### CAT-09 – Filtre par fourchette de prix

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Minimum 100, maximum 300

**Étapes**

1. Ouvrir le rayon High-tech
2. Saisir 100 en minimum et 300 en maximum
3. Appliquer les filtres

**Résultat attendu**

Le compteur indique « 9 produits » et tous les prix sont compris entre 100,00 € et 300,00 €.

### CAT-10 – Les bornes de prix sont incluses

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Minimum 249, maximum 249

**Étapes**

1. Ouvrir le rayon High-tech
2. Saisir 249 en minimum et 249 en maximum
3. Appliquer les filtres

**Résultat attendu**

Le compteur indique « 2 produits » : « Smartphone Orbe A34 » et « Casque sans fil Sonora Q40 », tous deux à 249,00 €.

### CAT-11 – Filtre « Uniquement en stock »

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon High-tech
2. Cocher « Uniquement en stock »
3. Appliquer les filtres

**Résultat attendu**

Le compteur passe de 23 à « 21 produits ».  
« Smartphone Kairo Lite » et « Platine vinyle Sonora Retro » n'apparaissent plus.

### CAT-12 – Filtre par note client

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon Cuisine
2. Choisir « 4 et plus » dans Note des clients
3. Appliquer les filtres

**Résultat attendu**

Chaque carte affichée a une note de 4 ou plus ; les produits sans avis ne sont pas affichés.

### CAT-13 – Le filtre est conservé quand on change le tri

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon Mode
2. Filtrer sur la marque « Pas Léger »
3. Choisir « Prix croissant »

**Résultat attendu**

Le compteur indique toujours « 4 produits » et la pastille « Pas Léger » est toujours affichée.  
Les prix sont classés par ordre croissant.

### CAT-14 – Retirer un filtre avec sa pastille

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon Mode filtré sur « Pas Léger »
2. Cliquer sur la pastille « Pas Léger »

**Résultat attendu**

La pastille disparaît, la case de la marque est décochée et le compteur revient à « 20 produits ».

### CAT-15 – Effacer tous les filtres

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon High-tech
2. Filtrer sur une marque et un prix maximum de 500
3. Cliquer sur « Effacer les filtres »

**Résultat attendu**

Toutes les pastilles disparaissent et le compteur revient à « 23 produits ».

### CAT-16 – Aucun produit ne correspond aux filtres

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Minimum 5000

**Étapes**

1. Ouvrir le rayon Cuisine
2. Saisir 5000 en prix minimum
3. Appliquer les filtres

**Résultat attendu**

Le bloc « Aucun produit ne correspond » s'affiche avec le bouton « Effacer les filtres ».  
Le compteur indique « 0 produit ».

### CAT-17 – Les filtres sont conservés dans l'adresse de la page

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Filtrer le rayon Mode sur « Pas Léger »
2. Copier l'adresse de la page
3. L'ouvrir dans un nouvel onglet

**Résultat attendu**

Le nouvel onglet affiche le même résultat filtré : 4 produits et la pastille « Pas Léger ».

### CAT-18 – Contenu d'une carte produit en promotion

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le sous-rayon Smartphones
2. Repérer la carte « Smartphone Orbe A54 »

**Résultat attendu**

La carte affiche la marque Orbe, le nom, les étoiles avec le nombre d'avis (6), le badge « -13 % », le prix 349,00 € et l'ancien prix barré 399,00 €.  
Elle propose un bouton « Choisir », car le produit a des options.

### CAT-19 – Carte d'un produit en rupture de stock

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le sous-rayon Smartphones
2. Repérer la carte « Smartphone Kairo Lite »

**Résultat attendu**

La carte affiche « Rupture de stock » et ne propose ni bouton « Ajouter » ni « Choisir ».

### CAT-20 – Un rayon inexistant affiche la page d'erreur

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse rayon.php?c=inexistant

**Résultat attendu**

La page « Ce rayon est vide » s'affiche avec le code HTTP 404.

### CAT-21 – Un numéro de page trop grand affiche la dernière page

`P3` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : page=99

**Étapes**

1. Ouvrir l'adresse rayon.php?c=high-tech&page=99

**Résultat attendu**

La page 2 (dernière page) est marquée comme page courante.  
11 cartes produit sont affichées.

### CAT-22 – Un prix minimum supérieur au maximum ne donne aucun résultat

`P3` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Minimum 300, maximum 100

**Étapes**

1. Ouvrir le rayon High-tech
2. Saisir 300 en minimum et 100 en maximum
3. Appliquer les filtres

**Résultat attendu**

Le compteur indique « 0 produit ».  
Le bloc « Aucun produit ne correspond » s'affiche avec le bouton « Effacer les filtres ».

### CAT-23 – Le filtre Marque affiche le nombre de produits par marque

`P3` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le rayon Mode
2. Lire le nombre affiché à côté de la marque « Pas Léger »
3. Cocher « Pas Léger » et appliquer les filtres

**Résultat attendu**

Le nombre affiché à côté de « Pas Léger » est 4.  
Après application, le compteur indique « 4 produits » : les deux valeurs concordent.

### CAT-24 – Filtre par rayon sur les nouveautés et les promos

`P2` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Rayon : Cuisine

**Étapes**

1. Ouvrir l'accueil et cliquer sur « Les nouveautés »
2. Cocher le rayon « Cuisine » et appliquer les filtres
3. Revenir à l'accueil et cliquer sur « Voir les promos »
4. Choisir « Prix croissant » dans « Trier par »
5. Cocher le rayon « Cuisine » et appliquer les filtres

**Résultat attendu**

Les filtres proposent les 8 rayons à la place des marques.  
Nouveautés : le compteur indique « 16 produits », une pastille « Cuisine » apparaît et les produits restent triés par nouveauté.  
Promotions : le compteur indique « 5 produits » et les produits restent triés par prix croissant.

---

## PDP – Fiche produit

### PDP-01 – La fiche produit affiche toutes les informations

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »

**Résultat attendu**

La marque « Orbe », le titre et la note « 3,7/5 » avec le lien « 6 avis » sont visibles.  
La référence « Réf. RY-10021 » est affichée.  
Le prix est 349,00 € avec « Prix de référence 399,00 € » et « Vous économisez 50,00 € ».  
Le statut « En stock » est affiché.

### PDP-02 – Le fil d'Ariane de la fiche est correct

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »

**Résultat attendu**

Le fil d'Ariane indique Accueil / High-tech / Smartphones / Smartphone Orbe A54.

### PDP-03 – La galerie change l'image principale

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Cliquer sur la 2e miniature

**Résultat attendu**

L'image principale change et la 2e miniature est marquée comme sélectionnée.

### PDP-04 – Ajout refusé sans option choisie

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Cliquer sur « Ajouter au panier » sans rien choisir

**Résultat attendu**

Le message « Veuillez choisir : stockage. » s'affiche.  
Le compteur du panier ne change pas.

### PDP-05 – Ajout refusé si une seule des options est choisie

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Choisir « 256 Go »
3. Cliquer sur « Ajouter au panier »

**Résultat attendu**

Le message « Veuillez choisir : couleur. » s'affiche.

### PDP-06 – Ajout au panier avec options et quantité

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Choisir « 256 Go » et « Bleu nuit »
3. Augmenter la quantité à 2
4. Cliquer sur « Ajouter au panier »
5. Ouvrir le panier

**Résultat attendu**

Un message « Ajouté au panier » apparaît avec le nom du produit et un lien « Voir le panier ».  
Le compteur du panier affiche 2.  
Le panier contient une ligne « Smartphone Orbe A54 » avec « Stockage : 256 Go / Couleur : Bleu nuit » et la quantité 2.

### PDP-07 – La quantité ne descend pas sous 1

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Tapis de yoga 6 mm

**Étapes**

1. Ouvrir la fiche « Tapis de yoga 6 mm »

**Résultat attendu**

La quantité vaut 1 et le bouton « Diminuer la quantité » est désactivé.

### PDP-08 – La quantité est plafonnée à 10

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Tapis de yoga 6 mm

**Étapes**

1. Ouvrir la fiche « Tapis de yoga 6 mm » (110 en stock)
2. Cliquer 9 fois sur « Augmenter la quantité »

**Résultat attendu**

La quantité vaut 10 et le bouton « Augmenter la quantité » est désactivé.

### PDP-09 – Une quantité saisie au-delà du maximum est corrigée

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Quantité : 15

**Étapes**

1. Ouvrir la fiche « Tapis de yoga 6 mm »
2. Effacer la quantité et taper 15
3. Cliquer ailleurs sur la page

**Résultat attendu**

La quantité est ramenée à 10.

### PDP-10 – La quantité est limitée au stock disponible

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Bureau Compact Nova

**Étapes**

1. Ouvrir la fiche « Bureau Compact Nova » (1 en stock)

**Résultat attendu**

Le statut affiche « Plus que 1 en stock ».  
Le bouton « Augmenter la quantité » est désactivé dès 1.

### PDP-11 – Produit en rupture de stock

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Kairo Lite

**Étapes**

1. Ouvrir la fiche « Smartphone Kairo Lite »

**Résultat attendu**

Le statut affiche « Rupture de stock ».  
Le bouton « Indisponible » est désactivé, les options ne sont pas sélectionnables et aucun sélecteur de quantité n'est affiché.

### PDP-12 – Impossible de dépasser le stock en plusieurs ajouts

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Balance de cuisine Précis

**Étapes**

1. Ouvrir la fiche « Balance de cuisine Précis » (2 en stock)
2. Mettre la quantité à 2 et ajouter au panier
3. Ajouter à nouveau 1 exemplaire

**Résultat attendu**

Le premier ajout réussit.  
Le second affiche le message d'erreur « Quantité maximale atteinte pour ce produit. » et le compteur reste à 2.

### PDP-13 – Les onglets d'information s'affichent

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Cliquer sur l'onglet « Caractéristiques »
3. Cliquer sur l'onglet « Avis (6) »

**Résultat attendu**

« Description » est sélectionné par défaut.  
« Caractéristiques » affiche un tableau contenant Marque : Orbe et Référence : RY-10021.  
« Avis (6) » affiche la note moyenne, la répartition par étoiles et 6 avis.

### PDP-14 – Le lien du nombre d'avis ouvre l'onglet Avis

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Cliquer sur le lien « 6 avis » sous le titre

**Résultat attendu**

L'onglet « Avis (6) » est sélectionné et son contenu est visible.

### PDP-15 – Produit sans avis

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Ordinateur fixe Strato Tour

**Étapes**

1. Ouvrir la fiche « Ordinateur fixe Strato Tour »
2. Ouvrir l'onglet Avis

**Résultat attendu**

Sous le titre : « Aucun avis pour le moment ».  
L'onglet s'appelle « Avis (0) » et affiche « Personne n'a encore donné son avis sur ce produit. Soyez le premier ! »  
Le statut affiche « Plus que 2 en stock ».

### PDP-16 – Un visiteur doit se connecter pour donner son avis

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Lampe de bureau Arco LED

**Étapes**

1. Ouvrir la fiche « Lampe de bureau Arco LED »
2. Ouvrir l'onglet Avis
3. Cliquer sur « Connectez-vous »
4. Se connecter avec le compte client

**Résultat attendu**

Le texte « Connectez-vous pour donner votre avis sur ce produit. » remplace le formulaire.  
Après la connexion, la fiche de la lampe s'affiche à nouveau.

### PDP-17 – Publier un avis

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec un client qui a commandé « Lampe de bureau Arco LED »

**Données de test** : Note : 4  
Titre : Très pratique  
Avis : Bonne lumière, je recommande.

**Étapes**

1. Ouvrir la fiche « Lampe de bureau Arco LED »
2. Ouvrir l'onglet Avis
3. Choisir 4 étoiles
4. Saisir le titre et le texte
5. Cliquer sur « Publier mon avis »

**Résultat attendu**

Le message « Merci ! Votre avis est publié. » s'affiche.  
L'avis apparaît en tête de liste, signé « Alex M. », avec la date du jour.  
Le nombre d'avis de l'onglet augmente de 1.

> **Remarque** : Il faut maintenant avoir commandé le produit pour donner son avis (voir PDP-27). Le test crée un nouveau client qui commande d'abord la lampe.

### PDP-18 – Avis refusé si les champs sont invalides

`P2` · Non passant · UI · Modifie les données : Non · **Corrigé**

**Préconditions** : Connecté avec le compte client, qui a déjà commandé « Enceinte connectée Pulse Home »

**Données de test** : Titre : ok  
Avis : court

**Étapes**

1. Ouvrir la fiche « Enceinte connectée Pulse Home »
2. Ouvrir l'onglet Avis
3. Ne pas choisir de note
4. Saisir les données
5. Cliquer sur « Publier mon avis »

**Résultat attendu**

Trois messages s'affichent :  
« Choisissez une note de 1 à 5 étoiles. »  
« Le titre doit contenir au moins 3 caractères. »  
« Votre avis doit contenir au moins 10 caractères. »

> **Remarque** : Produit changé (Tapis de yoga → Enceinte connectée Pulse Home) : il faut avoir commandé le produit pour voir le formulaire. Pas la lampe : sur la lampe, si PDP-17 a déjà publié un avis, le message de note est remplacé par « Vous avez déjà donné votre avis sur ce produit. » (produit.php:24) et le test devient instable.

### PDP-19 – Un seul avis par client et par produit

`P3` · Non passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec un client qui a commandé « Vase en grès Terra »

**Données de test** : –

**Étapes**

1. Publier un avis sur « Vase en grès Terra »
2. Publier un second avis sur le même produit

**Résultat attendu**

Le second avis est refusé avec le message « Vous avez déjà donné votre avis sur ce produit. »

### PDP-20 – Le compteur de caractères de l'avis se met à jour

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, qui a déjà commandé « Enceinte connectée Pulse Home »

**Données de test** : Bonjour

**Étapes**

1. Ouvrir l'onglet Avis de « Enceinte connectée Pulse Home »
2. Taper « Bonjour » dans le champ « Votre avis »

**Résultat attendu**

Le compteur passe de « 0 / 1000 caractères » à « 7 / 1000 caractères ».

### PDP-21 – Des produits du même sous-rayon sont proposés

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Faire défiler jusqu'à « Dans le même rayon »

**Résultat attendu**

4 produits du sous-rayon Smartphones sont proposés ; le Smartphone Orbe A54 n'en fait pas partie.

### PDP-22 – Le lien de la marque lance une recherche

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ouvrir la fiche « Smartphone Orbe A54 »
2. Cliquer sur « Orbe » au-dessus du titre

**Résultat attendu**

La page « Résultats pour « Orbe » » affiche 2 produits de la marque Orbe.

### PDP-23 – L'information de livraison dépend du prix

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir la fiche « Lampe de bureau Arco LED » (59 €)
2. Ouvrir la fiche « Vase en grès Terra » (39 €)

**Résultat attendu**

La lampe indique « Livraison offerte, en 3 à 5 jours ».  
Le vase indique « Livraison à 4,90 €, offerte dès 50 €, en 3 à 5 jours ».

### PDP-24 – Un produit inexistant affiche la page d'erreur

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse produit.php?slug=produit-inexistant

**Résultat attendu**

La page « Ce rayon est vide » s'affiche avec le code HTTP 404.

### PDP-25 – Un ajout partiel est refusé avec le nombre d'exemplaires restants

`P2` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Balance de cuisine Précis (2 en stock)

**Étapes**

1. Ouvrir la fiche « Balance de cuisine Précis »
2. Ajouter 1 exemplaire au panier
3. Mettre la quantité à 2 et ajouter à nouveau au panier

**Résultat attendu**

Le premier ajout réussit et le compteur du panier affiche 1.  
Le second affiche le message d'erreur « Vous pouvez encore ajouter 1 exemplaire(s) de ce produit. » et le compteur reste à 1.

### PDP-26 – La photo du produit s'affiche sur la fiche

`P2` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Tapis de yoga 6 mm (produit avec une photo)

**Étapes**

1. Ouvrir la fiche « Tapis de yoga 6 mm »

**Résultat attendu**

L'image principale est la photo du produit et elle est bien chargée.  
Il n'y a pas de miniatures, car il n'y a qu'une seule photo par produit.

### PDP-27 – Un client qui n'a pas commandé le produit ne peut pas donner son avis

`P2` · Non passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Connecté avec le compte client, qui n'a jamais commandé « Tapis de yoga 6 mm »

**Données de test** : Produit : Tapis de yoga 6 mm

**Étapes**

1. Ouvrir la fiche « Tapis de yoga 6 mm »
2. Ouvrir l'onglet Avis

**Résultat attendu**

Le texte « Seuls les clients qui ont commandé ce produit peuvent donner leur avis. » remplace le formulaire.  
Le bouton « Publier mon avis » n'est pas affiché.

> **Remarque** : Une commande annulée ou non payée ne compte pas.

---

## PAN – Panier

### PAN-01 – Panier vide

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir le panier sans rien avoir ajouté

**Résultat attendu**

Le texte « Votre panier est vide » et le bouton « Découvrir les produits » sont affichés.  
Aucun chiffre n'apparaît sur l'icône du panier.

### PAN-02 – Ajout rapide depuis une carte produit

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Vase en grès Terra

**Étapes**

1. Ouvrir le sous-rayon Décoration
2. Cliquer sur « Ajouter » sur la carte « Vase en grès Terra »
3. Attendre 5 secondes

**Résultat attendu**

Le message « Ajouté au panier » apparaît avec « Vase en grès Terra » et le lien « Voir le panier ».  
Le compteur du panier affiche 1.  
Le message disparaît seul au bout de 4 secondes environ.

### PAN-03 – Une ligne du panier affiche ses informations

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter 2 « Lampe de bureau Arco LED » au panier
2. Ouvrir le panier

**Résultat attendu**

La ligne affiche le nom du produit (lien vers la fiche), « Prix unitaire : 59,00 € », la quantité 2 et le total de ligne 118,00 €.

### PAN-04 – Calcul des totaux du panier

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : PANIER-157 (onglet Jeux de données)

**Étapes**

1. Ajouter 2 « Lampe de bureau Arco LED » et 1 « Vase en grès Terra »
2. Ouvrir le panier

**Résultat attendu**

Sous-total : 157,00 €.  
Livraison standard : Offerte.  
Total TTC : 157,00 €.  
Le texte « La livraison standard est offerte. » est affiché.

### PAN-05 – Modifier la quantité d'une ligne

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter 1 « Lampe de bureau Arco LED »
2. Ouvrir le panier
3. Cliquer sur « Augmenter la quantité »

**Résultat attendu**

La quantité passe à 2 après un court rechargement.  
Le total de ligne et le total TTC passent à 118,00 €.

### PAN-06 – La quantité du panier est bornée par le stock

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter 2 « Balance de cuisine Précis » (2 en stock)
2. Ouvrir le panier

**Résultat attendu**

Le bouton « Augmenter la quantité » de la ligne est désactivé.

### PAN-07 – Supprimer une ligne

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter « Vase en grès Terra » et « Lampe de bureau Arco LED »
2. Ouvrir le panier
3. Cliquer sur « Supprimer » sur la ligne du vase

**Résultat attendu**

Le message « « Vase en grès Terra » a été retiré du panier. » s'affiche.  
Il reste une seule ligne et le compteur affiche 1.

### PAN-08 – Vider le panier après confirmation

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter 2 produits différents
2. Ouvrir le panier
3. Cliquer sur « Vider le panier » puis annuler la fenêtre de confirmation
4. Recliquer sur « Vider le panier » puis accepter

**Résultat attendu**

La fenêtre du navigateur demande « Vider complètement votre panier ? ».  
Après l'annulation, le panier est inchangé.  
Après l'acceptation, le message « Votre panier a été vidé. » et le panier vide s'affichent.

### PAN-09 – Même produit avec des options différentes

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ajouter « Smartphone Orbe A54 » en 128 Go / Noir
2. Ajouter « Smartphone Orbe A54 » en 256 Go / Noir
3. Ouvrir le panier

**Résultat attendu**

Le panier contient 2 lignes distinctes, chacune avec ses options.

### PAN-10 – Même produit avec les mêmes options

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Produit : Smartphone Orbe A54

**Étapes**

1. Ajouter « Smartphone Orbe A54 » en 128 Go / Noir deux fois
2. Ouvrir le panier

**Résultat attendu**

Le panier contient une seule ligne avec la quantité 2.

### PAN-11 – Livraison payante juste sous le seuil de 50 €

`P1` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : PANIER-49

**Étapes**

1. Ajouter « Glacière rigide 25 L » (49 €)
2. Ouvrir le panier

**Résultat attendu**

Le texte « Plus que 1,00 € pour profiter de la livraison offerte. » est affiché.  
Livraison standard : 4,90 €.  
Total TTC : 53,90 €.

### PAN-12 – Livraison offerte à exactement 50 €

`P1` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : PANIER-50

**Étapes**

1. Ajouter « Bougie parfumée Figue », « Baume à lèvres karité (x3) » et « Cadre photo Duo »
2. Ouvrir le panier

**Résultat attendu**

Sous-total : 50,00 €.  
Le texte « La livraison standard est offerte. » est affiché.  
Total TTC : 50,00 €.

### PAN-13 – Le panier est conservé pendant la navigation

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter un produit
2. Naviguer vers un autre rayon puis recharger la page

**Résultat attendu**

Le compteur du panier affiche toujours 1 et le panier contient le produit.

### PAN-14 – Le bouton « Continuer mes achats » ramène à l'accueil

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Cliquer sur « Continuer mes achats »

**Résultat attendu**

L'accueil s'affiche.

### PAN-15 – Commander sans être connecté

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Cliquer sur « Passer la commande »
4. Se connecter avec le compte client

**Résultat attendu**

La page de connexion s'affiche avec le message « Connectez-vous pour accéder à cette page. »  
Après la connexion, l'étape « Adresse » du tunnel s'affiche et le panier contient toujours le produit.

### PAN-16 – Le prix change alors que le produit est au panier

`P2` · Passant · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Connecté avec le compte admin dans un navigateur, visiteur non connecté dans un autre

**Données de test** : Produit : « Produit réservé aux tests » (hors ligne par défaut)  
Prix : 20 € puis 30 €

**Étapes**

1. Dans l'admin, mettre le produit en ligne à 20 €
2. En tant que visiteur, ajouter le produit et ouvrir le panier
3. Dans l'admin, passer le prix à 30 €
4. Recharger le panier du visiteur

**Résultat attendu**

Le sous-total est de 20,00 €, puis de 30,00 € après le changement : le panier affiche toujours le prix actuel du produit.

> **Remarque** : Ce cas est lancé après tous les autres, comme ADM-11 et ADM-12. À la fin, remettre le produit hors ligne avec un prix de 1 € et un stock de 0.

---

## PRO – Codes promo

### PRO-01 – Appliquer le code BIENVENUE10

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : BIENVENUE10  
Panier : 2 × 59 €

**Étapes**

1. Ajouter 2 « Lampe de bureau Arco LED »
2. Ouvrir le panier
3. Saisir BIENVENUE10 dans « Code promo »
4. Cliquer sur « Appliquer »

**Résultat attendu**

Le message « Code BIENVENUE10 appliqué : -10 % sur toute la commande. » s'affiche.  
Réduction : -11,80 €.  
Total TTC : 106,20 €.  
Le champ du code est remplacé par le code appliqué et un lien « Retirer ».

### PRO-02 – Le code fonctionne en minuscules

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : bienvenue10

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Appliquer le code en minuscules

**Résultat attendu**

Le code est accepté et affiché « BIENVENUE10 ».

### PRO-03 – RAYON20 refusé sous 100 €

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : RAYON20

**Étapes**

1. Ajouter 1 « Lampe de bureau Arco LED » (59 €)
2. Ouvrir le panier
3. Appliquer RAYON20

**Résultat attendu**

Le message « Ce code est valable dès 100,00 € d'achat. » s'affiche et aucune réduction n'est appliquée.

### PRO-04 – RAYON20 accepté à exactement 100 €

`P1` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : RAYON20  
PANIER-100

**Étapes**

1. Ajouter 4 « Coussin velours Moss » (25 €)
2. Ouvrir le panier
3. Appliquer RAYON20

**Résultat attendu**

Sous-total : 100,00 €.  
Réduction : -20,00 €.  
Livraison standard : Offerte.  
Total TTC : 80,00 €.

### PRO-05 – RAYON20 retiré si le panier repasse sous 100 €

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : RAYON20

**Étapes**

1. Appliquer RAYON20 sur 4 « Coussin velours Moss »
2. Diminuer la quantité à 3

**Résultat attendu**

Le message « Le code RAYON20 a été retiré : ce code est valable dès 100,00 € d'achat. » s'affiche.  
Il n'y a plus de ligne Réduction et le total TTC vaut 75,00 €.

### PRO-06 – Le code LIVRAISON offre la livraison standard

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : LIVRAISON

**Étapes**

1. Ajouter « Balance de cuisine Précis » (19 €)
2. Ouvrir le panier
3. Appliquer LIVRAISON

**Résultat attendu**

Le message « Code LIVRAISON appliqué : livraison standard offerte. » s'affiche.  
Livraison standard : Offerte.  
Total TTC : 19,00 €.

### PRO-07 – Code expiré refusé

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : NOEL2025

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Appliquer NOEL2025

**Résultat attendu**

Le message « Ce code promo a expiré. » s'affiche et le total ne change pas.

### PRO-08 – Code désactivé refusé

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : DESACTIVE

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Appliquer DESACTIVE

**Résultat attendu**

Le message « Ce code promo n'est plus actif. » s'affiche.

### PRO-09 – Code inconnu refusé

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Code : FAUX123

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Appliquer FAUX123

**Résultat attendu**

Le message « Ce code promo n'existe pas. » s'affiche.

### PRO-10 – Champ du code vide

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Cliquer sur « Appliquer » sans rien saisir

**Résultat attendu**

Le message « Saisissez un code promo. » s'affiche.

### PRO-11 – Retirer un code appliqué

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Appliquer BIENVENUE10 sur 2 « Lampe de bureau Arco LED »
2. Cliquer sur « Retirer »

**Résultat attendu**

Le message « Le code promo a été retiré. » s'affiche.  
Le champ « Code promo » réapparaît et le total revient à 118,00 €.

### PRO-12 – Le code est retiré quand le panier est vidé

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Appliquer BIENVENUE10 sur un panier d'un produit
2. Supprimer ce produit
3. Ajouter un autre produit et ouvrir le panier

**Résultat attendu**

Aucun code n'est appliqué : le champ « Code promo » est vide et disponible.

### PRO-13 – La livraison offerte se calcule sur le sous-total avant remise

`P2` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Code : BIENVENUE10  
PANIER-50

**Étapes**

1. Ajouter « Bougie parfumée Figue », « Baume à lèvres karité (x3) » et « Cadre photo Duo »
2. Ouvrir le panier
3. Appliquer BIENVENUE10

**Résultat attendu**

Sous-total : 50,00 €.  
Réduction : -5,00 €.  
Livraison standard : Offerte.  
Total TTC : 45,00 €.

### PRO-14 – BIENVENUE10 est refusé à un client qui a déjà commandé

`P2` · Non passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Connecté avec le compte client (3 commandes déjà passées)

**Données de test** : Code : BIENVENUE10

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier
3. Appliquer BIENVENUE10

**Résultat attendu**

Le code est refusé : aucune réduction n'est appliquée.  
(Règle annoncée sur l'accueil « Première commande ? … Valable une fois » et dans l'e-mail de bienvenue « sur votre première commande ».)

> **Remarque** : Anomalie métier, corrigée le 16/12/2026 : la règle « première commande / valable une fois » était annoncée mais jamais contrôlée (cart.php ne vérifiait ni les commandes passées ni l'usage du code). Le code était accepté à chaque commande.

### PRO-15 – BIENVENUE10 est retiré à la connexion d'un client qui a déjà commandé

`P2` · Non passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Code : BIENVENUE10  
Compte client@rayon.test (3 commandes déjà passées)

**Étapes**

1. Ajouter 1 « Lampe de bureau Arco LED » et appliquer BIENVENUE10
2. Cliquer sur « Passer la commande » et se connecter avec le compte client

**Résultat attendu**

Avant la connexion, la réduction est de 5,90 € et le total de 53,10 €.  
Après la connexion, le message « Le code BIENVENUE10 a été retiré : ce code est réservé à la première commande. » s'affiche.  
La réduction disparaît et le total revient à 59,00 €.

---

## INS – Inscription

### INS-01 – Créer un compte

`P1` · Passant · UI · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Ouvrir « Se connecter » puis « Créer mon compte »
2. Choisir une civilité
3. Remplir prénom, nom, e-mail, mot de passe et confirmation
4. Cocher l'acceptation des conditions
5. Cliquer sur « Créer mon compte »

**Résultat attendu**

La page Mon compte s'affiche avec le message « Bienvenue {prénom} ! Votre compte est créé. »  
L'en-tête affiche « Bonjour {prénom} ».

### INS-02 – L'e-mail de bienvenue est envoyé

`P1` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Créer un compte
2. Lire les e-mails reçus par cette adresse avec /api/mails.php (type bienvenue)

**Résultat attendu**

Un e-mail de sujet « Bienvenue chez Rayon » est présent et son texte contient le code BIENVENUE10.

### INS-03 – Formulaire envoyé vide

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir la page d'inscription
2. Cliquer sur « Créer mon compte »

**Résultat attendu**

Le message « 6 champs sont à corriger. » s'affiche, ainsi que :  
« Choisissez une civilité. »  
« Saisissez votre prénom. »  
« Saisissez votre nom. »  
« Saisissez votre adresse e-mail. »  
« Le mot de passe doit contenir : 8 caractères minimum, une majuscule, un chiffre. »  
« Vous devez accepter les conditions d'utilisation. »

### INS-04 – E-mail déjà utilisé

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : E-mail : client@rayon.test

**Étapes**

1. Remplir le formulaire avec l'e-mail d'un compte existant
2. Valider

**Résultat attendu**

Le message « Un compte existe déjà avec cette adresse e-mail. » s'affiche sous le champ e-mail.

### INS-05 – E-mail déjà utilisé écrit en majuscules

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : E-mail : CLIENT@RAYON.TEST

**Étapes**

1. Remplir le formulaire avec l'e-mail en majuscules
2. Valider

**Résultat attendu**

Le message « Un compte existe déjà avec cette adresse e-mail. » s'affiche.

### INS-06 – E-mail au format invalide

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : E-mail : alex@

**Étapes**

1. Remplir le formulaire avec un e-mail incomplet
2. Valider

**Résultat attendu**

Le message « Cette adresse e-mail n'est pas valide. » s'affiche.

### INS-07 – Mot de passe de 7 caractères refusé

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Mot de passe : Abcdef1

**Étapes**

1. Remplir le formulaire avec un mot de passe de 7 caractères
2. Valider

**Résultat attendu**

Le message « Le mot de passe doit contenir : 8 caractères minimum. » s'affiche.

### INS-08 – Mot de passe de 8 caractères accepté

`P3` · Limite · UI · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Mot de passe : Abcdefg1  
Autres données : Faker

**Étapes**

1. Remplir le formulaire avec un mot de passe de 8 caractères conforme
2. Valider

**Résultat attendu**

Le compte est créé.

### INS-09 – Mot de passe sans majuscule ni chiffre

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Mot de passe : motdepasse

**Étapes**

1. Remplir le formulaire avec un mot de passe en minuscules
2. Valider

**Résultat attendu**

Le message « Le mot de passe doit contenir : une majuscule, un chiffre. » s'affiche.

### INS-10 – Confirmation du mot de passe différente

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Mot de passe : Rayon2026!  
Confirmation : Rayon2026?

**Étapes**

1. Saisir deux mots de passe différents
2. Valider

**Résultat attendu**

Le message « Les deux mots de passe ne sont pas identiques. » s'affiche.

### INS-11 – Les règles du mot de passe se valident en direct

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Taper « abc » dans le mot de passe
2. Compléter jusqu'à « Abcdefg1 »

**Résultat attendu**

Avec « abc », aucune des 3 règles n'est validée.  
Avec « Abcdefg1 », les 3 règles (8 caractères minimum, 1 majuscule, 1 chiffre) passent en vert.

### INS-12 – Afficher et masquer le mot de passe

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Taper un mot de passe
2. Cliquer sur « Afficher le mot de passe »
3. Cliquer à nouveau

**Résultat attendu**

Le mot de passe devient lisible, puis à nouveau masqué.

### INS-13 – Conditions d'utilisation non acceptées

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Remplir correctement le formulaire sans cocher les conditions
2. Valider

**Résultat attendu**

Le message « Vous devez accepter les conditions d'utilisation. » s'affiche et le compte n'est pas créé.

### INS-14 – Date de naissance de moins de 15 ans

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Date de naissance : aujourd'hui moins 14 ans

**Étapes**

1. Remplir le formulaire avec une date de naissance d'il y a 14 ans
2. Valider

**Résultat attendu**

Le message « Vous devez avoir au moins 15 ans pour créer un compte. » s'affiche.

### INS-15 – Les saisies sont conservées après une erreur

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Remplir le formulaire sans cocher les conditions
2. Valider

**Résultat attendu**

Civilité, prénom, nom et e-mail sont toujours remplis ; les deux champs de mot de passe sont vides.

### INS-16 – L'abonnement à la newsletter est enregistré

`P3` · Passant · UI · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Créer un compte en cochant la newsletter
2. Ouvrir Mon compte, Mes informations

**Résultat attendu**

La case « Recevoir la newsletter » est cochée.

### INS-17 – Un client d'exactement 15 ans peut créer son compte

`P3` · Limite · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Date de naissance : aujourd'hui moins 15 ans  
Autres données : Faker

**Étapes**

1. Remplir le formulaire avec une date de naissance d'il y a exactement 15 ans
2. Valider

**Résultat attendu**

Le compte est créé : la page Mon compte s'affiche avec le message « Bienvenue {prénom} ! Votre compte est créé. »

### INS-18 – S'inscrire pendant le tunnel ramène à la commande

`P2` · Passant · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Ajouter un produit au panier
2. Ouvrir le panier et cliquer sur « Passer la commande »
3. Sur la page de connexion, cliquer sur « Créer mon compte »
4. Remplir et valider le formulaire d'inscription

**Résultat attendu**

Après l'inscription, l'étape « Adresse » du tunnel de commande s'affiche.  
Le panier contient toujours le produit.

### INS-19 – E-mail avec un domaine qui ne reçoit pas d'e-mails

`P2` · Non passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : E-mail : alex@gmail.fr (le domaine existe mais refuse tous les e-mails)

**Étapes**

1. Remplir le formulaire avec l'e-mail « alex@gmail.fr »
2. Valider

**Résultat attendu**

Le message « Cette adresse e-mail n'est pas valide. » s'affiche et le compte n'est pas créé.

---

## CNX – Connexion

### CNX-01 – Connexion réussie

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. Ouvrir « Se connecter »
2. Saisir l'e-mail et le mot de passe du compte client
3. Cliquer sur « Se connecter »

**Résultat attendu**

La page Mon compte s'affiche avec le message « Bonjour Alex, vous êtes connecté. »  
L'en-tête affiche « Bonjour Alex ».

### CNX-02 – Mot de passe incorrect

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : client@rayon.test / Faux2026!

**Étapes**

1. Saisir l'e-mail du client avec un mauvais mot de passe
2. Valider

**Résultat attendu**

Le message « E-mail ou mot de passe incorrect. » s'affiche ; les deux champs sont signalés en erreur.

### CNX-03 – E-mail inconnu

`P2` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : inconnu@rayon.test / Rayon2026!

**Étapes**

1. Saisir un e-mail sans compte
2. Valider

**Résultat attendu**

Le message est exactement le même : « E-mail ou mot de passe incorrect. » (on ne révèle pas si le compte existe).

### CNX-04 – Champs vides

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Cliquer sur « Se connecter » sans rien saisir

**Résultat attendu**

Le message « Saisissez votre e-mail et votre mot de passe. » s'affiche.

### CNX-05 – Compte bloqué

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : bloque@rayon.test / Rayon2026!

**Étapes**

1. Saisir les identifiants du compte bloqué
2. Valider

**Résultat attendu**

Le message « Ce compte est bloqué. Contactez le service client. » s'affiche et l'utilisateur reste déconnecté.

### CNX-06 – E-mail saisi en majuscules

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : CLIENT@RAYON.TEST / Rayon2026!

**Étapes**

1. Saisir l'e-mail du client en majuscules avec le bon mot de passe
2. Valider

**Résultat attendu**

La connexion réussit.

### CNX-07 – Retour à la page demandée après connexion

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse compte.php?section=favoris sans être connecté
2. Se connecter avec le compte client

**Résultat attendu**

La page de connexion s'affiche d'abord, puis la page « Mes favoris » après la connexion.

### CNX-08 – Un utilisateur connecté ne voit pas la page de connexion

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse connexion.php

**Résultat attendu**

La page Mon compte s'affiche directement.

### CNX-09 – Le menu du compte s'ouvre au survol

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Survoler « Bonjour Alex » dans l'en-tête

**Résultat attendu**

Le menu affiche Mon compte, Mes commandes, Mes favoris et Se déconnecter.  
Il ne contient pas « Administration ».

### CNX-10 – Déconnexion

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ajouter un produit au panier
2. Survoler « Bonjour Alex »
3. Cliquer sur « Se déconnecter »

**Résultat attendu**

L'accueil s'affiche avec le message « Vous êtes déconnecté. À bientôt ! »  
L'en-tête affiche « Se connecter » et le panier est vide.

### CNX-11 – Une page protégée redemande la connexion après déconnexion

`P2` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Se déconnecter
2. Ouvrir l'adresse compte.php

**Résultat attendu**

La page de connexion s'affiche.

### CNX-12 – L'option « Rester connecté » prolonge la session

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. Se connecter en cochant « Rester connecté »
2. Lire la date d'expiration du cookie rayon_session

**Résultat attendu**

Le cookie expire environ 30 jours après la date du jour (sans la case, c'est un cookie de session).

### CNX-13 – Le lien « Créer mon compte » mène à l'inscription

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir « Se connecter »
2. Cliquer sur « Créer mon compte »

**Résultat attendu**

La page « Créer mon compte » s'affiche.

---

## MDP – Mot de passe oublié

### MDP-01 – Demander un lien de réinitialisation

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : marie@rayon.test

**Étapes**

1. Ouvrir « Se connecter » puis « Mot de passe oublié ? »
2. Saisir l'e-mail de Marie
3. Cliquer sur « Envoyer le lien »

**Résultat attendu**

Le titre « Vérifiez votre boîte mail » s'affiche avec « Si un compte existe pour cette adresse, vous allez recevoir un lien pour choisir un nouveau mot de passe. Il est valable 1 heure. »

### MDP-02 – L'e-mail de réinitialisation contient un lien

`P1` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Un compte créé par le test, visiteur non connecté

**Données de test** : Compte généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Demander un lien pour ce compte
2. Lire les e-mails de type mot_de_passe de ce compte avec /api/mails.php

**Résultat attendu**

Un seul e-mail est envoyé.  
Le sujet est « Réinitialisation de votre mot de passe ».  
La liste des liens contient une adresse avec token=.

### MDP-03 – Réinitialiser le mot de passe de bout en bout

`P1` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Nouveau mot de passe : Nouveau2026!

**Étapes**

1. Demander un lien pour Marie
2. Ouvrir le lien reçu
3. Saisir et confirmer le nouveau mot de passe
4. Cliquer sur « Enregistrer le mot de passe »
5. Se connecter avec le nouveau mot de passe
6. Se déconnecter puis essayer l'ancien

**Résultat attendu**

La page « Nouveau mot de passe » indique « Pour le compte marie@rayon.test ».  
Après l'enregistrement, la page de connexion affiche « Votre mot de passe a été modifié. Vous pouvez vous connecter. »  
Le nouveau mot de passe fonctionne ; l'ancien est refusé.

### MDP-04 – Un e-mail confirme le changement de mot de passe

`P2` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : marie@rayon.test

**Étapes**

1. Réinitialiser le mot de passe de Marie
2. Lire les e-mails de Marie de type mot_de_passe_modifie

**Résultat attendu**

Un e-mail de sujet « Votre mot de passe a été modifié » est présent.

### MDP-05 – Un lien déjà utilisé ne fonctionne plus

`P2` · Sécurité · UI + API · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Réinitialiser le mot de passe avec un lien
2. Rouvrir le même lien

**Résultat attendu**

Le titre « Lien expiré » s'affiche avec « Ce lien de réinitialisation n'est plus valable… » et le bouton « Demander un nouveau lien ».

### MDP-06 – Un lien inventé ne fonctionne pas

`P3` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : token=abc123

**Étapes**

1. Ouvrir l'adresse mot-de-passe-oublie.php?token=abc123

**Résultat attendu**

Le titre « Lien expiré » s'affiche.

### MDP-07 – Adresse sans compte : même message, aucun e-mail

`P2` · Sécurité · UI + API · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : inconnu@rayon.test

**Étapes**

1. Demander un lien pour une adresse sans compte
2. Lire les e-mails de cette adresse avec /api/mails.php

**Résultat attendu**

Le message « Vérifiez votre boîte mail » s'affiche, comme pour un vrai compte.  
Aucun e-mail n'a été envoyé à cette adresse.

### MDP-08 – Adresse au format invalide

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : marie

**Étapes**

1. Saisir « marie » sans arobase
2. Cliquer sur « Envoyer le lien »

**Résultat attendu**

Le message « Saisissez une adresse e-mail valide. » s'affiche.

### MDP-09 – Nouveau mot de passe non conforme

`P3` · Non passant · UI + API · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Mot de passe : abc

**Étapes**

1. Ouvrir un lien de réinitialisation valide
2. Saisir « abc » dans les deux champs
3. Valider

**Résultat attendu**

Le message « Le mot de passe doit contenir : 8 caractères minimum, une majuscule, un chiffre. » s'affiche.

### MDP-10 – Aucun e-mail pour un compte bloqué

`P3` · Sécurité · UI + API · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : bloque@rayon.test

**Étapes**

1. Demander un lien pour le compte bloqué
2. Lire ses e-mails avec /api/mails.php

**Résultat attendu**

Le message « Vérifiez votre boîte mail » s'affiche, mais aucun e-mail n'est envoyé.

### MDP-11 – Le lien expire au bout d'une heure

`P3` · Limite · Manuel · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Demander un lien
2. Attendre plus d'une heure
3. Ouvrir le lien

**Résultat attendu**

Le titre « Lien expiré » s'affiche.

### MDP-12 – Confirmation différente lors de la réinitialisation

`P3` · Non passant · UI + API · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Mot de passe : Nouveau2026!  
Confirmation : Nouveau2026?

**Étapes**

1. Ouvrir un lien de réinitialisation valide
2. Saisir « Nouveau2026! » puis « Nouveau2026? » en confirmation
3. Cliquer sur « Enregistrer le mot de passe »

**Résultat attendu**

Le message « Les deux mots de passe ne sont pas identiques. » s'affiche.  
Le mot de passe n'est pas modifié.

### MDP-13 – Pas plus de 5 e-mails par heure pour un compte

`P2` · Sécurité · UI + API · Modifie les données : Oui · **Nouveau**

**Préconditions** : Un compte créé par le test, visiteur non connecté

**Données de test** : Compte généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Demander 6 fois un lien pour ce compte
2. Lire les e-mails de type mot_de_passe de ce compte avec /api/mails.php

**Résultat attendu**

Le message « Vérifiez votre boîte mail » s'affiche à chaque fois, même à la 6e demande.  
Seulement 5 e-mails sont envoyés.

> **Remarque** : Le message ne change pas après la limite, pour ne pas révéler si un compte existe. Le site limite aussi à 100 demandes par heure pour une même adresse IP : ce n'est pas automatisé, car les autres tests seraient bloqués. La reprise des envois au bout d'une heure n'est pas automatisée non plus (trop long à attendre).

---

## CMD – Tunnel de commande

### CMD-01 – Les étapes du tunnel sont affichées

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ajouter un produit
2. Ouvrir le panier puis « Passer la commande »

**Résultat attendu**

Le titre « Finaliser ma commande » s'affiche avec 3 étapes : Adresse (étape en cours), Livraison, Paiement.

### CMD-02 – Panier vide : retour au panier

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse commande.php avec un panier vide

**Résultat attendu**

Le panier s'affiche avec le message « Votre panier est vide. »

### CMD-03 – L'adresse par défaut est présélectionnée

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ajouter « Lampe de bureau Arco LED »
2. Passer la commande
3. Cliquer sur « Continuer vers la livraison »

**Résultat attendu**

À l'étape Adresse, la carte « Domicile » est cochée.  
L'étape Livraison affiche « Livraison à : Alex Martin, 12 rue des Lilas, 91120 Palaiseau » et l'étape Adresse est marquée terminée.

### CMD-04 – Choisir une autre adresse enregistrée

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Passer la commande
2. Cocher la carte « Bureau »
3. Continuer vers la livraison

**Résultat attendu**

L'étape Livraison affiche « Livraison à : Alex Martin, 8 avenue de la Gare, 75015 Paris ».

### CMD-05 – Le formulaire de nouvelle adresse n'apparaît qu'à la demande

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Passer la commande
2. Cocher « Nouvelle adresse »

**Résultat attendu**

Avant le choix, le formulaire « Nouvelle adresse » est masqué ; il s'affiche après avoir coché « Nouvelle adresse ».

### CMD-06 – Livrer à une nouvelle adresse et l'enregistrer

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : Adresse générée avec Faker (fakerFR), code postal à 5 chiffres

**Étapes**

1. Passer la commande
2. Cocher « Nouvelle adresse »
3. Remplir le formulaire
4. Cocher « Enregistrer cette adresse dans mon compte »
5. Continuer vers la livraison
6. Ouvrir Mon compte, Mes adresses

**Résultat attendu**

L'étape Livraison affiche la nouvelle adresse.  
Elle apparaît dans « Mes adresses » sous le nom « Adresse 3 ».

### CMD-07 – Nouvelle adresse incomplète

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Passer la commande
2. Cocher « Nouvelle adresse »
3. Laisser tous les champs vides
4. Continuer vers la livraison

**Résultat attendu**

Le message « Certains champs sont à corriger. » s'affiche, ainsi que :  
« Saisissez le prénom. »  
« Saisissez le nom. »  
« Saisissez l'adresse. »  
« Saisissez le code postal. »  
« Saisissez la ville. »

### CMD-08 – Code postal à 4 chiffres

`P2` · Limite · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : Code postal : 9112

**Étapes**

1. Remplir une nouvelle adresse avec un code postal de 4 chiffres
2. Continuer

**Résultat attendu**

Le message « Le code postal doit contenir 5 chiffres. » s'affiche.

### CMD-09 – Téléphone invalide

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : Téléphone : 12345

**Étapes**

1. Remplir une nouvelle adresse avec un téléphone invalide
2. Continuer

**Résultat attendu**

Le message « Numéro de téléphone invalide (ex. 06 12 34 56 78). » s'affiche.

### CMD-10 – Client sans adresse enregistrée

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Créer un compte
2. Ajouter un produit
3. Passer la commande

**Résultat attendu**

Le formulaire d'adresse s'affiche directement, sans cartes d'adresse ; le prénom et le nom sont pré-remplis.

### CMD-11 – Les modes de livraison et leurs prix

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ajouter « Lampe de bureau Arco LED » (59 €)
2. Passer la commande jusqu'à l'étape Livraison

**Résultat attendu**

3 modes sont proposés, aucun n'est coché :  
Livraison standard : Offerte  
Livraison express 24 h : 9,90 €  
Point relais : 3,90 €

### CMD-12 – Mode de livraison non choisi

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Arriver à l'étape Livraison
2. Cliquer sur « Continuer vers le paiement » sans choisir

**Résultat attendu**

Le message « Choisissez un mode de livraison. » s'affiche.

### CMD-13 – La livraison express s'ajoute au total

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ajouter « Lampe de bureau Arco LED » (59 €)
2. Choisir « Livraison express 24 h »
3. Continuer vers le paiement

**Résultat attendu**

Le récapitulatif affiche « Livraison express 24 h : 9,90 € » et un total TTC de 68,90 €.  
Le bouton affiche « Payer 68,90 € ».

### CMD-14 – Point relais sous le seuil de 50 €

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ajouter « Glacière rigide 25 L » (49 €)
2. Choisir « Point relais »
3. Continuer vers le paiement

**Résultat attendu**

Le récapitulatif affiche « Point relais : 3,90 € » et un total TTC de 52,90 €.

### CMD-15 – Le code LIVRAISON n'offre pas l'express

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : Code : LIVRAISON

**Étapes**

1. Ajouter « Balance de cuisine Précis » (19 €) et appliquer LIVRAISON
2. Passer la commande jusqu'à l'étape Livraison

**Résultat attendu**

Livraison standard : Offerte ; Livraison express 24 h : 9,90 € ; Point relais : 3,90 €.

### CMD-16 – Impossible de sauter une étape

`P2` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ajouter un produit
2. Ouvrir directement l'adresse commande.php?etape=paiement

**Résultat attendu**

L'étape Adresse s'affiche à la place.

### CMD-17 – Revenir à une étape terminée

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Aller jusqu'à l'étape Paiement
2. Cliquer sur « Retour »
3. Cliquer sur l'étape « Adresse » dans la barre des étapes

**Résultat attendu**

« Retour » affiche l'étape Livraison avec le mode précédemment choisi coché.  
Le lien « Adresse » affiche l'étape Adresse.

### CMD-18 – Le récapitulatif reprend le panier et le code promo

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : Code : BIENVENUE10

**Étapes**

1. Ajouter 2 « Lampe de bureau Arco LED » et appliquer BIENVENUE10
2. Passer la commande jusqu'à l'étape Paiement

**Résultat attendu**

« Ma commande » liste la lampe avec « Qté 2 » et 118,00 €.  
La ligne « Réduction (BIENVENUE10) » vaut -11,80 € et le total TTC 106,20 €.  
Le lien « Modifier le panier » est présent.

### CMD-19 – Le téléphone accepte le format international et les séparateurs

`P3` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Connecté avec le compte client

**Données de test** : Adresse générée avec Faker (fakerFR)  
Téléphone : +33 6 12 34 56 78

**Étapes**

1. Passer la commande
2. Cocher « Nouvelle adresse »
3. Remplir le formulaire avec le téléphone « +33 6 12 34 56 78 »
4. Continuer vers la livraison

**Résultat attendu**

Aucun message d'erreur ne s'affiche : l'étape Livraison s'affiche avec la nouvelle adresse.

---

## PAY – Paiement

### PAY-01 – Paiement par carte accepté

`P1` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Saisir le titulaire et les données de carte
2. Cocher l'acceptation des CGV
3. Cliquer sur « Payer 59,00 € »

**Résultat attendu**

L'écran « Paiement en cours… » s'affiche pendant environ 1 seconde.  
La page affiche « Merci Alex, votre commande est confirmée. », une référence au format RY-AAAA-NNNN et « Total payé : 59,00 € ».  
Le texte « Un e-mail de confirmation a été envoyé à client@rayon.test. » est visible.

### PAY-02 – Carte refusée par la banque

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4000 0000 0000 0002

**Étapes**

1. Saisir la carte refusée
2. Cocher les CGV
3. Payer

**Résultat attendu**

Le message « Paiement refusé par votre banque. Essayez une autre carte. » s'affiche.  
La page reste à l'étape Paiement, le panier est intact et aucune commande n'est créée.

### PAY-03 – Fonds insuffisants

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4000 0000 0000 9995

**Étapes**

1. Saisir la carte « fonds insuffisants »
2. Cocher les CGV
3. Payer

**Résultat attendu**

Le message « Paiement refusé : fonds insuffisants. » s'affiche.

### PAY-04 – Numéro de carte invalide

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4242 4242 4242 4241

**Étapes**

1. Saisir un numéro de 16 chiffres invalide
2. Cocher les CGV
3. Payer

**Résultat attendu**

Le message « Numéro de carte invalide. » s'affiche sous le champ.

### PAY-05 – Numéro de carte trop court

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4242 4242

**Étapes**

1. Saisir un numéro de 8 chiffres
2. Cocher les CGV
3. Payer

**Résultat attendu**

Le message « Numéro de carte invalide. » s'affiche.

### PAY-06 – Carte expirée

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Expiration : 01/24

**Étapes**

1. Saisir une date d'expiration passée
2. Cocher les CGV
3. Payer

**Résultat attendu**

Le message « Cette carte a expiré. » s'affiche.

### PAY-07 – Carte expirant le mois en cours

`P3` · Limite · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Expiration : mois et année en cours

**Étapes**

1. Saisir le mois et l'année en cours comme date d'expiration
2. Cocher les CGV
3. Payer avec la carte acceptée

**Résultat attendu**

Le paiement est accepté : une carte reste valable jusqu'au dernier jour de son mois d'expiration.

### PAY-08 – Date d'expiration au mauvais format

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Expiration : 13/29

**Étapes**

1. Saisir le mois 13
2. Cocher les CGV
3. Payer

**Résultat attendu**

Le message « Date d'expiration invalide (format MM/AA). » s'affiche.

### PAY-09 – Code de sécurité à 2 chiffres

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : CVC : 12

**Étapes**

1. Saisir un code de sécurité de 2 chiffres
2. Cocher les CGV
3. Payer

**Résultat attendu**

Le message « Le code de sécurité contient 3 chiffres. » s'affiche.

### PAY-10 – Champs de carte vides

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : –

**Étapes**

1. Cocher les CGV sans remplir la carte
2. Payer

**Résultat attendu**

Les messages suivants s'affichent :  
« Saisissez le nom du titulaire. »  
« Saisissez le numéro de carte. »  
« Date d'expiration invalide (format MM/AA). »  
« Le code de sécurité contient 3 chiffres. »

### PAY-11 – CGV non acceptées

`P1` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Remplir une carte valide sans cocher les CGV
2. Payer

**Résultat attendu**

Le message « Vous devez accepter les conditions générales de vente. » s'affiche et aucune commande n'est créée.

### PAY-12 – Mise en forme automatique de la carte

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : –

**Étapes**

1. Taper 4242424242424242 dans « Numéro de carte »
2. Taper 1229 dans « Date d'expiration »

**Résultat attendu**

Le numéro s'affiche « 4242 4242 4242 4242 » et la date « 12/29 ».

### PAY-13 – Paiement par PayPal

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : –

**Étapes**

1. Cocher « PayPal »
2. Cocher les CGV
3. Payer
4. Ouvrir le détail de la commande dans Mon compte

**Résultat attendu**

Le formulaire de carte est masqué dès que PayPal est coché.  
La commande est confirmée ; le détail indique le paiement « PayPal ».

### PAY-14 – Après la commande, le panier est vide et le stock diminue

`P1` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Commander 1 « Sécateur ergonomique » (2 en stock) avec la carte acceptée
2. Regarder l'icône du panier
3. Ouvrir la fiche du sécateur

**Résultat attendu**

L'icône du panier n'affiche plus de chiffre.  
La fiche du sécateur indique « Plus que 1 en stock ».

### PAY-15 – L'e-mail de confirmation de commande est envoyé

`P1` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Passer une commande
2. Lire le dernier e-mail du client de type commande avec /api/mails.php

**Résultat attendu**

Le sujet est « Confirmation de votre commande » suivi de la référence affichée.  
Le texte contient le nom des produits et le total payé.

### PAY-16 – La confirmation reprend la réduction

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : Code : BIENVENUE10  
Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Appliquer BIENVENUE10 sur 2 « Lampe de bureau Arco LED »
2. Commander avec la carte acceptée

**Résultat attendu**

La confirmation affiche « Réduction (BIENVENUE10) : -11,80 € » et « Total payé : 106,20 € ».

### PAY-17 – Stock épuisé entre l'ajout au panier et le paiement

`P3` · Limite · UI · Modifie les données : Oui · **Corrigé**

**Préconditions** : Connecté avec le compte admin dans un navigateur, avec un compte créé par le test dans un autre

**Données de test** : Compte et adresse générés avec Faker (fakerFR)  
Produit : « Produit réservé aux tests » (hors ligne par défaut, prix 1 €)  
Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Dans l'admin, mettre le produit en ligne avec un stock de 5
2. Avec le client, mettre 2 exemplaires au panier et aller jusqu'à l'étape Paiement (livraison standard)
3. Dans l'admin, passer le stock à 1
4. Avec le client, payer avec la carte

**Résultat attendu**

Le message « Stock insuffisant pour « Produit réservé aux tests » (1 disponible(s)). Modifiez votre panier. » s'affiche et aucune commande n'est créée.

> **Remarque** : Ce cas utilise le produit réservé aux tests pour ne pas changer le stock d'un vrai produit. Il est lancé après tous les autres, comme PAY-21. À la fin, remettre le produit hors ligne avec un prix de 1 € et un stock de 0.

### PAY-18 – Retour arrière après le paiement

`P3` · Limite · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Payer une commande
2. Utiliser le bouton Précédent du navigateur

**Résultat attendu**

Le panier vide s'affiche avec le message « Votre panier est vide. » ; aucune seconde commande n'est créée.

### PAY-19 – Une carte refusée puis une carte acceptée aboutit à une seule commande

`P1` · Passant · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte 1 : 4000 0000 0000 0002  
Carte 2 : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Payer avec la carte refusée
2. Ressaisir les données avec la carte acceptée, cocher les CGV et payer
3. Ouvrir Mon compte, Mes commandes

**Résultat attendu**

Le premier paiement affiche « Paiement refusé par votre banque. Essayez une autre carte. »  
Le second affiche « Merci Alex, votre commande est confirmée. » et « Total payé : 59,00 € ».  
« Mes commandes » contient une seule nouvelle commande (la référence affichée à la confirmation).

### PAY-20 – La nouvelle commande est consultable dans le compte

`P2` · Passant · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Payer avec la carte acceptée
2. Noter la référence affichée
3. Cliquer sur « Suivre ma commande »

**Résultat attendu**

Le détail de la commande s'affiche avec la même référence, le statut « En préparation » et le total 59,00 €.

### PAY-21 – Le prix change pendant que le client est sur la page de paiement

`P1` · Limite · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Connecté avec le compte admin dans un navigateur, avec un compte créé par le test dans un autre

**Données de test** : Compte et adresse générés avec Faker (fakerFR)  
Produit : « Produit réservé aux tests » (hors ligne par défaut)  
Prix : 60 € puis 70 €

**Étapes**

1. Dans l'admin, mettre le produit en ligne à 60 €
2. Avec le client, ajouter le produit et aller jusqu'à l'étape Paiement (livraison standard)
3. Dans l'admin, passer le prix à 70 €
4. Avec le client, sans recharger la page, choisir PayPal, cocher les CGV et cliquer sur « Payer 60,00 € »
5. Revenir à l'étape Paiement et payer le nouveau montant

**Résultat attendu**

À l'étape 4, le message « Le montant de votre commande a changé. Vérifiez le nouveau total avant de payer. » s'affiche, le bouton indique « Payer 70,00 € » et aucune commande n'est créée.  
À l'étape 5, la commande est confirmée avec un total de 70,00 €.

> **Remarque** : Anomalie corrigée le 01/01/2027. Ce cas est lancé après tous les autres, comme ADM-11 et PAN-16. À la fin, remettre le produit hors ligne avec un prix de 1 € et un stock de 0.

---

## CPT – Espace client

### CPT-01 – Tableau de bord du client

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir Mon compte

**Résultat attendu**

Le titre « Bonjour Alex » est visible.  
Les chiffres indiquent 3 commandes, 1 148,80 € d'achats et 3 favoris.  
« Ma dernière commande » affiche RY-2026-0003 « En préparation ».

### CPT-02 – Liste des commandes

`P1` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir « Mes commandes »

**Résultat attendu**

Le tableau contient 3 commandes :  
RY-2026-0003 En préparation 142,90 €  
RY-2026-0002 Expédiée 358,90 €  
RY-2026-0001 Livrée 647,00 €

### CPT-03 – Détail d'une commande livrée

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir « Mes commandes »
2. Cliquer sur « Détail » de RY-2026-0001

**Résultat attendu**

Le titre « Commande RY-2026-0001 » et le statut « Livrée » sont affichés ; les 4 étapes du suivi sont validées.  
Les articles sont « Smartphone Orbe A54 » (Stockage : 128 Go / Couleur : Noir) et 2 « Enceinte connectée Pulse Home ».  
Total : 647,00 € avec livraison offerte.  
Le bouton « Annuler la commande » n'est pas affiché.

### CPT-04 – Annuler une commande en préparation

`P1` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir le détail de RY-2026-0003
2. Cliquer sur « Annuler la commande » et accepter la confirmation

**Résultat attendu**

La fenêtre demande « Voulez-vous vraiment annuler la commande RY-2026-0003 ? ».  
Le message « Votre commande RY-2026-0003 a été annulée. Vous serez remboursé sous 5 jours ouvrés. » s'affiche.  
Le statut devient « Annulée » et le bouton disparaît.

### CPT-05 – Renoncer à l'annulation

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir le détail de RY-2026-0003
2. Cliquer sur « Annuler la commande » et refuser la confirmation

**Résultat attendu**

Le statut reste « En préparation ».

### CPT-06 – L'annulation envoie un e-mail

`P2` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Annuler RY-2026-0003
2. Lire les e-mails du client de type statut_commande

**Résultat attendu**

Un e-mail de sujet « Votre commande RY-2026-0003 est annulée » est présent.

### CPT-07 – L'annulation remet les produits en stock

`P3` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Lire le stock de la « Glacière rigide 25 L » avec /api/products.php?id=91
2. Annuler RY-2026-0003
3. Relire le stock

**Résultat attendu**

Le stock passe de 18 à 19.

### CPT-08 – Modifier ses informations

`P2` · Passant · UI · Modifie les données : Oui · **Corrigé**

**Préconditions** : Connecté avec un compte créé par le test

**Données de test** : Compte généré avec Faker (fakerFR), e-mail unique en @rayon.test  
Prénom : Alexandre

**Étapes**

1. Ouvrir « Mes informations »
2. Remplacer le prénom par « Alexandre »
3. Cliquer sur « Enregistrer »

**Résultat attendu**

Le message « Vos informations ont été enregistrées. » s'affiche et l'en-tête affiche « Bonjour Alexandre ».

> **Remarque** : Compte changé (client@rayon.test → compte créé par le test) : modifier le prénom du client faisait échouer tous les cas qui attendent « Bonjour Alex ».

### CPT-09 – Informations invalides

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : Téléphone : 12345

**Étapes**

1. Ouvrir « Mes informations »
2. Vider le prénom et saisir un téléphone invalide
3. Enregistrer

**Résultat attendu**

Les messages « Saisissez votre prénom. » et « Numéro de téléphone invalide. » s'affichent.

### CPT-10 – L'e-mail n'est pas modifiable

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir « Mes informations »

**Résultat attendu**

Le champ « Adresse e-mail » est en lecture seule, avec l'aide « Pour changer d'adresse e-mail, contactez le service client. »

### CPT-11 – Changer son mot de passe

`P2` · Passant · UI · Modifie les données : Oui · **Corrigé**

**Préconditions** : Connecté avec un compte créé par le test

**Données de test** : Compte généré avec Faker (fakerFR), e-mail unique en @rayon.test  
Actuel : mot de passe du compte créé  
Nouveau : Rayon2027!

**Étapes**

1. Ouvrir « Mes informations »
2. Saisir le mot de passe actuel puis le nouveau deux fois
3. Cliquer sur « Modifier le mot de passe »
4. Se déconnecter puis se reconnecter avec le nouveau

**Résultat attendu**

Le message « Votre mot de passe a été modifié. » s'affiche et un e-mail « Votre mot de passe a été modifié » est envoyé.  
La reconnexion avec le nouveau mot de passe réussit.

> **Remarque** : Compte changé (client@rayon.test → compte créé par le test) : changer le mot de passe du client faisait échouer toutes les connexions avec Rayon2026!.

### CPT-12 – Mot de passe actuel incorrect

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : Actuel : Faux2026!

**Étapes**

1. Saisir un mot de passe actuel faux et un nouveau conforme
2. Valider

**Résultat attendu**

Le message « Mot de passe actuel incorrect. » s'affiche.

### CPT-13 – Nouveau mot de passe identique à l'actuel

`P3` · Limite · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : Rayon2026! partout

**Étapes**

1. Saisir le même mot de passe dans les 3 champs
2. Valider

**Résultat attendu**

Le message « Le nouveau mot de passe doit être différent de l'actuel. » s'affiche.

### CPT-14 – Liste des adresses

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir « Mes adresses »

**Résultat attendu**

2 adresses sont affichées : « Domicile » avec le badge « Par défaut », et « Bureau ».

### CPT-15 – Ajouter une adresse

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : Adresse générée avec Faker, nom « Vacances »

**Étapes**

1. Cliquer sur « Ajouter une adresse »
2. Remplir le formulaire
3. Cliquer sur « Enregistrer l'adresse »

**Résultat attendu**

Le message « Adresse ajoutée. » s'affiche et la liste contient 3 adresses.

### CPT-16 – Ajouter une adresse vide

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Cliquer sur « Ajouter une adresse »
2. Enregistrer sans rien remplir

**Résultat attendu**

Le message « Donnez un nom à cette adresse (ex. Domicile). » s'affiche avec ceux du prénom, du nom, de l'adresse, du code postal et de la ville.

### CPT-17 – Modifier une adresse

`P3` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Cliquer sur « Modifier » sur l'adresse Bureau
2. Changer la ville en « Lyon »
3. Enregistrer

**Résultat attendu**

Le message « Adresse modifiée. » s'affiche et l'adresse Bureau indique Lyon.

### CPT-18 – Changer l'adresse par défaut

`P3` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Cliquer sur « Définir par défaut » sur l'adresse Bureau

**Résultat attendu**

Le message « Adresse par défaut modifiée. » s'affiche ; le badge « Par défaut » est sur Bureau.

### CPT-19 – Supprimer l'adresse par défaut

`P3` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Cliquer sur « Supprimer » sur l'adresse Domicile
2. Accepter la confirmation « Supprimer l'adresse « Domicile » ? »

**Résultat attendu**

Le message « Adresse supprimée. » s'affiche ; seule l'adresse Bureau reste, avec le badge « Par défaut ».

### CPT-20 – Liste des favoris

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir « Mes favoris »

**Résultat attendu**

3 produits sont affichés : Smartphone Nexo 15 Pro, Écouteurs Sonora Buds 3, Planche à découper en noyer.

### CPT-21 – Ajouter et retirer un favori

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir le sous-rayon Décoration
2. Cliquer sur le cœur de « Vase en grès Terra »
3. Ouvrir « Mes favoris »
4. Recliquer sur le cœur du vase

**Résultat attendu**

Le message « Ajouté à vos favoris. » s'affiche et le cœur devient plein.  
Le vase apparaît dans Mes favoris.  
Le second clic affiche « Retiré de vos favoris. »

### CPT-22 – Ajouter un favori sans être connecté

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Cliquer sur le cœur d'une carte produit

**Résultat attendu**

Le message « Connectez-vous pour enregistrer vos favoris. » s'affiche avec un lien « Se connecter ».

### CPT-23 – Compte sans favori ni commande

`P3` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec un compte créé par le test

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Ouvrir « Mes favoris »
2. Ouvrir « Mes commandes »

**Résultat attendu**

Mes favoris affiche « Aucun favori » et « Touchez le cœur d'un produit pour le retrouver ici. »  
Mes commandes affiche « Aucune commande pour le moment » et le bouton « Commencer mes achats ».

### CPT-24 – Une commande expédiée ne peut plus être annulée

`P2` · Limite · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Connecté avec le compte client

**Données de test** : Commande : RY-2026-0002

**Étapes**

1. Ouvrir « Mes commandes »
2. Cliquer sur « Détail » de RY-2026-0002

**Résultat attendu**

Le statut « Expédiée » est affiché.  
Le bouton « Annuler la commande » n'est pas affiché.

### CPT-25 – Les commandes annulées ne comptent pas dans le total des achats

`P3` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Connecté avec le compte de Marie (marie@rayon.test)

**Données de test** : marie@rayon.test / Rayon2026!

**Étapes**

1. Ouvrir Mon compte

**Résultat attendu**

Les chiffres indiquent 2 commandes et 206,00 € d'achats : la commande annulée RY-2026-0005 (1 899,00 €) n'est pas comptée.

### CPT-26 – Le sous-menu du compte reste ouvert quand la souris descend

`P2` · Passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Connecté avec le compte client

**Données de test** : Compte client

**Étapes**

1. Survoler « Bonjour Alex »
2. Descendre la souris petit à petit jusqu'à « Mes commandes »
3. Cliquer sur « Mes commandes »

**Résultat attendu**

Le sous-menu reste ouvert pendant toute la descente.  
Les 3 commandes du client s'affichent.

---

## CTC – Contact et newsletter

### CTC-01 – Envoyer un message de contact

`P2` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Nom et e-mail Faker  
Message : au moins 20 caractères

**Étapes**

1. Ouvrir « Contact »
2. Remplir nom, e-mail, sujet « Question sur un produit » et message
3. Cliquer sur « Envoyer le message »

**Résultat attendu**

Le message « Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées… » s'affiche.  
Un e-mail « Nous avons bien reçu votre message » est envoyé à l'adresse saisie.

### CTC-02 – Le formulaire est pré-rempli pour un client connecté

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir « Contact »

**Résultat attendu**

« Nom complet » vaut « Alex Martin » et « E-mail » vaut « client@rayon.test ».

### CTC-03 – Formulaire de contact vide

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir « Contact »
2. Envoyer sans rien remplir

**Résultat attendu**

Les messages suivants s'affichent :  
« Saisissez votre nom. »  
« Saisissez une adresse e-mail valide. »  
« Choisissez un sujet. »  
« Votre message doit contenir au moins 20 caractères. »

### CTC-04 – Numéro de commande obligatoire pour le suivi de commande

`P2` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : Numéro : vide, puis RY2026

**Étapes**

1. Choisir le sujet « Suivi de commande »
2. Remplir les autres champs sans numéro de commande
3. Envoyer
4. Saisir « RY2026 » et renvoyer

**Résultat attendu**

Les deux fois, le message « Indiquez votre numéro de commande (format RY-2026-0001). » s'affiche.

### CTC-05 – Longueur minimale du message

`P3` · Limite · UI · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : Message de 19 puis 20 caractères

**Étapes**

1. Envoyer un message de 19 caractères
2. Envoyer un message de 20 caractères

**Résultat attendu**

19 caractères : « Votre message doit contenir au moins 20 caractères. »  
20 caractères : le message est envoyé.

### CTC-06 – Compteur de caractères du message

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Taper « Bonjour » dans « Message »

**Résultat attendu**

Le compteur affiche « 7 / 2000 caractères ».

### CTC-07 – S'inscrire à la newsletter

`P2` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : E-mail Faker en @rayon.test

**Étapes**

1. Saisir une adresse dans le champ newsletter du pied de page
2. Cliquer sur « S'inscrire »

**Résultat attendu**

Le message « Merci ! Votre inscription est confirmée. » s'affiche sous le champ et le champ est vidé.  
Un e-mail « Inscription à la newsletter confirmée » est envoyé.

### CTC-08 – Adresse déjà inscrite à la newsletter

`P2` · Non passant · UI · Modifie les données : Oui

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Inscrire une adresse
2. Inscrire à nouveau la même adresse

**Résultat attendu**

Le second essai affiche « Cette adresse est déjà inscrite à la newsletter. »

### CTC-09 – Newsletter avec une adresse invalide

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : alex

**Étapes**

1. Saisir « alex » dans le champ newsletter
2. Cliquer sur « S'inscrire »

**Résultat attendu**

Le message « Saisissez une adresse e-mail valide. » s'affiche et le champ est signalé en erreur.

### CTC-10 – « Retour ou remboursement » avec un numéro valide est envoyé

`P3` · Passant · UI + API · Modifie les données : Oui · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Nom et e-mail Faker  
Numéro : RY-2026-0001  
Message : au moins 20 caractères

**Étapes**

1. Ouvrir « Contact »
2. Choisir le sujet « Retour ou remboursement »
3. Remplir les champs avec le numéro RY-2026-0001
4. Cliquer sur « Envoyer le message »

**Résultat attendu**

Le message « Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées… » s'affiche.

### CTC-11 – Contact avec un domaine qui ne reçoit pas d'e-mails

`P2` · Non passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Nom Faker, e-mail : alex@gmail.fr (le domaine existe mais refuse tous les e-mails)

**Étapes**

1. Ouvrir « Contact »
2. Remplir le formulaire avec l'e-mail « alex@gmail.fr »
3. Cliquer sur « Envoyer le message »

**Résultat attendu**

Le message « Saisissez une adresse e-mail valide. » s'affiche.

### CTC-12 – Newsletter avec un domaine qui ne reçoit pas d'e-mails

`P2` · Non passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : alex@gmail.fr (le domaine existe mais refuse tous les e-mails)

**Étapes**

1. Saisir « alex@gmail.fr » dans le champ newsletter
2. Cliquer sur « S'inscrire »

**Résultat attendu**

Le message « Saisissez une adresse e-mail valide. » s'affiche.

### CTC-13 – Newsletter avec un domaine qui n'existe pas

`P3` · Non passant · UI · Modifie les données : Non · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : alex@gmail.con (le domaine n'existe pas)

**Étapes**

1. Saisir « alex@gmail.con » dans le champ newsletter
2. Cliquer sur « S'inscrire »

**Résultat attendu**

Le message « Saisissez une adresse e-mail valide. » s'affiche.

---

## PAG – Pages d'information

### PAG-01 – La FAQ s'ouvre question par question

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir « Aide » dans le bandeau supérieur
2. Cliquer sur « Comment utiliser un code promo ? »
3. Recliquer sur la question

**Résultat attendu**

La page « Questions fréquentes » contient 4 groupes : Commandes, Paiement et codes promo, Livraison et retours, Mon compte.  
La réponse s'affiche au premier clic et se replie au second.

### PAG-02 – Les pages d'information s'affichent

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : 5 pages : test paramétré

**Étapes**

1. Ouvrir chaque page depuis le pied de page

**Résultat attendu**

Chaque page affiche son titre : Livraison et retours, Conditions générales de vente, Mentions légales, Politique de confidentialité, Qui sommes-nous ?

### PAG-03 – Une page d'information inconnue

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse page.php?p=inconnue

**Résultat attendu**

La page « Ce rayon est vide » s'affiche avec le code HTTP 404.

### PAG-04 – La page d'erreur propose de repartir

`P2` · Passant · UI · Modifie les données : Non · **Corrigé**

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir une adresse de produit inexistant
2. Cliquer sur « Retour à l'accueil »
3. Revenir et cliquer sur « Parcourir le catalogue »

**Résultat attendu**

La page affiche « 404 » et « Ce rayon est vide ».  
Le bouton « Retour à l'accueil » ouvre l'accueil ; le bouton « Parcourir le catalogue » ouvre la page « Tout le catalogue ».

### PAG-05 – Le lien des CGV du paiement s'ouvre dans un nouvel onglet

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client, panier contenant « Lampe de bureau Arco LED », adresse Domicile et livraison standard choisies

**Données de test** : –

**Étapes**

1. Arriver à l'étape Paiement
2. Cliquer sur « conditions générales de vente »

**Résultat attendu**

Les CGV s'ouvrent dans un nouvel onglet ; l'onglet du paiement reste ouvert.

---

## ADM – Back-office

### ADM-01 – Un visiteur ne peut pas accéder au back-office

`P1` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse admin/

**Résultat attendu**

La page de connexion s'affiche.

### ADM-02 – Un client ne peut pas accéder au back-office

`P1` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : –

**Étapes**

1. Ouvrir l'adresse admin/

**Résultat attendu**

La page affiche « Accès réservé aux administrateurs. » avec le code HTTP 403.

### ADM-03 – Tableau de bord de l'administration

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Survoler « Bonjour Sophie »
2. Cliquer sur « Administration »

**Résultat attendu**

Le bandeau « Mode administrateur » est visible.  
Le chiffre d'affaires, le nombre de commandes, les commandes à expédier et le nombre de clients sont affichés (leur valeur change à chaque commande passée par les tests).  
Les tableaux « Dernières commandes » et « Stock faible ou épuisé » sont affichés.

### ADM-04 – Filtrer les commandes par statut

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Ouvrir « Commandes »
2. Choisir le statut « Livrée »
3. Cliquer sur « Filtrer »

**Résultat attendu**

Seules des commandes « Livrée » sont listées, dont RY-2026-0001.

### ADM-05 – Rechercher les commandes d'un client

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte admin

**Données de test** : marie@rayon.test

**Étapes**

1. Ouvrir « Commandes »
2. Saisir l'e-mail de Marie
3. Filtrer

**Résultat attendu**

2 commandes sont listées : RY-2026-0004 et RY-2026-0005.

### ADM-06 – Expédier une commande en prévenant le client

`P1` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Ouvrir RY-2026-0003
2. Choisir « Expédiée » en laissant cochée « Prévenir le client par e-mail »
3. Cliquer sur « Mettre à jour »
4. Se connecter en client et ouvrir RY-2026-0003

**Résultat attendu**

Le message « Statut mis à jour : Expédiée. » s'affiche.  
Le client reçoit l'e-mail « Votre commande RY-2026-0003 est en route » avec un numéro de suivi.  
Côté client, la commande est « Expédiée » et n'est plus annulable.

### ADM-07 – Changer un statut sans prévenir le client

`P3` · Passant · UI + API · Modifie les données : Oui

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Ouvrir RY-2026-0002
2. Choisir « Livrée » et décocher « Prévenir le client par e-mail »
3. Mettre à jour
4. Lire les e-mails du client

**Résultat attendu**

Le statut devient « Livrée » et aucun nouvel e-mail n'est envoyé au client.

### ADM-08 – Créer un produit

`P2` · Passant · UI · Modifie les données : Oui · **Corrigé**

**Préconditions** : Connecté avec le compte admin

**Données de test** : Nom : « Lampe test » suivi d'un code unique (généré avec Faker)  
Marque : Lumen  
Sous-rayon : Maison & déco > Luminaires  
Prix : 42  
Stock : 5  
Accroche : Produit de test

**Étapes**

1. Ouvrir « Produits » puis « Nouveau produit »
2. Remplir le formulaire en décochant « En ligne »
3. Enregistrer
4. Rechercher le produit dans la liste du back-office
5. Rechercher le produit dans la boutique

**Résultat attendu**

Le message « Produit créé. » s'affiche.  
Le produit est dans la liste du back-office avec le prix 42,00 €, le stock 5 et « En ligne : Non ».  
La boutique ne le trouve pas : « Aucun produit ne correspond » s'affiche.

> **Remarque** : Le produit est créé hors ligne. En ligne, il ferait passer le catalogue à 140 produits et Luminaires à 6, et NAV-03, NAV-05, NAV-16 et API-02 échoueraient. La mise en ligne d'un produit est vérifiée avec ADM-11 et ADM-12. Le site ne permet pas de supprimer un produit : chaque lancement en laisse un, hors ligne.

### ADM-09 – Créer un produit avec un formulaire vide

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Ouvrir « Nouveau produit »
2. Enregistrer sans rien remplir

**Résultat attendu**

Les messages « Nom obligatoire. », « Marque obligatoire. », « Choisissez un sous-rayon. », « Prix invalide. », « Stock invalide (nombre entier). » et « Accroche obligatoire. » s'affichent.

### ADM-10 – Prix barré inférieur au prix

`P3` · Non passant · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte admin

**Données de test** : Prix : 59  
Prix barré : 50

**Étapes**

1. Modifier un produit à 59 € avec un prix barré de 50
2. Enregistrer

**Résultat attendu**

Le message « Le prix barré doit être supérieur au prix. » s'affiche.

### ADM-11 – Mettre un produit en rupture de stock

`P2` · Passant · UI · Modifie les données : Oui · **Corrigé**

**Préconditions** : Connecté avec le compte admin

**Données de test** : Produit : Produit réservé aux tests (hors ligne par défaut)  
Stock : 5 puis 0

**Étapes**

1. Mettre « Produit réservé aux tests » en ligne avec un stock de 5
2. Ouvrir sa fiche dans la boutique
3. Modifier le produit avec un stock de 0 et enregistrer
4. Ouvrir de nouveau sa fiche dans la boutique

**Résultat attendu**

Avec un stock de 5, la fiche affiche « En stock » et le bouton « Ajouter au panier ».  
Le message « Produit enregistré. » s'affiche.  
Avec un stock de 0, la fiche affiche « Rupture de stock » et le bouton « Indisponible ».

> **Remarque** : Produit changé (Sérum vitamine C → Produit réservé aux tests) : le sérum est utilisé par les tests de la page d'accueil. Le produit est remis hors ligne à la fin. Ce cas est lancé après tous les autres, car la boutique passe à 140 produits quand il est en ligne.

### ADM-12 – Retirer un produit de la boutique

`P2` · Passant · UI · Modifie les données : Oui · **Corrigé**

**Préconditions** : Connecté avec le compte admin

**Données de test** : Produit : Produit réservé aux tests (hors ligne par défaut)

**Étapes**

1. Mettre « Produit réservé aux tests » en ligne
2. Le rechercher dans la boutique
3. Dans l'admin, cliquer sur « Retirer de la boutique » et accepter
4. Le rechercher de nouveau dans la boutique
5. Ouvrir son ancienne adresse

**Résultat attendu**

Le message « Produit retiré de la boutique (désactivé). » s'affiche.  
La recherche trouve le produit avant le retrait, mais plus après, et son ancienne adresse affiche la page d'erreur 404.

> **Remarque** : Produit changé (Sac cabas en toile → Produit réservé aux tests) : le sac est utilisé par les promotions de la page d'accueil. Ce cas est lancé après tous les autres, comme ADM-11.

### ADM-13 – Bloquer puis débloquer un client

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Un nouveau client a créé son compte (généré avec Faker), puis connexion avec le compte admin

**Données de test** : –

**Étapes**

1. Ouvrir « Clients »
2. Cliquer sur « Bloquer » sur la ligne du client
3. Essayer de se connecter avec ce client
4. Cliquer sur « Débloquer »

**Résultat attendu**

Le message « Statut du compte modifié. » s'affiche et le client apparaît « Bloqué ».  
Sa connexion est refusée avec « Ce compte est bloqué. Contactez le service client. »  
Après le déblocage, il peut se connecter.

### ADM-14 – L'administrateur ne peut pas se bloquer lui-même

`P3` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Ouvrir « Clients »
2. Regarder la ligne de Sophie Bernard

**Résultat attendu**

Cette ligne n'a pas de bouton « Bloquer ».

### ADM-15 – Consulter et vider la boîte des e-mails

`P3` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Créer un compte pour générer un e-mail
2. Ouvrir « E-mails envoyés » dans l'admin
3. Cliquer sur le premier e-mail
4. Cliquer sur « Vider la boîte » et accepter

**Résultat attendu**

L'e-mail « Bienvenue chez Rayon » est en tête de liste et son aperçu s'affiche.  
Après le vidage, le texte « Aucun e-mail pour le moment. » s'affiche.

### ADM-16 – Les messages de contact sont visibles

`P3` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Envoyer un message de contact
2. Ouvrir « Messages contact » dans l'admin

**Résultat attendu**

Le message apparaît avec son sujet, le nom, l'e-mail et le texte saisis.

### ADM-17 – Remettre les données à zéro depuis l'admin

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Connecté avec le compte admin

**Données de test** : –

**Étapes**

1. Ouvrir le tableau de bord de l'admin
2. Cliquer sur « Remettre à zéro » et accepter la confirmation

**Résultat attendu**

La page de connexion affiche « Données remises à zéro : 139 produits, 4 comptes, 5 commandes. Reconnectez-vous. »

### ADM-18 – Annuler une commande depuis l'admin remet le stock et prévient le client

`P2` · Passant · UI + API · Modifie les données : Oui · **Nouveau**

**Préconditions** : Un nouveau client (généré avec Faker) a commandé 1 « Hamac double coton », puis connexion avec le compte admin

**Données de test** : Produit : Hamac double coton (59 €)

**Étapes**

1. Lire le stock du « Hamac double coton » avec /api/products.php?id=139
2. Ouvrir la commande du client dans Commandes
3. Choisir « Annulée » en laissant cochée « Prévenir le client par e-mail »
4. Cliquer sur « Mettre à jour »
5. Relire le stock et les e-mails du client de type statut_commande

**Résultat attendu**

Le message « Statut mis à jour : Annulée. » s'affiche.  
Le stock du hamac augmente de 1.  
Un e-mail de sujet « Votre commande RY-... est annulée » est envoyé au client.

> **Remarque** : Commande changée (RY-2026-0003 → commande d'un nouveau client) : RY-2026-0003 doit rester « En préparation » pour CPT-01 et CPT-02, et la glacière sert à d'autres tests.

### ADM-19 – Un produit retiré disparaît du panier d'un client

`P3` · Limite · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Deux navigateurs : un visiteur et le compte admin

**Données de test** : Produit : Ceinture cuir tressé

**Étapes**

1. Navigateur 1 : ajouter « Ceinture cuir tressé » au panier
2. Navigateur 2 (admin) : retirer la ceinture de la boutique
3. Navigateur 1 : recharger le panier

**Résultat attendu**

Le panier ne contient plus la ceinture : le produit retiré ne peut plus être commandé.

### ADM-20 – Réactiver une commande annulée retire le produit du stock

`P2` · Passant · UI + API · Modifie les données : Oui · **Nouveau**

**Préconditions** : Un nouveau client a commandé 1 « Plaid en laine Alpage »

**Données de test** : Produit : Plaid en laine Alpage

**Étapes**

1. Lire le stock du plaid avec /api/products.php?id=37
2. Se connecter avec le compte admin et ouvrir la commande
3. Choisir « Annulée », cliquer sur « Mettre à jour » et relire le stock
4. Choisir « En préparation », cliquer sur « Mettre à jour » et relire le stock

**Résultat attendu**

Après l'annulation, le stock augmente de 1.  
Après le retour à « En préparation », le stock redescend de 1.

> **Remarque** : Anomalie corrigée le 28/12/2026 : le stock n'était pas retiré quand l'admin réactivait une commande annulée.

### ADM-21 – Activer puis désactiver le décor de Noël

`P2` · Passant · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Connecté avec le compte admin

**Données de test** : Thèmes : Noël puis Aucun

**Étapes**

1. Ouvrir « Thème du site », choisir « Noël » et enregistrer
2. Ouvrir l'accueil dans une autre fenêtre, sans être connecté
3. Dans l'admin, choisir « Aucun » et enregistrer
4. Recharger l'accueil du visiteur

**Résultat attendu**

Le message « Thème enregistré. » s'affiche après chaque choix.  
Avec « Noël », le visiteur voit la guirlande sous l'en-tête. Avec « Aucun », elle n'est plus affichée.

> **Remarque** : Ce cas est lancé après tous les autres, comme ADM-11 et ADM-12, car le décor change pour tous les visiteurs. À la fin, remettre le thème sur « Automatique ».

---

### ADM-22 – Choisir le thème Saint-Valentin puis Pâques

`P2` · Passant · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Connecté avec le compte admin

**Données de test** : Thèmes : Saint-Valentin puis Pâques

**Étapes**

1. Ouvrir « Thème du site », choisir « Saint-Valentin » et enregistrer
2. Ouvrir l'accueil dans une autre fenêtre, sans être connecté
3. Dans l'admin, choisir « Pâques » et enregistrer
4. Recharger l'accueil du visiteur

**Résultat attendu**

Le message « Thème enregistré. » s'affiche après chaque choix, même en dehors des dates du thème.  
Avec « Saint-Valentin », le visiteur voit la guirlande de cœurs sous l'en-tête. Avec « Pâques », il voit la guirlande de fanions. La guirlande de Noël n'est pas affichée.

> **Remarque** : Ce cas est lancé après tous les autres, comme ADM-21. À la fin, remettre le thème sur « Automatique ».

---

### ADM-23 – Choisir le thème Été, Rentrée puis Halloween

`P2` · Passant · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Connecté avec le compte admin

**Données de test** : Thèmes : Été, Rentrée puis Halloween

**Étapes**

1. Ouvrir « Thème du site », choisir « Été » et enregistrer
2. Ouvrir l'accueil dans une autre fenêtre, sans être connecté
3. Dans l'admin, choisir « Rentrée » et enregistrer
4. Recharger l'accueil du visiteur
5. Dans l'admin, choisir « Halloween » et enregistrer
6. Recharger l'accueil du visiteur

**Résultat attendu**

Le message « Thème enregistré. » s'affiche après chaque choix, même en dehors des dates du thème.  
Avec « Été », le visiteur voit la guirlande de lampions sous l'en-tête. Avec « Rentrée », il voit la guirlande de lettres et de chiffres. Avec « Halloween », il voit la guirlande de citrouilles. La guirlande de Noël n'est pas affichée.

> **Remarque** : Ce cas est lancé après tous les autres, comme ADM-21 et ADM-22. À la fin, remettre le thème sur « Automatique ».

---

## API – API REST

### API-01 – Index de l'API

`P3` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/index.php

**Résultat attendu**

Code 200, réponse JSON dont le champ name vaut « API Rayon » et qui liste les adresses disponibles.

### API-02 – Liste des produits paginée

`P1` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/products.php

**Résultat attendu**

Code 200.  
total = 139, perPage = 12, pages = 12, page = 1.  
items contient 12 produits, chacun avec id, name, price, stock.

### API-03 – Produits d'un sous-rayon

`P2` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/products.php?category=audio

**Résultat attendu**

Code 200 et total = 6.

### API-04 – Détail d'un produit

`P2` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/products.php?id=1

**Résultat attendu**

Code 200.  
name = « Smartphone Nexo 15 », sku = « RY-10007 ».  
Les champs description, specs et reviews sont présents.

### API-05 – Produit inexistant

`P2` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/products.php?id=9999

**Résultat attendu**

Code 404 et error = « Produit introuvable. »

### API-06 – Catégorie inexistante

`P3` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/products.php?category=inconnue

**Résultat attendu**

Code 404 et error = « Catégorie inconnue. »

### API-07 – Filtres et tri des produits

`P3` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/products.php?sort=prix-asc
2. GET /api/products.php?inStock=1
3. GET /api/products.php?promo=1

**Résultat attendu**

prix-asc : les prix des items sont croissants.  
inStock=1 : tous les items ont stock > 0.  
promo=1 : tous les items ont oldPrice supérieur à price.

### API-08 – Liste des catégories

`P3` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/categories.php

**Résultat attendu**

Code 200, 8 rayons ; le total des children vaut 27.

### API-09 – Suggestions de recherche

`P3` · Limite · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/search.php?q=c
2. GET /api/search.php?q=casque

**Résultat attendu**

q=c : total = 0 et results est vide.  
q=casque : total = 2 et results contient 2 éléments.

### API-10 – Connexion réussie par l'API

`P1` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. POST /api/login.php avec les identifiants du client
2. GET /api/me.php

**Résultat attendu**

Login : code 200 et user.email = « client@rayon.test ».  
me : code 200 et user.firstName = « Alex ».

### API-11 – Connexion refusée par l'API

`P1` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : client@rayon.test / Faux2026!

**Étapes**

1. POST /api/login.php avec un mauvais mot de passe

**Résultat attendu**

Code 401 et error = « E-mail ou mot de passe incorrect. »

### API-12 – Connexion d'un compte bloqué par l'API

`P2` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : bloque@rayon.test / Rayon2026!

**Étapes**

1. POST /api/login.php avec le compte bloqué

**Résultat attendu**

Code 403 et error = « Ce compte est bloqué. Contactez le service client. »

### API-13 – Utilisateur courant sans connexion

`P2` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/me.php sans être connecté

**Résultat attendu**

Code 401 et error = « Authentification requise. »

### API-14 – Création de compte par l'API

`P1` · Passant · API · Modifie les données : Oui

**Préconditions** : Préconditions communes

**Données de test** : Client généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. POST /api/register.php avec un nouveau client
2. Renvoyer la même requête
3. POST /api/register.php avec un autre e-mail et le mot de passe « abc »

**Résultat attendu**

1re requête : code 201 et user.email égal à l'e-mail envoyé.  
2e requête : code 409.  
3e requête : code 422 et fields.password présent.

### API-15 – Panier vide

`P2` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/cart.php dans un nouveau contexte

**Résultat attendu**

Code 200, count = 0, items vide, total = 0.

### API-16 – Ajouter au panier par l'API

`P1` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : {"productId": 30, "quantity": 2}

**Étapes**

1. POST /api/cart.php avec productId 30 (Lampe de bureau Arco LED) et quantity 2

**Résultat attendu**

Code 201.  
cart.count = 2, cart.subtotal = 118, cart.shipping = 0, cart.total = 118.

### API-17 – Ajout sans les options obligatoires

`P2` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : {"productId": 3, "quantity": 1}

**Étapes**

1. POST /api/cart.php avec productId 3 (Smartphone Orbe A54) sans options

**Résultat attendu**

Code 422 et error = « Veuillez choisir : stockage. »

### API-18 – Ajout d'un produit en rupture

`P2` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : {"productId": 5, "quantity": 1, "options": {"Stockage": "128 Go", "Couleur": "Noir"}}

**Étapes**

1. POST /api/cart.php avec productId 5 (Smartphone Kairo Lite)

**Résultat attendu**

Code 422 et error = « Ce produit est en rupture de stock. »

### API-19 – Ajout d'un produit inexistant

`P3` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : {"productId": 9999, "quantity": 1}

**Étapes**

1. POST /api/cart.php avec productId 9999

**Résultat attendu**

Code 404 et error = « Ce produit n'existe pas. »

### API-20 – Ajout d'une quantité nulle

`P3` · Limite · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : {"productId": 30, "quantity": 0}

**Étapes**

1. POST /api/cart.php avec quantity 0

**Résultat attendu**

Code 422 et error = « La quantité doit être au moins de 1. »

### API-21 – Modifier une quantité au-delà du stock

`P2` · Limite · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. POST /api/cart.php avec productId 51 (Balance de cuisine Précis, 2 en stock) et quantity 1
2. PATCH /api/cart.php avec la clé reçue et quantity 5

**Résultat attendu**

PATCH : code 422 et error = « Stock insuffisant : quantité ramenée à 2. »  
cart.count = 2.

### API-22 – Retirer une ligne et vider le panier

`P3` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. Ajouter 2 produits
2. DELETE /api/cart.php?key= avec la clé du premier
3. DELETE /api/cart.php?key=inexistante
4. DELETE /api/cart.php sans clé

**Résultat attendu**

1re suppression : code 200 et il reste 1 ligne.  
Clé inexistante : code 404.  
Sans clé : code 200 et count = 0.

### API-23 – Code promo par l'API

`P2` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. POST /api/coupon.php avec un panier vide
2. Ajouter 2 lampes puis POST /api/coupon.php avec BIENVENUE10
3. POST /api/coupon.php avec NOEL2025

**Résultat attendu**

Panier vide : code 422 et error = « Votre panier est vide. »  
BIENVENUE10 : code 200, cart.coupon = « BIENVENUE10 », cart.discount = 11.8.  
NOEL2025 : code 422 et error = « Ce code promo a expiré. »

### API-24 – Commandes du client par l'API

`P2` · Passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/orders.php sans connexion
2. Se connecter en client puis GET /api/orders.php
3. GET /api/orders.php?ref=RY-2026-0004

**Résultat attendu**

Sans connexion : code 401.  
Connecté : code 200 et 3 commandes.  
RY-2026-0004, qui appartient à Marie : code 404.

### API-25 – Favoris par l'API

`P3` · Passant · API · Modifie les données : Oui

**Préconditions** : Préconditions communes

**Données de test** : {"productId": 35}

**Étapes**

1. POST /api/wishlist.php sans connexion
2. Se connecter en client puis POST /api/wishlist.php avec productId 35 deux fois

**Résultat attendu**

Sans connexion : code 401.  
1er envoi : inWishlist = true ; 2e envoi : inWishlist = false.

### API-26 – Newsletter par l'API

`P3` · Passant · API · Modifie les données : Oui

**Préconditions** : Préconditions communes

**Données de test** : E-mail Faker en @rayon.test

**Étapes**

1. POST /api/newsletter.php avec une nouvelle adresse
2. Renvoyer la même adresse
3. POST avec « alex »

**Résultat attendu**

Codes 201, puis 409, puis 422.

### API-27 – Remise à zéro protégée par le jeton

`P1` · Sécurité · API · Modifie les données : Oui

**Préconditions** : Préconditions communes

**Données de test** : En-tête X-Test-Token avec le jeton de config.php

**Étapes**

1. POST /api/reset.php sans en-tête
2. POST /api/reset.php avec le jeton

**Résultat attendu**

Sans jeton : code 403 et error = « Jeton de test invalide (en-tête X-Test-Token). »  
Avec le jeton : code 200, products = 139, users = 4, orders = 5.

### API-28 – Lecture des e-mails de test

`P2` · Passant · API · Modifie les données : Oui

**Préconditions** : Préconditions communes

**Données de test** : En-tête X-Test-Token avec le jeton de config.php

**Étapes**

1. GET /api/mails.php sans jeton
2. Créer un compte puis GET /api/mails.php?to=e-mail&type=bienvenue avec le jeton

**Résultat attendu**

Sans jeton : code 403.  
Avec le jeton : 1 e-mail avec subject, text et links.

### API-29 – Méthode HTTP non autorisée

`P3` · Non passant · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. GET /api/login.php

**Résultat attendu**

Code 405, en-tête Allow = POST et error = « Méthode non autorisée. Méthodes acceptées : POST. »

### API-30 – Un panier rempli par l'API est visible dans le site

`P2` · Passant · UI + API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : –

**Étapes**

1. Avec la requête du contexte du navigateur (mêmes cookies), POST /api/cart.php avec productId 30 et quantity 1
2. Ouvrir la page du panier

**Résultat attendu**

Le panier affiche la ligne « Lampe de bureau Arco LED » et l'icône du panier affiche 1.

### API-31 – Déconnexion par l'API

`P2` · Passant · API · Modifie les données : Non · **Nouveau**

**Préconditions** : Préconditions communes

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. POST /api/login.php avec les identifiants du client
2. POST /api/logout.php
3. GET /api/me.php

**Résultat attendu**

Logout : code 200.  
me : code 401 et error = « Authentification requise. »

### API-32 – Détail d'une commande par l'API

`P3` · Passant · API · Modifie les données : Non · **Nouveau**

**Préconditions** : Préconditions communes

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. POST /api/login.php avec les identifiants du client
2. GET /api/orders.php?ref=RY-2026-0001

**Résultat attendu**

Code 200.  
reference = « RY-2026-0001 », status = « livree », total = 647.  
items contient 2 lignes : Smartphone Orbe A54 (quantity 1) et Enceinte connectée Pulse Home (quantity 2).

### API-33 – Création de compte par l'API avec un domaine qui ne reçoit pas d'e-mails

`P3` · Non passant · API · Modifie les données : Non · **Nouveau**

**Préconditions** : –

**Données de test** : E-mail : alex@gmail.fr (le domaine existe mais refuse tous les e-mails)

**Étapes**

1. POST /api/register.php avec « alex@gmail.fr »

**Résultat attendu**

Code 422 et fields.email = « Adresse e-mail invalide. »

---

## SEC – Sécurité

### SEC-01 – Les pages réservées exigent une connexion

`P1` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Sans être connecté, ouvrir successivement compte.php, commande.php, confirmation.php?ref=RY-2026-0001 et admin/

**Résultat attendu**

Chaque adresse affiche la page de connexion.

### SEC-02 – Un client ne voit pas les commandes d'un autre client

`P1` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Connecté avec le compte client

**Données de test** : RY-2026-0004 appartient à Marie

**Étapes**

1. Ouvrir compte.php?section=commande&ref=RY-2026-0004
2. Ouvrir confirmation.php?ref=RY-2026-0004

**Résultat attendu**

La première adresse affiche « Commande introuvable ».  
La seconde affiche la page d'erreur 404.

### SEC-03 – Pas d'exécution de script dans la recherche

`P2` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : <script>alert(1)</script>

**Étapes**

1. Rechercher le texte de données
2. Écouter l'apparition d'une boîte de dialogue

**Résultat attendu**

Aucune boîte de dialogue ne s'ouvre ; le titre affiche le texte saisi tel quel.

### SEC-04 – Injection SQL dans la recherche

`P2` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : ' OR 1=1 --

**Étapes**

1. Rechercher le texte de données

**Résultat attendu**

La page « Résultats pour… » s'affiche normalement avec « 0 produit », sans message d'erreur technique.

### SEC-05 – Redirection vers un site externe bloquée

`P2` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. Ouvrir connexion.php?redirect=https://exemple.com
2. Se connecter avec le compte client

**Résultat attendu**

Après la connexion, la page Mon compte du site s'affiche ; le navigateur ne quitte pas le site.

### SEC-06 – Formulaire envoyé sans jeton de sécurité

`P3` · Sécurité · UI + API · Modifie les données : Non

**Préconditions** : Visiteur non connecté, panier contenant un produit

**Données de test** : –

**Étapes**

1. Avec la requête du contexte du navigateur, envoyer un POST vers panier.php avec action=clear sans le champ _token
2. Lire la page renvoyée après la redirection
3. Ouvrir le panier

**Résultat attendu**

La page renvoyée contient le message « Votre session a expiré. Merci de recommencer. »  
Le panier contient toujours le produit.

### SEC-07 – Le prix envoyé par le client est ignoré

`P3` · Sécurité · API · Modifie les données : Non

**Préconditions** : Préconditions communes

**Données de test** : {"productId": 30, "quantity": 1, "price": 1}

**Étapes**

1. POST /api/cart.php avec productId 30, quantity 1 et un champ price à 1

**Résultat attendu**

cart.subtotal = 59 : le prix réel du produit est utilisé.

### SEC-08 – Le cookie de session est protégé

`P3` · Sécurité · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. Se connecter
2. Lire les propriétés du cookie rayon_session

**Résultat attendu**

Le cookie a l'attribut HttpOnly et SameSite = Lax.

### SEC-09 – Un client bloqué pendant sa session est déconnecté

`P3` · Sécurité · UI · Modifie les données : Oui

**Préconditions** : Un compte créé par le test, visiteur non connecté

**Données de test** : Compte généré avec Faker (fakerFR), e-mail unique en @rayon.test

**Étapes**

1. Se connecter avec ce client dans un premier navigateur
2. Bloquer ce client depuis l'admin dans un second navigateur
3. Recharger la page du client

**Résultat attendu**

Le client a le statut « Bloqué » dans l'admin.  
L'en-tête du client affiche à nouveau « Se connecter ».

> **Remarque** : On utilise un nouveau compte et pas celui de Marie, car d'autres tests se servent de Marie au même moment.

### SEC-10 – Connexion bloquée après 10 échecs

`P1` · Sécurité · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Un compte créé par le test, visiteur non connecté

**Données de test** : Compte généré avec Faker (fakerFR), e-mail unique en @rayon.test  
Mauvais mot de passe : Faux2026!

**Étapes**

1. Essayer 10 fois de se connecter avec un mauvais mot de passe
2. Essayer avec le bon mot de passe
3. Se connecter avec un autre compte (client@rayon.test)

**Résultat attendu**

Les 10 premiers essais affichent « E-mail ou mot de passe incorrect. »  
Ensuite, même le bon mot de passe est refusé : « Trop de tentatives. Réessayez dans 15 minutes. »  
L'autre compte peut se connecter normalement.

> **Remarque** : Ne pas utiliser client@rayon.test pour les 10 essais : il serait bloqué 15 minutes. Une seule fois par lancement (Chromium), car le site bloque aussi une adresse IP après 50 échecs. Le déblocage au bout de 15 minutes n'est pas automatisé (trop long à attendre).

### SEC-11 – Changer son mot de passe déconnecte les autres appareils

`P2` · Sécurité · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Un compte créé par le test, connecté dans deux navigateurs (ou deux fenêtres séparées)

**Données de test** : Compte généré avec Faker (fakerFR), e-mail unique en @rayon.test  
Nouveau mot de passe : Rayon2027!

**Étapes**

1. Dans le premier navigateur, changer le mot de passe
2. Dans le deuxième navigateur, ouvrir « Mon compte »
3. Dans le premier navigateur, ouvrir « Mon compte »
4. Dans le deuxième navigateur, se reconnecter avec le nouveau mot de passe

**Résultat attendu**

Le message « Votre mot de passe a été modifié. » s'affiche.  
Le deuxième navigateur est déconnecté : la page de connexion s'affiche avec « Connectez-vous pour accéder à cette page. » Le premier reste connecté.  
La reconnexion avec le nouveau mot de passe réussit.

### SEC-12 – Un client ne peut pas modifier ou supprimer l'adresse d'un autre client

`P1` · Sécurité · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Un nouveau client créé par le test avec une adresse « Domicile », puis connecté avec le compte client

**Données de test** : Compte et adresse générés avec Faker (fakerFR), e-mail unique en @rayon.test  
Numéro de l'adresse du nouveau client, noté pendant la préparation

**Étapes**

1. Ouvrir compte.php?section=adresse-form&id= avec le numéro de l'adresse du nouveau client
2. Envoyer directement une demande de modification de cette adresse (ville « Pirate »)
3. Envoyer directement une demande de suppression de cette adresse
4. Se reconnecter avec le nouveau client et ouvrir « Mes adresses »

**Résultat attendu**

Le formulaire « Nouvelle adresse » s'affiche vide : on ne voit pas l'adresse de l'autre client.  
L'adresse « Domicile » est toujours là et n'a pas changé.

> **Remarque** : Le site répond « Adresse supprimée. » même quand il n'a rien supprimé, il faut donc bien vérifier avec le compte du propriétaire.

### SEC-13 – Un script dans un message de contact n'est pas exécuté

`P1` · Sécurité · UI · Modifie les données : Oui · **Nouveau**

**Préconditions** : Visiteur non connecté

**Données de test** : Nom et message qui commencent par `<script>alert(1)</script>`  
E-mail unique en @rayon.test

**Étapes**

1. Envoyer un message de contact avec le script dans le nom et dans le message
2. Se connecter avec le compte admin
3. Ouvrir « Messages contact »

**Résultat attendu**

Le nom et le message s'affichent tels quels, avec le texte `<script>alert(1)</script>`.

> **Remarque** : Une seule fois par lancement (Chromium), car le message reste dans le back-office. Le même cas avec un avis n'est pas automatisé : l'avis serait visible par tous les visiteurs et ne peut pas être supprimé depuis le back-office.

---

## RES – Responsive et accessibilité

### RES-01 – Mise en page mobile de l'accueil

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Affichage mobile 390 × 844

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil en affichage mobile

**Résultat attendu**

Le bouton « Ouvrir le menu » est visible, la barre des rayons est masquée et la barre de recherche occupe toute la largeur.

### RES-02 – Menu mobile

`P2` · Passant · UI · Modifie les données : Non

**Préconditions** : Affichage mobile 390 × 844

**Données de test** : –

**Étapes**

1. Cliquer sur « Ouvrir le menu »
2. Déplier « Mode »
3. Cliquer sur « Chaussures »
4. Rouvrir le menu et appuyer sur Échap

**Résultat attendu**

Le menu liste les 8 rayons et Promos ; Mode se déplie et affiche ses sous-rayons.  
Le clic ouvre la page Chaussures.  
Échap ferme le menu.

### RES-03 – Filtres sur mobile

`P3` · Passant · UI · Modifie les données : Non

**Préconditions** : Affichage mobile 390 × 844

**Données de test** : –

**Étapes**

1. Ouvrir le rayon High-tech
2. Cliquer sur le bouton « Filtres »
3. Cliquer sur « Fermer les filtres »

**Résultat attendu**

Le panneau des filtres s'ouvre sur le côté puis se ferme.

### RES-04 – Achat complet sur mobile

`P2` · Passant · UI · Modifie les données : Oui

**Préconditions** : Affichage mobile 390 × 844, connecté avec un compte créé par le test

**Données de test** : Compte et adresse générés avec Faker (fakerFR)  
Carte : 4242 4242 4242 4242  
Expiration : date future (Faker)  
CVC : 3 chiffres

**Étapes**

1. Ajouter « Lampe de bureau Arco LED » au panier
2. Ouvrir le panier et passer la commande
3. Remplir l'adresse, choisir la livraison standard et payer avec la carte acceptée

**Résultat attendu**

La page « Merci {prénom}, votre commande est confirmée. » s'affiche avec une référence.

> **Remarque** : On utilise un nouveau compte et pas celui d'Alex, pour ne pas ajouter de commande à son historique. Lancé sur Chromium uniquement, car chaque commande baisse le stock de la lampe.

### RES-05 – Lien d'évitement

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil
2. Appuyer une fois sur Tab
3. Appuyer sur Entrée

**Résultat attendu**

Le lien « Aller au contenu » apparaît au premier Tab ; Entrée amène au contenu principal, sous l'en-tête.

### RES-06 – Onglets de la fiche produit au clavier

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir une fiche produit
2. Cliquer sur l'onglet « Description »
3. Appuyer sur Flèche droite

**Résultat attendu**

L'onglet « Caractéristiques » est sélectionné et son contenu est affiché.

### RES-07 – Connexion entièrement au clavier

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : client@rayon.test / Rayon2026!

**Étapes**

1. Ouvrir « Se connecter »
2. Atteindre le champ e-mail avec Tab et le remplir
3. Passer au mot de passe avec Tab et le remplir
4. Appuyer sur Entrée

**Résultat attendu**

La connexion réussit sans utiliser la souris.

### RES-08 – Analyse d'accessibilité automatique

`P3` · Ergonomie · UI · Modifie les données : Non

**Préconditions** : Visiteur non connecté

**Données de test** : –

**Étapes**

1. Ouvrir l'accueil, une page rayon, une fiche produit et la page de connexion
2. Lancer une analyse avec @axe-core/playwright sur chaque page

**Résultat attendu**

Aucune violation de niveau « critical » n'est remontée.

