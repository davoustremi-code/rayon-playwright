import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/connexion.md (même ID que CAS-DE-TEST.md).
// Comptes du fichier .env : le compte client (Alex) et le compte bloqué. Aucune donnée n'est modifiée.
test.describe('Connexion', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Se connecter', () => {
    test('CNX-01 - Connexion réussie @P1', async ({ header, loginPage, accountPage }) => {
      await test.step('1. Ouvrir « Se connecter »', async () => {
        await header.goToLogin();
      });

      await test.step("2. Saisir l'e-mail et le mot de passe du compte client", async () => {
        await loginPage.fillEmail(process.env.LOGIN_EMAIL!);
        await loginPage.fillPassword(process.env.LOGIN_PASSWORD!);
      });

      await test.step('3. Cliquer sur « Se connecter »', async () => {
        await loginPage.clickLogin();
      });

      await test.step('Vérifier la page Mon compte, le message de bienvenue et « Bonjour Alex » dans l\'en-tête', async () => {
        await expect(accountPage.title).toBeVisible();
        await expect(accountPage.successMessage).toHaveText('Bonjour Alex, vous êtes connecté.');
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
    });

    test('CNX-02 - Mot de passe incorrect @P1', async ({ loginPage }) => {
      await test.step('1. Saisir l\'e-mail du client avec un mauvais mot de passe', async () => {
        await loginPage.goto();
        await loginPage.fillEmail(process.env.LOGIN_EMAIL!);
        await loginPage.fillPassword('Faux2026!');
      });

      await test.step('2. Valider', async () => {
        await loginPage.clickLogin();
      });

      await test.step('Vérifier le message « E-mail ou mot de passe incorrect. » et les deux champs en erreur', async () => {
        await expect(loginPage.errorMessage).toHaveText('E-mail ou mot de passe incorrect.');
        await expect(loginPage.emailInput).toHaveAttribute('aria-invalid', 'true');
        await expect(loginPage.passwordInput).toHaveAttribute('aria-invalid', 'true');
      });
    });

    test('CNX-03 - E-mail inconnu @P2', async ({ loginPage }) => {
      await test.step('1. Saisir un e-mail sans compte', async () => {
        await loginPage.goto();
        await loginPage.fillEmail('inconnu@rayon.test');
        await loginPage.fillPassword(process.env.LOGIN_PASSWORD!);
      });

      await test.step('2. Valider', async () => {
        await loginPage.clickLogin();
      });

      await test.step('Vérifier exactement le même message « E-mail ou mot de passe incorrect. »', async () => {
        await expect(loginPage.errorMessage).toHaveText('E-mail ou mot de passe incorrect.');
      });
    });

    test('CNX-04 - Champs vides @P2', async ({ loginPage }) => {
      await test.step('1. Cliquer sur « Se connecter » sans rien saisir', async () => {
        await loginPage.goto();
        await loginPage.clickLogin();
      });

      await test.step('Vérifier le message « Saisissez votre e-mail et votre mot de passe. »', async () => {
        await expect(loginPage.errorMessage).toHaveText('Saisissez votre e-mail et votre mot de passe.');
      });
    });

    test('CNX-05 - Compte bloqué @P1', async ({ loginPage, header }) => {
      await test.step('1. Saisir les identifiants du compte bloqué', async () => {
        await loginPage.goto();
        await loginPage.fillEmail(process.env.BLOCKED_EMAIL!);
        await loginPage.fillPassword(process.env.BLOCKED_PASSWORD!);
      });

      await test.step('2. Valider', async () => {
        await loginPage.clickLogin();
      });

      await test.step('Vérifier le message du compte bloqué et que l\'utilisateur reste déconnecté', async () => {
        await expect(loginPage.errorMessage).toHaveText('Ce compte est bloqué. Contactez le service client.');
        await expect(header.loginLink).toBeVisible();
        await expect(header.accountLink).toBeHidden();
      });
    });

    test('CNX-06 - E-mail saisi en majuscules @P3', async ({ loginPage, accountPage, header }) => {
      await test.step("1. Saisir l'e-mail du client en majuscules avec le bon mot de passe", async () => {
        await loginPage.goto();
        await loginPage.fillEmail(process.env.LOGIN_EMAIL!.toUpperCase());
        await loginPage.fillPassword(process.env.LOGIN_PASSWORD!);
      });

      await test.step('2. Valider', async () => {
        await loginPage.clickLogin();
      });

      await test.step('Vérifier que la connexion réussit', async () => {
        await expect(accountPage.title).toBeVisible();
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
    });

    test('CNX-07 - Retour à la page demandée après connexion @P2', async ({ accountPage, loginPage }) => {
      await test.step('1. Ouvrir la page « Mes favoris » sans être connecté', async () => {
        await accountPage.gotoSection('favoris');
      });

      await test.step("Vérifier que la page de connexion s'affiche d'abord", async () => {
        await expect(loginPage.title).toHaveText('Se connecter');
        await expect(loginPage.redirectMessage).toBeVisible();
      });

      await test.step('2. Se connecter avec le compte client', async () => {
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
      });

      await test.step("Vérifier que la page « Mes favoris » s'affiche", async () => {
        await expect(accountPage.favoritesTitle).toBeVisible();
      });
    });

    test('CNX-13 - Le lien « Créer mon compte » mène à l\'inscription @P3', async ({ header, loginPage, registerPage }) => {
      await test.step('1. Ouvrir « Se connecter »', async () => {
        await header.goToLogin();
      });

      await test.step('2. Cliquer sur « Créer mon compte »', async () => {
        await loginPage.goToCreateAccount();
      });

      await test.step("Vérifier que la page « Créer mon compte » s'affiche", async () => {
        await expect(registerPage.title).toHaveText('Créer mon compte');
      });
    });

    test("CNX-12 - L'option « Rester connecté » prolonge la session @P3", async ({ context, loginPage, header }) => {
      await test.step('1. Se connecter en cochant « Rester connecté »', async () => {
        await loginPage.goto();
        await loginPage.checkRememberMe();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step('2. et Vérifier que le cookie rayon_session expire dans environ 30 jours', async () => {
        // context.cookies() donne la liste des cookies du navigateur ; on garde celui qui s'appelle rayon_session
        const cookies = await context.cookies();
        const sessionCookie = cookies.find((cookie) => cookie.name === 'rayon_session');
        // expires est en secondes depuis 1970 ; Date.now() est en millisecondes
        const in29Days = Date.now() / 1000 + 29 * 24 * 60 * 60;
        const in31Days = Date.now() / 1000 + 31 * 24 * 60 * 60;
        expect(sessionCookie!.expires).toBeGreaterThan(in29Days);
        expect(sessionCookie!.expires).toBeLessThan(in31Days);
      });
    });
  });

  test.describe('Une fois connecté', () => {
    test.beforeEach(async ({ loginPage, header }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
    });

    test('CNX-08 - Un utilisateur connecté ne voit pas la page de connexion @P3', async ({ loginPage, accountPage }) => {
      await test.step('1. Ouvrir la page de connexion', async () => {
        await loginPage.goto();
      });

      await test.step("Vérifier que la page Mon compte s'affiche directement", async () => {
        await expect(accountPage.title).toBeVisible();
      });
    });

    test('CNX-09 - Le menu du compte s\'ouvre au survol @P2', async ({ header }) => {
      await test.step('1. Survoler « Bonjour Alex » dans l\'en-tête', async () => {
        await header.hoverAccount();
      });

      await test.step('Vérifier Mon compte, Mes commandes, Mes favoris et Se déconnecter', async () => {
        await expect(header.myAccountMenuLink).toBeVisible();
        await expect(header.myOrdersMenuLink).toBeVisible();
        // l'icône cœur + la ligne « Mes favoris » du menu
        await expect(header.myFavoritesLinks).toHaveCount(2);
        await expect(header.logoutButton).toBeVisible();
      });

      await test.step('Vérifier que le menu ne contient pas « Administration »', async () => {
        await expect(header.adminMenuLink).toHaveCount(0);
      });
    });

    test('CNX-10 - Déconnexion @P1', async ({ page, productPage, header, homePage }) => {
      await test.step('1. Ajouter un produit au panier', async () => {
        await productPage.goto('coussin-velours-moss');
        await productPage.addToCart();
        await expect(productPage.addedToCartMessage).toBeVisible();
      });

      await test.step('2. et 3. Survoler « Bonjour Alex » puis cliquer sur « Se déconnecter »', async () => {
        await header.logout();
      });

      await test.step("Vérifier l'accueil et le message « Vous êtes déconnecté. À bientôt ! »", async () => {
        await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
        await expect(page.getByText('Vous êtes déconnecté. À bientôt !')).toBeVisible();
      });

      await test.step("Vérifier « Se connecter » dans l'en-tête et le panier vide", async () => {
        await expect(header.loginLink).toBeVisible();
        await expect(header.cartCount).toBeHidden();
      });
    });

    test('CNX-11 - Une page protégée redemande la connexion après déconnexion @P2', async ({ page, header, accountPage, loginPage }) => {
      await test.step('1. Se déconnecter', async () => {
        await header.logout();
        await expect(page.getByText('Vous êtes déconnecté. À bientôt !')).toBeVisible();
      });

      await test.step('2. Ouvrir la page Mon compte', async () => {
        await accountPage.goto();
      });

      await test.step("Vérifier que la page de connexion s'affiche", async () => {
        await expect(loginPage.title).toHaveText('Se connecter');
      });
    });
  });
});
