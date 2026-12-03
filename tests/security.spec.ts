import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/securite.md (même ID que CAS-DE-TEST.md).
// Ce fichier traverse plusieurs pages, comme smoke.spec.ts : il n'a pas de Page Object à lui.
// SEC-09 (client bloqué pendant sa session) n'est pas automatisé : il faut le back-office.
test.describe('Sécurité', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Pages réservées', () => {
    test('SEC-01 - Les pages réservées exigent une connexion @P1', async ({ accountPage, checkoutPage, confirmationPage, adminPage, loginPage }) => {
      await test.step('1. et Vérifier « Mon compte » sans être connecté : page de connexion', async () => {
        await accountPage.goto();
        await expect(loginPage.title).toHaveText('Se connecter');
        await expect(loginPage.redirectMessage).toBeVisible();
      });

      await test.step('2. et Vérifier la commande sans être connecté : page de connexion', async () => {
        await checkoutPage.goto();
        await expect(loginPage.title).toHaveText('Se connecter');
        await expect(loginPage.redirectMessage).toBeVisible();
      });

      await test.step('3. et Vérifier la confirmation de RY-2026-0001 sans être connecté : page de connexion', async () => {
        await confirmationPage.goto('RY-2026-0001');
        await expect(loginPage.title).toHaveText('Se connecter');
        await expect(loginPage.redirectMessage).toBeVisible();
      });

      await test.step('4. et Vérifier le back-office sans être connecté : page de connexion', async () => {
        // ici le site ne met pas le message « Connectez-vous pour accéder à cette page. »
        await adminPage.goto();
        await expect(loginPage.title).toHaveText('Se connecter');
      });
    });

    test("SEC-02 - Un client ne voit pas les commandes d'un autre client @P1", async ({ loginPage, header, accountPage, confirmationPage, infoPage }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step('1. et Vérifier le détail de RY-2026-0004 (commande de Marie) : « Commande introuvable »', async () => {
        await accountPage.gotoOrder('RY-2026-0004');
        await expect(accountPage.orderNotFoundTitle).toBeVisible();
      });

      await test.step('2. et Vérifier la confirmation de RY-2026-0004 : page 404', async () => {
        await confirmationPage.goto('RY-2026-0004');
        await expect(infoPage.errorCode).toHaveText('404');
      });
    });

    test('SEC-05 - Redirection vers un site externe bloquée @P2', async ({ loginPage, accountPage }) => {
      await test.step('1. Ouvrir la connexion avec une page de retour vers https://exemple.com', async () => {
        await loginPage.gotoWithRedirect('https://exemple.com');
      });

      await test.step('2. Se connecter avec le compte client', async () => {
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
      });

      await test.step('Vérifier que la page « Mon compte » du site s\'affiche', async () => {
        await expect(accountPage.title).toBeVisible();
      });
    });
  });

  test.describe('Saisies envoyées au site', () => {
    test('SEC-03 - Pas d\'exécution de script dans la recherche @P2', async ({ page, header, searchPage }) => {
      // si le script était exécuté, alert(1) ouvrirait une fenêtre : on note si une fenêtre s'ouvre
      let dialogOpened = false;
      page.on('dialog', async (dialog) => {
        dialogOpened = true;
        await dialog.dismiss();
      });

      await test.step('1. Rechercher <script>alert(1)</script>', async () => {
        await header.search('<script>alert(1)</script>');
      });

      await test.step('Vérifier que le titre affiche le texte tel quel et qu\'aucune fenêtre ne s\'est ouverte', async () => {
        await expect(searchPage.title).toHaveText('Résultats pour « <script>alert(1)</script> »');
        expect(dialogOpened).toBe(false);
      });
    });

    test('SEC-04 - Injection SQL dans la recherche @P2', async ({ header, searchPage }) => {
      await test.step("1. Rechercher ' OR 1=1 --", async () => {
        await header.search("' OR 1=1 --");
      });

      await test.step('Vérifier la page « Résultats pour… » avec « 0 produit »', async () => {
        await expect(searchPage.title).toHaveText("Résultats pour « ' OR 1=1 -- »");
        await expect(searchPage.productCount).toHaveText('0 produit');
      });
    });

    test('SEC-06 - Formulaire envoyé sans jeton de sécurité @P3', async ({ page, cartPage }) => {
      await test.step('Ajouter la lampe au panier, avec les cookies du navigateur', async () => {
        const response = await page.request.post('/api/cart.php', { data: { productId: 30, quantity: 1 } });
        expect(response.status()).toBe(201);
      });

      await test.step('1. et 2. et Vérifier « Vider le panier » sans le champ _token : « Votre session a expiré »', async () => {
        // form = un envoi comme un vrai formulaire de la page, mais sans le jeton caché _token
        const response = await page.request.post('/panier.php', { form: { action: 'clear' } });
        expect(await response.text()).toContain('Votre session a expiré. Merci de recommencer.');
      });

      await test.step('3. et Vérifier que le panier contient toujours la lampe', async () => {
        await cartPage.goto();
        await expect(cartPage.getLine('Lampe de bureau Arco LED')).toBeVisible();
      });
    });

    test('SEC-07 - Le prix envoyé par le client est ignoré @P3', async ({ request }) => {
      const response = await test.step('1. POST /api/cart.php avec la lampe (59 €) et un champ price à 1', async () => {
        return await request.post('/api/cart.php', { data: { productId: 30, quantity: 1, price: 1 } });
      });

      await test.step('Vérifier que le sous-total est de 59 € (le vrai prix)', async () => {
        const body = await response.json();
        expect(body.cart.subtotal).toBe(59);
      });
    });
  });

  test.describe('Session', () => {
    test('SEC-08 - Le cookie de session est protégé @P3', async ({ browserName, context, loginPage, header }) => {
      // WebKit sous Windows ne gère pas SameSite et l'affiche toujours à « None », même si le site envoie bien « Lax »
      test.skip(browserName === 'webkit', 'WebKit sous Windows ne lit pas SameSite');

      await test.step('1. Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step('2. et Vérifier le cookie rayon_session : HttpOnly et SameSite = Lax', async () => {
        const cookies = await context.cookies();
        const sessionCookie = cookies.find((cookie) => cookie.name === 'rayon_session');
        expect(sessionCookie!.httpOnly).toBe(true);
        expect(sessionCookie!.sameSite).toBe('Lax');
      });
    });
  });
});
