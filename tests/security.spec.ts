import { test, expect } from '../fixtures/fixtures';
import { AccountPage } from '../pages/AccountPage';
import { CookieBanner } from '../pages/CookieBanner';
import { Header } from '../pages/Header';
import { LoginPage } from '../pages/LoginPage';
import { createUser } from '../utils/testData';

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

  test.describe('Protection du compte', () => {
    test('SEC-10 - Connexion bloquée après 10 échecs @P1', async ({ browserName, registerPage, loginPage, header }) => {
      // le site bloque aussi une adresse IP après 50 échecs : avec les 3 navigateurs, on serait trop près de la limite
      test.skip(browserName !== 'chromium', 'le test fait 10 connexions ratées : une seule fois, sur Chromium');

      // un nouveau compte, car il reste bloqué 15 minutes
      const user = createUser();

      await test.step('Créer un nouveau compte client puis se déconnecter', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
        await header.logout();
        await expect(header.loginLink).toBeVisible();
      });

      await test.step('1. et Vérifier 10 essais avec un mauvais mot de passe : « E-mail ou mot de passe incorrect. »', async () => {
        for (let i = 1; i <= 10; i++) {
          // on rouvre la page à chaque essai pour ne pas relire le message de l'essai d'avant
          await loginPage.goto();
          await loginPage.login(user.email, 'Faux2026!');
          await expect(loginPage.errorMessage).toHaveText('E-mail ou mot de passe incorrect.');
        }
      });

      await test.step('2. Essayer avec le bon mot de passe', async () => {
        await loginPage.goto();
        await loginPage.login(user.email, user.password);
      });

      await test.step('Vérifier « Trop de tentatives. Réessayez dans 15 minutes. »', async () => {
        await expect(loginPage.errorMessage).toHaveText('Trop de tentatives. Réessayez dans 15 minutes.');
        await expect(header.loginLink).toBeVisible();
      });

      await test.step('3. Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
      });

      await test.step("Vérifier que l'autre compte n'est pas bloqué", async () => {
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
    });

    test('SEC-11 - Changer son mot de passe déconnecte les autres appareils @P2', async ({ browser, registerPage, accountPage, header }) => {
      const user = createUser();
      // une deuxième fenêtre avec ses propres cookies : le deuxième appareil du client
      const otherPage = await browser.newPage();
      const otherCookieBanner = new CookieBanner(otherPage);
      const otherLoginPage = new LoginPage(otherPage);
      const otherAccountPage = new AccountPage(otherPage);
      const otherHeader = new Header(otherPage);

      await test.step('Créer un nouveau compte client sur le premier appareil', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('Se connecter avec le même compte sur le deuxième appareil', async () => {
        await otherLoginPage.goto();
        await otherCookieBanner.acceptAll();
        await otherLoginPage.login(user.email, user.password);
        await expect(otherHeader.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('1. Sur le premier appareil, changer le mot de passe', async () => {
        await accountPage.gotoSection('informations');
        await accountPage.changePassword(user.password, 'Rayon2027!', 'Rayon2027!');
      });

      await test.step('Vérifier le message « Votre mot de passe a été modifié. »', async () => {
        await expect(accountPage.successMessage).toHaveText('Votre mot de passe a été modifié.');
      });

      await test.step('2. Sur le deuxième appareil, ouvrir « Mon compte »', async () => {
        await otherAccountPage.goto();
      });

      await test.step('Vérifier que le deuxième appareil est déconnecté', async () => {
        await expect(otherLoginPage.title).toHaveText('Se connecter');
        await expect(otherLoginPage.redirectMessage).toBeVisible();
      });

      await test.step('3. Sur le premier appareil, ouvrir « Mon compte »', async () => {
        await accountPage.goto();
      });

      await test.step('Vérifier que le premier appareil est toujours connecté', async () => {
        await expect(accountPage.welcomeTitle).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('4. Sur le deuxième appareil, se reconnecter avec le nouveau mot de passe', async () => {
        await otherLoginPage.login(user.email, 'Rayon2027!');
      });

      await test.step('Vérifier que la reconnexion réussit', async () => {
        await expect(otherHeader.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await otherPage.close();
    });
  });

  // SEC-08 (cookie de session HttpOnly et SameSite) n'est pas automatisé : il faudrait lire les cookies
  // du navigateur avec du JavaScript qu'on n'a pas vu en formation. Il est vérifié à la main.
});
