# Plan de test - Page d'accueil Rayon

## Application Overview

Plan de test de la page d'accueil (/) de la boutique en ligne Rayon. Périmètre : bandeau d'annonces, en-tête (logo, recherche, Mon espace), menu principal et sous-menus, hero, tuiles d'accès rapide, sections produits (La sélection du moment, Les plus fortes baisses, Nouveautés, Les mieux notés), bandeau code promo, engagements et pied de page. Pour les liens qui quittent l'accueil, on vérifie seulement l'URL et le titre principal (h1) de la page cible. Hors périmètre : création de compte, commande, inscription réelle à la newsletter, application du code BIENVENUE10. Les cas déjà couverts dans CAS-DE-TEST.md par les modules COO (cookies), REC (recherche), PAN (panier), CPT (favoris), CTC (newsletter) et RES (responsive et accessibilité) ne sont pas repris ici. Hypothèse de départ : navigateur neuf, sans session, cookies acceptés par le seed (sauf le cas 1.6 qui part d'un contexte vierge sans passer par le seed). Priorités (mêmes règles que CAS-DE-TEST.md) : P1 = critique (bloque un achat, la connexion ou la sécurité), P2 = important, P3 = secondaire. Total : 54 scénarios (3 P1, 18 P2, 33 P3).

**Avancement :** 21 / 54 cas automatisés (P1 : 3/3, P2 : 18/18, P3 : 0/33) dans `tests/home.spec.ts`

## Test Scenarios

### 1. 1. Chargement de la page et bandeau cookies

**Seed:** `tests/seed.spec.ts`

#### 1.1. 1.1 Chargement de l'accueil (P1) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Ouvrir la page / ✅
    - expect: ✅ Le titre de l'onglet est « Rayon : la boutique en ligne pour toute la maison »
    - expect: ✅ Un seul h1 visible : « Tout ce qu'il faut, rayon par rayon. »
    - expect: ✅ Texte « 139 produits choisis dans huit rayons, de la cuisine au jardin. Livrés chez vous en 3 jours, ou demain en express. »
    - expect: ✅ Les boutons « Voir les promos » et « Les nouveautés » sont visibles
    - expect: ⬜ Aucune erreur dans la console et aucune image cassée (non automatisé)

#### 1.6. 1.6 Bandeau cookies sans choix : touche Échap et rechargement (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Ouvrir / en contexte vierge, attendre le bandeau puis appuyer sur Échap
    - expect: Observation : le bandeau reste affiché (Échap ne le ferme pas)
  2. Recharger la page sans faire de choix
    - expect: Le bandeau est de nouveau affiché tant qu'aucun choix n'est fait

### 2. 2. Bandeau d'annonces (topbar)

**Seed:** `tests/seed.spec.ts`

#### 2.1. 2.1 Messages du bandeau d'annonces (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Ouvrir l'accueil et lire le bandeau tout en haut
    - expect: Les messages « Livraison offerte dès 50 € d'achat » et « Retours gratuits sous 30 jours » sont présents
    - expect: Le bandeau contient les liens Aide, Suivre ma commande et Contact

#### 2.2. 2.2 Liens Aide et Contact du bandeau (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Aide » dans le bandeau
    - expect: URL /page.php?p=aide et h1 « Questions fréquentes »
  2. Revenir à l'accueil puis cliquer sur « Contact »
    - expect: URL /contact.php et h1 « Nous contacter »

#### 2.3. 2.3 Lien « Suivre ma commande » pour un visiteur non connecté (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Suivre ma commande » dans le bandeau sans être connecté ✅
    - expect: ✅ Le message « Connectez-vous pour accéder à cette page. » s'affiche (renvoi vers la connexion)
    - expect: ✅ Le h1 de la page est « Se connecter »

### 3. 3. En-tête : logo, recherche, Mon espace

**Seed:** `tests/seed.spec.ts`

#### 3.1. 3.1 Le logo ramène à l'accueil (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Aller sur /panier.php puis cliquer sur le logo « rayon. » ✅
    - expect: ✅ Le h1 « Tout ce qu'il faut, rayon par rayon. » est affiché

#### 3.4. 3.4 Recherche avec un champ vide (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Lancer la recherche » sans rien saisir
    - expect: URL /recherche.php?q= et h1 « Tout le catalogue » (observé), aucune erreur

#### 3.7. 3.7 Lien « Se connecter » (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Se connecter » dans l'en-tête ✅
    - expect: ✅ h1 « Se connecter », sans le message « Connectez-vous pour accéder à cette page. »

