import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/commande.md (même ID que CAS-DE-TEST.md).
// - « Avec le compte client » : Alex (compte du .env), aucune commande n'est passée.
// - « Avec un nouveau compte » : un client faker créé avant chaque test. Les tests qui passent
//   une vraie commande sont lancés seulement sur Chromium (une commande baisse le stock).
// PAY-17 (stock modifié dans le back-office) sera fait avec les tests du back-office.
test.describe('Commande', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Avec le compte client', () => {
    test.beforeEach(async ({ loginPage, header }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
    });

    test.describe('Étape Adresse', () => {
      test('CMD-01 - Les étapes du tunnel sont affichées @P2', async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Ajouter un produit', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
        });

        await test.step('2. Ouvrir le panier puis « Passer la commande »', async () => {
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step('Vérifier le titre et les 3 étapes, avec « Adresse » en cours', async () => {
          await expect(checkoutPage.title).toHaveText('Finaliser ma commande');
          await expect(checkoutPage.steps.getByRole('listitem')).toHaveText(['Adresse', 'Livraison', 'Paiement']);
          await expect(checkoutPage.currentStep).toHaveText('Adresse');
        });
      });

      test('CMD-02 - Panier vide : retour au panier @P2', async ({ page, checkoutPage, cartPage }) => {
        await test.step('1. Ouvrir la commande avec un panier vide', async () => {
          await checkoutPage.goto();
        });

        await test.step('Vérifier que le panier s\'affiche avec « Votre panier est vide. »', async () => {
          await expect(cartPage.emptyCartTitle).toBeVisible();
          await expect(page.getByText('Votre panier est vide.')).toBeVisible();
        });
      });

      test("CMD-03 - L'adresse par défaut est présélectionnée @P1", async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Ajouter « Lampe de bureau Arco LED »', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
        });

        await test.step('2. Passer la commande', async () => {
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step('Vérifier que la carte « Domicile » est cochée', async () => {
          await expect(checkoutPage.homeAddressRadio).toBeChecked();
        });

        await test.step('3. Cliquer sur « Continuer vers la livraison »', async () => {
          await checkoutPage.clickGoToShipping();
        });

        await test.step("Vérifier l'adresse de livraison et l'étape Adresse terminée", async () => {
          await expect(checkoutPage.deliveryAddress).toContainText('Livraison à : Alex Martin, 12 rue des Lilas, 91120 Palaiseau');
          await expect(checkoutPage.addressStepLink).toBeVisible();
        });
      });

      test('CMD-04 - Choisir une autre adresse enregistrée @P2', async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Passer la commande', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step('2. Cocher la carte « Bureau »', async () => {
          await checkoutPage.chooseOfficeAddress();
        });

        await test.step('3. Continuer vers la livraison', async () => {
          await checkoutPage.clickGoToShipping();
        });

        await test.step("Vérifier « Livraison à : Alex Martin, 8 avenue de la Gare, 75015 Paris »", async () => {
          await expect(checkoutPage.deliveryAddress).toContainText('Livraison à : Alex Martin, 8 avenue de la Gare, 75015 Paris');
        });
      });

      test("CMD-05 - Le formulaire de nouvelle adresse n'apparaît qu'à la demande @P3", async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Passer la commande', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step('Vérifier que le formulaire « Nouvelle adresse » est masqué', async () => {
          await expect(checkoutPage.streetInput).toBeHidden();
        });

        await test.step('2. Cocher « Nouvelle adresse »', async () => {
          await checkoutPage.chooseNewAddress();
        });

        await test.step("Vérifier que le formulaire s'affiche", async () => {
          await expect(checkoutPage.streetInput).toBeVisible();
        });
      });

      test('CMD-07 - Nouvelle adresse incomplète @P1', async ({ page, productPage, cartPage, checkoutPage }) => {
        await test.step('1. Passer la commande', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step('2., 3. et 4. Cocher « Nouvelle adresse », laisser les champs vides et continuer', async () => {
          await checkoutPage.chooseNewAddress();
          await checkoutPage.clickGoToShipping();
        });

        await test.step('Vérifier « Certains champs sont à corriger. » et le message de chaque champ', async () => {
          await expect(checkoutPage.formError).toBeVisible();
          await expect(page.getByText('Saisissez le prénom.')).toBeVisible();
          await expect(page.getByText('Saisissez le nom.')).toBeVisible();
          await expect(page.getByText("Saisissez l'adresse.")).toBeVisible();
          await expect(page.getByText('Saisissez le code postal.')).toBeVisible();
          await expect(page.getByText('Saisissez la ville.')).toBeVisible();
        });
      });

      test('CMD-08 - Code postal à 4 chiffres @P2', async ({ page, productPage, cartPage, checkoutPage }) => {
        const user = createUser();
        const address = createAddress();

        await test.step('1. Remplir une nouvelle adresse avec le code postal « 9112 »', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.chooseNewAddress();
          await checkoutPage.fillNewAddress(user.firstName, user.lastName, address.street, '9112', address.city, address.phone);
        });

        await test.step('2. Continuer', async () => {
          await checkoutPage.clickGoToShipping();
        });

        await test.step('Vérifier le message « Le code postal doit contenir 5 chiffres. »', async () => {
          await expect(page.getByText('Le code postal doit contenir 5 chiffres.')).toBeVisible();
        });
      });

      test('CMD-09 - Téléphone invalide @P3', async ({ page, productPage, cartPage, checkoutPage }) => {
        const user = createUser();
        const address = createAddress();

        await test.step('1. Remplir une nouvelle adresse avec le téléphone « 12345 »', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.chooseNewAddress();
          await checkoutPage.fillNewAddress(user.firstName, user.lastName, address.street, address.zipCode, address.city, '12345');
        });

        await test.step('2. Continuer', async () => {
          await checkoutPage.clickGoToShipping();
        });

        await test.step('Vérifier le message « Numéro de téléphone invalide (ex. 06 12 34 56 78). »', async () => {
          await expect(page.getByText('Numéro de téléphone invalide (ex. 06 12 34 56 78).')).toBeVisible();
        });
      });

      test('CMD-19 - Le téléphone accepte le format international et les séparateurs @P3', async ({ productPage, cartPage, checkoutPage }) => {
        const user = createUser();
        const address = createAddress();

        await test.step('1. et 2. Passer la commande et cocher « Nouvelle adresse »', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.chooseNewAddress();
        });

        await test.step('3. Remplir le formulaire avec le téléphone « +33 6 12 34 56 78 »', async () => {
          await checkoutPage.fillNewAddress(user.firstName, user.lastName, address.street, address.zipCode, address.city, '+33 6 12 34 56 78');
        });

        await test.step('4. Continuer vers la livraison', async () => {
          await checkoutPage.clickGoToShipping();
        });

        await test.step("Vérifier que l'étape Livraison s'affiche avec la nouvelle adresse", async () => {
          await expect(checkoutPage.shippingTitle).toBeVisible();
          await expect(checkoutPage.deliveryAddress).toContainText(address.street);
        });
      });
    });

    test.describe('Étape Livraison', () => {
      test('CMD-11 - Les modes de livraison et leurs prix @P1', async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Ajouter « Lampe de bureau Arco LED » (59 €)', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
        });

        await test.step("2. Passer la commande jusqu'à l'étape Livraison", async () => {
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.clickGoToShipping();
        });

        await test.step('Vérifier les 3 modes, aucun coché', async () => {
          await expect(checkoutPage.shippingRadios).toHaveCount(3);
          await expect(checkoutPage.standardShippingRadio).not.toBeChecked();
          await expect(checkoutPage.expressShippingRadio).not.toBeChecked();
          await expect(checkoutPage.relayShippingRadio).not.toBeChecked();
        });

        await test.step('Vérifier les prix : standard Offerte, express 9,90 €, point relais 3,90 €', async () => {
          // le nom de chaque bouton radio contient tout le texte de sa carte, prix compris
          await expect(checkoutPage.standardShippingRadio).toHaveAccessibleName(/Offerte/);
          await expect(checkoutPage.expressShippingRadio).toHaveAccessibleName(/9,90/);
          await expect(checkoutPage.relayShippingRadio).toHaveAccessibleName(/3,90/);
        });
      });

      test('CMD-12 - Mode de livraison non choisi @P2', async ({ page, productPage, cartPage, checkoutPage }) => {
        await test.step("1. Arriver à l'étape Livraison", async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.clickGoToShipping();
        });

        await test.step('2. Cliquer sur « Continuer vers le paiement » sans choisir', async () => {
          await checkoutPage.clickGoToPayment();
        });

        await test.step('Vérifier le message « Choisissez un mode de livraison. »', async () => {
          await expect(page.getByText('Choisissez un mode de livraison.')).toBeVisible();
        });
      });

      test("CMD-13 - La livraison express s'ajoute au total @P1", async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Ajouter « Lampe de bureau Arco LED » (59 €)', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.clickGoToShipping();
        });

        await test.step('2. Choisir « Livraison express 24 h »', async () => {
          await checkoutPage.chooseExpressShipping();
        });

        await test.step('3. Continuer vers le paiement', async () => {
          await checkoutPage.clickGoToPayment();
        });

        await test.step('Vérifier « Livraison express 24 h : 9,90 € », le total 68,90 € et « Payer 68,90 € »', async () => {
          await expect(checkoutPage.summary).toContainText('Livraison express 24 h');
          await expect(checkoutPage.summary).toContainText('9,90');
          await expect(checkoutPage.total).toContainText('68,90');
          await expect(checkoutPage.payButton).toContainText('Payer 68,90');
        });
      });

      test('CMD-14 - Point relais sous le seuil de 50 € @P2', async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Ajouter « Glacière rigide 25 L » (49 €)', async () => {
          await productPage.goto('glaciere-rigide-25-l');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.clickGoToShipping();
        });

        await test.step('2. Choisir « Point relais »', async () => {
          await checkoutPage.chooseRelayShipping();
        });

        await test.step('3. Continuer vers le paiement', async () => {
          await checkoutPage.clickGoToPayment();
        });

        await test.step('Vérifier « Point relais : 3,90 € » et le total 52,90 €', async () => {
          await expect(checkoutPage.summary).toContainText('Point relais');
          await expect(checkoutPage.summary).toContainText('3,90');
          await expect(checkoutPage.total).toContainText('52,90');
        });
      });

      test("CMD-15 - Le code LIVRAISON n'offre pas l'express @P3", async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. Ajouter « Balance de cuisine Précis » (19 €) et appliquer LIVRAISON', async () => {
          await productPage.goto('balance-de-cuisine-precis');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.applyCoupon('LIVRAISON');
          await expect(cartPage.page.getByText('Code LIVRAISON appliqué')).toBeVisible();
        });

        await test.step("2. Passer la commande jusqu'à l'étape Livraison", async () => {
          await cartPage.clickCheckout();
          await checkoutPage.clickGoToShipping();
        });

        await test.step('Vérifier : standard Offerte, express 9,90 €, point relais 3,90 €', async () => {
          await expect(checkoutPage.standardShippingRadio).toHaveAccessibleName(/Offerte/);
          await expect(checkoutPage.expressShippingRadio).toHaveAccessibleName(/9,90/);
          await expect(checkoutPage.relayShippingRadio).toHaveAccessibleName(/3,90/);
        });
      });

      test("CMD-16 - Impossible de sauter une étape @P2", async ({ productPage, checkoutPage }) => {
        await test.step('1. Ajouter un produit', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
        });

        await test.step("2. Ouvrir directement l'étape Paiement", async () => {
          await checkoutPage.gotoStep('paiement');
        });

        await test.step("Vérifier que l'étape Adresse s'affiche à la place", async () => {
          await expect(checkoutPage.addressTitle).toBeVisible();
          await expect(checkoutPage.currentStep).toHaveText('Adresse');
        });
      });

      test('CMD-17 - Revenir à une étape terminée @P3', async ({ productPage, cartPage, checkoutPage }) => {
        await test.step("1. Aller jusqu'à l'étape Paiement", async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.clickGoToShipping();
          await checkoutPage.chooseStandardShipping();
          await checkoutPage.clickGoToPayment();
          await expect(checkoutPage.paymentTitle).toBeVisible();
        });

        await test.step('2. Cliquer sur « Retour »', async () => {
          await checkoutPage.clickBack();
        });

        await test.step("Vérifier l'étape Livraison avec la livraison standard toujours cochée", async () => {
          await expect(checkoutPage.shippingTitle).toBeVisible();
          await expect(checkoutPage.standardShippingRadio).toBeChecked();
        });

        await test.step('3. Cliquer sur l\'étape « Adresse » dans la barre des étapes', async () => {
          await checkoutPage.clickAddressStep();
        });

        await test.step("Vérifier que l'étape Adresse s'affiche", async () => {
          await expect(checkoutPage.addressTitle).toBeVisible();
        });
      });
    });

    test.describe('Paiement refusé ou incomplet', () => {
      // toutes ces vérifications se font à l'étape Paiement, avec la lampe (59 €) et la livraison standard
      test.beforeEach(async ({ productPage, cartPage, checkoutPage }) => {
        await test.step("Aller jusqu'à l'étape Paiement avec la lampe", async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
          await checkoutPage.clickGoToShipping();
          await checkoutPage.chooseStandardShipping();
          await checkoutPage.clickGoToPayment();
          await expect(checkoutPage.paymentTitle).toBeVisible();
        });
      });

      test('PAY-02 - Carte refusée par la banque @P1', async ({ header, checkoutPage, accountPage }) => {
        const card = createCard();

        await test.step('1., 2. et 3. Saisir la carte refusée, cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, '4000 0000 0000 0002', card.expiry, card.cvc);
        });

        await test.step('Vérifier le message « Paiement refusé par votre banque. Essayez une autre carte. »', async () => {
          await expect(checkoutPage.paymentError).toHaveText('Paiement refusé par votre banque. Essayez une autre carte.');
        });

        await test.step("Vérifier l'étape Paiement et le panier intact", async () => {
          await expect(checkoutPage.currentStep).toHaveText('Paiement');
          await expect(checkoutPage.orderSummary).toContainText('Lampe de bureau Arco LED');
          await expect(header.cartCount).toHaveText('1');
        });

        await test.step("Vérifier qu'aucune commande n'est créée (Alex a toujours ses 3 commandes)", async () => {
          await accountPage.gotoSection('commandes');
          await expect(accountPage.orderDetailLinks).toHaveCount(3);
        });
      });

      test('PAY-03 - Fonds insuffisants @P1', async ({ checkoutPage }) => {
        const card = createCard();

        await test.step('1., 2. et 3. Saisir la carte « fonds insuffisants », cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, '4000 0000 0000 9995', card.expiry, card.cvc);
        });

        await test.step('Vérifier le message « Paiement refusé : fonds insuffisants. »', async () => {
          await expect(checkoutPage.paymentError).toHaveText('Paiement refusé : fonds insuffisants.');
        });
      });

      test('PAY-04 - Numéro de carte invalide @P2', async ({ page, checkoutPage }) => {
        const card = createCard();

        await test.step('1., 2. et 3. Saisir « 4242 4242 4242 4241 », cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, '4242 4242 4242 4241', card.expiry, card.cvc);
        });

        await test.step('Vérifier le message « Numéro de carte invalide. » sous le champ', async () => {
          await expect(page.getByText('Numéro de carte invalide.')).toBeVisible();
          await expect(checkoutPage.cardNumberInput).toHaveAttribute('aria-invalid', 'true');
        });
      });

      test('PAY-05 - Numéro de carte trop court @P3', async ({ page, checkoutPage }) => {
        const card = createCard();

        await test.step('1., 2. et 3. Saisir « 4242 4242 », cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, '4242 4242', card.expiry, card.cvc);
        });

        await test.step('Vérifier le message « Numéro de carte invalide. »', async () => {
          await expect(page.getByText('Numéro de carte invalide.')).toBeVisible();
        });
      });

      test('PAY-06 - Carte expirée @P2', async ({ page, checkoutPage }) => {
        const card = createCard();

        await test.step('1., 2. et 3. Saisir la date « 01/24 », cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, card.number, '01/24', card.cvc);
        });

        await test.step('Vérifier le message « Cette carte a expiré. »', async () => {
          await expect(page.getByText('Cette carte a expiré.')).toBeVisible();
        });
      });

      test("PAY-08 - Date d'expiration au mauvais format @P3", async ({ page, checkoutPage }) => {
        const card = createCard();

        await test.step('1., 2. et 3. Saisir le mois « 13/29 », cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, card.number, '13/29', card.cvc);
        });

        await test.step("Vérifier le message « Date d'expiration invalide (format MM/AA). »", async () => {
          await expect(page.getByText("Date d'expiration invalide (format MM/AA).")).toBeVisible();
        });
      });

      test('PAY-09 - Code de sécurité à 2 chiffres @P3', async ({ page, checkoutPage }) => {
        const card = createCard();

        await test.step('1., 2. et 3. Saisir le code « 12 », cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, card.number, card.expiry, '12');
        });

        await test.step('Vérifier le message « Le code de sécurité contient 3 chiffres. »', async () => {
          await expect(page.getByText('Le code de sécurité contient 3 chiffres.')).toBeVisible();
        });
      });

      test('PAY-10 - Champs de carte vides @P2', async ({ page, checkoutPage }) => {
        await test.step('1. Cocher les CGV sans remplir la carte', async () => {
          await checkoutPage.acceptTerms();
        });

        await test.step('2. Payer', async () => {
          await checkoutPage.clickPay();
        });

        await test.step('Vérifier les 4 messages des champs de la carte', async () => {
          await expect(page.getByText('Saisissez le nom du titulaire.')).toBeVisible();
          await expect(page.getByText('Saisissez le numéro de carte.')).toBeVisible();
          await expect(page.getByText("Date d'expiration invalide (format MM/AA).")).toBeVisible();
          await expect(page.getByText('Le code de sécurité contient 3 chiffres.')).toBeVisible();
        });
      });

      test('PAY-11 - CGV non acceptées @P1', async ({ page, checkoutPage, accountPage }) => {
        const card = createCard();

        await test.step('1. Remplir une carte valide sans cocher les CGV', async () => {
          await checkoutPage.fillCard(card.holder, card.number, card.expiry, card.cvc);
        });

        await test.step('2. Payer', async () => {
          await checkoutPage.clickPay();
        });

        await test.step('Vérifier le message « Vous devez accepter les conditions générales de vente. »', async () => {
          await expect(page.getByText('Vous devez accepter les conditions générales de vente.')).toBeVisible();
        });

        await test.step("Vérifier qu'aucune commande n'est créée (Alex a toujours ses 3 commandes)", async () => {
          await accountPage.gotoSection('commandes');
          await expect(accountPage.orderDetailLinks).toHaveCount(3);
        });
      });

      test('PAY-12 - Mise en forme automatique de la carte @P3', async ({ page, checkoutPage }) => {
        await test.step('1. Taper 4242424242424242 dans « Numéro de carte »', async () => {
          // on attend que la page soit bien chargée, sinon les espaces ne s'ajoutent pas
          await page.waitForLoadState();
          await checkoutPage.fillCardNumber('4242424242424242');
        });

        await test.step("2. Taper 1229 dans « Date d'expiration »", async () => {
          await checkoutPage.fillCardExpiry('1229');
        });

        await test.step('Vérifier « 4242 4242 4242 4242 » et « 12/29 »', async () => {
          await expect(checkoutPage.cardNumberInput).toHaveValue('4242 4242 4242 4242');
          await expect(checkoutPage.cardExpiryInput).toHaveValue('12/29');
        });
      });
    });
  });

  test.describe('Avec un nouveau compte', () => {
    // un nouveau client faker pour chaque test : il n'a ni adresse ni commande
    let user = createUser();

    test.beforeEach(async ({ registerPage, header }) => {
      user = createUser();
      await test.step('Créer un nouveau compte client', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });
    });

    test.describe('Adresse et récapitulatif', () => {
      test("CMD-06 - Livrer à une nouvelle adresse et l'enregistrer @P2", async ({ productPage, cartPage, checkoutPage, accountPage }) => {
        const address = createAddress();

        await test.step('1. Passer la commande', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step('2. et 3. Remplir le formulaire de nouvelle adresse', async () => {
          await checkoutPage.fillNewAddress(user.firstName, user.lastName, address.street, address.zipCode, address.city, address.phone);
        });

        await test.step('4. Cocher « Enregistrer cette adresse dans mon compte »', async () => {
          await checkoutPage.checkSaveAddress();
        });

        await test.step('5. Continuer vers la livraison', async () => {
          await checkoutPage.clickGoToShipping();
        });

        await test.step("Vérifier que l'étape Livraison affiche la nouvelle adresse", async () => {
          await expect(checkoutPage.deliveryAddress).toContainText(address.street);
          await expect(checkoutPage.deliveryAddress).toContainText(address.zipCode + ' ' + address.city);
        });

        await test.step('6. Ouvrir Mon compte, Mes adresses', async () => {
          await accountPage.gotoSection('adresses');
        });

        await test.step('Vérifier que l\'adresse apparaît sous le nom « Adresse 1 »', async () => {
          await expect(accountPage.mainContent).toContainText('Adresse 1');
          await expect(accountPage.mainContent).toContainText(address.street);
        });
      });

      test('CMD-10 - Client sans adresse enregistrée @P2', async ({ productPage, cartPage, checkoutPage }) => {
        await test.step('1. et 2. Ajouter un produit', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
        });

        await test.step('3. Passer la commande', async () => {
          await cartPage.goto();
          await cartPage.clickCheckout();
        });

        await test.step("Vérifier le formulaire d'adresse affiché directement, sans cartes d'adresse", async () => {
          await expect(checkoutPage.streetInput).toBeVisible();
          await expect(checkoutPage.newAddressRadio).toHaveCount(0);
        });

        await test.step('Vérifier le prénom et le nom pré-remplis', async () => {
          await expect(checkoutPage.firstNameInput).toHaveValue(user.firstName);
          await expect(checkoutPage.lastNameInput).toHaveValue(user.lastName);
        });
      });

      test('CMD-18 - Le récapitulatif reprend le panier et le code promo @P2', async ({ productPage, cartPage, checkoutPage }) => {
        const address = createAddress();

        await test.step('1. Ajouter 2 « Lampe de bureau Arco LED » et appliquer BIENVENUE10', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.increaseQuantity();
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.applyCoupon('BIENVENUE10');
          await expect(cartPage.discount).toBeVisible();
        });

        await test.step("2. Passer la commande jusqu'à l'étape Paiement", async () => {
          await cartPage.clickCheckout();
          await checkoutPage.fillStreet(address.street);
          await checkoutPage.fillZipCode(address.zipCode);
          await checkoutPage.fillCity(address.city);
          await checkoutPage.clickGoToShipping();
          await checkoutPage.chooseStandardShipping();
          await checkoutPage.clickGoToPayment();
          await expect(checkoutPage.paymentTitle).toBeVisible();
        });

        await test.step('Vérifier la lampe avec « Qté 2 » et 118,00 €', async () => {
          await expect(checkoutPage.orderSummary).toContainText('Lampe de bureau Arco LED');
          await expect(checkoutPage.orderSummary).toContainText('Qté 2');
          await expect(checkoutPage.orderSummary).toContainText('118,00');
        });

        await test.step('Vérifier la réduction -11,80 €, le total 106,20 € et le lien « Modifier le panier »', async () => {
          await expect(checkoutPage.summary).toContainText('Réduction (BIENVENUE10)');
          await expect(checkoutPage.summary).toContainText('-11,80');
          await expect(checkoutPage.total).toContainText('106,20');
          await expect(checkoutPage.editCartLink).toBeVisible();
        });
      });
    });

    test.describe('Commande payée', () => {
      // une vraie commande baisse le stock : on la passe une seule fois, sur Chromium
      test.beforeEach(async ({ browserName }) => {
        test.skip(browserName !== 'chromium', 'la commande baisse le stock : on la passe une seule fois, sur Chromium');
      });

      test('PAY-01 - Paiement par carte accepté @P1', async ({ productPage, cartPage, checkoutPage, confirmationPage }) => {
        const address = createAddress();
        const card = createCard();

        await test.step("Aller jusqu'à l'étape Paiement avec la lampe (59 €)", async () => {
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
        });

        await test.step('1. Saisir le titulaire et les données de carte', async () => {
          await checkoutPage.fillCard(card.holder, card.number, card.expiry, card.cvc);
        });

        await test.step('2. Cocher les CGV', async () => {
          await checkoutPage.acceptTerms();
        });

        await test.step('3. Cliquer sur « Payer 59,00 € »', async () => {
          await expect(checkoutPage.payButton).toContainText('Payer 59,00');
          await checkoutPage.clickPay();
        });

        // l'écran « Paiement en cours… » dure à peine 1 seconde : trop court pour le test, à vérifier à l'œil

        await test.step('Vérifier « Merci {prénom}, votre commande est confirmée. », la référence et le total', async () => {
          await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
          // référence au format RY-2026-0006 : RY, l'année, puis 4 chiffres
          await expect(confirmationPage.orderReference).toHaveText(/RY-\d{4}-\d{4}/);
          await expect(confirmationPage.orderTotal).toContainText('59,00');
        });

        await test.step("Vérifier le texte de l'e-mail de confirmation", async () => {
          await expect(confirmationPage.mainContent).toContainText('Un e-mail de confirmation a été envoyé à ' + user.email + '.');
        });
      });

      test('PAY-07 - Carte expirant le mois en cours @P3', async ({ productPage, cartPage, checkoutPage, confirmationPage }) => {
        const address = createAddress();
        const card = createCard();
        // mois et année en cours au format MM/AA (ex. 12/26)
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const year = String(new Date().getFullYear()).slice(2);
        const expiry = month + '/' + year;

        await test.step("Aller jusqu'à l'étape Paiement avec la lampe", async () => {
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
        });

        await test.step('1., 2. et 3. Saisir le mois et l\'année en cours, cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, card.number, expiry, card.cvc);
        });

        await test.step('Vérifier que le paiement est accepté', async () => {
          await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
        });
      });

      test('PAY-13 - Paiement par PayPal @P2', async ({ productPage, cartPage, checkoutPage, confirmationPage, accountPage }) => {
        const address = createAddress();

        await test.step("Aller jusqu'à l'étape Paiement avec la lampe", async () => {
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
        });

        await test.step('1. Cocher « PayPal »', async () => {
          await checkoutPage.choosePaypal();
        });

        await test.step('Vérifier que le formulaire de carte est masqué', async () => {
          await expect(checkoutPage.cardNumberInput).toBeHidden();
        });

        await test.step('2. et 3. Cocher les CGV et payer', async () => {
          await checkoutPage.acceptTerms();
          await checkoutPage.clickPay();
        });

        await test.step('Vérifier que la commande est confirmée', async () => {
          await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
        });

        await test.step('4. Ouvrir le détail de la commande dans Mon compte', async () => {
          await confirmationPage.clickFollowOrder();
        });

        await test.step('Vérifier le paiement « PayPal »', async () => {
          await expect(accountPage.mainContent).toContainText('PayPal');
        });
      });

      test('PAY-14 - Après la commande, le panier est vide et le stock diminue @P1', async ({ request, productPage, cartPage, checkoutPage, confirmationPage, header }) => {
        const address = createAddress();
        const card = createCard();
        let stockBefore = 0;

        await test.step('Lire le stock du « Coussin velours Moss » avec l\'API', async () => {
          const response = await request.get('/api/products.php', { params: { q: 'Coussin velours Moss' } });
          const data = await response.json();
          stockBefore = data.items[0].stock;
        });

        await test.step('1. Commander 1 « Coussin velours Moss » avec la carte acceptée', async () => {
          await productPage.goto('coussin-velours-moss');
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
          await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
        });

        await test.step("2. Vérifier que l'icône du panier n'affiche plus de chiffre", async () => {
          await expect(header.cartCount).toBeHidden();
        });

        await test.step('3. Vérifier que le stock du coussin a baissé de 1', async () => {
          const response = await request.get('/api/products.php', { params: { q: 'Coussin velours Moss' } });
          const data = await response.json();
          expect(data.items[0].stock).toBe(stockBefore - 1);
        });
      });

      test("PAY-15 - L'e-mail de confirmation de commande est envoyé @P1", async ({ request, productPage, cartPage, checkoutPage, confirmationPage }) => {
        const address = createAddress();
        const card = createCard();
        let reference = '';

        await test.step('1. Passer une commande', async () => {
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
          reference = await confirmationPage.orderReference.innerText();
        });

        await test.step('2. et Vérifier le sujet, les produits et le total du dernier e-mail de commande', async () => {
          const response = await request.get('/api/mails.php', {
            params: { to: user.email, type: 'commande', limit: 1 },
            headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
          });
          const mails = await response.json();
          expect(mails[0].subject).toBe('Confirmation de votre commande ' + reference);
          expect(mails[0].text).toContain('Lampe de bureau Arco LED');
          expect(mails[0].text).toContain('59,00');
        });
      });

      test('PAY-16 - La confirmation reprend la réduction @P2', async ({ productPage, cartPage, checkoutPage, confirmationPage }) => {
        const address = createAddress();
        const card = createCard();

        await test.step('1. Appliquer BIENVENUE10 sur 2 « Lampe de bureau Arco LED »', async () => {
          await productPage.goto('lampe-de-bureau-arco-led');
          await productPage.increaseQuantity();
          await productPage.addToCart();
          await expect(productPage.addedToCartMessage).toBeVisible();
          await cartPage.goto();
          await cartPage.applyCoupon('BIENVENUE10');
          await expect(cartPage.discount).toBeVisible();
        });

        await test.step('2. Commander avec la carte acceptée', async () => {
          await cartPage.clickCheckout();
          await checkoutPage.fillStreet(address.street);
          await checkoutPage.fillZipCode(address.zipCode);
          await checkoutPage.fillCity(address.city);
          await checkoutPage.clickGoToShipping();
          await checkoutPage.chooseStandardShipping();
          await checkoutPage.clickGoToPayment();
          await checkoutPage.payWithCard(card.holder, card.number, card.expiry, card.cvc);
        });

        await test.step('Vérifier « Réduction (BIENVENUE10) : -11,80 € » et « Total payé : 106,20 € »', async () => {
          await expect(confirmationPage.mainContent).toContainText('Réduction (BIENVENUE10)');
          await expect(confirmationPage.mainContent).toContainText('-11,80');
          await expect(confirmationPage.orderTotal).toContainText('106,20');
        });
      });

      test('PAY-18 - Retour arrière après le paiement @P3', async ({ page, productPage, cartPage, checkoutPage, confirmationPage, accountPage }) => {
        const address = createAddress();
        const card = createCard();

        await test.step('1. Payer une commande', async () => {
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
          await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
        });

        await test.step('2. Utiliser le bouton Précédent du navigateur', async () => {
          await page.goBack();
        });

        await test.step('Vérifier le panier vide avec « Votre panier est vide. »', async () => {
          await expect(cartPage.emptyCartTitle).toBeVisible();
          await expect(page.getByText('Votre panier est vide.')).toBeVisible();
        });

        await test.step("Vérifier qu'il n'y a qu'une seule commande dans le compte", async () => {
          await accountPage.gotoSection('commandes');
          await expect(accountPage.orderDetailLinks).toHaveCount(1);
        });
      });

      test('PAY-19 - Une carte refusée puis une carte acceptée aboutit à une seule commande @P1', async ({ productPage, cartPage, checkoutPage, confirmationPage, accountPage }) => {
        const address = createAddress();
        const card = createCard();
        let reference = '';

        await test.step("Aller jusqu'à l'étape Paiement avec la lampe (59 €)", async () => {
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
        });

        await test.step('1. Payer avec la carte refusée', async () => {
          await checkoutPage.payWithCard(card.holder, '4000 0000 0000 0002', card.expiry, card.cvc);
        });

        await test.step('Vérifier « Paiement refusé par votre banque. Essayez une autre carte. »', async () => {
          await expect(checkoutPage.paymentError).toHaveText('Paiement refusé par votre banque. Essayez une autre carte.');
        });

        await test.step('2. Ressaisir la carte acceptée, cocher les CGV et payer', async () => {
          await checkoutPage.payWithCard(card.holder, card.number, card.expiry, card.cvc);
        });

        await test.step('Vérifier « Merci {prénom}, votre commande est confirmée. » et « Total payé : 59,00 € »', async () => {
          await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
          await expect(confirmationPage.orderTotal).toContainText('59,00');
          reference = await confirmationPage.orderReference.innerText();
        });

        await test.step('3. Ouvrir Mon compte, Mes commandes', async () => {
          await accountPage.gotoSection('commandes');
        });

        await test.step('Vérifier une seule commande, avec la référence affichée à la confirmation', async () => {
          await expect(accountPage.orderDetailLinks).toHaveCount(1);
          await expect(accountPage.mainContent).toContainText(reference);
        });
      });

      test('PAY-20 - La nouvelle commande est consultable dans le compte @P2', async ({ productPage, cartPage, checkoutPage, confirmationPage, accountPage }) => {
        const address = createAddress();
        const card = createCard();
        let reference = '';

        await test.step('1. Payer avec la carte acceptée', async () => {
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
        });

        await test.step('2. Noter la référence affichée', async () => {
          await expect(confirmationPage.orderReference).toBeVisible();
          reference = await confirmationPage.orderReference.innerText();
        });

        await test.step('3. Cliquer sur « Suivre ma commande »', async () => {
          await confirmationPage.clickFollowOrder();
        });

        await test.step('Vérifier la même référence, le statut « En préparation » et le total 59,00 €', async () => {
          await expect(accountPage.mainContent).toContainText('Commande ' + reference);
          await expect(accountPage.orderStatus).toHaveText('En préparation');
          await expect(accountPage.mainContent).toContainText('59,00');
        });
      });
    });
  });
});
