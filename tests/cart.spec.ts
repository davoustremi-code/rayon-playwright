import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/panier.md (même ID que CAS-DE-TEST.md).
// Chaque test part d'un navigateur neuf, donc d'un panier vide.
// Les prix sont vérifiés sans le « € » : l'espace devant est un espace spécial (insécable).
test.describe('Panier', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Contenu du panier', () => {
    test('PAN-01 - Panier vide @P2', async ({ cartPage, header }) => {
      await test.step('1. Ouvrir le panier sans rien avoir ajouté', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier « Votre panier est vide », le bouton « Découvrir les produits » et aucun chiffre sur le panier', async () => {
        await expect(cartPage.emptyCartTitle).toBeVisible();
        await expect(cartPage.discoverProductsLink).toBeVisible();
        await expect(header.cartCount).toBeHidden();
      });
    });

    test('PAN-02 - Ajout rapide depuis une carte produit @P1', async ({ catalogPage, productPage, header }) => {
      await test.step('1. Ouvrir le sous-rayon Décoration', async () => {
        await catalogPage.goto('decoration');
      });

      await test.step('2. Cliquer sur « Ajouter » sur la carte « Vase en grès Terra »', async () => {
        await catalogPage.addToCartFromCard('Vase en grès Terra');
      });

      await test.step('Vérifier le message « Ajouté au panier » avec le vase et le lien « Voir le panier »', async () => {
        await expect(productPage.addedToCartMessage).toBeVisible();
        await expect(catalogPage.page.getByRole('status').filter({ hasText: 'Ajouté au panier' })).toContainText('Vase en grès Terra');
        await expect(productPage.seeCartLink).toBeVisible();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('3. et Vérifier que le message disparaît seul au bout de 4 secondes environ', async () => {
        // pas de waitForTimeout : on laisse jusqu'à 8 secondes au message pour disparaître
        await expect(productPage.addedToCartMessage).toBeHidden({ timeout: 8000 });
      });
    });

    test('PAN-03 - Une ligne du panier affiche ses informations @P1', async ({ productPage, header, cartPage }) => {
      await test.step('1. Ajouter 2 « Lampe de bureau Arco LED » au panier', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.increaseQuantity();
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier le nom (lien vers la fiche), le prix unitaire, la quantité et le total de ligne', async () => {
        await expect(cartPage.cartLines).toHaveCount(1);
        await expect(cartPage.cartLines.getByRole('link', { name: 'Lampe de bureau Arco LED' })).toHaveAttribute('href', /lampe-de-bureau-arco-led/);
        await expect(cartPage.cartLines).toContainText('Prix unitaire : 59,00');
        await expect(cartPage.quantityInputs).toHaveValue('2');
        await expect(cartPage.lineTotals).toContainText('118,00');
      });
    });

    test('PAN-04 - Calcul des totaux du panier @P1', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter 2 « Lampe de bureau Arco LED » et 1 « Vase en grès Terra »', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.increaseQuantity();
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('3');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier sous-total 157,00 €, livraison offerte et total 157,00 €', async () => {
        await expect(cartPage.subtotal).toContainText('157,00');
        await expect(cartPage.summary).toContainText('Offerte');
        await expect(cartPage.total).toContainText('157,00');
        await expect(page.getByText('La livraison standard est offerte.')).toBeVisible();
      });
    });

    test('PAN-09 - Même produit avec des options différentes @P2', async ({ productPage, header, cartPage }) => {
      await test.step('1. Ajouter « Smartphone Orbe A54 » en 128 Go / Noir', async () => {
        await productPage.goto('smartphone-orbe-a54');
        await productPage.chooseOption('128 Go');
        await productPage.chooseOption('Noir');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ajouter « Smartphone Orbe A54 » en 256 Go / Noir', async () => {
        await productPage.chooseOption('256 Go');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('3. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier 2 lignes différentes avec leurs options', async () => {
        await expect(cartPage.cartLines).toHaveCount(2);
        await expect(cartPage.getLine('Stockage : 128 Go / Couleur : Noir')).toHaveCount(1);
        await expect(cartPage.getLine('Stockage : 256 Go / Couleur : Noir')).toHaveCount(1);
      });
    });

    test('PAN-10 - Même produit avec les mêmes options @P2', async ({ productPage, header, cartPage }) => {
      await test.step('1. Ajouter « Smartphone Orbe A54 » en 128 Go / Noir deux fois', async () => {
        await productPage.goto('smartphone-orbe-a54');
        await productPage.chooseOption('128 Go');
        await productPage.chooseOption('Noir');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier une seule ligne avec la quantité 2', async () => {
        await expect(cartPage.cartLines).toHaveCount(1);
        await expect(cartPage.quantityInputs).toHaveValue('2');
      });
    });
  });

  test.describe("Panier rempli par l'API", () => {
    test("API-30 - Un panier rempli par l'API est visible dans le site @P2", async ({ page, cartPage, header }) => {
      await test.step("1. Ajouter 1 « Lampe de bureau Arco LED » (productId 30) avec l'API", async () => {
        // page.request utilise les cookies du navigateur : c'est le même panier que celui du site
        const response = await page.request.post('/api/cart.php', { data: { productId: 30, quantity: 1 } });
        expect(response.status()).toBe(201);
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step("Vérifier la ligne de la lampe et le chiffre 1 sur l'icône du panier", async () => {
        await expect(cartPage.cartLines).toHaveCount(1);
        await expect(cartPage.getLine('Lampe de bureau Arco LED')).toBeVisible();
        await expect(header.cartCount).toHaveText('1');
      });
    });
  });

  test.describe('Modifier le panier', () => {
    test("PAN-05 - Modifier la quantité d'une ligne @P1", async ({ productPage, header, cartPage }) => {
      await test.step('1. Ajouter 1 « Lampe de bureau Arco LED »', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Cliquer sur « Augmenter la quantité »', async () => {
        await cartPage.increaseQuantity('Lampe de bureau Arco LED');
      });

      await test.step('Vérifier la quantité 2, le total de ligne et le total TTC à 118,00 €', async () => {
        // la page se recharge toute seule : les expect attendent la nouvelle valeur
        await expect(cartPage.lineTotals).toContainText('118,00');
        await expect(cartPage.quantityInputs).toHaveValue('2');
        await expect(cartPage.total).toContainText('118,00');
      });
    });

    test('PAN-06 - La quantité du panier est bornée par le stock @P2', async ({ productPage, header, cartPage }) => {
      await test.step('1. Ajouter 2 « Balance de cuisine Précis » (2 en stock)', async () => {
        await productPage.goto('balance-de-cuisine-precis');
        await productPage.increaseQuantity();
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier que le bouton « Augmenter la quantité » est désactivé', async () => {
        await expect(cartPage.getLine('Balance de cuisine Précis').getByRole('button', { name: 'Augmenter la quantité' })).toBeDisabled();
      });
    });

    // Anomalie trouvée pendant l'automatisation (le message ne s'affichait pas pour un produit sans options),
    // corrigée sur le site le 16/12/2026 : voir specs/anomalies.md
    test('PAN-07 - Supprimer une ligne @P1', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter « Vase en grès Terra » et « Lampe de bureau Arco LED »', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Cliquer sur « Supprimer » sur la ligne du vase', async () => {
        await cartPage.removeLine('Vase en grès Terra');
      });

      await test.step('Vérifier le message, une seule ligne restante et le compteur à 1', async () => {
        await expect(page.getByText('« Vase en grès Terra » a été retiré du panier.')).toBeVisible();
        await expect(cartPage.cartLines).toHaveCount(1);
        await expect(header.cartCount).toHaveText('1');
      });
    });

    test('PAN-08 - Vider le panier après confirmation @P2', async ({ page, productPage, header, cartPage }) => {
      let dialogMessage = '';

      await test.step('1. Ajouter 2 produits différents', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Cliquer sur « Vider le panier » puis annuler la fenêtre de confirmation', async () => {
        // la fenêtre du navigateur : on lit son texte puis on clique sur « Annuler »
        page.once('dialog', async (dialog) => {
          dialogMessage = dialog.message();
          await dialog.dismiss();
        });
        // on attend que la page soit bien chargée, sinon la fenêtre de confirmation ne s'ouvre pas
        await page.waitForLoadState();
        await cartPage.clickClearCart();
      });

      await test.step('Vérifier le texte de la fenêtre et le panier inchangé', async () => {
        expect(dialogMessage).toBe('Vider complètement votre panier ?');
        await expect(cartPage.cartLines).toHaveCount(2);
      });

      await test.step('4. Recliquer sur « Vider le panier » puis accepter', async () => {
        page.once('dialog', async (dialog) => {
          await dialog.accept();
        });
        await cartPage.clickClearCart();
      });

      await test.step('Vérifier le message « Votre panier a été vidé. » et le panier vide', async () => {
        await expect(page.getByText('Votre panier a été vidé.')).toBeVisible();
        await expect(cartPage.emptyCartTitle).toBeVisible();
      });
    });
  });

  test.describe('Livraison offerte', () => {
    test('PAN-11 - Livraison payante juste sous le seuil de 50 € @P1', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter « Glacière rigide 25 L » (49 €)', async () => {
        await productPage.goto('glaciere-rigide-25-l');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier « Plus que 1,00 € », la livraison à 4,90 € et le total 53,90 €', async () => {
        await expect(page.getByText('pour profiter de la livraison offerte.')).toContainText('Plus que 1,00');
        await expect(cartPage.summary).toContainText('4,90');
        await expect(cartPage.total).toContainText('53,90');
      });
    });

    test('PAN-12 - Livraison offerte à exactement 50 € @P1', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter « Bougie parfumée Figue », « Baume à lèvres karité (x3) » et « Cadre photo Duo »', async () => {
        await productPage.goto('bougie-parfumee-figue');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await productPage.goto('baume-a-levres-karite-x3');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
        await productPage.goto('cadre-photo-duo');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('3');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('Vérifier le sous-total 50,00 €, la livraison offerte et le total 50,00 €', async () => {
        await expect(cartPage.subtotal).toContainText('50,00');
        await expect(page.getByText('La livraison standard est offerte.')).toBeVisible();
        await expect(cartPage.total).toContainText('50,00');
      });
    });
  });

  test.describe('Navigation depuis le panier', () => {
    test('PAN-13 - Le panier est conservé pendant la navigation @P2', async ({ page, productPage, header, catalogPage, cartPage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Aller dans un autre rayon puis recharger la page', async () => {
        await header.goToRayon('Cuisine');
        await expect(catalogPage.title).toHaveText('Cuisine');
        await page.reload();
      });

      await test.step('Vérifier le compteur à 1 et le produit dans le panier', async () => {
        await expect(header.cartCount).toHaveText('1');
        await cartPage.goto();
        await expect(cartPage.cartLines).toContainText('Vase en grès Terra');
      });
    });

    test('PAN-14 - Le bouton « Continuer mes achats » ramène à l\'accueil @P3', async ({ productPage, header, cartPage, homePage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Cliquer sur « Continuer mes achats »', async () => {
        await cartPage.continueShopping();
      });

      await test.step("Vérifier que l'accueil s'affiche", async () => {
        await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
      });
    });

    test('PAN-15 - Commander sans être connecté @P1', async ({ productPage, header, cartPage, loginPage, checkoutPage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Cliquer sur « Passer la commande »', async () => {
        await cartPage.clickCheckout();
      });

      await test.step('Vérifier la page de connexion et le message « Connectez-vous pour accéder à cette page. »', async () => {
        await expect(loginPage.title).toHaveText('Se connecter');
        await expect(loginPage.redirectMessage).toBeVisible();
      });

      await test.step('4. Se connecter avec le compte client', async () => {
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
      });

      await test.step("Vérifier l'étape « Adresse » du tunnel et le produit toujours dans la commande", async () => {
        await expect(checkoutPage.title).toHaveText('Finaliser ma commande');
        await expect(checkoutPage.getStep('Adresse')).toHaveAttribute('aria-current', 'step');
        await expect(checkoutPage.orderSummary).toContainText('Vase en grès Terra');
      });
    });
  });

  test.describe('Codes promo', () => {
    test('PRO-01 - Appliquer le code BIENVENUE10 @P1', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter 2 « Lampe de bureau Arco LED »', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.increaseQuantity();
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. et 4. Saisir BIENVENUE10 dans « Code promo » et cliquer sur « Appliquer »', async () => {
        await cartPage.applyCoupon('BIENVENUE10');
      });

      await test.step('Vérifier le message, la réduction -11,80 € et le total 106,20 €', async () => {
        await expect(page.getByText('Code BIENVENUE10 appliqué : -10 % sur toute la commande.')).toBeVisible();
        await expect(cartPage.discount).toContainText('-11,80');
        await expect(cartPage.total).toContainText('106,20');
      });

      await test.step('Vérifier que le champ est remplacé par le code et un lien « Retirer »', async () => {
        await expect(cartPage.couponInput).toBeHidden();
        await expect(page.getByRole('complementary').getByText('BIENVENUE10', { exact: true })).toBeVisible();
        await expect(cartPage.removeCouponButton).toBeVisible();
      });
    });

    test('PRO-02 - Le code fonctionne en minuscules @P2', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Appliquer le code en minuscules', async () => {
        await cartPage.applyCoupon('bienvenue10');
      });

      await test.step('Vérifier que le code est accepté et affiché « BIENVENUE10 »', async () => {
        await expect(page.getByText('Code BIENVENUE10 appliqué')).toBeVisible();
        await expect(page.getByRole('complementary').getByText('BIENVENUE10', { exact: true })).toBeVisible();
        await expect(cartPage.discount).toBeVisible();
      });
    });

    test('PRO-03 - RAYON20 refusé sous 100 € @P1', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter 1 « Lampe de bureau Arco LED » (59 €)', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Appliquer RAYON20', async () => {
        await cartPage.applyCoupon('RAYON20');
      });

      await test.step('Vérifier le message « Ce code est valable dès 100,00 € d\'achat. » et aucune réduction', async () => {
        await expect(page.getByRole('alert').filter({ hasText: 'Ce code est valable dès 100,00' })).toBeVisible();
        await expect(cartPage.discount).toBeHidden();
      });
    });

    test('PRO-04 - RAYON20 accepté à exactement 100 € @P1', async ({ productPage, header, cartPage }) => {
      await test.step('1. Ajouter 4 « Coussin velours Moss » (25 €)', async () => {
        await productPage.goto('coussin-velours-moss');
        await productPage.fillQuantity('4');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('4');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Appliquer RAYON20', async () => {
        await cartPage.applyCoupon('RAYON20');
      });

      await test.step('Vérifier sous-total 100,00 €, réduction -20,00 €, livraison offerte et total 80,00 €', async () => {
        await expect(cartPage.subtotal).toContainText('100,00');
        await expect(cartPage.discount).toContainText('-20,00');
        await expect(cartPage.summary).toContainText('Offerte');
        await expect(cartPage.total).toContainText('80,00');
      });
    });

    test('PRO-05 - RAYON20 retiré si le panier repasse sous 100 € @P2', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Appliquer RAYON20 sur 4 « Coussin velours Moss »', async () => {
        await productPage.goto('coussin-velours-moss');
        await productPage.fillQuantity('4');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('4');
        await cartPage.goto();
        await cartPage.applyCoupon('RAYON20');
        await expect(cartPage.discount).toContainText('-20,00');
      });

      await test.step('2. Diminuer la quantité à 3', async () => {
        // on attend que la page soit bien chargée, sinon le clic sur « - » ne fait rien
        await page.waitForLoadState();
        await cartPage.decreaseQuantity('Coussin velours Moss');
      });

      await test.step('Vérifier le message de retrait du code, plus de réduction et le total 75,00 €', async () => {
        await expect(page.getByText("Le code RAYON20 a été retiré : ce code est valable dès 100,00")).toBeVisible();
        await expect(cartPage.discount).toBeHidden();
        await expect(cartPage.total).toContainText('75,00');
      });
    });

    test('PRO-06 - Le code LIVRAISON offre la livraison standard @P2', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter « Balance de cuisine Précis » (19 €)', async () => {
        await productPage.goto('balance-de-cuisine-precis');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Appliquer LIVRAISON', async () => {
        await cartPage.applyCoupon('LIVRAISON');
      });

      await test.step('Vérifier le message, la livraison offerte et le total 19,00 €', async () => {
        await expect(page.getByText('Code LIVRAISON appliqué : livraison standard offerte.')).toBeVisible();
        await expect(cartPage.summary).toContainText('Offerte');
        await expect(cartPage.total).toContainText('19,00');
      });
    });

    test('PRO-13 - La livraison offerte se calcule sur le sous-total avant remise @P2', async ({ productPage, header, cartPage }) => {
      await test.step('1. Ajouter « Bougie parfumée Figue », « Baume à lèvres karité (x3) » et « Cadre photo Duo »', async () => {
        await productPage.goto('bougie-parfumee-figue');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await productPage.goto('baume-a-levres-karite-x3');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
        await productPage.goto('cadre-photo-duo');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('3');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Appliquer BIENVENUE10', async () => {
        await cartPage.applyCoupon('BIENVENUE10');
      });

      await test.step('Vérifier sous-total 50,00 €, réduction -5,00 €, livraison offerte et total 45,00 €', async () => {
        await expect(cartPage.subtotal).toContainText('50,00');
        await expect(cartPage.discount).toContainText('-5,00');
        await expect(cartPage.summary).toContainText('Offerte');
        await expect(cartPage.total).toContainText('45,00');
      });
    });

    test('PRO-07 - Code expiré refusé @P1', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
        await expect(cartPage.total).toContainText('43,90');
      });

      await test.step('3. Appliquer NOEL2025', async () => {
        await cartPage.applyCoupon('NOEL2025');
      });

      await test.step('Vérifier le message « Ce code promo a expiré. » et le total inchangé', async () => {
        await expect(page.getByText('Ce code promo a expiré.')).toBeVisible();
        await expect(cartPage.total).toContainText('43,90');
      });
    });

    test('PRO-08 - Code désactivé refusé @P2', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Appliquer DESACTIVE', async () => {
        await cartPage.applyCoupon('DESACTIVE');
      });

      await test.step("Vérifier le message « Ce code promo n'est plus actif. »", async () => {
        await expect(page.getByText("Ce code promo n'est plus actif.")).toBeVisible();
      });
    });

    test('PRO-09 - Code inconnu refusé @P2', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Appliquer FAUX123', async () => {
        await cartPage.applyCoupon('FAUX123');
      });

      await test.step("Vérifier le message « Ce code promo n'existe pas. »", async () => {
        await expect(page.getByText("Ce code promo n'existe pas.")).toBeVisible();
      });
    });

    test('PRO-10 - Champ du code vide @P3', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
      });

      await test.step('3. Cliquer sur « Appliquer » sans rien saisir', async () => {
        await cartPage.applyCoupon('');
      });

      await test.step('Vérifier le message « Saisissez un code promo. »', async () => {
        await expect(page.getByText('Saisissez un code promo.')).toBeVisible();
      });
    });

    test('PRO-11 - Retirer un code appliqué @P2', async ({ page, productPage, header, cartPage }) => {
      await test.step('1. Appliquer BIENVENUE10 sur 2 « Lampe de bureau Arco LED »', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.increaseQuantity();
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('2');
        await cartPage.goto();
        await cartPage.applyCoupon('BIENVENUE10');
        await expect(cartPage.total).toContainText('106,20');
      });

      await test.step('2. Cliquer sur « Retirer »', async () => {
        await cartPage.removeCoupon();
      });

      await test.step('Vérifier le message, le champ « Code promo » et le total revenu à 118,00 €', async () => {
        await expect(page.getByText('Le code promo a été retiré.')).toBeVisible();
        await expect(cartPage.couponInput).toBeVisible();
        await expect(cartPage.total).toContainText('118,00');
      });
    });

    test('PRO-12 - Le code est retiré quand le panier est vidé @P3', async ({ productPage, header, cartPage }) => {
      await test.step('1. Appliquer BIENVENUE10 sur un panier d\'un produit', async () => {
        await productPage.goto('vase-en-gres-terra');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await cartPage.goto();
        await cartPage.applyCoupon('BIENVENUE10');
        await expect(cartPage.discount).toBeVisible();
      });

      await test.step('2. Supprimer ce produit', async () => {
        await cartPage.removeLine('Vase en grès Terra');
        await expect(cartPage.emptyCartTitle).toBeVisible();
      });

      await test.step('3. Ajouter un autre produit et ouvrir le panier', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await cartPage.goto();
      });

      await test.step('Vérifier qu\'aucun code n\'est appliqué et que le champ est vide', async () => {
        await expect(cartPage.discount).toBeHidden();
        await expect(cartPage.couponInput).toBeVisible();
        await expect(cartPage.couponInput).toHaveValue('');
      });
    });

    // Anomalie connue (le site acceptait BIENVENUE10 même après plusieurs commandes),
    // corrigée sur le site le 16/12/2026 : voir specs/anomalies.md
    test('PRO-14 - BIENVENUE10 est refusé à un client qui a déjà commandé @P2', async ({ page, loginPage, productPage, header, cartPage }) => {
      await test.step('Se connecter avec le compte client (3 commandes déjà passées)', async () => {
        await loginPage.goto();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
        await expect(header.accountLink).toHaveText('Bonjour Alex');
      });

      await test.step('1. Ajouter un produit', async () => {
        await productPage.goto('coussin-velours-moss');
        await productPage.addToCart();
        await expect(productPage.addedToCartMessage).toBeVisible();
      });

      await test.step('2. Ouvrir le panier', async () => {
        await cartPage.goto();
        // sans produit dans le panier, il n'y aurait pas de réduction de toute façon : on vérifie qu'il est bien là
        await expect(cartPage.getLine('Coussin velours Moss')).toBeVisible();
      });

      await test.step('3. Appliquer BIENVENUE10', async () => {
        await cartPage.applyCoupon('BIENVENUE10');
      });

      await test.step('Vérifier que le code est refusé et qu\'aucune réduction n\'est appliquée', async () => {
        // on attend d'abord le message de refus : sinon on vérifierait la réduction avant le rechargement de la page
        await expect(page.getByRole('alert')).toBeVisible();
        await expect(cartPage.discount).toBeHidden();
        await expect(cartPage.couponInput).toBeVisible();
      });
    });

    test('PRO-15 - BIENVENUE10 est retiré à la connexion d\'un client qui a déjà commandé @P2', async ({ page, productPage, header, cartPage, loginPage, checkoutPage }) => {
      await test.step('1. Sans être connecté, ajouter la lampe et appliquer BIENVENUE10', async () => {
        await productPage.goto('lampe-de-bureau-arco-led');
        await productPage.addToCart();
        await expect(header.cartCount).toHaveText('1');
        await cartPage.goto();
        await cartPage.applyCoupon('BIENVENUE10');
      });

      await test.step('Vérifier la réduction -5,90 € et le total 53,10 €', async () => {
        await expect(cartPage.discount).toContainText('-5,90');
        await expect(cartPage.total).toContainText('53,10');
      });

      await test.step('2. Cliquer sur « Passer la commande » et se connecter avec le compte client (3 commandes déjà passées)', async () => {
        await cartPage.clickCheckout();
        await expect(loginPage.redirectMessage).toBeVisible();
        await loginPage.login(process.env.LOGIN_EMAIL!, process.env.LOGIN_PASSWORD!);
      });

      await test.step('Vérifier le message qui annonce que le code a été retiré', async () => {
        await expect(page.getByText('Le code BIENVENUE10 a été retiré : ce code est réservé à la première commande.')).toBeVisible();
      });

      await test.step('Vérifier dans la commande : plus de réduction et un total de 59,00 €', async () => {
        await expect(checkoutPage.orderSummary).toContainText('Lampe de bureau Arco LED');
        await expect(checkoutPage.summary).not.toContainText('Réduction');
        await expect(checkoutPage.total).toContainText('59,00');
      });
    });
  });
});
