import { test, expect } from '../fixtures/fixtures';
import { createUser } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/mot-de-passe-oublie.md (même ID que CAS-DE-TEST.md).
// Les e-mails sont lus avec l'API de test du site /api/mails.php (il faut le jeton RAYON_TOKEN du .env).
// Les tests qui changent vraiment un mot de passe créent d'abord leur propre compte (faker),
// pour ne jamais modifier le mot de passe de Marie ou d'Alex.
// MDP-11 (lien expiré au bout d'une heure) est un cas manuel : il n'est pas automatisé.
test.describe('Mot de passe oublié', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Demander un lien', () => {
    test('MDP-01 - Demander un lien de réinitialisation @P1', async ({ header, loginPage, forgotPasswordPage }) => {
      await test.step('1. Ouvrir « Se connecter » puis « Mot de passe oublié ? »', async () => {
        await header.goToLogin();
        await loginPage.goToForgotPassword();
        await expect(forgotPasswordPage.title).toHaveText('Mot de passe oublié');
      });

      await test.step("2. Saisir l'e-mail de Marie", async () => {
        await forgotPasswordPage.fillEmail(process.env.MARIE_EMAIL!);
      });

      await test.step('3. Cliquer sur « Envoyer le lien »', async () => {
        await forgotPasswordPage.clickSendLink();
      });

      await test.step('Vérifier le titre « Vérifiez votre boîte mail » et le message', async () => {
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
        await expect(forgotPasswordPage.sentMessage).toHaveText(
          'Si un compte existe pour cette adresse, vous allez recevoir un lien pour choisir un nouveau mot de passe. Il est valable 1 heure.'
        );
      });
    });

    test("MDP-02 - L'e-mail de réinitialisation contient un lien @P1", async ({ request, forgotPasswordPage }) => {
      // un compte neuf : on est sûr de lire l'e-mail de ce test et pas un ancien
      const user = createUser();

      await test.step('Créer un compte de test avec l\'API', async () => {
        const response = await request.post('/api/register.php', { data: user });
        expect(response.status()).toBe(201);
      });

      await test.step('1. Demander un lien pour ce compte', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(user.email);
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
      });

      await test.step("2. et Vérifier qu'un seul e-mail est envoyé, son sujet et le lien avec token=", async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'mot_de_passe' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(1);
        expect(mails[0].subject).toBe('Réinitialisation de votre mot de passe');
        // links = la liste des liens de l'e-mail ; le 1er est le lien pour choisir un nouveau mot de passe
        const resetLink = mails[0].links[0];
        expect(resetLink).toContain('token=');
      });
    });

    test('MDP-07 - Adresse sans compte : même message, aucun e-mail @P2', async ({ request, forgotPasswordPage }) => {
      // une adresse neuve générée avec faker : on est sûr qu'aucun compte ne l'utilise
      const unknownEmail = createUser().email;

      await test.step('1. Demander un lien pour une adresse sans compte', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(unknownEmail);
      });

      await test.step('Vérifier le même message « Vérifiez votre boîte mail » que pour un vrai compte', async () => {
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
        await expect(forgotPasswordPage.sentMessage).toBeVisible();
      });

      await test.step("2. et Vérifier qu'aucun e-mail n'a été envoyé à cette adresse", async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: unknownEmail },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(0);
      });
    });

    test('MDP-08 - Adresse au format invalide @P3', async ({ page, forgotPasswordPage }) => {
      await test.step('1. Saisir « marie » sans arobase', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.fillEmail('marie');
      });

      await test.step('2. Cliquer sur « Envoyer le lien »', async () => {
        await forgotPasswordPage.clickSendLink();
      });

      await test.step('Vérifier le message « Saisissez une adresse e-mail valide. »', async () => {
        await expect(page.getByText('Saisissez une adresse e-mail valide.')).toBeVisible();
      });
    });

    test('MDP-10 - Aucun e-mail pour un compte bloqué @P3', async ({ request, forgotPasswordPage }) => {
      await test.step('1. Demander un lien pour le compte bloqué', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(process.env.BLOCKED_EMAIL!);
      });

      await test.step('Vérifier le message « Vérifiez votre boîte mail »', async () => {
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
      });

      await test.step("2. et Vérifier qu'aucun e-mail de réinitialisation n'est envoyé", async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: process.env.BLOCKED_EMAIL!, type: 'mot_de_passe' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(0);
      });
    });

    test('MDP-13 - Pas plus de 5 e-mails par heure pour un compte @P2', async ({ browserName, request, forgotPasswordPage }) => {
      test.skip(browserName !== 'chromium', 'Envoie plusieurs e-mails : on le fait sur un seul navigateur');
      // les 6 demandes peuvent être longues si le site est chargé : on laisse plus de temps au test
      test.slow();
      const user = createUser();

      await test.step('Créer un compte de test avec l\'API', async () => {
        const response = await request.post('/api/register.php', { data: user });
        expect(response.status()).toBe(201);
      });

      await test.step('1. et Vérifier 6 demandes de lien : « Vérifiez votre boîte mail » à chaque fois', async () => {
        for (let i = 1; i <= 6; i++) {
          await forgotPasswordPage.goto();
          await forgotPasswordPage.askResetLink(user.email);
          await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
        }
      });

      await test.step('2. et Vérifier que seulement 5 e-mails sont envoyés', async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'mot_de_passe' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(5);
      });
    });
  });

  test.describe('Choisir un nouveau mot de passe', () => {
    test('MDP-03 - Réinitialiser le mot de passe de bout en bout @P1', async ({ page, request, forgotPasswordPage, loginPage, accountPage, header }) => {
      const user = createUser();
      let resetLink = '';

      await test.step('Créer un compte de test avec l\'API', async () => {
        const response = await request.post('/api/register.php', { data: user });
        expect(response.status()).toBe(201);
      });

      await test.step('1. Demander un lien pour ce compte', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(user.email);
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
      });

      await test.step('2. Ouvrir le lien reçu', async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'mot_de_passe', limit: 1 },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        resetLink = mails[0].links[0];
        await forgotPasswordPage.openResetLink(resetLink);
      });

      await test.step("Vérifier la page « Nouveau mot de passe » pour le bon compte", async () => {
        await expect(forgotPasswordPage.title).toHaveText('Nouveau mot de passe');
        await expect(page.getByText('Pour le compte ' + user.email)).toBeVisible();
      });

      await test.step('3. et 4. Saisir « Nouveau2026! » deux fois puis cliquer sur « Enregistrer le mot de passe »', async () => {
        await forgotPasswordPage.saveNewPassword('Nouveau2026!', 'Nouveau2026!');
      });

      await test.step('Vérifier le message « Votre mot de passe a été modifié. Vous pouvez vous connecter. »', async () => {
        await expect(loginPage.title).toHaveText('Se connecter');
        await expect(loginPage.successMessage).toHaveText('Votre mot de passe a été modifié. Vous pouvez vous connecter.');
      });

      await test.step('5. Se connecter avec le nouveau mot de passe', async () => {
        await loginPage.login(user.email, 'Nouveau2026!');
      });

      await test.step('Vérifier que le nouveau mot de passe fonctionne', async () => {
        await expect(accountPage.title).toBeVisible();
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });

      await test.step("6. Se déconnecter puis essayer l'ancien mot de passe", async () => {
        await header.logout();
        await expect(header.loginLink).toBeVisible();
        await loginPage.goto();
        await loginPage.login(user.email, user.password);
      });

      await test.step("Vérifier que l'ancien mot de passe est refusé", async () => {
        await expect(loginPage.errorMessage).toHaveText('E-mail ou mot de passe incorrect.');
      });
    });

    test('MDP-04 - Un e-mail confirme le changement de mot de passe @P2', async ({ request, forgotPasswordPage, loginPage }) => {
      const user = createUser();

      await test.step('Créer un compte de test avec l\'API', async () => {
        const response = await request.post('/api/register.php', { data: user });
        expect(response.status()).toBe(201);
      });

      await test.step('1. Réinitialiser le mot de passe de ce compte', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(user.email);
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'mot_de_passe', limit: 1 },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        const resetLink = mails[0].links[0];
        await forgotPasswordPage.openResetLink(resetLink);
        await forgotPasswordPage.saveNewPassword('Nouveau2026!', 'Nouveau2026!');
        await expect(loginPage.successMessage).toBeVisible();
      });

      await test.step('2. et Vérifier l\'e-mail « Votre mot de passe a été modifié »', async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'mot_de_passe_modifie' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(1);
        expect(mails[0].subject).toBe('Votre mot de passe a été modifié');
      });
    });

    test('MDP-05 - Un lien déjà utilisé ne fonctionne plus @P2', async ({ request, forgotPasswordPage, loginPage }) => {
      const user = createUser();
      let resetLink = '';

      await test.step('Créer un compte de test avec l\'API', async () => {
        const response = await request.post('/api/register.php', { data: user });
        expect(response.status()).toBe(201);
      });

      await test.step('1. Réinitialiser le mot de passe avec un lien', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(user.email);
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
        const response = await request.get('/api/mails.php', {
          params: { to: user.email, type: 'mot_de_passe', limit: 1 },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        resetLink = mails[0].links[0];
        await forgotPasswordPage.openResetLink(resetLink);
        await forgotPasswordPage.saveNewPassword('Nouveau2026!', 'Nouveau2026!');
        await expect(loginPage.successMessage).toBeVisible();
      });

      await test.step('2. Rouvrir le même lien', async () => {
        await forgotPasswordPage.openResetLink(resetLink);
      });

      await test.step('Vérifier « Lien expiré », le message et le bouton « Demander un nouveau lien »', async () => {
        await expect(forgotPasswordPage.title).toHaveText('Lien expiré');
        await expect(forgotPasswordPage.expiredMessage).toContainText("Ce lien de réinitialisation n'est plus valable.");
        await expect(forgotPasswordPage.askNewLinkButton).toBeVisible();
      });
    });

    test('MDP-06 - Un lien inventé ne fonctionne pas @P3', async ({ forgotPasswordPage }) => {
      await test.step('1. Ouvrir la page avec le jeton inventé « abc123 »', async () => {
        await forgotPasswordPage.gotoWithToken('abc123');
      });

      await test.step('Vérifier le titre « Lien expiré »', async () => {
        await expect(forgotPasswordPage.title).toHaveText('Lien expiré');
      });
    });

    test('MDP-09 - Nouveau mot de passe non conforme @P3', async ({ page, request, forgotPasswordPage }) => {
      await test.step('1. Ouvrir un lien de réinitialisation valide (pour Marie)', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(process.env.MARIE_EMAIL!);
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
        const response = await request.get('/api/mails.php', {
          params: { to: process.env.MARIE_EMAIL!, type: 'mot_de_passe', limit: 1 },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        const resetLink = mails[0].links[0];
        await forgotPasswordPage.openResetLink(resetLink);
        await expect(forgotPasswordPage.title).toHaveText('Nouveau mot de passe');
      });

      await test.step('2. et 3. Saisir « abc » dans les deux champs et valider', async () => {
        await forgotPasswordPage.saveNewPassword('abc', 'abc');
      });

      await test.step('Vérifier le message des règles du mot de passe', async () => {
        await expect(page.getByText('Le mot de passe doit contenir : 8 caractères minimum, une majuscule, un chiffre.')).toBeVisible();
      });
    });

    test('MDP-12 - Confirmation différente lors de la réinitialisation @P3', async ({ page, request, forgotPasswordPage, loginPage, header }) => {
      await test.step('1. Ouvrir un lien de réinitialisation valide (pour Marie)', async () => {
        await forgotPasswordPage.goto();
        await forgotPasswordPage.askResetLink(process.env.MARIE_EMAIL!);
        await expect(forgotPasswordPage.title).toHaveText('Vérifiez votre boîte mail');
        const response = await request.get('/api/mails.php', {
          params: { to: process.env.MARIE_EMAIL!, type: 'mot_de_passe', limit: 1 },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        const resetLink = mails[0].links[0];
        await forgotPasswordPage.openResetLink(resetLink);
        await expect(forgotPasswordPage.title).toHaveText('Nouveau mot de passe');
      });

      await test.step('2. et 3. Saisir « Nouveau2026! » puis « Nouveau2026? » et enregistrer', async () => {
        await forgotPasswordPage.saveNewPassword('Nouveau2026!', 'Nouveau2026?');
      });

      await test.step('Vérifier le message « Les deux mots de passe ne sont pas identiques. »', async () => {
        await expect(page.getByText('Les deux mots de passe ne sont pas identiques.')).toBeVisible();
      });

      await test.step("Vérifier que le mot de passe de Marie n'a pas changé (l'ancien fonctionne toujours)", async () => {
        await loginPage.goto();
        await loginPage.login(process.env.MARIE_EMAIL!, process.env.MARIE_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Marie');
      });
    });
  });
});