#### 3.8. 3.8 Lien « Mes favoris » pour un visiteur non connecté (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur l'icône « Mes favoris » sans être connecté ✅
    - expect: ✅ Le message « Connectez-vous pour accéder à cette page. » s'affiche (renvoi vers la connexion)
    - expect: ✅ Le h1 est « Se connecter »

### 4. 4. Menu principal et sous-menus

**Seed:** `tests/seed.spec.ts`

#### 4.1. 4.1 Les 9 entrées du menu principal sont présentes (P1) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Observer la barre de navigation « Rayons » sur un écran 1280 px ✅
    - expect: ✅ Les entrées High-tech, Maison & déco, Cuisine, Mode, Sport & outdoor, Beauté & bien-être, Jeux & loisirs, Jardin & bricolage et Promos sont visibles dans cet ordre

#### 4.2. 4.2 Clic sur High-tech dans le menu (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « High-tech » dans le menu principal ✅
    - expect: ✅ h1 « High-tech »

#### 4.3. 4.3 Clic sur les 7 autres rayons du menu (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Pour chaque rayon (Maison & déco, Cuisine, Mode, Sport & outdoor, Beauté & bien-être, Jeux & loisirs, Jardin & bricolage), revenir à l'accueil puis cliquer sur l'entrée
    - expect: Maison & déco -> c=maison, Cuisine -> c=cuisine, Mode -> c=mode, Sport & outdoor -> c=sport, Beauté & bien-être -> c=beaute, Jeux & loisirs -> c=loisirs, Jardin & bricolage -> c=jardin
    - expect: Le h1 de chaque page correspond au nom du rayon

#### 4.4. 4.4 Clic sur Promos (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Promos » dans le menu principal
    - expect: URL /recherche.php?promo=1 et h1 « Promotions »

#### 4.5. 4.5 Survol de High-tech : sous-menu (P1) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Survoler « High-tech » avec la souris ✅
    - expect: ✅ Un sous-menu s'affiche avec Smartphones, Ordinateurs, Audio, Photo & vidéo et « Tout le rayon high-tech »

#### 4.6. 4.6 Survol des autres rayons : contenu des sous-menus (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Survoler chaque rayon l'un après l'autre
    - expect: Maison & déco : Mobilier, Luminaires, Décoration
    - expect: Cuisine : Petit électroménager, Ustensiles, Arts de la table
    - expect: Mode : Vêtements homme, Vêtements femme, Chaussures, Sacs & accessoires
    - expect: Sport & outdoor : Fitness, Running, Camping, Vélo
    - expect: Beauté & bien-être : Soins, Parfums, Bien-être
    - expect: Jeux & loisirs : Jeux de société, Jouets, Livres
    - expect: Jardin & bricolage : Outillage, Jardinage, Extérieur
    - expect: Chaque sous-menu se termine par un lien « Tout le rayon ... »

#### 4.7. 4.7 Clic sur une sous-catégorie (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Survoler High-tech puis cliquer sur « Smartphones » ✅
    - expect: ✅ h1 « Smartphones »
  2. Revenir à l'accueil, survoler High-tech puis cliquer sur « Tout le rayon high-tech » ✅
    - expect: ✅ h1 « High-tech »

#### 4.8. 4.8 Fermeture des sous-menus et entrée Promos sans sous-menu (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Survoler « Promos »
    - expect: Aucun sous-menu ne s'affiche
  2. Survoler High-tech puis déplacer la souris hors du menu
    - expect: Le sous-menu se ferme et ne masque pas le contenu de la page

### 5. 5. Hero (boutons)

**Seed:** `tests/seed.spec.ts`

#### 5.2. 5.2 Bouton « Voir les promos » (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Voir les promos » ✅
    - expect: ✅ h1 « Promotions »

#### 5.3. 5.3 Bouton « Les nouveautés » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Les nouveautés »
    - expect: URL /recherche.php?tri=nouveautes et h1 « Nouveautés »

#### 5.4. 5.4 Cohérence du nombre de produits annoncé (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Additionner les compteurs des 8 tuiles d'accès rapide (23+17+16+20+20+13+15+15)
    - expect: Le total est égal aux 139 produits annoncés dans le hero

### 6. 6. Tuiles d'accès rapide

**Seed:** `tests/seed.spec.ts`

