import { test, expect } from '../fixtures/fixtures';
import { createUser } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/inscription.md (même ID que CAS-DE-TEST.md).
// Chaque test qui crée un compte utilise un nouveau client généré avec faker (e-mail unique en @rayon.test).
test.describe('Inscription', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Créer un compte', () => {
    test('INS-01 - Créer un compte @P1', async ({ header, loginPage, registerPage, accountPage }) => {
      const user = createUser();

      await test.step('1. Ouvrir « Se connecter » puis « Créer mon compte »', async () => {
        await header.goToLogin();
        await loginPage.goToCreateAccount();
      });

      await test.step('2. Choisir une civilité', async () => {
        await registerPage.chooseMister();
      });

      await test.step('3. Remplir prénom, nom, e-mail, mot de passe et confirmation', async () => {
        await registerPage.fillFirstName(user.firstName);
        await registerPage.fillLastName(user.lastName);
        await registerPage.fillEmail(user.email);
        await registerPage.fillPassword(user.password);
      });

      await test.step('4. Cocher les conditions d\'utilisation', async () => {
        await registerPage.acceptTerms();
      });

      await test.step('5. Cliquer sur « Créer mon compte »', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier la page Mon compte, le message de bienvenue et « Bonjour {prénom} » dans l\'en-tête', async () => {
        await expect(accountPage.title).toBeVisible();
        await expect(accountPage.successMessage).toHaveText('Bienvenue ' + user.firstName + ' ! Votre compte est créé.');
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });
    });

    test("INS-02 - L'e-mail de bienvenue est envoyé @P1", async ({ request, registerPage, accountPage }) => {
      const user = createUser();

      await test.step('1. Créer un compte', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(accountPage.title).toBeVisible();
      });

      await test.step('2. et Vérifier l\'e-mail « Bienvenue chez Rayon » avec le code BIENVENUE10', async () => {
        // l'API de test du site donne les e-mails envoyés à une adresse (il faut le jeton du .env)
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'bienvenue' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        expect(response.status()).toBe(200);
        const mails = await response.json();
        expect(mails).toHaveLength(1);
        expect(mails[0].subject).toBe('Bienvenue chez Rayon');
        expect(mails[0].text).toContain('BIENVENUE10');
      });
    });

    test('INS-08 - Mot de passe de 8 caractères accepté @P3', async ({ registerPage, accountPage }) => {
      const user = createUser();

      await test.step('1. Remplir le formulaire avec le mot de passe « Abcdefg1 » (8 caractères)', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, 'Abcdefg1');
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier que le compte est créé', async () => {
        await expect(accountPage.title).toBeVisible();
        await expect(accountPage.successMessage).toHaveText('Bienvenue ' + user.firstName + ' ! Votre compte est créé.');
      });
    });

    test("INS-16 - L'abonnement à la newsletter est enregistré @P3", async ({ registerPage, accountPage, header }) => {
      const user = createUser();

      await test.step('1. Créer un compte en cochant la newsletter', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, user.password);
        await registerPage.checkNewsletter();
        await registerPage.acceptTerms();
        await registerPage.clickCreateAccount();
        // on attend d'être bien connecté avant de changer de page (sinon WebKit perd la session)
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step('2. Ouvrir Mon compte, Mes informations', async () => {
        await accountPage.gotoSection('informations');
      });

      await test.step('Vérifier que la case « Recevoir la newsletter » est cochée', async () => {
        await expect(accountPage.newsletterCheckbox).toBeChecked();
      });
    });

    test("INS-17 - Un client d'exactement 15 ans peut créer son compte @P3", async ({ registerPage, accountPage }) => {
      const user = createUser();
      // date du jour au format AAAA-MM-JJ, puis on enlève 15 ans à l'année
      const today = new Date().toISOString().slice(0, 10);
      const birthdate = (new Date().getFullYear() - 15) + today.slice(4);

      await test.step('1. Remplir le formulaire avec une date de naissance d\'il y a exactement 15 ans', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, user.password);
        await registerPage.fillBirthdate(birthdate);
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier que le compte est créé', async () => {
        await expect(accountPage.title).toBeVisible();
        await expect(accountPage.successMessage).toHaveText('Bienvenue ' + user.firstName + ' ! Votre compte est créé.');
      });
    });

    test("INS-18 - S'inscrire pendant le tunnel ramène à la commande @P2", async ({ productPage, cartPage, loginPage, registerPage, checkoutPage }) => {
      const user = createUser();

      await test.step('1. Ajouter un produit au panier', async () => {
        await productPage.goto('coussin-velours-moss');
        await productPage.addToCart();
        await expect(productPage.addedToCartMessage).toBeVisible();
      });

      await test.step('2. Ouvrir le panier et cliquer sur « Passer la commande »', async () => {
        await cartPage.goto();
        await cartPage.clickCheckout();
      });

      await test.step('3. Sur la page de connexion, cliquer sur « Créer mon compte »', async () => {
        await expect(loginPage.title).toHaveText('Se connecter');
        await loginPage.goToCreateAccount();
      });

      await test.step('4. Remplir et valider le formulaire d\'inscription', async () => {
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
      });

      await test.step('Vérifier l\'étape « Adresse » du tunnel et le produit toujours dans la commande', async () => {
        await expect(checkoutPage.addressTitle).toBeVisible();
        await expect(checkoutPage.currentStep).toContainText('Adresse');
        await expect(checkoutPage.orderSummary).toContainText('Coussin velours Moss');
      });
    });
  });

  test.describe('Erreurs du formulaire', () => {
    test('INS-03 - Formulaire envoyé vide @P1', async ({ page, registerPage }) => {
      await test.step('1. Ouvrir la page d\'inscription', async () => {
        await registerPage.goto();
      });

      await test.step('2. Cliquer sur « Créer mon compte »', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier « 6 champs sont à corriger. » et le message de chaque champ', async () => {
        await expect(registerPage.errorSummary).toHaveText('6 champs sont à corriger.');
        await expect(page.getByText('Choisissez une civilité.')).toBeVisible();
        await expect(page.getByText('Saisissez votre prénom.')).toBeVisible();
        await expect(page.getByText('Saisissez votre nom.')).toBeVisible();
        await expect(page.getByText('Saisissez votre adresse e-mail.')).toBeVisible();
        await expect(page.getByText('Le mot de passe doit contenir : 8 caractères minimum, une majuscule, un chiffre.')).toBeVisible();
        await expect(page.getByText("Vous devez accepter les conditions d'utilisation.")).toBeVisible();
      });
    });

    test('INS-04 - E-mail déjà utilisé @P1', async ({ page, registerPage }) => {
      const user = createUser();

      await test.step('1. Remplir le formulaire avec l\'e-mail du compte client', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, process.env.LOGIN_EMAIL!, user.password);
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier le message « Un compte existe déjà avec cette adresse e-mail. » sous le champ e-mail', async () => {
        await expect(page.getByText('Un compte existe déjà avec cette adresse e-mail.')).toBeVisible();
        await expect(registerPage.emailInput).toHaveAttribute('aria-invalid', 'true');
      });
    });

    test('INS-05 - E-mail déjà utilisé écrit en majuscules @P2', async ({ page, registerPage }) => {
      const user = createUser();

      await test.step('1. Remplir le formulaire avec l\'e-mail du compte client en majuscules', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, process.env.LOGIN_EMAIL!.toUpperCase(), user.password);
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier le message « Un compte existe déjà avec cette adresse e-mail. »', async () => {
        await expect(page.getByText('Un compte existe déjà avec cette adresse e-mail.')).toBeVisible();
      });
    });

    test('INS-06 - E-mail au format invalide @P2', async ({ page, registerPage }) => {
      const user = createUser();

      await test.step('1. Remplir le formulaire avec l\'e-mail « alex@ »', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, 'alex@', user.password);
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step("Vérifier le message « Cette adresse e-mail n'est pas valide. »", async () => {
        await expect(page.getByText("Cette adresse e-mail n'est pas valide.")).toBeVisible();
      });
    });

    test('INS-07 - Mot de passe de 7 caractères refusé @P2', async ({ page, registerPage }) => {
      const user = createUser();

      await test.step('1. Remplir le formulaire avec le mot de passe « Abcdef1 » (7 caractères)', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, 'Abcdef1');
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier le message « Le mot de passe doit contenir : 8 caractères minimum. »', async () => {
        await expect(page.getByText('Le mot de passe doit contenir : 8 caractères minimum.')).toBeVisible();
      });
    });

    test('INS-09 - Mot de passe sans majuscule ni chiffre @P2', async ({ page, registerPage }) => {
      const user = createUser();

      await test.step('1. Remplir le formulaire avec le mot de passe « motdepasse »', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, 'motdepasse');
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier le message « Le mot de passe doit contenir : une majuscule, un chiffre. »', async () => {
        await expect(page.getByText('Le mot de passe doit contenir : une majuscule, un chiffre.')).toBeVisible();
      });
    });

    test('INS-10 - Confirmation du mot de passe différente @P2', async ({ page, registerPage }) => {
      const user = createUser();

      await test.step('1. Saisir « Rayon2026! » puis « Rayon2026? » en confirmation', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, 'Rayon2026!');
        await registerPage.fillPasswordConfirm('Rayon2026?');
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier le message « Les deux mots de passe ne sont pas identiques. »', async () => {
        await expect(page.getByText('Les deux mots de passe ne sont pas identiques.')).toBeVisible();
      });
    });

    test("INS-13 - Conditions d'utilisation non acceptées @P2", async ({ page, registerPage, header }) => {
      const user = createUser();

      await test.step('1. Remplir correctement le formulaire sans cocher les conditions', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, user.password);
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step("Vérifier le message « Vous devez accepter les conditions d'utilisation. » et que le compte n'est pas créé", async () => {
        await expect(page.getByText("Vous devez accepter les conditions d'utilisation.")).toBeVisible();
        await expect(registerPage.title).toHaveText('Créer mon compte');
        await expect(header.loginLink).toBeVisible();
      });
    });

    test('INS-14 - Date de naissance de moins de 15 ans @P3', async ({ page, registerPage }) => {
      const user = createUser();
      // date du jour au format AAAA-MM-JJ, puis on enlève 14 ans à l'année
      const today = new Date().toISOString().slice(0, 10);
      const birthdate = (new Date().getFullYear() - 14) + today.slice(4);

      await test.step('1. Remplir le formulaire avec une date de naissance d\'il y a 14 ans', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, user.password);
        await registerPage.fillBirthdate(birthdate);
        await registerPage.acceptTerms();
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
      });

      await test.step('Vérifier le message « Vous devez avoir au moins 15 ans pour créer un compte. »', async () => {
        await expect(page.getByText('Vous devez avoir au moins 15 ans pour créer un compte.')).toBeVisible();
      });
    });

    test('INS-15 - Les saisies sont conservées après une erreur @P3', async ({ page, registerPage }) => {
      const user = createUser();

      await test.step('1. Remplir le formulaire sans cocher les conditions', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterFields(user.firstName, user.lastName, user.email, user.password);
      });

      await test.step('2. Valider', async () => {
        await registerPage.clickCreateAccount();
        await expect(page.getByText("Vous devez accepter les conditions d'utilisation.")).toBeVisible();
      });

      await test.step('Vérifier que civilité, prénom, nom et e-mail sont toujours remplis', async () => {
        await expect(registerPage.misterRadio).toBeChecked();
        await expect(registerPage.firstNameInput).toHaveValue(user.firstName);
        await expect(registerPage.lastNameInput).toHaveValue(user.lastName);
        await expect(registerPage.emailInput).toHaveValue(user.email);
      });

      await test.step('Vérifier que les deux champs de mot de passe sont vides', async () => {
        await expect(registerPage.passwordInput).toHaveValue('');
        await expect(registerPage.passwordConfirmInput).toHaveValue('');
      });
    });
  });

  test.describe('Aide à la saisie du mot de passe', () => {
    test('INS-11 - Les règles du mot de passe se valident en direct @P3', async ({ registerPage }) => {
      await test.step('1. Taper « abc » dans le mot de passe', async () => {
        await registerPage.goto();
        await registerPage.typePassword('abc');
      });

      await test.step("Vérifier qu'aucune des 3 règles n'est validée", async () => {
        // la classe « ok » met la règle en vert
        await expect(registerPage.lengthRule).not.toContainClass('ok');
        await expect(registerPage.upperCaseRule).not.toContainClass('ok');
        await expect(registerPage.digitRule).not.toContainClass('ok');
      });

      await test.step('2. Compléter jusqu\'à « Abcdefg1 »', async () => {
        await registerPage.typePassword('Abcdefg1');
      });

      await test.step('Vérifier que les 3 règles passent en vert', async () => {
        await expect(registerPage.lengthRule).toContainClass('ok');
        await expect(registerPage.upperCaseRule).toContainClass('ok');
        await expect(registerPage.digitRule).toContainClass('ok');
      });
    });

    test('INS-12 - Afficher et masquer le mot de passe @P3', async ({ registerPage }) => {
      await test.step('1. Taper un mot de passe', async () => {
        await registerPage.goto();
        await registerPage.typePassword('Rayon2026!');
      });

      await test.step('2. Cliquer sur « Afficher le mot de passe »', async () => {
        await registerPage.clickShowPassword();
      });

      await test.step('Vérifier que le mot de passe est lisible', async () => {
        // un champ de type « text » affiche les caractères, « password » les cache
        await expect(registerPage.passwordInput).toHaveAttribute('type', 'text');
      });

      await test.step('3. Cliquer à nouveau', async () => {
        await registerPage.clickHidePassword();
      });

      await test.step('Vérifier que le mot de passe est à nouveau masqué', async () => {
        await expect(registerPage.passwordInput).toHaveAttribute('type', 'password');
      });
    });
  });
});
