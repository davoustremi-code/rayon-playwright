import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard } from '../utils/testData';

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

  test.describe('Commandes', () => {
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
});