#### 6.1. 6.1 Affichage des 8 tuiles avec leur compteur (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Observer la navigation « Accès rapide » ✅
    - expect: ✅ 8 tuiles : 23 produits High-tech, 17 produits Maison & déco, 16 produits Cuisine, 20 produits Mode, 20 produits Sport & outdoor, 13 produits Beauté & bien-être, 15 produits Jeux & loisirs, 15 produits Jardin & bricolage
    - expect: ✅ Chaque tuile a une image/icône (les icônes sont des svg : le test vérifie 8 icônes au total dans « Accès rapide »)

#### 6.2. 6.2 Clic sur la tuile High-tech (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur la tuile « High-tech » ✅
    - expect: ✅ h1 « High-tech »

#### 6.3. 6.3 Clic sur les 7 autres tuiles (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer successivement sur chaque tuile (en revenant à l'accueil entre chaque)
    - expect: Chaque tuile mène au même rayon que l'entrée de même nom du menu principal (c=maison, cuisine, mode, sport, beaute, loisirs, jardin) avec le h1 correspondant

#### 6.4. 6.4 Le compteur d'une tuile correspond au rayon (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur la tuile « Cuisine » (16 produits) et compter les produits annoncés sur la page du rayon
    - expect: Le nombre de produits de la page rayon correspond au compteur de la tuile (16)

### 7. 7. Section « La sélection du moment »

**Seed:** `tests/seed.spec.ts`

#### 7.1. 7.1 Contenu de la section (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Repérer la section de titre « La sélection du moment » ✅
    - expect: ✅ 8 cartes produit : Enceinte Bluetooth Pulse Mini, Balance de cuisine Précis, Sérum vitamine C, Pull col rond mérinos, Lampadaire Halo, Éclairage vélo USB (paire), Sécateur ergonomique, Jeu d'ambiance Mot Masqué
    - expect: ✅ Chaque carte affiche un badge de remise (-17 % à -25 %)

#### 7.2. 7.2 Lien « Tout le catalogue » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Tout le catalogue » dans l'en-tête de la section
    - expect: URL /recherche.php et h1 « Tout le catalogue »

#### 7.3. 7.3 Cohérence prix, prix barré et remise (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Pour chaque carte, comparer prix actuel, prix barré et pourcentage (ex. Enceinte 59,00 € / 79,00 € / -25 %) ✅
    - expect: ✅ Le pourcentage affiché correspond à l'écart entre les deux prix (arrondi) (le test vérifie les prix, prix barrés et badges attendus des 8 cartes, sans calcul)
    - expect: ✅ Les prix sont au format « 59,00 € » (virgule, symbole euro)
    - expect: ⬜ Le prix barré est visuellement distinct (non automatisé)

### 8. 8. Bandeau code promo

**Seed:** `tests/seed.spec.ts`

#### 8.1. 8.1 Affichage du bandeau « Première commande ? » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Repérer le bandeau entre « La sélection du moment » et « Les plus fortes baisses »
    - expect: Titre « Première commande ? -10 % sur tout le panier. »
    - expect: Texte « Saisissez ce code dans votre panier. Valable une fois, sans minimum d'achat. »
    - expect: Le code BIENVENUE10 est lisible et sélectionnable

### 9. 9. Section « Les plus fortes baisses »

**Seed:** `tests/seed.spec.ts`

#### 9.1. 9.1 Contenu de la section (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Repérer la section « Les plus fortes baisses » ✅
    - expect: ✅ 4 cartes : Sac cabas en toile (-26 %), Enceinte Bluetooth Pulse Mini (-25 %), Robe midi fluide Capri (-25 %), Balance de cuisine Précis (-24 %)
    - expect: ✅ Chaque carte affiche prix, prix barré et badge de remise

#### 9.2. 9.2 Lien « Toutes les promos » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Toutes les promos »
    - expect: URL /recherche.php?promo=1 et h1 « Promotions »

#### 9.3. 9.3 Les remises sont classées par ordre décroissant (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Lire les pourcentages de gauche à droite
    - expect: Ils vont du plus élevé au plus faible (26, 25, 25, 24)
    - expect: Aucune promo de la section « La sélection du moment » ou de la page Promotions n'a une remise supérieure à 26 % (à vérifier)

### 10. 10. Section « Nouveautés »

**Seed:** `tests/seed.spec.ts`

#### 10.1. 10.1 Contenu de la section Nouveautés (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Repérer la section « Nouveautés » ✅
    - expect: ✅ 10 cartes : Coffret découverte 5 miniatures, Bottines chelsea Daim, Échiquier en bois massif, Kit potager sur balcon, T-shirt coton bio Essentiel, Paire d'haltères réglables 20 kg, Lot de 6 verres à vin Cristal, Smartphone Kairo Lite, Carafe en verre Source, Balance de cuisine Précis
    - expect: ✅ Les cartes affichent marque, nom, prix et bouton d'action (6 boutons « Ajouter » et 2 liens « Choisir » : les 2 produits en rupture n'ont pas de bouton)

