import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/securite.md (même ID que CAS-DE-TEST.md).
// Ce fichier traverse plusieurs pages, comme smoke.spec.ts : il n'a pas de Page Object à lui.
// SEC-08 (cookie de session) se vérifie à la main ; SEC-09 (client bloqué pendant sa session) attend le back-office.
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
    test('SEC-03 - Pas d\'exécution de script dans la recherche @P2', async ({ header, searchPage }) => {
      // si le texte s'affiche tel quel dans le titre, c'est que le site ne l'a pas exécuté comme un script
      await test.step('1. Rechercher <script>alert(1)</script>', async () => {
        await header.search('<script>alert(1)</script>');
      });

      await test.step('Vérifier que le titre affiche le texte tel quel', async () => {
        await expect(searchPage.title).toHaveText('Résultats pour « <script>alert(1)</script> »');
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

    // SEC-06 (formulaire envoyé sans le jeton de sécurité) se fait à la main : impossible depuis l'écran.

    test('SEC-07 - Le prix envoyé par le client est ignoré @P3', async ({ request }) => {
      await test.step('1. et Vérifier POST /api/cart.php avec la lampe (59 €) et un champ price à 1 : le sous-total est de 59 € (le vrai prix)', async () => {
        const response = await request.post('/api/cart.php', { data: { productId: 30, quantity: 1, price: 1 } });
        const body = await response.json();
        expect(body.cart.subtotal).toBe(59);
      });
    });
  });

  // SEC-08 (cookie de session HttpOnly et SameSite) n'est pas automatisé : il faudrait lire les cookies
  // du navigateur avec du JavaScript qu'on n'a pas vu en formation. Il est vérifié à la main.
});
