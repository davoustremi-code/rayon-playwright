import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard } from '../utils/testData';

// Smoke test : vérifier rapidement que le site est utilisable.
// Cas du cahier : NAV-01, NAV-02, CAT-01, PDP-01, CNX-01
// + un achat complet par un nouveau client (le parcours le plus important du site).
// API-02 (aussi tagué @smoke) est dans tests/api/products.spec.ts.
// Seul l'achat modifie les données (compte, commande, stock du vase) : faire une remise à zéro de temps en temps.

test.describe('Smoke - interface', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step('Ouvrir le site et accepter les cookies', async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
    });
  });

  test("NAV-01 - L'accueil s'affiche @smoke @P1", async ({ page, homePage }) => {
    await test.step("1. Ouvrir l'accueil du site", async () => {
      await homePage.goto();
    });

    await test.step("Vérifier le titre de l'onglet et le titre principal", async () => {
      await expect(page).toHaveTitle('Rayon : la boutique en ligne pour toute la maison');
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });

    await test.step('Vérifier les boutons « Voir les promos » et « Les nouveautés »', async () => {
      await expect(homePage.promosButton).toBeVisible();
      await expect(homePage.newProductsButton).toBeVisible();
    });
  });

  test('NAV-02 - Le menu principal liste les 8 rayons et Promos @smoke @P1', async ({ homePage, header }) => {
    await test.step("1. Ouvrir l'accueil", async () => {
      await homePage.goto();
    });

    await test.step('2. Vérifier les liens de la barre des rayons dans le bon ordre', async () => {
      await expect(header.rayonsLinks).toHaveText([
        'High-tech',
        'Maison & déco',
        'Cuisine',
        'Mode',
        'Sport & outdoor',
        'Beauté & bien-être',
        'Jeux & loisirs',
        'Jardin & bricolage',
        'Promos',
      ]);
    });
  });

  test("CAT-01 - La page d'un rayon s'affiche @smoke @P1", async ({ page, header, catalogPage }) => {
    await test.step('1. Cliquer sur « High-tech » dans la barre des rayons', async () => {
      await header.goToRayon('High-tech');
    });

    await test.step('Vérifier le titre et le sous-titre du rayon', async () => {
      await expect(catalogPage.title).toHaveText('High-tech');
      await expect(page.getByText('Smartphones, ordinateurs, son et image')).toBeVisible();
    });

    await test.step('Vérifier le compteur « 23 produits » et les 12 cartes affichées', async () => {
      await expect(catalogPage.productCount).toHaveText('23 produits');
      await expect(catalogPage.productCards).toHaveCount(12);
    });

    await test.step("Vérifier le fil d'Ariane et la pastille « Tout » active", async () => {
      await expect(catalogPage.breadcrumbItems).toHaveText(['Accueil', 'High-tech']);
      await expect(catalogPage.allChip).toHaveAttribute('aria-current', 'page');
    });
  });

  test('PDP-01 - La fiche produit affiche toutes les informations @smoke @P1', async ({ productPage }) => {
    await test.step('1. Ouvrir la fiche « Smartphone Orbe A54 »', async () => {
      await productPage.goto('smartphone-orbe-a54');
    });

    await test.step('Vérifier la marque, le titre, la note et la référence', async () => {
      await expect(productPage.getBrandLink('Orbe')).toBeVisible();
      await expect(productPage.title).toHaveText('Smartphone Orbe A54');
      await expect(productPage.mainContent).toContainText('3,7/5');
      await expect(productPage.reviewsLink).toHaveText('6 avis');
      await expect(productPage.mainContent).toContainText('Réf. RY-10021');
    });

    await test.step("Vérifier le prix, le prix de référence et l'économie", async () => {
      // on ne met pas le « € » : l'espace devant est un espace spécial (insécable)
      await expect(productPage.price).toContainText('349,00');
      await expect(productPage.price).toContainText('Prix de référence 399,00');
      await expect(productPage.mainContent).toContainText('Vous économisez 50,00');
    });

    await test.step('Vérifier le statut « En stock »', async () => {
      await expect(productPage.stockStatus).toHaveText('En stock');
    });
  });

  test('CNX-01 - Connexion réussie @smoke @P1', async ({ page, loginPage, accountPage, header }) => {
    await test.step('1. Ouvrir « Se connecter »', async () => {
      await header.loginLink.click();
    });

    await test.step("2. Saisir l'e-mail et le mot de passe du compte client", async () => {
      await loginPage.fillEmail(process.env.LOGIN_EMAIL!);
      await loginPage.fillPassword(process.env.LOGIN_PASSWORD!);
    });

    await test.step('3. Cliquer sur « Se connecter »', async () => {
      await loginPage.clickLogin();
    });

    await test.step('Vérifier la page Mon compte et le message de bienvenue', async () => {
      await expect(page).toHaveURL(/compte/);
      await expect(accountPage.title).toBeVisible();
      await expect(accountPage.successMessage).toHaveText('Bonjour Alex, vous êtes connecté.');
    });

    await test.step("Vérifier que l'en-tête affiche « Bonjour Alex »", async () => {
      await expect(header.accountLink).toHaveText('Bonjour Alex');
    });
  });

  test('ACHAT - Achat complet par un nouveau client @smoke @P1', async ({ page, registerPage, productPage, header, cartPage, checkoutPage, confirmationPage, loginPage, adminProductPage, accountPage }) => {
    const user = createUser();
    const address = createAddress();
    const card = createCard();

    await test.step("0. Remettre 32 « Vase en grès Terra » en stock depuis l'admin", async () => {
      await loginPage.goto();
      await loginPage.fillEmail(process.env.ADMIN_EMAIL!);
      await loginPage.fillPassword(process.env.ADMIN_PASSWORD!);
      await loginPage.clickLogin();
      // on attend que la connexion soit finie avant d'ouvrir l'admin
      await expect(header.accountLink).toBeVisible();
      await adminProductPage.goto(35);
      await adminProductPage.updateStock('32');
      await expect(adminProductPage.successMessage).toBeVisible();
      // on se déconnecte pour créer ensuite le compte du nouveau client
      await accountPage.goto();
      await accountPage.logout();
      await expect(header.loginLink).toBeVisible();
    });

    await test.step('1. Créer un compte client', async () => {
      await registerPage.goto();
      await registerPage.misterRadio.check();
      await registerPage.fillFirstName(user.firstName);
      await registerPage.fillLastName(user.lastName);
      await registerPage.fillEmail(user.email);
      await registerPage.fillPassword(user.password);
      await registerPage.acceptTerms();
      await registerPage.clickCreateAccount();
      await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
    });

    await test.step('2. Ajouter « Vase en grès Terra » (39 €) au panier', async () => {
      await productPage.goto('vase-en-gres-terra');
      await productPage.addToCart();
      await expect(productPage.addedToCartMessage).toBeVisible();
      await expect(header.cartCount).toHaveText('1');
    });

    await test.step('3. Ouvrir le panier et vérifier les montants', async () => {
      await cartPage.goto();
      await expect(cartPage.cartLines).toHaveCount(1);
      // sous 50 € : la livraison standard est payante (4,90 €)
      await expect(cartPage.subtotal).toContainText('39,00');
      await expect(cartPage.summary).toContainText('4,90');
      await expect(cartPage.total).toContainText('43,90');
    });

    await test.step('4. Passer la commande et saisir une adresse de livraison', async () => {
      await cartPage.clickCheckout();
      await checkoutPage.fillStreet(address.street);
      await checkoutPage.fillZipCode(address.zipCode);
      await checkoutPage.fillCity(address.city);
      await checkoutPage.fillPhone(address.phone);
      await checkoutPage.clickGoToShipping();
    });

    await test.step('5. Choisir la livraison standard', async () => {
      await checkoutPage.chooseStandardShipping();
      await checkoutPage.clickGoToPayment();
      await expect(checkoutPage.total).toContainText('43,90');
    });

    await test.step('6. Payer avec la carte de test acceptée', async () => {
      await checkoutPage.fillCardHolder(card.holder);
      await checkoutPage.fillCardNumber(card.number);
      await checkoutPage.fillCardExpiry(card.expiry);
      await checkoutPage.fillCardCvc(card.cvc);
      await checkoutPage.acceptTerms();
      await checkoutPage.clickPay();
    });

    await test.step('Vérifier la confirmation de commande', async () => {
      // le paiement prend environ 1 seconde : toHaveURL attend tout seul
      await expect(page).toHaveURL(/confirmation/);
      await expect(confirmationPage.title).toHaveText('Merci ' + user.firstName + ', votre commande est confirmée.');
      // référence au format RY-2026-0006 : RY, l'année, puis 4 chiffres
      await expect(confirmationPage.orderReference).toHaveText(/RY-\d{4}-\d{4}/);
      await expect(confirmationPage.orderTotal).toContainText('43,90');
    });

    await test.step('Vérifier que le panier est vide', async () => {
      await expect(header.cartCount).toBeHidden();
    });
  });
});