#### 10.2. 10.2 Lien « Voir toutes les nouveautés » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Voir toutes les nouveautés »
    - expect: URL /recherche.php?tri=nouveautes et h1 « Nouveautés »

#### 10.3. 10.3 Défilement horizontal de la liste (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Faire défiler horizontalement la zone « Nouveautés, faites défiler horizontalement » (molette latérale ou Maj + molette)
    - expect: Les cartes suivantes apparaissent (la carte Balance de cuisine Précis est atteinte)
    - expect: La page entière ne défile pas horizontalement

#### 10.4. 10.4 Produits en rupture de stock (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Observer les cartes « Smartphone Kairo Lite » et « Carafe en verre Source » ✅
    - expect: ✅ La mention « Rupture de stock » est affichée à la place du bouton d'ajout au panier
    - expect: ✅ Il n'est pas possible d'ajouter ces produits au panier depuis l'accueil
    - expect: ✅ Le nom du produit reste cliquable et mène à sa fiche (h1 = nom du produit) (vérifié sur Smartphone Kairo Lite)

#### 10.5. 10.5 Cohérence des badges « Nouveau » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Observer les badges des 10 cartes
    - expect: Observation : seuls Coffret, Bottines et Échiquier portent « Nouveau » ; Haltères et Balance portent une remise ; les autres n'ont aucun badge
    - expect: À signaler comme incohérence possible entre la section Nouveautés et les badges

### 11. 11. Section « Les mieux notés par nos clients »

**Seed:** `tests/seed.spec.ts`

#### 11.1. 11.1 Contenu de la section (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Repérer la section « Les mieux notés par nos clients » ✅
    - expect: ✅ 4 cartes : Cadre photo Duo (5,0), Baume à lèvres karité (x3) (5,0), Montre GPS Strida Run 5 (4,7), Ordinateur portable Voltix Pro 16 (4,7)
    - expect: ✅ Chaque carte affiche la note sur 5 et le nombre d'avis ((3), (3), (6), (3))

#### 11.2. 11.2 Lien « Voir le classement » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Voir le classement »
    - expect: URL /recherche.php?tri=notes
    - expect: Le h1 est « Tout le catalogue » et la liste « Trier par » indique « Meilleures notes » (comportement attendu, comme dans NAV-17)

#### 11.3. 11.3 Ordre des notes (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Lire les notes de gauche à droite
    - expect: Les notes sont décroissantes (5,0 / 5,0 / 4,7 / 4,7)

### 12. 12. Cartes produit (comportements communs)

**Seed:** `tests/seed.spec.ts`

#### 12.1. 12.1 Clic sur le nom d'un produit (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur le nom « Enceinte Bluetooth Pulse Mini » dans « La sélection du moment » ✅
    - expect: ✅ Le h1 est « Enceinte Bluetooth Pulse Mini »

#### 12.2. 12.2 Clic sur l'image / le badge d'une carte (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur l'image (zone du badge -25 %) de la carte Enceinte
    - expect: Même fiche produit que via le nom (slug enceinte-bluetooth-pulse-mini)

#### 12.4. 12.4 Bouton « Choisir » (produit avec variantes) (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « Choisir » de la carte « Pull col rond mérinos » ✅
    - expect: ✅ Le produit n'est pas ajouté directement au panier (le compteur du panier reste caché, il ne s'affiche qu'à partir d'1 article)
    - expect: ✅ h1 « Pull col rond mérinos »

#### 12.6. 12.6 Ajout du même produit plusieurs fois (P2) ✅

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer deux fois sur « Ajouter » pour « Sérum vitamine C » ✅
    - expect: ✅ Le compteur du panier passe à 2 articles
    - expect: ✅ Aucun message d'erreur
  2. Ouvrir le panier ✅
    - expect: ✅ Une seule ligne « Sérum vitamine C » avec la quantité 2

#### 12.7. 12.7 Produit présent dans plusieurs sections (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Comparer les cartes « Balance de cuisine Précis » (présente 3 fois : sélection, baisses, nouveautés) et « Enceinte Bluetooth Pulse Mini » (2 fois)
    - expect: Marque, prix (19,00 € / 25,00 €), note (3,8 / 6 avis) et badge sont identiques dans chaque section
    - expect: Observation : la marque « Vapo » pour une balance de cuisine est surprenante (donnée à confirmer)

