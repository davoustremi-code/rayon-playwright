import { test, expect } from '../fixtures/fixtures';
import { createUser, createAddress, createCard } from '../utils/testData';

// Tests rangés dans l'ordre du plan specs/espace-client.md (même ID que CAS-DE-TEST.md).
// - « Avec le compte client » : Alex (compte du .env), on ne fait que regarder, rien n'est modifié.
// - « Avec un nouveau compte » : un client faker créé avant chaque test, pour tout ce qui modifie des données
//   (informations, mot de passe, adresses, favoris, annulation d'une commande).
test.describe('Espace client', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Avec le compte client', () => {
    test.beforeEach(async ({ loginPage, header }) => {
      await test.step('Se connecter avec le compte client', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });
    });

    test.describe('Tableau de bord et commandes', () => {
      test('CPT-01 - Tableau de bord du client @P2', async ({ accountPage }) => {
        await test.step('1. Ouvrir Mon compte', async () => {
          await accountPage.goto();
        });

        await test.step('Vérifier le titre « Bonjour Alex »', async () => {
          await expect(accountPage.welcomeTitle).toHaveText('Bonjour Alex');
        });

        await test.step("Vérifier 3 commandes, 1 148,80 € d'achats et 3 favoris", async () => {
          // dans la page, le chiffre et son texte se suivent sans espace : « 3commandes »
          await expect(accountPage.mainContent).toContainText('3commandes');
          // pas d'espace dans « 148,80 » : l'espace des milliers est un espace spécial
          await expect(accountPage.mainContent).toContainText('148,80');
          await expect(accountPage.mainContent).toContainText('3favoris');
        });

        await test.step('Vérifier « Ma dernière commande » : RY-2026-0003 « En préparation »', async () => {
          await expect(accountPage.mainContent).toContainText('Ma dernière commande');
          await expect(accountPage.mainContent).toContainText('RY-2026-0003');
          await expect(accountPage.mainContent).toContainText('En préparation');
        });
      });

      test('CPT-02 - Liste des commandes @P1', async ({ accountPage }) => {
        await test.step('1. Ouvrir « Mes commandes »', async () => {
          await accountPage.gotoSection('commandes');
        });

        await test.step('Vérifier les 3 commandes avec leur statut et leur total', async () => {
          await expect(accountPage.orderDetailLinks).toHaveCount(3);
          await expect(accountPage.getOrderRow('RY-2026-0003')).toContainText('En préparation');
          await expect(accountPage.getOrderRow('RY-2026-0003')).toContainText('142,90');
          await expect(accountPage.getOrderRow('RY-2026-0002')).toContainText('Expédiée');
          await expect(accountPage.getOrderRow('RY-2026-0002')).toContainText('358,90');
          await expect(accountPage.getOrderRow('RY-2026-0001')).toContainText('Livrée');
          await expect(accountPage.getOrderRow('RY-2026-0001')).toContainText('647,00');
        });
      });

      test("CPT-03 - Détail d'une commande livrée @P2", async ({ accountPage }) => {
        await test.step('1. Ouvrir « Mes commandes »', async () => {
          await accountPage.gotoSection('commandes');
        });

        await test.step('2. Cliquer sur « Détail » de RY-2026-0001', async () => {
          await accountPage.openOrderDetail('RY-2026-0001');
        });

        await test.step('Vérifier le titre, le statut « Livrée » et les 4 étapes du suivi', async () => {
          await expect(accountPage.orderTitle).toHaveText('Commande RY-2026-0001');
          await expect(accountPage.orderStatus).toHaveText('Livrée');
          await expect(accountPage.trackingSteps).toHaveCount(4);
        });

        await test.step('Vérifier les articles', async () => {
          await expect(accountPage.mainContent).toContainText('Smartphone Orbe A54');
          await expect(accountPage.mainContent).toContainText('Stockage : 128 Go');
          await expect(accountPage.mainContent).toContainText('Couleur : Noir');
          await expect(accountPage.mainContent).toContainText('Enceinte connectée Pulse Home');
          await expect(accountPage.mainContent).toContainText('Qté 2');
        });

        await test.step('Vérifier le total 647,00 € avec livraison offerte, sans bouton « Annuler la commande »', async () => {
          await expect(accountPage.mainContent).toContainText('647,00');
          await expect(accountPage.mainContent).toContainText('Offerte');
          await expect(accountPage.cancelOrderButton).toHaveCount(0);
        });
      });

      test("CPT-05 - Renoncer à l'annulation @P3", async ({ page, accountPage }) => {
        await test.step('1. Ouvrir le détail de RY-2026-0003', async () => {
          await accountPage.gotoOrder('RY-2026-0003');
          await expect(accountPage.orderStatus).toHaveText('En préparation');
        });

        await test.step('2. Cliquer sur « Annuler la commande » et refuser la confirmation', async () => {
          // la fenêtre de confirmation du navigateur : on clique sur « Annuler » (dismiss)
          page.once('dialog', async (dialog) => {
            await dialog.dismiss();
          });
          // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
          await page.waitForLoadState();
          await accountPage.clickCancelOrder();
        });

        await test.step('Vérifier que le statut reste « En préparation »', async () => {
          await expect(accountPage.orderStatus).toHaveText('En préparation');
          await expect(accountPage.cancelOrderButton).toBeVisible();
        });
      });

      test('CPT-24 - Une commande expédiée ne peut plus être annulée @P2', async ({ accountPage }) => {
        await test.step('1. Ouvrir « Mes commandes »', async () => {
          await accountPage.gotoSection('commandes');
        });

        await test.step('2. Cliquer sur « Détail » de RY-2026-0002', async () => {
          await accountPage.openOrderDetail('RY-2026-0002');
        });

        await test.step('Vérifier le statut « Expédiée » et l\'absence du bouton « Annuler la commande »', async () => {
          await expect(accountPage.orderStatus).toHaveText('Expédiée');
          await expect(accountPage.cancelOrderButton).toHaveCount(0);
        });
      });

      test('CPT-26 - Le sous-menu du compte reste ouvert quand la souris descend @P2', async ({ header, accountPage }) => {
        await test.step('1. Survoler « Bonjour Alex »', async () => {
          await header.hoverAccount();
          await expect(header.myOrdersMenuLink).toBeVisible();
        });

        await test.step("2. Descendre la souris petit à petit jusqu'à « Mes commandes »", async () => {
          await header.moveMouseToMyOrders();
        });

        await test.step('Vérifier que le sous-menu est toujours ouvert', async () => {
          await expect(header.myOrdersMenuLink).toBeVisible();
        });

        await test.step('3. Cliquer sur « Mes commandes »', async () => {
          await header.clickMyOrders();
        });

        await test.step('Vérifier que les 3 commandes sont affichées', async () => {
          await expect(accountPage.orderDetailLinks).toHaveCount(3);
        });
      });
    });

    test.describe('Mes informations', () => {
      test('CPT-09 - Informations invalides @P3', async ({ page, accountPage }) => {
        await test.step('1. Ouvrir « Mes informations »', async () => {
          await accountPage.gotoSection('informations');
        });

        await test.step('2. Vider le prénom et saisir le téléphone « 12345 »', async () => {
          await accountPage.fillFirstName('');
          await accountPage.fillPhone('12345');
        });

        await test.step('3. Enregistrer', async () => {
          await accountPage.clickSaveInformation();
        });

        await test.step('Vérifier « Saisissez votre prénom. » et « Numéro de téléphone invalide. »', async () => {
          await expect(page.getByText('Saisissez votre prénom.')).toBeVisible();
          await expect(page.getByText('Numéro de téléphone invalide.')).toBeVisible();
        });
      });

      test("CPT-10 - L'e-mail n'est pas modifiable @P3", async ({ accountPage }) => {
        await test.step('1. Ouvrir « Mes informations »', async () => {
          await accountPage.gotoSection('informations');
        });

        await test.step("Vérifier que l'e-mail est en lecture seule, avec le message d'aide", async () => {
          await expect(accountPage.emailInput).toHaveValue(process.env.LOGIN_EMAIL!);
          await expect(accountPage.emailInput).not.toBeEditable();
          await expect(accountPage.emailHint).toBeVisible();
        });
      });

      test('CPT-12 - Mot de passe actuel incorrect @P2', async ({ page, accountPage }) => {
        await test.step('1. Saisir « Faux2026! » comme mot de passe actuel et un nouveau conforme', async () => {
          await accountPage.gotoSection('informations');
        });

        await test.step('2. Valider', async () => {
          await accountPage.changePassword('Faux2026!', 'Rayon2027!', 'Rayon2027!');
        });

        await test.step('Vérifier le message « Mot de passe actuel incorrect. »', async () => {
          await expect(page.getByText('Mot de passe actuel incorrect.')).toBeVisible();
        });
      });

      test("CPT-13 - Nouveau mot de passe identique à l'actuel @P3", async ({ page, accountPage }) => {
        await test.step('1. Saisir le même mot de passe dans les 3 champs', async () => {
          await accountPage.gotoSection('informations');
        });

        await test.step('2. Valider', async () => {
          await accountPage.changePassword(process.env.LOGIN_PASSWORD!, process.env.LOGIN_PASSWORD!, process.env.LOGIN_PASSWORD!);
        });

        await test.step("Vérifier le message « Le nouveau mot de passe doit être différent de l'actuel. »", async () => {
          await expect(page.getByText("Le nouveau mot de passe doit être différent de l'actuel.")).toBeVisible();
        });
      });
    });

    test.describe('Mes adresses et mes favoris', () => {
      test('CPT-14 - Liste des adresses @P2', async ({ accountPage }) => {
        await test.step('1. Ouvrir « Mes adresses »', async () => {
          await accountPage.gotoSection('adresses');
        });

        await test.step('Vérifier « Domicile » avec le badge « Par défaut », et « Bureau »', async () => {
          await expect(accountPage.editAddressLinks).toHaveCount(2);
          // le badge « Par défaut » est écrit juste avant le nom de l'adresse
          await expect(accountPage.mainContent).toContainText('Par défaut Domicile');
          await expect(accountPage.mainContent).toContainText('Bureau');
          await expect(accountPage.mainContent).not.toContainText('Par défaut Bureau');
        });
      });

      test('CPT-16 - Ajouter une adresse vide @P3', async ({ page, accountPage }) => {
        await test.step('1. Cliquer sur « Ajouter une adresse »', async () => {
          await accountPage.gotoSection('adresses');
          await accountPage.clickAddAddress();
        });

        await test.step('2. Enregistrer sans rien remplir', async () => {
          await accountPage.clickSaveAddress();
        });

        await test.step('Vérifier le message du nom de l\'adresse et ceux des autres champs', async () => {
          await expect(page.getByText('Donnez un nom à cette adresse (ex. Domicile).')).toBeVisible();
          await expect(page.getByText('Saisissez le prénom.')).toBeVisible();
          await expect(page.getByText('Saisissez le nom.')).toBeVisible();
          await expect(page.getByText("Saisissez l'adresse.")).toBeVisible();
          await expect(page.getByText('Saisissez le code postal.')).toBeVisible();
          await expect(page.getByText('Saisissez la ville.')).toBeVisible();
        });
      });

      test('CPT-20 - Liste des favoris @P2', async ({ accountPage }) => {
        await test.step('1. Ouvrir « Mes favoris »', async () => {
          await accountPage.gotoSection('favoris');
        });

        await test.step('Vérifier les 3 produits', async () => {
          await expect(accountPage.favoriteCards).toHaveCount(3);
          await expect(accountPage.mainContent).toContainText('Smartphone Nexo 15 Pro');
          await expect(accountPage.mainContent).toContainText('Écouteurs Sonora Buds 3');
          await expect(accountPage.mainContent).toContainText('Planche à découper en noyer');
        });
      });
    });
  });

  test.describe('Avec le compte de Marie', () => {
    test('CPT-25 - Les commandes annulées ne comptent pas dans le total des achats @P3', async ({ loginPage, header, accountPage }) => {
      await test.step('Se connecter avec le compte de Marie', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.MARIE_EMAIL!, process.env.MARIE_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Marie');
      });

      await test.step('1. Ouvrir Mon compte', async () => {
        await accountPage.goto();
      });

      await test.step("Vérifier 2 commandes et 206,00 € d'achats (la commande annulée n'est pas comptée)", async () => {
        await expect(accountPage.mainContent).toContainText('2commandes');
        await expect(accountPage.mainContent).toContainText('206,00');
      });
    });
  });

  test.describe('Sans être connecté', () => {
    test('CPT-22 - Ajouter un favori sans être connecté @P2', async ({ page, catalogPage }) => {
      await test.step("1. Cliquer sur le cœur d'une carte produit", async () => {
        await catalogPage.goto('decoration');
        await catalogPage.clickFavorite('Vase en grès Terra');
      });

      await test.step('Vérifier « Connectez-vous pour enregistrer vos favoris. » avec un lien « Se connecter »', async () => {
        await expect(page.getByRole('alert')).toContainText('Connectez-vous pour enregistrer vos favoris.');
        await expect(page.getByRole('alert').getByRole('link', { name: 'Se connecter' })).toBeVisible();
      });
    });
  });

  test.describe('Avec un nouveau compte', () => {
    // un nouveau client faker pour chaque test : on peut tout modifier sans gêner les autres tests
    let user = createUser();

    test.beforeEach(async ({ registerPage, header }) => {
      user = createUser();
      await test.step('Créer un nouveau compte client', async () => {
        await registerPage.goto();
        await registerPage.fillRegisterForm(user.firstName, user.lastName, user.email, user.password);
        await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
      });
    });

    test.describe('Informations et mot de passe', () => {
      test('CPT-08 - Modifier ses informations @P2', async ({ accountPage, header }) => {
        await test.step('1. Ouvrir « Mes informations »', async () => {
          await accountPage.gotoSection('informations');
        });

        await test.step('2. Remplacer le prénom par « Alexandre »', async () => {
          await accountPage.fillFirstName('Alexandre');
        });

        await test.step('3. Cliquer sur « Enregistrer »', async () => {
          await accountPage.clickSaveInformation();
        });

        await test.step('Vérifier « Vos informations ont été enregistrées. » et « Bonjour Alexandre »', async () => {
          await expect(accountPage.successMessage).toHaveText('Vos informations ont été enregistrées.');
          await expect(header.accountLink).toHaveText('Bonjour Alexandre');
        });
      });

      test('CPT-11 - Changer son mot de passe @P2', async ({ request, accountPage, header, loginPage }) => {
        await test.step('1. Ouvrir « Mes informations »', async () => {
          await accountPage.gotoSection('informations');
        });

        await test.step('2. et 3. Saisir le mot de passe actuel, « Rayon2027! » deux fois, puis valider', async () => {
          await accountPage.changePassword(user.password, 'Rayon2027!', 'Rayon2027!');
        });

        await test.step('Vérifier le message « Votre mot de passe a été modifié. »', async () => {
          await expect(accountPage.successMessage).toHaveText('Votre mot de passe a été modifié.');
        });

        await test.step("Vérifier l'e-mail « Votre mot de passe a été modifié »", async () => {
          const response = await request.get('/api/mails.php', {
            params: { to: user.email, type: 'mot_de_passe_modifie' },
            headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
          });
          const mails = await response.json();
          expect(mails).toHaveLength(1);
          expect(mails[0].subject).toBe('Votre mot de passe a été modifié');
        });

        await test.step('4. Se déconnecter puis se reconnecter avec le nouveau mot de passe', async () => {
          await header.logout();
          await expect(header.loginLink).toBeVisible();
          await loginPage.goto();
          await loginPage.login(user.email, 'Rayon2027!');
        });

        await test.step('Vérifier que la reconnexion réussit', async () => {
          await expect(header.accountLink).toHaveText('Bonjour ' + user.firstName);
        });
      });
    });

    test.describe('Adresses', () => {
      test('CPT-15 - Ajouter une adresse @P2', async ({ accountPage }) => {
        const address = createAddress();

        await test.step('1. Cliquer sur « Ajouter une adresse »', async () => {
          await accountPage.gotoSection('adresses');
          await accountPage.clickAddAddress();
        });

        await test.step('2. et 3. Remplir le formulaire (nom « Vacances ») et cliquer sur « Enregistrer l\'adresse »', async () => {
          await accountPage.fillAddressForm('Vacances', user.firstName, user.lastName, address.street, address.zipCode, address.city);
        });

        await test.step('Vérifier « Adresse ajoutée. » et l\'adresse « Vacances » dans la liste', async () => {
          await expect(accountPage.successMessage).toHaveText('Adresse ajoutée.');
          await expect(accountPage.editAddressLinks).toHaveCount(1);
          await expect(accountPage.mainContent).toContainText('Vacances');
          await expect(accountPage.mainContent).toContainText(address.street);
        });
      });

      test.describe('Avec deux adresses (Domicile par défaut et Bureau)', () => {
        test.beforeEach(async ({ accountPage }) => {
          const home = createAddress();
          const office = createAddress();
          await test.step('Ajouter les adresses « Domicile » puis « Bureau »', async () => {
            await accountPage.gotoSection('adresse-form');
            await accountPage.fillAddressForm('Domicile', user.firstName, user.lastName, home.street, home.zipCode, home.city);
            await expect(accountPage.successMessage).toHaveText('Adresse ajoutée.');
            await accountPage.gotoSection('adresse-form');
            await accountPage.fillAddressForm('Bureau', user.firstName, user.lastName, office.street, office.zipCode, office.city);
            await expect(accountPage.editAddressLinks).toHaveCount(2);
          });
        });

        test('CPT-17 - Modifier une adresse @P3', async ({ accountPage }) => {
          await test.step('1. Cliquer sur « Modifier » sur l\'adresse Bureau', async () => {
            await accountPage.clickEditAddress('Bureau');
          });

          await test.step('2. Changer la ville en « Lyon »', async () => {
            await accountPage.fillAddressCity('Lyon');
          });

          await test.step('3. Enregistrer', async () => {
            await accountPage.clickSaveAddress();
          });

          await test.step("Vérifier « Adresse modifiée. » et Lyon sur l'adresse Bureau", async () => {
            await expect(accountPage.successMessage).toHaveText('Adresse modifiée.');
            await expect(accountPage.mainContent).toContainText('Lyon');
          });
        });

        test("CPT-18 - Changer l'adresse par défaut @P3", async ({ accountPage }) => {
          await test.step('1. Cliquer sur « Définir par défaut » sur l\'adresse Bureau', async () => {
            await accountPage.clickSetDefaultAddress();
          });

          await test.step('Vérifier « Adresse par défaut modifiée. » et le badge « Par défaut » sur Bureau', async () => {
            await expect(accountPage.successMessage).toHaveText('Adresse par défaut modifiée.');
            await expect(accountPage.mainContent).toContainText('Par défaut Bureau');
            await expect(accountPage.mainContent).not.toContainText('Par défaut Domicile');
          });
        });

        test("CPT-19 - Supprimer l'adresse par défaut @P3", async ({ page, accountPage }) => {
          let dialogMessage = '';

          await test.step('1. et 2. Cliquer sur « Supprimer » sur Domicile et accepter la confirmation', async () => {
            // on garde le texte de la fenêtre de confirmation pour le vérifier, puis on clique sur « OK »
            page.once('dialog', async (dialog) => {
              dialogMessage = dialog.message();
              await dialog.accept();
            });
            // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
            await page.waitForLoadState();
            await accountPage.clickDeleteAddress('Domicile');
          });

          await test.step('Vérifier le texte de la confirmation', async () => {
            expect(dialogMessage).toBe('Supprimer l\'adresse « Domicile » ?');
          });

          await test.step('Vérifier « Adresse supprimée. » et Bureau seule, avec le badge « Par défaut »', async () => {
            await expect(accountPage.successMessage).toHaveText('Adresse supprimée.');
            await expect(accountPage.editAddressLinks).toHaveCount(1);
            await expect(accountPage.mainContent).toContainText('Par défaut Bureau');
          });
        });
      });
    });

    test.describe('Favoris et compte vide', () => {
      test('CPT-21 - Ajouter et retirer un favori @P2', async ({ page, catalogPage, accountPage }) => {
        await test.step('1. Ouvrir le sous-rayon Décoration', async () => {
          await catalogPage.goto('decoration');
        });

        await test.step('2. Cliquer sur le cœur de « Vase en grès Terra »', async () => {
          await catalogPage.clickFavorite('Vase en grès Terra');
        });

        await test.step('Vérifier « Ajouté à vos favoris. » et le cœur plein', async () => {
          await expect(page.getByText('Ajouté à vos favoris.')).toBeVisible();
          // aria-pressed = true : le cœur est « enfoncé » (plein)
          await expect(catalogPage.getFavoriteButton('Vase en grès Terra')).toHaveAttribute('aria-pressed', 'true');
        });

        await test.step('3. Ouvrir « Mes favoris »', async () => {
          await accountPage.gotoSection('favoris');
        });

        await test.step('Vérifier que le vase apparaît', async () => {
          await expect(accountPage.favoriteCards).toHaveCount(1);
          await expect(accountPage.favoriteCards).toContainText('Vase en grès Terra');
        });

        await test.step('4. Recliquer sur le cœur du vase', async () => {
          await catalogPage.clickFavorite('Vase en grès Terra');
        });

        await test.step('Vérifier « Retiré de vos favoris. »', async () => {
          await expect(page.getByText('Retiré de vos favoris.')).toBeVisible();
        });
      });

      test('CPT-23 - Compte sans favori ni commande @P3', async ({ page, accountPage }) => {
        await test.step('1. Ouvrir « Mes favoris »', async () => {
          await accountPage.gotoSection('favoris');
        });

        await test.step('Vérifier « Aucun favori » et le message', async () => {
          await expect(accountPage.noFavoriteTitle).toBeVisible();
          await expect(page.getByText("Touchez le cœur d'un produit pour le retrouver ici.")).toBeVisible();
        });

        await test.step('2. Ouvrir « Mes commandes »', async () => {
          await accountPage.gotoSection('commandes');
        });

        await test.step('Vérifier « Aucune commande pour le moment » et le bouton « Commencer mes achats »', async () => {
          await expect(accountPage.noOrderTitle).toBeVisible();
          await expect(accountPage.startShoppingButton).toBeVisible();
        });
      });
    });

    test.describe('Annuler une commande', () => {
      // chaque test passe d'abord une commande avec ce nouveau compte, puis l'annule
      // (l'annulation remet le produit en stock : le stock revient à sa valeur de départ)

      test('CPT-04 - Annuler une commande en préparation @P1', async ({ page, productPage, cartPage, checkoutPage, confirmationPage, accountPage }) => {
        const address = createAddress();
        const card = createCard();
        let dialogMessage = '';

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
        });

        await test.step('1. Ouvrir le détail de la commande', async () => {
          await accountPage.openLastOrder();
          await expect(accountPage.orderStatus).toHaveText('En préparation');
        });

        await test.step('2. Cliquer sur « Annuler la commande » et accepter la confirmation', async () => {
          page.once('dialog', async (dialog) => {
            dialogMessage = dialog.message();
            await dialog.accept();
          });
          // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
          await page.waitForLoadState();
          await accountPage.clickCancelOrder();
        });

        await test.step('Vérifier le texte de la confirmation', async () => {
          expect(dialogMessage).toContain('Voulez-vous vraiment annuler la commande RY-');
        });

        await test.step('Vérifier le message, le statut « Annulée » et le bouton disparu', async () => {
          await expect(accountPage.successMessage).toContainText('a été annulée. Vous serez remboursé sous 5 jours ouvrés.');
          await expect(accountPage.orderStatus).toHaveText('Annulée');
          await expect(accountPage.cancelOrderButton).toHaveCount(0);
        });
      });

      test("CPT-06 - L'annulation envoie un e-mail @P2", async ({ page, request, productPage, cartPage, checkoutPage, confirmationPage, accountPage }) => {
        const address = createAddress();
        const card = createCard();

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
        });

        await test.step('1. Annuler la commande', async () => {
          await accountPage.openLastOrder();
          page.once('dialog', async (dialog) => {
            await dialog.accept();
          });
          // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
          await page.waitForLoadState();
          await accountPage.clickCancelOrder();
          await expect(accountPage.orderStatus).toHaveText('Annulée');
        });

        await test.step('2. et Vérifier l\'e-mail « Votre commande ... est annulée »', async () => {
          const response = await request.get('/api/mails.php', {
            params: { to: user.email, type: 'statut_commande' },
            headers: { 'X-Test-Token': process.env.RAYON_TOKEN! },
          });
          const mails = await response.json();
          expect(mails).toHaveLength(1);
          expect(mails[0].subject).toContain('est annulée');
        });
      });

      test("CPT-07 - L'annulation remet les produits en stock @P3", async ({ page, browserName, request, productPage, cartPage, checkoutPage, confirmationPage, accountPage }) => {
        // on compare le stock avant / après : un seul navigateur, pour que deux tests ne commandent pas la glacière en même temps
        test.skip(browserName !== 'chromium', 'le stock de la glacière est comparé avant / après : une seule fois, sur Chromium');
        const address = createAddress();
        const card = createCard();
        let stockAfterOrder = 0;

        await test.step('Commander 1 « Glacière rigide 25 L »', async () => {
          await productPage.goto('glaciere-rigide-25-l');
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
        });

        await test.step('1. Lire le stock de la glacière avec l\'API', async () => {
          const response = await request.get('/api/products.php', { params: { id: 91 } });
          const data = await response.json();
          stockAfterOrder = data.stock;
        });

        await test.step('2. Annuler la commande', async () => {
          await accountPage.openLastOrder();
          page.once('dialog', async (dialog) => {
            await dialog.accept();
          });
          // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
          await page.waitForLoadState();
          await accountPage.clickCancelOrder();
          await expect(accountPage.orderStatus).toHaveText('Annulée');
        });

        await test.step('3. et Vérifier que le stock a repris 1', async () => {
          const response = await request.get('/api/products.php', { params: { id: 91 } });
          const data = await response.json();
          expect(data.stock).toBe(stockAfterOrder + 1);
        });
      });
    });
  });
});
