import { test, expect } from '../fixtures/fixtures';
import { fakerFR as faker } from '@faker-js/faker';
import { createUser } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/contact.md (même ID que CAS-DE-TEST.md).
// Les noms et e-mails sont générés avec faker ; les e-mails envoyés sont lus avec l'API de test du site.
test.describe('Contact et newsletter', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Formulaire de contact', () => {
    test('CTC-01 - Envoyer un message de contact @P2', async ({ request, footer, contactPage }) => {
      const name = faker.person.fullName();
      const email = createUser().email;

      await test.step('1. Ouvrir « Contact »', async () => {
        await footer.clickLink('Nous contacter');
        await expect(contactPage.title).toHaveText('Nous contacter');
      });

      await test.step('2. Remplir nom, e-mail, sujet « Question sur un produit » et message', async () => {
        await contactPage.fillContactForm(name, email, 'Question sur un produit', 'Bonjour, ce produit existe-t-il en bleu ?');
      });

      await test.step('3. Cliquer sur « Envoyer le message »', async () => {
        await contactPage.clickSend();
      });

      await test.step('Vérifier le message de confirmation', async () => {
        await expect(contactPage.successMessage).toContainText('Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées.');
      });

      await test.step("Vérifier l'e-mail « Nous avons bien reçu votre message »", async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: email, type: 'contact' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(1);
        expect(mails[0].subject).toBe('Nous avons bien reçu votre message');
      });
    });

    test('CTC-02 - Le formulaire est pré-rempli pour un client connecté @P3', async ({ loginPage, header, contactPage }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step('1. Ouvrir « Contact »', async () => {
        await contactPage.goto();
      });

      await test.step('Vérifier « Nom complet » = « Alex Martin » et « E-mail » = e-mail du client', async () => {
        await expect(contactPage.nameInput).toHaveValue('Alex Martin');
        await expect(contactPage.emailInput).toHaveValue(process.env.LOGIN_EMAIL!);
      });
    });

    test('CTC-03 - Formulaire de contact vide @P2', async ({ page, contactPage }) => {
      await test.step('1. Ouvrir « Contact »', async () => {
        await contactPage.goto();
      });

      await test.step('2. Envoyer sans rien remplir', async () => {
        await contactPage.clickSend();
      });

      await test.step('Vérifier les 4 messages d\'erreur', async () => {
        await expect(page.getByText('Saisissez votre nom.')).toBeVisible();
        await expect(page.getByText('Saisissez une adresse e-mail valide.')).toBeVisible();
        await expect(page.getByText('Choisissez un sujet.')).toBeVisible();
        await expect(page.getByText('Votre message doit contenir au moins 20 caractères.')).toBeVisible();
      });
    });

    test('CTC-04 - Numéro de commande obligatoire pour le suivi de commande @P2', async ({ page, contactPage }) => {
      const name = faker.person.fullName();
      const email = createUser().email;

      await test.step('1. et 2. Choisir « Suivi de commande » et remplir les autres champs sans numéro', async () => {
        await contactPage.goto();
        await contactPage.fillContactForm(name, email, 'Suivi de commande', 'Bonjour, où en est ma commande ?');
      });

      await test.step('3. Envoyer', async () => {
        await contactPage.clickSend();
      });

      await test.step('Vérifier « Indiquez votre numéro de commande (format RY-2026-0001). »', async () => {
        await expect(page.getByText('Indiquez votre numéro de commande (format RY-2026-0001).')).toBeVisible();
      });

      await test.step('4. Saisir « RY2026 » et renvoyer', async () => {
        await contactPage.fillOrderReference('RY2026');
        await contactPage.clickSend();
      });

      await test.step('Vérifier le même message pour le numéro « RY2026 »', async () => {
        await expect(page.getByText('Indiquez votre numéro de commande (format RY-2026-0001).')).toBeVisible();
        await expect(contactPage.orderReferenceInput).toHaveValue('RY2026');
      });
    });

    test('CTC-05 - Longueur minimale du message @P3', async ({ page, contactPage }) => {
      const name = faker.person.fullName();
      const email = createUser().email;

      await test.step('1. Envoyer un message de 19 caractères', async () => {
        await contactPage.goto();
        // « Bonjour, ma demande » = 19 caractères
        await contactPage.fillContactForm(name, email, 'Autre demande', 'Bonjour, ma demande');
        await contactPage.clickSend();
      });

      await test.step('Vérifier « Votre message doit contenir au moins 20 caractères. »', async () => {
        await expect(page.getByText('Votre message doit contenir au moins 20 caractères.')).toBeVisible();
      });

      await test.step('2. Envoyer un message de 20 caractères', async () => {
        // « Bonjour, ma demande. » = 20 caractères
        await contactPage.fillMessage('Bonjour, ma demande.');
        await contactPage.clickSend();
      });

      await test.step('Vérifier que le message est envoyé', async () => {
        await expect(contactPage.successMessage).toBeVisible();
      });
    });

    test('CTC-06 - Compteur de caractères du message @P3', async ({ contactPage }) => {
      await test.step('1. Taper « Bonjour » dans « Message »', async () => {
        await contactPage.goto();
        await contactPage.fillMessage('Bonjour');
      });

      await test.step('Vérifier « 7 / 2000 caractères »', async () => {
        await expect(contactPage.charCount).toHaveText('7 / 2000 caractères');
      });
    });

    test('CTC-10 - « Retour ou remboursement » avec un numéro valide est envoyé @P3', async ({ contactPage }) => {
      const name = faker.person.fullName();
      const email = createUser().email;

      await test.step('1. Ouvrir « Contact »', async () => {
        await contactPage.goto();
      });

      await test.step('2. et 3. Choisir « Retour ou remboursement » et remplir avec le numéro RY-2026-0001', async () => {
        await contactPage.fillContactForm(name, email, 'Retour ou remboursement', 'Bonjour, je souhaite retourner un article.');
        await contactPage.fillOrderReference('RY-2026-0001');
      });

      await test.step('4. Cliquer sur « Envoyer le message »', async () => {
        await contactPage.clickSend();
      });

      await test.step('Vérifier le message de confirmation', async () => {
        await expect(contactPage.successMessage).toContainText('Merci, votre message a bien été envoyé. Nous vous répondons sous 48 h ouvrées.');
      });
    });

    test("CTC-11 - Contact avec un domaine qui ne reçoit pas d'e-mails @P2", async ({ page, contactPage }) => {
      const name = faker.person.fullName();

      await test.step('1. et 2. Ouvrir « Contact » et remplir le formulaire avec « alex@gmail.fr »', async () => {
        await contactPage.goto();
        // gmail.fr existe mais refuse tous les e-mails
        await contactPage.fillContactForm(name, 'alex@gmail.fr', 'Question sur un produit', 'Bonjour, ce produit existe-t-il en bleu ?');
      });

      await test.step('3. Cliquer sur « Envoyer le message »', async () => {
        await contactPage.clickSend();
      });

      await test.step('Vérifier « Saisissez une adresse e-mail valide. »', async () => {
        await expect(page.getByText('Saisissez une adresse e-mail valide.')).toBeVisible();
      });
    });
  });

  test.describe('Newsletter', () => {
    test("CTC-07 - S'inscrire à la newsletter @P2", async ({ page, request, footer }) => {
      const email = createUser().email;

      await test.step('1. et 2. Saisir une adresse dans le pied de page et cliquer sur « S\'inscrire »', async () => {
        await footer.subscribeNewsletter(email);
      });

      await test.step('Vérifier « Merci ! Votre inscription est confirmée. » et le champ vidé', async () => {
        await expect(page.getByText('Merci ! Votre inscription est confirmée.')).toBeVisible();
        await expect(footer.newsletterInput).toHaveValue('');
      });

      await test.step("Vérifier l'e-mail « Inscription à la newsletter confirmée »", async () => {
        const response = await request.get('/api/mails.php', {
          params: { to: email, type: 'newsletter' },
          headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
        });
        const mails = await response.json();
        expect(mails).toHaveLength(1);
        expect(mails[0].subject).toBe('Inscription à la newsletter confirmée');
      });
    });

    test('CTC-08 - Adresse déjà inscrite à la newsletter @P2', async ({ page, footer }) => {
      const email = createUser().email;

      await test.step('1. Inscrire une adresse', async () => {
        await footer.subscribeNewsletter(email);
        await expect(page.getByText('Merci ! Votre inscription est confirmée.')).toBeVisible();
      });

      await test.step('2. Inscrire à nouveau la même adresse', async () => {
        await footer.subscribeNewsletter(email);
      });

      await test.step('Vérifier « Cette adresse est déjà inscrite à la newsletter. »', async () => {
        await expect(page.getByText('Cette adresse est déjà inscrite à la newsletter.')).toBeVisible();
      });
    });

    test('CTC-09 - Newsletter avec une adresse invalide @P3', async ({ page, footer }) => {
      await test.step('1. et 2. Saisir « alex » et cliquer sur « S\'inscrire »', async () => {
        await footer.subscribeNewsletter('alex');
      });

      await test.step('Vérifier « Saisissez une adresse e-mail valide. » et le champ en erreur', async () => {
        await expect(page.getByRole('contentinfo').getByText('Saisissez une adresse e-mail valide.')).toBeVisible();
        await expect(footer.newsletterInput).toHaveAttribute('aria-invalid', 'true');
      });
    });

    test("CTC-12 - Newsletter avec un domaine qui ne reçoit pas d'e-mails @P2", async ({ page, footer }) => {
      await test.step('1. et 2. Saisir « alex@gmail.fr » et cliquer sur « S\'inscrire »', async () => {
        // gmail.fr existe mais refuse tous les e-mails
        await footer.subscribeNewsletter('alex@gmail.fr');
      });

      await test.step('Vérifier « Saisissez une adresse e-mail valide. »', async () => {
        await expect(page.getByRole('contentinfo').getByText('Saisissez une adresse e-mail valide.')).toBeVisible();
      });
    });

    test("CTC-13 - Newsletter avec un domaine qui n'existe pas @P3", async ({ page, footer }) => {
      await test.step('1. et 2. Saisir « alex@gmail.con » et cliquer sur « S\'inscrire »', async () => {
        await footer.subscribeNewsletter('alex@gmail.con');
      });

      await test.step('Vérifier « Saisissez une adresse e-mail valide. »', async () => {
        await expect(page.getByRole('contentinfo').getByText('Saisissez une adresse e-mail valide.')).toBeVisible();
      });
    });
  });
});