### 13. 13. Section « Nos engagements »

**Seed:** `tests/seed.spec.ts`

#### 13.1. 13.1 Les 4 engagements (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Repérer la zone « Nos engagements » au-dessus du pied de page
    - expect: Livraison offerte dès 50 € d'achat
    - expect: 30 jours pour changer d'avis, retours gratuits
    - expect: Paiement sécurisé, carte bancaire et PayPal
    - expect: Une équipe à l'écoute, du lundi au samedi, 9 h – 19 h
    - expect: Chaque engagement a une icône

#### 13.2. 13.2 Cohérence avec le bandeau d'annonces (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Comparer les engagements avec le bandeau du haut et la page Livraison et retours
    - expect: Les seuils (50 €) et délais (30 jours) sont identiques partout
    - expect: Observation : le texte du bandeau (« Retours gratuits sous 30 jours ») et de l'engagement (« 30 jours pour changer d'avis ») sont formulés différemment mais cohérents

### 14. 14. Pied de page

**Seed:** `tests/seed.spec.ts`

#### 14.1. 14.1 Newsletter : champ vide (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur « S'inscrire » sans saisir d'e-mail
    - expect: Le navigateur bloque l'envoi (champ obligatoire : « Veuillez renseigner ce champ. »)
    - expect: L'URL reste /

#### 14.3. 14.3 Liens « Rayons » du pied de page (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur chacun des 8 liens de « Rayons » du pied de page
    - expect: High-tech, Maison & déco, Cuisine, Mode, Sport & outdoor, Beauté & bien-être, Jeux & loisirs, Jardin & bricolage mènent aux mêmes URL que le menu principal avec le h1 correspondant

#### 14.4. 14.4 Liens de la colonne « Aide » (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur chaque lien de la colonne Aide
    - expect: Questions fréquentes -> /page.php?p=aide (h1 « Questions fréquentes »)
    - expect: Livraison et retours -> /page.php?p=livraison (h1 « Livraison et retours »)
    - expect: Suivre ma commande -> redirection vers /connexion.php (h1 « Se connecter ») si non connecté
    - expect: Nous contacter -> /contact.php (h1 « Nous contacter »)

#### 14.5. 14.5 Liens de la colonne « Rayon » (à propos et légal) (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Cliquer sur chaque lien de la colonne Rayon
    - expect: Qui sommes-nous ? -> /page.php?p=a-propos (h1 « Qui sommes-nous ? »)
    - expect: Conditions générales de vente -> /page.php?p=cgv (h1 identique)
    - expect: Mentions légales -> /page.php?p=mentions-legales (h1 identique)
    - expect: Confidentialité -> /page.php?p=confidentialite (h1 « Politique de confidentialité »)

#### 14.6. 14.6 Icônes des réseaux sociaux (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Vérifier les 6 icônes (Instagram, Facebook, TikTok, X, YouTube, Pinterest)
    - expect: Chaque lien a un nom accessible « Rayon sur ... (nouvel onglet) », target=_blank et rel=noopener noreferrer
    - expect: Les liens pointent vers instagram.com, facebook.com, tiktok.com, x.com, youtube.com, pinterest.com
  2. Cliquer sur une icône (ex. Instagram)
    - expect: Un nouvel onglet s'ouvre sur le domaine du réseau et l'onglet de l'accueil reste ouvert (ne pas tester la page externe)

#### 14.7. 14.7 Moyens de paiement acceptés (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Observer la liste « Moyens de paiement acceptés »
    - expect: 5 logos : Visa, Mastercard, American Express, PayPal, Apple Pay, non cliquables et correctement alignés
    - expect: Cohérence à vérifier avec l'engagement « carte bancaire et PayPal » (Apple Pay et American Express ne sont pas cités)

#### 14.8. 14.8 Mention légale de démonstration (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Lire la ligne tout en bas de page
    - expect: « © 2026 Rayon. Boutique de démonstration pour l'entraînement aux tests : aucune commande n'est réelle. » est affichée et lisible

### 15. 15. Cohérence générale

**Seed:** `tests/seed.spec.ts`

#### 15.5. 15.5 / et /index.php affichent la même page (P3)

**File:** `tests/home.spec.ts`

**Steps:**
  1. Ouvrir / puis /index.php
    - expect: Les deux URL affichent le même contenu et le même h1
    - expect: Observation : le logo mène à /index.php alors que l'accueil est servi à la racine
