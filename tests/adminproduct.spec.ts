import { test, expect } from '../fixtures/fixtures';
import { AccountPage } from '../pages/AccountPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { ConfirmationPage } from '../pages/ConfirmationPage';
import { CookieBanner } from '../pages/CookieBanner';
import { ProductPage } from '../pages/ProductPage';
import { RegisterPage } from '../pages/RegisterPage';
import { createAddress, createCard, createUser } from '../utils/testData';

// « Produit réservé aux tests » : il est créé dans l'admin, hors ligne, et aucun autre test ne l'utilise.
const productId = 144;
const productName = 'Produit réservé aux tests';
const productSlug = 'produit-reserve-aux-tests';

// Suite des plans specs/back-office.md, specs/panier.md et specs/commande.md (mêmes ID que CAS-DE-TEST.md).
// Ces tests sont dans un fichier à part car ils sont lancés après tous les autres (projet « admin-produit ») :
// le produit est en ligne quelques secondes et la boutique passe à 140 produits.
test.describe("Back-office : stock, prix et retrait d'un produit", () => {
  test.beforeEach(async ({ homePage, cookieBanner, loginPage, header }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });

    await test.step('Se connecter avec le compte admin', async () => {
      await loginPage.goto();
      await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
      await expect(header.accountLink).toBeVisible();
    });
  });

  // lancé même si le test échoue : le produit ne doit pas rester en ligne
  test.afterEach(async ({ adminProductPage }) => {
    await test.step('Remettre le produit hors ligne avec un prix de 1 € et un stock de 0', async () => {
      await adminProductPage.goto(productId);
      await adminProductPage.fillPrice('1');
      await adminProductPage.uncheckOnline();
      await adminProductPage.updateStock('0');
      await expect(adminProductPage.successMessage).toBeVisible();
      await expect(adminProductPage.onlineCheckbox).not.toBeChecked();
    });
  });

  test('ADM-11 - Mettre un produit en rupture de stock @P2', async ({ adminProductPage, productPage }) => {
    await test.step('1. Mettre le produit en ligne avec un stock de 5', async () => {
      await adminProductPage.goto(productId);
      await expect(adminProductPage.title).toHaveText('Modifier : ' + productName);
      await adminProductPage.checkOnline();
      await adminProductPage.updateStock('5');
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('2. Ouvrir sa fiche dans la boutique', async () => {
      await productPage.goto(productSlug);
    });

    await test.step("Vérifier « En stock » et qu'on peut l'ajouter au panier", async () => {
      await expect(productPage.stockStatus).toHaveText('En stock');
      await expect(productPage.addToCartButton).toBeEnabled();
    });

    await test.step('3. Modifier le produit avec un stock de 0 et enregistrer', async () => {
      await adminProductPage.goto(productId);
      await adminProductPage.updateStock('0');
    });

    await test.step('Vérifier le message « Produit enregistré. »', async () => {
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('4. Ouvrir de nouveau sa fiche dans la boutique', async () => {
      await productPage.goto(productSlug);
    });

    await test.step('Vérifier « Rupture de stock » et le bouton « Indisponible »', async () => {
      await expect(productPage.stockStatus).toHaveText('Rupture de stock');
      await expect(productPage.unavailableButton).toBeDisabled();
      await expect(productPage.addToCartButton).not.toBeVisible();
    });
  });

  test('ADM-12 - Retirer un produit de la boutique @P2', async ({ page, header, adminProductPage, adminProductsPage, searchPage, productPage, infoPage }) => {
    await test.step('1. Mettre le produit en ligne', async () => {
      await adminProductPage.goto(productId);
      await expect(adminProductPage.title).toHaveText('Modifier : ' + productName);
      await adminProductPage.checkOnline();
      await adminProductPage.clickSave();
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('2. Rechercher le produit dans la boutique', async () => {
      await header.search(productName);
    });

    await test.step('Vérifier que la recherche le trouve', async () => {
      await expect(searchPage.productNames).toHaveText(productName);
    });

    await test.step('3. Cliquer sur « Retirer de la boutique » et accepter la confirmation', async () => {
      await adminProductPage.goto(productId);
      page.once('dialog', async (dialog) => {
        await dialog.accept();
      });
      // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
      await page.waitForLoadState();
      await adminProductPage.clickRemove();
    });

    await test.step('Vérifier le message « Produit retiré de la boutique (désactivé). »', async () => {
      await expect(adminProductsPage.removedMessage).toBeVisible();
    });

    await test.step('4. Rechercher de nouveau le produit dans la boutique', async () => {
      await header.search(productName);
    });

    await test.step('Vérifier que la recherche ne le trouve plus', async () => {
      await expect(searchPage.title).toHaveText('Résultats pour « ' + productName + ' »');
      await expect(searchPage.noResultTitle).toBeVisible();
    });

    await test.step('5. Ouvrir son ancienne adresse', async () => {
      await productPage.goto(productSlug);
    });

    await test.step("Vérifier la page d'erreur 404", async () => {
      await expect(infoPage.errorCode).toBeVisible();
      await expect(infoPage.errorTitle).toBeVisible();
    });
  });

  test('PAN-16 - Le prix change alors que le produit est au panier @P2', async ({ browser, adminProductPage }) => {
    // une deuxième fenêtre, sans connexion : le panier d'un visiteur
    const visitorPage = await browser.newPage();
    const visitorCookieBanner = new CookieBanner(visitorPage);
    const visitorProductPage = new ProductPage(visitorPage);
    const visitorCartPage = new CartPage(visitorPage);

    await test.step("1. Dans l'admin, mettre le produit en ligne à 20 €", async () => {
      await adminProductPage.goto(productId);
      await expect(adminProductPage.title).toHaveText('Modifier : ' + productName);
      await adminProductPage.fillPrice('20');
      await adminProductPage.checkOnline();
      await adminProductPage.updateStock('5');
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('2. En tant que visiteur, ajouter le produit et ouvrir le panier', async () => {
      await visitorProductPage.goto(productSlug);
      await visitorCookieBanner.acceptAll();
      await visitorProductPage.addToCart();
      await expect(visitorProductPage.addedToCartMessage).toBeVisible();
      await visitorCartPage.goto();
    });

    await test.step('Vérifier le sous-total de 20,00 €', async () => {
      await expect(visitorCartPage.subtotal).toContainText('20,00');
    });

    await test.step("3. Dans l'admin, passer le prix à 30 €", async () => {
      await adminProductPage.goto(productId);
      await adminProductPage.fillPrice('30');
      await adminProductPage.clickSave();
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('4. Recharger le panier du visiteur', async () => {
      await visitorCartPage.goto();
    });

    await test.step('Vérifier le nouveau prix : 30,00 € sur la ligne et dans le sous-total', async () => {
      await expect(visitorCartPage.getLine(productName)).toContainText('30,00');
      await expect(visitorCartPage.subtotal).toContainText('30,00');
    });

    await visitorPage.close();
  });

  test('PAY-21 - Le prix change pendant que le client est sur la page de paiement @P1', async ({ browser, adminProductPage }) => {
    // parcours long (admin + commande complète) : on laisse plus de temps que les 30 secondes par défaut
    test.slow();

    const user = createUser();
    const address = createAddress();
    // une deuxième fenêtre : un nouveau client qui passe une commande
    const clientPage = await browser.newPage();
    const clientCookieBanner = new CookieBanner(clientPage);
    const clientRegisterPage = new RegisterPage(clientPage);
    const clientProductPage = new ProductPage(clientPage);
    const clientCartPage = new CartPage(clientPage);
    const clientCheckoutPage = new CheckoutPage(clientPage);
    const clientConfirmationPage = new ConfirmationPage(clientPage);
    const clientAccountPage = new AccountPage(clientPage);

    await test.step("1. Dans l'admin, mettre le produit en ligne à 60 €", async () => {
      await adminProductPage.goto(productId);
      await expect(adminProductPage.title).toHaveText('Modifier : ' + productName);
      await adminProductPage.fillPrice('60');
      await adminProductPage.checkOnline();
      await adminProductPage.updateStock('5');
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step("2. Avec un nouveau client, aller jusqu'à l'étape Paiement", async () => {
      await clientRegisterPage.goto();
      await clientCookieBanner.acceptAll();
      await clientRegisterPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
      await expect(clientAccountPage.welcomeTitle).toHaveText('Bonjour ' + user.firstName);
      await clientProductPage.goto(productSlug);
      await clientProductPage.addToCart();
      await expect(clientProductPage.addedToCartMessage).toBeVisible();
      await clientCartPage.goto();
      await clientCartPage.clickCheckout();
      await clientCheckoutPage.fillStreet(address.street);
      await clientCheckoutPage.fillZipCode(address.zipCode);
      await clientCheckoutPage.fillCity(address.city);
      await clientCheckoutPage.clickGoToShipping();
      await clientCheckoutPage.chooseStandardShipping();
      await clientCheckoutPage.clickGoToPayment();
    });

    await test.step('Vérifier le bouton « Payer 60,00 € »', async () => {
      await expect(clientCheckoutPage.payButton).toContainText('60,00');
    });

    await test.step("3. Dans l'admin, passer le prix à 70 €", async () => {
      await adminProductPage.goto(productId);
      await adminProductPage.fillPrice('70');
      await adminProductPage.clickSave();
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('4. Sans recharger la page, le client paie avec PayPal', async () => {
      await clientCheckoutPage.choosePaypal();
      await clientCheckoutPage.acceptTerms();
      await clientCheckoutPage.clickPay();
    });

    await test.step('Vérifier le message et le nouveau montant sur le bouton', async () => {
      await expect(clientCheckoutPage.paymentError).toHaveText('Le montant de votre commande a changé. Vérifiez le nouveau total avant de payer.');
      await expect(clientCheckoutPage.payButton).toContainText('70,00');
      await expect(clientCheckoutPage.total).toContainText('70,00');
    });

    await test.step("Vérifier dans Mon compte qu'aucune commande n'est créée", async () => {
      await clientAccountPage.gotoSection('commandes');
      await expect(clientAccountPage.noOrderTitle).toBeVisible();
    });

    await test.step('5. Revenir au paiement et payer le nouveau montant', async () => {
      await clientCheckoutPage.gotoStep('paiement');
      await clientCheckoutPage.choosePaypal();
      await clientCheckoutPage.acceptTerms();
      await clientCheckoutPage.clickPay();
    });

    await test.step('Vérifier que la commande est confirmée avec un total de 70,00 €', async () => {
      await expect(clientConfirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
      await expect(clientConfirmationPage.orderTotal).toContainText('70,00');
    });

    await clientPage.close();
  });

  test("PAY-17 - Stock épuisé entre l'ajout au panier et le paiement @P3", async ({ browser, adminProductPage }) => {
    // parcours long, comme PAY-21
    test.slow();

    const user = createUser();
    const address = createAddress();
    const card = createCard();
    // une deuxième fenêtre : un nouveau client qui passe une commande
    const clientPage = await browser.newPage();
    const clientCookieBanner = new CookieBanner(clientPage);
    const clientRegisterPage = new RegisterPage(clientPage);
    const clientProductPage = new ProductPage(clientPage);
    const clientCartPage = new CartPage(clientPage);
    const clientCheckoutPage = new CheckoutPage(clientPage);
    const clientAccountPage = new AccountPage(clientPage);

    await test.step("1. Dans l'admin, mettre le produit en ligne avec un stock de 5", async () => {
      await adminProductPage.goto(productId);
      await expect(adminProductPage.title).toHaveText('Modifier : ' + productName);
      await adminProductPage.checkOnline();
      await adminProductPage.updateStock('5');
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step("2. Avec un nouveau client, mettre 2 exemplaires au panier et aller jusqu'à l'étape Paiement", async () => {
      await clientRegisterPage.goto();
      await clientCookieBanner.acceptAll();
      await clientRegisterPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
      await expect(clientAccountPage.welcomeTitle).toHaveText('Bonjour ' + user.firstName);
      await clientProductPage.goto(productSlug);
      await clientProductPage.fillQuantity('2');
      await clientProductPage.addToCart();
      await expect(clientProductPage.addedToCartMessage).toBeVisible();
      await clientCartPage.goto();
      await clientCartPage.clickCheckout();
      await clientCheckoutPage.fillStreet(address.street);
      await clientCheckoutPage.fillZipCode(address.zipCode);
      await clientCheckoutPage.fillCity(address.city);
      await clientCheckoutPage.clickGoToShipping();
      await clientCheckoutPage.chooseStandardShipping();
      await clientCheckoutPage.clickGoToPayment();
    });

    await test.step('Vérifier le bouton « Payer 6,90 € » (2 produits à 1 € + 4,90 € de livraison)', async () => {
      await expect(clientCheckoutPage.payButton).toContainText('6,90');
    });

    await test.step("3. Dans l'admin, passer le stock à 1", async () => {
      await adminProductPage.goto(productId);
      await adminProductPage.updateStock('1');
      await expect(adminProductPage.successMessage).toBeVisible();
    });

    await test.step('4. Le client paie avec la carte acceptée', async () => {
      await clientCheckoutPage.payWithCard(card.holder, card.number, card.expiry, card.cvc);
    });

    await test.step('Vérifier le message « Stock insuffisant »', async () => {
      await expect(clientCheckoutPage.paymentError).toHaveText('Stock insuffisant pour « ' + productName + ' » (1 disponible(s)). Modifiez votre panier.');
    });

    await test.step("Vérifier dans Mon compte qu'aucune commande n'est créée", async () => {
      await clientAccountPage.gotoSection('commandes');
      await expect(clientAccountPage.noOrderTitle).toBeVisible();
    });

    await clientPage.close();
  });
});
