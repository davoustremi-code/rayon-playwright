import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/fiche-produit.md (même ID que CAS-DE-TEST.md).
// PDP-01 est déjà dans smoke.spec.ts.
// Les prix sont vérifiés sans le « € » : l'espace devant est un espace spécial (insécable).
test.describe('Fiche produit', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Informations du produit', () => {
    test("PDP-02 - Le fil d'Ariane de la fiche est correct @P3", async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step("Vérifier le fil d'Ariane Accueil / High-tech / Smartphones / Smartphone Orbe A54", async () => {
        await expect(productPage.breadcrumbItems).toHaveText(['Accueil', 'High-tech', 'Smartphones', 'Smartphone Orbe A54']);
      });
    });

    test("NAV-11 - Le fil d'Ariane permet de remonter d'un niveau @P2", async ({ productPage, catalogPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step("2. Cliquer sur « Smartphones » dans le fil d'Ariane", async () => {
        await productPage.goToBreadcrumb('Smartphones');
      });

      await test.step("Vérifier que la page Smartphones s'affiche avec 6 produits", async () => {
        await expect(catalogPage.title).toHaveText('Smartphones');
        await expect(catalogPage.productCount).toHaveText('6 produits');
      });
    });

    test("PDP-03 - La galerie change l'image principale @P3", async ({ productPage }) => {
      const mainImage = productPage.getMainImage('Smartphone Orbe A54');

      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
        // au départ, c'est l'image 1 (le nom du fichier se termine par -1.svg)
        await expect(mainImage).toHaveAttribute('src', /-1\.svg/);
      });

      await test.step('2. Cliquer sur la 2e miniature', async () => {
        await productPage.clickThumbnail(2);
      });

      await test.step("Vérifier que l'image principale change et que la 2e miniature est sélectionnée", async () => {
        await expect(mainImage).toHaveAttribute('src', /-2\.svg/);
        await expect(productPage.getThumbnail(2)).toHaveAttribute('aria-current', 'true');
        await expect(productPage.getThumbnail(1)).toHaveAttribute('aria-current', 'false');
      });
    });

    test("PDP-26 - La photo du produit s'affiche sur la fiche @P2", async ({ productPage }) => {
      const mainImage = productPage.getMainImage('Tapis de yoga 6 mm');

      await test.step('1. Ouvrir la fiche « Tapis de yoga 6 mm »', async () => {
        await productPage.goto('tapis-de-yoga-6-mm');
      });

      await test.step("Vérifier que l'image principale est la photo du produit et qu'elle est bien chargée", async () => {
        await expect(mainImage).toHaveAttribute('src', /tapis-de-yoga-6-mm\.webp/);
        // naturalWidth = la vraie largeur de l'image : 800 si elle est chargée, 0 si elle est cassée
        await expect(mainImage).toHaveJSProperty('naturalWidth', 800);
      });

      await test.step("Vérifier qu'il n'y a pas de miniatures (une seule photo par produit)", async () => {
        await expect(productPage.thumbnails).toHaveCount(0);
      });
    });

    test("PDP-23 - L'information de livraison dépend du prix @P3", async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Lampe de bureau Arco LED » (59 €)', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
      });

      await test.step('Vérifier « Livraison offerte, en 3 à 5 jours »', async () => {
        await expect(productPage.deliveryInfo).toHaveText('Livraison offerte, en 3 à 5 jours');
      });

      await test.step('2. Ouvrir la fiche « Vase en grès Terra » (39 €)', async () => {
        await productPage.goto('vase-en-gres-terra');
      });

      await test.step('Vérifier « Livraison à 4,90 €, offerte dès 50 €, en 3 à 5 jours »', async () => {
        await expect(productPage.deliveryInfo).toHaveText('Livraison à 4,90 €, offerte dès 50 €, en 3 à 5 jours');
      });
    });
  });

  test.describe('Options et ajout au panier', () => {
    test('PDP-04 - Ajout refusé sans option choisie @P1', async ({ page, productPage, header }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step('2. Cliquer sur « Ajouter au panier » sans rien choisir', async () => {
        await productPage.addToCart();
      });

      await test.step('Vérifier le message « Veuillez choisir : stockage. » et le panier toujours vide', async () => {
        await expect(page.getByText('Veuillez choisir : stockage.')).toBeVisible();
        // le compteur du panier est caché tant que le panier est vide
        await expect(header.cartCount).toBeHidden();
      });
    });

    test('PDP-05 - Ajout refusé si une seule des options est choisie @P2', async ({ page, productPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step('2. Choisir « 256 Go »', async () => {
        await productPage.chooseOption('256 Go');
      });

      await test.step('3. Cliquer sur « Ajouter au panier »', async () => {
        await productPage.addToCart();
      });

      await test.step('Vérifier le message « Veuillez choisir : couleur. »', async () => {
        await expect(page.getByText('Veuillez choisir : couleur.')).toBeVisible();
      });
    });

    test('PDP-06 - Ajout au panier avec options et quantité @P1', async ({ productPage, header, cartPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step('2. Choisir « 256 Go » et « Bleu nuit »', async () => {
        await productPage.chooseOption('256 Go');
        await productPage.chooseOption('Bleu nuit');
      });

      await test.step('3. Augmenter la quantité à 2', async () => {
        await productPage.increaseQuantity();
        await expect(productPage.quantityInput).toHaveValue('2');
      });

      await test.step('4. Cliquer sur « Ajouter au panier »', async () => {
        await productPage.addToCart();
      });

      await test.step('Vérifier le message « Ajouté au panier » et le compteur du panier à 2', async () => {
        await expect(productPage.addedToCartMessage).toBeVisible();
        await expect(productPage.page.getByRole('status').filter({ hasText: 'Ajouté au panier' })).toContainText('Smartphone Orbe A54');
        await expect(productPage.seeCartLink).toBeVisible();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('5. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier la ligne du panier : produit, options et quantité 2', async () => {
        await expect(cartPage.cartLines).toHaveCount(1);
        await expect(cartPage.cartLines).toContainText('Smartphone Orbe A54');
        await expect(cartPage.cartLines).toContainText('Stockage : 256 Go / Couleur : Bleu nuit');
        await expect(cartPage.quantityInputs).toHaveValue('2');
      });
    });
  });

  test.describe('Quantité et stock', () => {
    test('PDP-07 - La quantité ne descend pas sous 1 @P2', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Tapis de yoga 6 mm »', async () => {
        await productPage.goto('tapis-de-yoga-6-mm');
      });

      await test.step('Vérifier la quantité 1 et le bouton « Diminuer la quantité » désactivé', async () => {
        await expect(productPage.quantityInput).toHaveValue('1');
        await expect(productPage.decreaseButton).toBeDisabled();
      });
    });

    test('PDP-08 - La quantité est plafonnée à 10 @P2', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Tapis de yoga 6 mm » (110 en stock)', async () => {
        await productPage.goto('tapis-de-yoga-6-mm');
      });

      await test.step('2. Cliquer 9 fois sur « Augmenter la quantité »', async () => {
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
        await productPage.increaseQuantity();
      });

      await test.step('Vérifier la quantité 10 et le bouton « Augmenter la quantité » désactivé', async () => {
        await expect(productPage.quantityInput).toHaveValue('10');
        await expect(productPage.increaseButton).toBeDisabled();
      });
    });

    test('PDP-09 - Une quantité saisie au-delà du maximum est corrigée @P3', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Tapis de yoga 6 mm »', async () => {
        await productPage.goto('tapis-de-yoga-6-mm');
      });

      await test.step('2. Effacer la quantité et taper 15', async () => {
        await productPage.fillQuantity('15');
      });

      await test.step('3. Cliquer ailleurs sur la page', async () => {
        await productPage.title.click();
      });

      await test.step('Vérifier que la quantité est ramenée à 10', async () => {
        await expect(productPage.quantityInput).toHaveValue('10');
      });
    });

    test('PDP-10 - La quantité est limitée au stock disponible @P2', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Bureau Compact Nova » (1 en stock)', async () => {
        await productPage.goto('bureau-compact-nova');
      });

      await test.step('Vérifier « Plus que 1 en stock » et le bouton « Augmenter la quantité » désactivé', async () => {
        await expect(productPage.stockStatus).toHaveText('Plus que 1 en stock');
        await expect(productPage.quantityInput).toHaveValue('1');
        await expect(productPage.increaseButton).toBeDisabled();
      });
    });

    test('PDP-11 - Produit en rupture de stock @P1', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Kairo Lite »', async () => {
        await productPage.goto('smartphone-kairo-lite');
      });

      await test.step('Vérifier « Rupture de stock » et le bouton « Indisponible » désactivé', async () => {
        await expect(productPage.stockStatus).toHaveText('Rupture de stock');
        await expect(productPage.unavailableButton).toBeDisabled();
        await expect(productPage.addToCartButton).toHaveCount(0);
      });

      await test.step('Vérifier que les options ne sont pas sélectionnables et qu\'il n\'y a pas de quantité', async () => {
        await expect(productPage.optionRadios.first()).toBeDisabled();
        await expect(productPage.optionRadios.last()).toBeDisabled();
        await expect(productPage.quantityInput).toHaveCount(0);
      });
    });

    test('PDP-12 - Impossible de dépasser le stock en plusieurs ajouts @P2', async ({ page, productPage, header }) => {
      await test.step('1. Ouvrir la fiche « Balance de cuisine Précis » (2 en stock)', async () => {
        await productPage.goto('balance-de-cuisine-precis');
        await expect(productPage.stockStatus).toHaveText('Plus que 2 en stock');
      });

      await test.step('2. Mettre la quantité à 2 et ajouter au panier', async () => {
        await productPage.increaseQuantity();
        await productPage.addToCart();
      });

      await test.step('Vérifier que le premier ajout réussit', async () => {
        await expect(productPage.addedToCartMessage).toBeVisible();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('3. Ajouter à nouveau 1 exemplaire', async () => {
        await productPage.fillQuantity('1');
        await productPage.addToCart();
      });

      await test.step('Vérifier le message « Quantité maximale atteinte pour ce produit. » et le compteur à 2', async () => {
        await expect(page.getByText('Quantité maximale atteinte pour ce produit.')).toBeVisible();
        await expect(header.cartCount).toHaveText('2');
      });
    });

    test("PDP-25 - Un ajout partiel est refusé avec le nombre d'exemplaires restants @P2", async ({ page, productPage, header }) => {
      await test.step('1. Ouvrir la fiche « Balance de cuisine Précis » (2 en stock)', async () => {
        await productPage.goto('balance-de-cuisine-precis');
      });

      await test.step('2. Ajouter 1 exemplaire au panier', async () => {
        await productPage.addToCart();
      });

      await test.step('Vérifier que le premier ajout réussit et que le compteur affiche 1', async () => {
        await expect(productPage.addedToCartMessage).toBeVisible();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('3. Mettre la quantité à 2 et ajouter à nouveau au panier', async () => {
        await productPage.increaseQuantity();
        await productPage.addToCart();
      });

      await test.step('Vérifier le message « Vous pouvez encore ajouter 1 exemplaire(s) de ce produit. » et le compteur à 1', async () => {
        await expect(page.getByText('Vous pouvez encore ajouter 1 exemplaire(s) de ce produit.')).toBeVisible();
        await expect(header.cartCount).toHaveText('1');
      });
    });
  });

  test.describe('Onglets et avis', () => {
    test("PDP-13 - Les onglets d'information s'affichent @P2", async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step('Vérifier que « Description » est sélectionné par défaut', async () => {
        await expect(productPage.descriptionTab).toHaveAttribute('aria-selected', 'true');
      });

      await test.step('2. Cliquer sur l\'onglet « Caractéristiques »', async () => {
        await productPage.openSpecsTab();
      });

      await test.step('Vérifier le tableau : Marque Orbe et Référence RY-10021', async () => {
        await expect(productPage.specsTable.getByRole('row', { name: 'Marque Orbe' })).toBeVisible();
        await expect(productPage.specsTable.getByRole('row', { name: 'Référence RY-10021' })).toBeVisible();
      });

      await test.step('3. Cliquer sur l\'onglet « Avis (6) »', async () => {
        await productPage.openReviewsTab();
      });

      await test.step('Vérifier la note moyenne, la répartition par étoiles et les 6 avis', async () => {
        await expect(productPage.reviewsTab).toHaveText('Avis (6)');
        await expect(productPage.reviewsPanel).toContainText('3,7');
        await expect(productPage.ratingDistribution).toBeVisible();
        await expect(productPage.reviewsList).toHaveCount(6);
      });
    });

    test("PDP-14 - Le lien du nombre d'avis ouvre l'onglet Avis @P3", async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step('2. Cliquer sur le lien « 6 avis » sous le titre', async () => {
        await productPage.clickReviewsLink();
      });

      await test.step("Vérifier que l'onglet « Avis (6) » est sélectionné et son contenu visible", async () => {
        await expect(productPage.reviewsTab).toHaveAttribute('aria-selected', 'true');
        await expect(productPage.reviewsPanel).toBeVisible();
      });
    });

    test('PDP-15 - Produit sans avis @P3', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Ordinateur fixe Strato Tour »', async () => {
        await productPage.goto('ordinateur-fixe-strato-tour');
      });

      await test.step('Vérifier « Aucun avis pour le moment » et « Plus que 2 en stock »', async () => {
        await expect(productPage.noReviewText).toBeVisible();
        await expect(productPage.stockStatus).toHaveText('Plus que 2 en stock');
      });

      await test.step("2. Ouvrir l'onglet Avis", async () => {
        await productPage.openReviewsTab();
      });

      await test.step("Vérifier l'onglet « Avis (0) » et le texte « Soyez le premier ! »", async () => {
        await expect(productPage.reviewsTab).toHaveText('Avis (0)');
        await expect(productPage.reviewsPanel).toContainText("Personne n'a encore donné son avis sur ce produit. Soyez le premier !");
      });
    });

    test('PDP-16 - Un visiteur doit se connecter pour donner son avis @P2', async ({ productPage, loginPage }) => {
      await test.step('1. Ouvrir la fiche « Lampe de bureau Arco LED »', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
      });

      await test.step("2. Ouvrir l'onglet Avis", async () => {
        await productPage.openReviewsTab();
      });

      await test.step('Vérifier le texte « Connectez-vous pour donner votre avis sur ce produit. »', async () => {
        await expect(productPage.reviewsPanel).toContainText('Connectez-vous pour donner votre avis sur ce produit.');
        await expect(productPage.publishReviewButton).toHaveCount(0);
      });

      await test.step('3. Cliquer sur « Connectez-vous »', async () => {
        await productPage.clickLoginToReview();
      });

      await test.step('4. Se connecter avec le compte client', async () => {
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
      });

      await test.step("Vérifier que la fiche de la lampe s'affiche à nouveau", async () => {
        await expect(productPage.title).toHaveText('Lampe de bureau Arco LED');
      });
    });

    test("PDP-27 - Un client qui n'a pas commandé le produit ne peut pas donner son avis @P2", async ({ loginPage, header, productPage }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        // on attend la fin de la connexion avant d'ouvrir une autre page
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step("1. Ouvrir la fiche « Tapis de yoga 6 mm » (Alex ne l'a jamais commandé)", async () => {
        await productPage.goto('tapis-de-yoga-6-mm');
      });

      await test.step("2. Ouvrir l'onglet Avis", async () => {
        await productPage.openReviewsTab();
      });

      await test.step('Vérifier le message à la place du formulaire', async () => {
        await expect(productPage.reviewsPanel).toContainText('Seuls les clients qui ont commandé ce produit peuvent donner leur avis.');
        await expect(productPage.publishReviewButton).toHaveCount(0);
      });
    });

    test('PDP-17 - Publier un avis @P2', async ({ browserName, registerPage, header, productPage, cartPage, checkoutPage, confirmationPage }) => {
      test.skip(browserName !== 'chromium', 'Publie un vrai avis : on le fait sur un seul navigateur');
      const user = createUser();
      const address = createAddress();
      const card = createCard();
      let reviewsBefore = 0;

      await test.step('Créer un nouveau compte client (pour ne pas modifier le compte du .env)', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('Commander 1 « Lampe de bureau Arco LED » (il faut avoir commandé le produit pour donner son avis)', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(productPage.addedToCartMessage).toBeVisible();
        await cartPage.goto();
        await cartPage.clickCheckout();
        await checkoutPage.fillStreet(address.street);
        await checkoutPage.fillZipCode(address.zipCode);
        await checkoutPage.fillCity(address.city);
        await checkoutPage.clickGoToShipping();
        await checkoutPage.chooseStandardShipping();
        await checkoutPage.clickGoToPayment();
        await checkoutPage.payWithCard(card.holder, card.number, card.expiry, card.cvc);
        await expect(confirmationPage.orderReference).toBeVisible();
      });

      await test.step('1. Ouvrir la fiche « Lampe de bureau Arco LED »', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
      });

      await test.step("2. Ouvrir l'onglet Avis", async () => {
        await productPage.openReviewsTab();
        // on compte les avis avant de publier
        reviewsBefore = await productPage.reviewsList.count();
      });

      await test.step('3. Choisir 4 étoiles', async () => {
        await productPage.chooseRating('4 étoiles');
      });

      await test.step('4. Saisir le titre et le texte', async () => {
        await productPage.fillReview('Très pratique', 'Bonne lumière, je recommande.');
      });

      await test.step('5. Cliquer sur « Publier mon avis »', async () => {
        await productPage.publishReview();
      });

      await test.step('Vérifier le message « Merci ! Votre avis est publié. »', async () => {
        await expect(productPage.page.getByText('Merci ! Votre avis est publié.')).toBeVisible();
      });

      await test.step("Vérifier que l'avis est en tête de liste et signé", async () => {
        await expect(productPage.reviewsList.first()).toContainText('Très pratique');
        await expect(productPage.reviewsList.first()).toContainText('Bonne lumière, je recommande.');
        await expect(productPage.reviewsList.first()).toContainText('Par ' + user.firstName);
      });

      await test.step("Vérifier que le nombre d'avis augmente de 1", async () => {
        await expect(productPage.reviewsList).toHaveCount(reviewsBefore + 1);
        await expect(productPage.reviewsTab).toHaveText('Avis (' + (reviewsBefore + 1) + ')');
      });
    });

    test('PDP-18 - Avis refusé si les champs sont invalides @P2', async ({ page, loginPage, header, productPage }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        // on attend la fin de la connexion avant d'ouvrir une autre page
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step('1. Ouvrir la fiche « Enceinte connectée Pulse Home » (déjà commandée par Alex)', async () => {
        await productPage.goto('enceinte-connectee-pulse-home');
      });

      await test.step("2. Ouvrir l'onglet Avis", async () => {
        await productPage.openReviewsTab();
      });

      await test.step('3. et 4. Ne pas choisir de note et saisir « ok » et « court »', async () => {
        await productPage.fillReview('ok', 'court');
      });

      await test.step('5. Cliquer sur « Publier mon avis »', async () => {
        await productPage.publishReview();
      });

      await test.step('Vérifier les 3 messages d\'erreur', async () => {
        await expect(page.getByText('Choisissez une note de 1 à 5 étoiles.')).toBeVisible();
        await expect(page.getByText('Le titre doit contenir au moins 3 caractères.')).toBeVisible();
        await expect(page.getByText('Votre avis doit contenir au moins 10 caractères.')).toBeVisible();
      });
    });

    test('PDP-19 - Un seul avis par client et par produit @P3', async ({ page, browserName, registerPage, header, productPage, cartPage, checkoutPage, confirmationPage }) => {
      test.skip(browserName !== 'chromium', 'Publie un vrai avis : on le fait sur un seul navigateur');
      const user = createUser();
      const address = createAddress();
      const card = createCard();

      await test.step('Créer un nouveau compte client (pour ne pas modifier le compte du .env)', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('Commander 1 « Vase en grès Terra » (il faut avoir commandé le produit pour donner son avis)', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(productPage.addedToCartMessage).toBeVisible();
        await cartPage.goto();
        await cartPage.clickCheckout();
        await checkoutPage.fillStreet(address.street);
        await checkoutPage.fillZipCode(address.zipCode);
        await checkoutPage.fillCity(address.city);
        await checkoutPage.clickGoToShipping();
        await checkoutPage.chooseStandardShipping();
        await checkoutPage.clickGoToPayment();
        await checkoutPage.payWithCard(card.holder, card.number, card.expiry, card.cvc);
        await expect(confirmationPage.orderReference).toBeVisible();
      });

      await test.step('1. Publier un avis sur « Vase en grès Terra »', async () => {
        // pas la lampe : PDP-17 publie déjà un avis sur la lampe au même moment
        await productPage.goto('vase-en-gres-terra');
        await productPage.openReviewsTab();
        // 2 étoiles : avec 5 étoiles, le vase entrerait dans « Les mieux notés » de l'accueil et casserait home.spec.ts
        await productPage.chooseRating('2 étoiles');
        await productPage.fillReview('Premier avis', 'Vase correct mais un peu petit.');
        await productPage.publishReview();
        await expect(page.getByText('Merci ! Votre avis est publié.')).toBeVisible();
      });

      await test.step('2. Publier un second avis sur le même produit', async () => {
        await productPage.openReviewsTab();
        await productPage.chooseRating('3 étoiles');
        await productPage.fillReview('Second avis', 'Je donne encore mon avis sur ce vase.');
        await productPage.publishReview();
      });

      await test.step('Vérifier le message « Vous avez déjà donné votre avis sur ce produit. »', async () => {
        await expect(page.getByText('Vous avez déjà donné votre avis sur ce produit.')).toBeVisible();
      });
    });

    test("PDP-20 - Le compteur de caractères de l'avis se met à jour @P3", async ({ loginPage, header, productPage }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        // on attend la fin de la connexion avant d'ouvrir une autre page
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step("1. Ouvrir l'onglet Avis de « Enceinte connectée Pulse Home » (déjà commandée par Alex)", async () => {
        await productPage.goto('enceinte-connectee-pulse-home');
        await productPage.openReviewsTab();
      });

      await test.step('Vérifier le compteur « 0 / 1000 caractères »', async () => {
        await expect(productPage.reviewCharCount).toHaveText('0 / 1000 caractères');
      });

      await test.step('2. Taper « Bonjour » dans le champ « Votre avis »', async () => {
        await productPage.reviewBodyInput.fill('Bonjour');
      });

      await test.step('Vérifier le compteur « 7 / 1000 caractères »', async () => {
        await expect(productPage.reviewCharCount).toHaveText('7 / 1000 caractères');
      });
    });
  });

  test.describe("Liens vers d'autres pages", () => {
    test('PDP-21 - Des produits du même sous-rayon sont proposés @P3', async ({ productPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step("2. Faire défiler jusqu'à « Dans le même rayon »", async () => {
        await productPage.relatedSection.scrollIntoViewIfNeeded();
      });

      await test.step('Vérifier 4 smartphones proposés, sans le Smartphone Orbe A54', async () => {
        await expect(productPage.relatedProductNames).toHaveCount(4);
        await expect(productPage.relatedProductNames.filter({ hasText: 'Smartphone' })).toHaveCount(4);
        await expect(productPage.relatedProductNames.filter({ hasText: 'Smartphone Orbe A54' })).toHaveCount(0);
      });
    });

    test('PDP-22 - Le lien de la marque lance une recherche @P3', async ({ productPage, searchPage }) => {
      await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
        await productPage.goto('smartphone-orbe-a54');
      });

      await test.step('2. Cliquer sur « Orbe » au-dessus du titre', async () => {
        await productPage.clickBrand('Orbe');
      });

      await test.step('Vérifier la page « Résultats pour « Orbe » » avec 2 produits Orbe', async () => {
        await expect(searchPage.title).toHaveText('Résultats pour « Orbe »');
        await expect(searchPage.productCount).toHaveText('2 produits');
        await expect(searchPage.productBrands).toHaveText(['Orbe', 'Orbe']);
      });
    });
  });

  test.describe('Erreurs', () => {
    test("PDP-24 - Un produit inexistant affiche la page d'erreur @P2", async ({ productPage }) => {
      await test.step("1. Ouvrir l'adresse d'un produit inexistant", async () => {
        await productPage.goto('produit-inexistant');
      });

      await test.step("Vérifier que la page « Ce rayon est vide » s'affiche", async () => {
        await expect(productPage.errorTitle).toBeVisible();
      });
    });
  });
});
