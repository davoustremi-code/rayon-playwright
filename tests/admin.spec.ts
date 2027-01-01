import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard, createProduct } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/back-office.md (même ID que CAS-DE-TEST.md).
// ADM-01 (visiteur non connecté) est déjà vérifié dans SEC-01 (security.spec.ts).
test.describe('Back-office', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Accès', () => {
    test('ADM-02 - Un client ne peut pas accéder au back-office @P1', async ({ page, loginPage, header }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
        
      await test.step("1. et Vérifier l'adresse admin/ : code 403 et accès refusé", async () => {
        // page.goto() renvoie la réponse du site, c'est là qu'on lit le code HTTP
        const response = await page.goto('/admin/');
        expect(response!.status()).toBe(403);
        await expect(page.getByText('Accès réservé aux administrateurs.')).toBeVisible();
      });
    });
  });

  test.describe('Tableau de bord', () => {
    test("ADM-03 - Tableau de bord de l'administration @smoke @P2", async ({ loginPage, header, adminPage }) => {
      await test.step('Se connecter avec le compte admin', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
      });

      await test.step('1. et 2. Survoler « Bonjour ... » et cliquer sur « Administration »', async () => {
        await header.hoverAccount();
        await header.clickAdmin();
      });

      await test.step('Vérifier le titre et le bandeau « Mode administrateur »', async () => {
        await expect(adminPage.title).toHaveText('Tableau de bord');
        await expect(adminPage.adminBanner).toBeVisible();
      });

      // on ne vérifie pas la valeur des chiffres : elle change à chaque commande passée par les autres tests
      await test.step('Vérifier que les 4 chiffres sont affichés', async () => {
        await expect(adminPage.revenueLabel).toBeVisible();
        await expect(adminPage.ordersLabel).toBeVisible();
        await expect(adminPage.toShipLabel).toBeVisible();
        await expect(adminPage.clientsLabel).toBeVisible();
      });

      await test.step('Vérifier les tableaux « Dernières commandes » et « Stock faible ou épuisé »', async () => {
        await expect(adminPage.lastOrdersTitle).toBeVisible();
        await expect(adminPage.lowStockTitle).toBeVisible();
      });
    });
  });

  test.describe('Commandes', () => {
    test('ADM-04 - Filtrer les commandes par statut @P2', async ({ loginPage, header, adminOrdersPage }) => {
      await test.step('Se connecter avec le compte admin', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
      });

      await test.step('1. Ouvrir « Commandes »', async () => {
        await adminOrdersPage.goto();
        await expect(adminOrdersPage.title).toHaveText('Commandes');
      });

      await test.step('2. et 3. Choisir le statut « Livrée » et cliquer sur « Filtrer »', async () => {
        await adminOrdersPage.chooseDeliveredStatus();
        await adminOrdersPage.clickFilter();
      });

      await test.step('Vérifier que seules les commandes « Livrée » sont affichées', async () => {
        // d'abord : plus aucune ligne avec un autre statut (Playwright attend que la page filtrée soit chargée)
        await expect(adminOrdersPage.orderRows.filter({ hasNotText: 'Livrée' })).toHaveCount(0);
        // ensuite : la liste n'est pas vide, on retrouve une commande livrée des données de démonstration
        await expect(adminOrdersPage.orderRows.filter({ hasText: 'RY-2026-0001' })).toBeVisible();
      });
    });

    // Le cahier utilise RY-2026-0003, mais c'est une commande d'Alex qui sert à d'autres tests (CPT-01, CPT-02) :
    // ici un nouveau client passe sa propre commande.
    test('ADM-06 - Expédier une commande en prévenant le client @P1', async ({ browserName, request, registerPage, loginPage, header, productPage, cartPage, checkoutPage, confirmationPage, adminOrderPage, accountPage }) => {
      test.skip(browserName !== 'chromium', 'le test passe une vraie commande : une seule fois, sur Chromium');
      const user = createUser();
      const address = createAddress();
      const card = createCard();
      let reference = '';

      await test.step('Créer un nouveau compte client', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('Passer une commande avec la lampe', async () => {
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
        // on garde la référence pour retrouver la commande dans le back-office
        reference = await confirmationPage.orderReference.innerText();
      });

      await test.step('Se déconnecter puis se connecter avec le compte admin', async () => {
        await header.logout();
        await expect(header.loginLink).toBeVisible();
        await loginPage.goto();
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
      });

      await test.step('1. Ouvrir la commande dans le back-office', async () => {
        await adminOrderPage.openOrder(reference);
        await expect(adminOrderPage.title).toContainText(reference);
      });

      await test.step('2. Choisir « Expédiée » en laissant cochée « Prévenir le client par e-mail »', async () => {
        await adminOrderPage.chooseShippedStatus();
        await expect(adminOrderPage.notifyCheckbox).toBeChecked();
      });

      await test.step('3. Cliquer sur « Mettre à jour »', async () => {
        await adminOrderPage.clickUpdate();
      });

      await test.step('Vérifier le message « Statut mis à jour : Expédiée. »', async () => {
        await expect(adminOrderPage.successMessage).toHaveText('Statut mis à jour : Expédiée.');
      });

      await test.step("Vérifier l'e-mail « Votre commande ... est en route » avec un numéro de suivi", async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'statut_commande' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(1);
        expect(mails[0].subject).toBe('Votre commande ' + reference + ' est en route');
        expect(mails[0].text).toContain('Numéro de suivi : RY');
      });

      await test.step('4. Se connecter en client et ouvrir la commande', async () => {
        await header.logout();
        await expect(header.loginLink).toBeVisible();
        await loginPage.goto();
        await loginPage.login(user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
        await accountPage.gotoOrder(reference);
      });

      await test.step("Vérifier que la commande est « Expédiée » et qu'on ne peut plus l'annuler", async () => {
        await expect(accountPage.orderStatus).toHaveText('Expédiée');
        await expect(accountPage.cancelOrderButton).toHaveCount(0);
      });
    });

    // Le cahier utilisait RY-2026-0003 et la glacière, mais d'autres tests s'en servent :
    // ici un nouveau client commande un hamac, qu'aucun autre test n'achète.
    test("ADM-18 - Annuler une commande depuis l'admin remet le stock et prévient le client @P2", async ({ browserName, request, registerPage, loginPage, header, productPage, cartPage, checkoutPage, confirmationPage, adminOrderPage }) => {
      test.skip(browserName !== 'chromium', 'le stock du hamac est comparé avant / après : une seule fois, sur Chromium');
      const user = createUser();
      const address = createAddress();
      const card = createCard();
      let reference = '';
      let stockAfterOrder = 0;

      await test.step('Créer un nouveau compte client', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('Commander 1 « Hamac double coton »', async () => {
        await productPage.goto('hamac-double-coton');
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

      await test.step("1. Lire le stock du hamac avec l'API", async () => {
        const response = await request.get('/api/products.php', { params: { id: 139 } });
        const data = await response.json();
        stockAfterOrder = data.stock;
      });

      await test.step('2. Se connecter avec le compte admin et ouvrir la commande', async () => {
        await header.logout();
        await expect(header.loginLink).toBeVisible();
        await loginPage.goto();
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
        await adminOrderPage.openOrder(reference);
        await expect(adminOrderPage.title).toContainText(reference);
      });

      await test.step('3. Choisir « Annulée » en laissant cochée « Prévenir le client par e-mail »', async () => {
        await adminOrderPage.chooseCancelledStatus();
        await expect(adminOrderPage.notifyCheckbox).toBeChecked();
      });

      await test.step('4. Cliquer sur « Mettre à jour »', async () => {
        await adminOrderPage.clickUpdate();
      });

      await test.step('Vérifier le message « Statut mis à jour : Annulée. »', async () => {
        await expect(adminOrderPage.successMessage).toHaveText('Statut mis à jour : Annulée.');
      });

      await test.step('Vérifier que le hamac est revenu en stock', async () => {
        const response = await request.get('/api/products.php', { params: { id: 139 } });
        const data = await response.json();
        expect(data.stock).toBe(stockAfterOrder + 1);
      });

      await test.step("Vérifier que le client a reçu l'e-mail « Votre commande ... est annulée »", async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'statut_commande' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(1);
        expect(mails[0].subject).toBe('Votre commande ' + reference + ' est annulée');
      });
    });

    test('ADM-20 - Réactiver une commande annulée retire le produit du stock @P2', async ({ browserName, request, registerPage, loginPage, header, productPage, cartPage, checkoutPage, confirmationPage, adminOrderPage }) => {
      // on compare le stock avant / après : un seul navigateur, et un produit qu'aucun autre test n'achète
      test.skip(browserName !== 'chromium', 'le stock du plaid est comparé avant / après : une seule fois, sur Chromium');
      const user = createUser();
      const address = createAddress();
      const card = createCard();
      let reference = '';
      let stockAfterOrder = 0;

      await test.step('Créer un nouveau compte client', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('Commander 1 « Plaid en laine Alpage »', async () => {
        await productPage.goto('plaid-en-laine-alpage');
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

      await test.step("1. Lire le stock du plaid avec l'API", async () => {
        const response = await request.get('/api/products.php', { params: { id: 37 } });
        const data = await response.json();
        stockAfterOrder = data.stock;
      });

      await test.step('2. Se connecter avec le compte admin et ouvrir la commande', async () => {
        await header.logout();
        await expect(header.loginLink).toBeVisible();
        await loginPage.goto();
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
        await adminOrderPage.openOrder(reference);
      });

      await test.step('3. Annuler la commande', async () => {
        await adminOrderPage.chooseCancelledStatus();
        await adminOrderPage.clickUpdate();
        await expect(adminOrderPage.successMessage).toHaveText('Statut mis à jour : Annulée.');
      });

      await test.step('Vérifier que le plaid est revenu en stock', async () => {
        const response = await request.get('/api/products.php', { params: { id: 37 } });
        const data = await response.json();
        expect(data.stock).toBe(stockAfterOrder + 1);
      });

      await test.step('4. Remettre la commande « En préparation »', async () => {
        await adminOrderPage.choosePreparingStatus();
        await adminOrderPage.clickUpdate();
        await expect(adminOrderPage.successMessage).toHaveText('Statut mis à jour : En préparation.');
      });

      await test.step('Vérifier que le plaid est de nouveau retiré du stock', async () => {
        const response = await request.get('/api/products.php', { params: { id: 37 } });
        const data = await response.json();
        expect(data.stock).toBe(stockAfterOrder);
      });

      await test.step('Annuler à nouveau la commande pour rendre le plaid au stock', async () => {
        await adminOrderPage.chooseCancelledStatus();
        await adminOrderPage.clickUpdate();
        await expect(adminOrderPage.successMessage).toHaveText('Statut mis à jour : Annulée.');
      });
    });
  });

  test.describe('Produits', () => {
    // Le produit est créé hors ligne : en ligne, il ferait passer le catalogue à 140 produits
    // et les tests qui attendent 139 produits échoueraient.
    test('ADM-08 - Créer un produit @P2', async ({ browserName, loginPage, header, adminProductsPage, adminProductPage, searchPage }) => {
      test.skip(browserName !== 'chromium', 'le test crée un produit dans le back-office : une seule fois, sur Chromium');
      const product = createProduct();

      await test.step('Se connecter avec le compte admin', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
      });

      await test.step('1. Ouvrir « Produits » puis « Nouveau produit »', async () => {
        await adminProductsPage.goto();
        await expect(adminProductsPage.title).toHaveText('Produits');
        await adminProductsPage.clickNewProduct();
        await expect(adminProductPage.title).toHaveText('Nouveau produit');
      });

      await test.step('2. Remplir le formulaire et décocher « En ligne »', async () => {
        await adminProductPage.fillProductForm(product.name, product.brand, product.subCategory, product.price, product.stock, product.shortDescription);
        await adminProductPage.uncheckOnline();
        // important : le produit ne doit jamais apparaître dans la boutique
        await expect(adminProductPage.onlineCheckbox).not.toBeChecked();
      });

      await test.step('3. Enregistrer', async () => {
        await adminProductPage.clickSave();
      });

      await test.step('Vérifier le message « Produit créé. »', async () => {
        await expect(adminProductPage.createdMessage).toBeVisible();
      });

      await test.step('4. Rechercher le produit dans la liste du back-office', async () => {
        await adminProductsPage.goto();
        await adminProductsPage.searchProduct(product.name);
      });

      await test.step("Vérifier le sous-rayon, le prix, le stock et qu'il n'est pas en ligne", async () => {
        const productRow = adminProductsPage.getProductRow(product.name);
        await expect(productRow).toContainText('Luminaires');
        await expect(productRow).toContainText('42,00');
        await expect(productRow.getByRole('cell', { name: '5', exact: true })).toBeVisible();
        await expect(productRow.getByRole('cell', { name: 'Non', exact: true })).toBeVisible();
      });

      await test.step('5. Rechercher le produit dans la boutique', async () => {
        await header.search(product.name);
      });

      await test.step("Vérifier que la boutique ne l'affiche pas", async () => {
        await expect(searchPage.title).toHaveText('Résultats pour « ' + product.name + ' »');
        await expect(searchPage.noResultTitle).toBeVisible();
      });
    });
  });

  test.describe('Clients', () => {
    // Le cahier utilise le compte de Marie, mais d'autres tests peuvent s'en servir au même moment :
    // ici on bloque un nouveau client créé pour le test.
    test('ADM-13 - Bloquer puis débloquer un client @P2', async ({ registerPage, loginPage, header, adminClientsPage }) => {
      const user = createUser();

      await test.step('Créer un nouveau compte client puis se déconnecter', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
        await header.logout();
        await expect(header.loginLink).toBeVisible();
      });

      await test.step('1. Se connecter avec le compte admin et ouvrir « Clients »', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
        await adminClientsPage.goto();
        await expect(adminClientsPage.title).toHaveText('Clients');
        await expect(adminClientsPage.getClientRow(user.email)).toContainText('Actif');
      });

      await test.step('2. Cliquer sur « Bloquer » sur la ligne du client', async () => {
        await adminClientsPage.blockClient(user.email);
      });

      await test.step('Vérifier le message et le statut « Bloqué »', async () => {
        await expect(adminClientsPage.successMessage).toBeVisible();
        await expect(adminClientsPage.getClientRow(user.email)).toContainText('Bloqué');
      });

      await test.step('3. Essayer de se connecter avec le client bloqué', async () => {
        await header.logout();
        await expect(header.loginLink).toBeVisible();
        await loginPage.goto();
        await loginPage.login(user.email, user.password);
      });

      await test.step('Vérifier que la connexion est refusée', async () => {
        await expect(loginPage.errorMessage).toHaveText('Ce compte est bloqué. Contactez le service client.');
      });

      await test.step('4. Se reconnecter en admin et cliquer sur « Débloquer »', async () => {
        await loginPage.login(process.env.ADMIN_EMAIL!, process.env.ADMIN_PASSWORD!);
        await expect(header.accountLink).toBeVisible();
        await adminClientsPage.goto();
        await adminClientsPage.unblockClient(user.email);
        await expect(adminClientsPage.successMessage).toBeVisible();
        await expect(adminClientsPage.getClientRow(user.email)).toContainText('Actif');
      });

      await test.step('Vérifier que le client peut de nouveau se connecter', async () => {
        await header.logout();
        await expect(header.loginLink).toBeVisible();
        await loginPage.goto();
        await loginPage.login(user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });
    });
  });
});
