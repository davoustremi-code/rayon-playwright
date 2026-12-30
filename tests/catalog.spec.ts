import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/catalogue.md (même ID que CAS-DE-TEST.md).
// CAT-01 est déjà dans smoke.spec.ts.
// Les prix sont vérifiés sans le « € » : l'espace devant est un espace spécial (insécable).
test.describe('Catalogue', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Affichage du rayon', () => {
    test('CAT-02 - Les pastilles filtrent par sous-rayon @P1', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      await test.step('2. Cliquer sur la pastille « Smartphones »', async () => {
        await catalogPage.goToSubCategory('Smartphones');
      });

      await test.step('Vérifier le titre, le compteur et la pastille active', async () => {
        await expect(catalogPage.title).toHaveText('Smartphones');
        await expect(catalogPage.productCount).toHaveText('6 produits');
        await expect(catalogPage.subCategories.getByRole('link', { name: 'Smartphones' })).toHaveAttribute('aria-current', 'page');
      });
    });
  });

  test.describe('Pagination', () => {
    test('CAT-03 - La pagination fonctionne @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
        await expect(catalogPage.title).toHaveText('High-tech');
      });

      await test.step('2. Cliquer sur « Page 2 »', async () => {
        await catalogPage.goToPageNumber(2);
      });

      await test.step('Vérifier la page 2 : 11 produits, page en cours 2, pas de flèche suivante', async () => {
        await expect(catalogPage.getPageNumber('2')).toHaveAttribute('aria-current', 'page');
        await expect(catalogPage.productCards).toHaveCount(11);
        await expect(catalogPage.nextPageLink).toBeHidden();
      });

      await test.step('3. Cliquer sur « Page précédente »', async () => {
        await catalogPage.goToPreviousPage();
      });

      await test.step('Vérifier le retour à la page 1 avec 12 produits', async () => {
        await expect(catalogPage.getPageNumber('1')).toHaveAttribute('aria-current', 'page');
        await expect(catalogPage.productCards).toHaveCount(12);
      });
    });

    test('CAT-21 - Un numéro de page trop grand affiche la dernière page @P3', async ({ catalogPage }) => {
      await test.step('1. Ouvrir la page 99 du rayon High-tech', async () => {
        await catalogPage.gotoPage('high-tech', 99);
      });

      await test.step('Vérifier que la page 2 (la dernière) est affichée avec 11 produits', async () => {
        await expect(catalogPage.getPageNumber('2')).toHaveAttribute('aria-current', 'page');
        await expect(catalogPage.productCards).toHaveCount(11);
      });
    });
  });

  test.describe('Tri', () => {
    test('CAT-04 - Tri par prix croissant @P1', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      await test.step('2. Choisir « Prix croissant » dans « Trier par »', async () => {
        await catalogPage.sortBy('Prix croissant');
      });

      await test.step('Vérifier que les prix sont du moins cher au plus cher', async () => {
        await expect(catalogPage.productPrices).toContainText([
          '59,00',
          '69,00',
          '129,00',
          '129,00',
          '149,00',
          '179,00',
          '219,00',
          '229,00',
          '249,00',
          '249,00',
          '299,00',
          '329,00',
        ]);
      });

      await test.step('Vérifier le premier produit : Enceinte Bluetooth Pulse Mini à 59,00 €', async () => {
        await expect(catalogPage.productNames.first()).toHaveText('Enceinte Bluetooth Pulse Mini');
        await expect(catalogPage.productPrices.first()).toContainText('59,00');
      });
    });

    test('CAT-05 - Tri par prix décroissant @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      await test.step('2. Choisir « Prix décroissant » dans « Trier par »', async () => {
        await catalogPage.sortBy('Prix décroissant');
      });

      await test.step('Vérifier que les prix sont du plus cher au moins cher', async () => {
        // pas le chiffre des milliers : il est séparé par un espace spécial
        await expect(catalogPage.productPrices).toContainText([
          '899,00',
          '499,00',
          '399,00',
          '299,00',
          '199,00',
          '099,00',
          '999,00',
          '799,00',
          '459,00',
          '399,00',
          '349,00',
          '329,00',
        ]);
      });

      await test.step('Vérifier le premier produit : Ordinateur portable Voltix Pro 16 à 1 899,00 €', async () => {
        await expect(catalogPage.productNames.first()).toHaveText('Ordinateur portable Voltix Pro 16');
        await expect(catalogPage.productPrices.first()).toContainText('899,00');
      });
    });

    test('CAT-06 - Tri par meilleures notes @P3', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon Mode', async () => {
        await catalogPage.goto('mode');
      });

      await test.step('2. Choisir « Meilleures notes » dans « Trier par »', async () => {
        await catalogPage.sortBy('Meilleures notes');
      });

      await test.step('Vérifier que les notes vont de la plus haute à la plus basse', async () => {
        await expect(catalogPage.productRatings).toHaveText([
          'Note : 5,0 sur 5',
          'Note : 5,0 sur 5',
          'Note : 4,7 sur 5',
          'Note : 4,7 sur 5',
          'Note : 4,3 sur 5',
          'Note : 4,3 sur 5',
          'Note : 4,2 sur 5',
          'Note : 3,8 sur 5',
          'Note : 3,8 sur 5',
          'Note : 3,8 sur 5',
          'Note : 3,5 sur 5',
          'Note : 3,5 sur 5',
        ]);
      });
    });

    test('CAT-13 - Le filtre est conservé quand on change le tri @P2', async ({ page, catalogPage }) => {
      await test.step('1. Ouvrir le rayon Mode', async () => {
        await catalogPage.goto('mode');
      });

      await test.step('2. Filtrer sur la marque « Pas Léger »', async () => {
        await catalogPage.filterByBrand('Pas Léger');
        await expect(catalogPage.productCount).toHaveText('4 produits');
      });

      await test.step('3. Choisir « Prix croissant »', async () => {
        // on attend que la page soit bien chargée, sinon le choix du tri ne fait rien
        await page.waitForLoadState();
        await catalogPage.sortBy('Prix croissant');
      });

      await test.step('Vérifier que le filtre est toujours là et que les prix sont croissants', async () => {
        await expect(catalogPage.sortSelect).toHaveValue('prix-asc');
        await expect(catalogPage.productCount).toHaveText('4 produits');
        await expect(catalogPage.getActiveFilterChip('Pas Léger')).toBeVisible();
        await expect(catalogPage.productPrices).toContainText(['29,00', '45,00', '89,00', '109,00']);
      });
    });
  });

  test.describe('Filtres', () => {
    test('CAT-07 - Filtre par marque @P1', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon Mode', async () => {
        await catalogPage.goto('mode');
      });

      await test.step('2. Cocher la marque « Pas Léger »', async () => {
        await catalogPage.checkBrand('Pas Léger');
      });

      await test.step('3. Cliquer sur « Appliquer les filtres »', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier le compteur, la marque des 4 produits et la pastille', async () => {
        await expect(catalogPage.productCount).toHaveText('4 produits');
        await expect(catalogPage.productBrands).toHaveText(['Pas Léger', 'Pas Léger', 'Pas Léger', 'Pas Léger']);
        await expect(catalogPage.getActiveFilterChip('Pas Léger')).toBeVisible();
      });
    });

    test('CAT-08 - Plusieurs marques se cumulent @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon Mode', async () => {
        await catalogPage.goto('mode');
      });

      await test.step('2. Cocher « Pas Léger » et « Strida »', async () => {
        await catalogPage.checkBrand('Pas Léger');
        await catalogPage.checkBrand('Strida');
      });

      await test.step('3. Appliquer les filtres', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier 5 produits, tous de marque Pas Léger ou Strida', async () => {
        await expect(catalogPage.productCount).toHaveText('5 produits');
        await expect(catalogPage.productBrands.filter({ hasText: 'Pas Léger' })).toHaveCount(4);
        await expect(catalogPage.productBrands.filter({ hasText: 'Strida' })).toHaveCount(1);
      });
    });

    test('CAT-23 - Le filtre Marque affiche le nombre de produits par marque @P3', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon Mode', async () => {
        await catalogPage.goto('mode');
      });

      await test.step('Vérifier que le nombre affiché à côté de « Pas Léger » est 4', async () => {
        await expect(catalogPage.getBrandCheckbox('Pas Léger')).toHaveAccessibleName('Pas Léger 4');
      });

      await test.step('2. Cocher « Pas Léger » et appliquer les filtres', async () => {
        await catalogPage.filterByBrand('Pas Léger');
      });

      await test.step('Vérifier que le compteur indique aussi 4 produits', async () => {
        await expect(catalogPage.productCount).toHaveText('4 produits');
      });
    });

    test('CAT-24 - Filtre par rayon sur les nouveautés et les promos @P2', async ({ page, homePage, catalogPage }) => {
      await test.step('1. Cliquer sur « Les nouveautés »', async () => {
        await homePage.goToNewProducts();
      });

      await test.step('Vérifier que les filtres proposent les rayons à la place des marques', async () => {
        await expect(catalogPage.title).toHaveText('Nouveautés');
        await expect(catalogPage.rayonFilter.getByRole('checkbox')).toHaveCount(8);
        await expect(catalogPage.brandFilter).toBeHidden();
      });

      await test.step('2. Cocher le rayon « Cuisine » et appliquer les filtres', async () => {
        await catalogPage.checkRayon('Cuisine');
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier les 16 produits de Cuisine, toujours triés par nouveauté', async () => {
        await expect(catalogPage.productCount).toHaveText('16 produits');
        await expect(catalogPage.getActiveFilterChip('Cuisine')).toBeVisible();
        await expect(catalogPage.sortSelect).toHaveValue('nouveautes');
        await expect(catalogPage.productNames.nth(0)).toHaveText('Lot de 6 verres à vin Cristal');
        await expect(catalogPage.productNames.nth(1)).toHaveText('Carafe en verre Source');
        await expect(catalogPage.productNames.nth(2)).toHaveText('Balance de cuisine Précis');
      });

      await test.step("3. Revenir à l'accueil et cliquer sur « Voir les promos »", async () => {
        await homePage.goto();
        await homePage.goToPromos();
        await expect(catalogPage.title).toHaveText('Promotions');
      });

      await test.step('4. Choisir « Prix croissant »', async () => {
        // on attend que la page soit bien chargée, sinon le choix du tri ne fait rien
        await page.waitForLoadState();
        await catalogPage.sortBy('Prix croissant');
        // la première promo devient la moins chère : la page triée est affichée
        await expect(catalogPage.productPrices.first()).toContainText('12,00');
      });

      await test.step('5. Cocher le rayon « Cuisine » et appliquer les filtres', async () => {
        await catalogPage.checkRayon('Cuisine');
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier les 5 promos de Cuisine, toujours triées par prix croissant', async () => {
        await expect(catalogPage.title).toHaveText('Promotions');
        await expect(catalogPage.productCount).toHaveText('5 produits');
        await expect(catalogPage.sortSelect).toHaveValue('prix-asc');
        await expect(catalogPage.productNames).toHaveText([
          'Balance de cuisine Précis',
          'Service vaisselle 18 pièces Craie',
          'Friteuse sans huile AirCrisp',
          'Cocotte en fonte 24 cm',
          'Machine espresso Barista One',
        ]);
      });
    });

    test('CAT-09 - Filtre par fourchette de prix @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      await test.step('2. Saisir 100 en minimum et 300 en maximum', async () => {
        await catalogPage.fillMinPrice('100');
        await catalogPage.fillMaxPrice('300');
      });

      await test.step('3. Appliquer les filtres', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier 9 produits, tous entre 100 € et 300 €', async () => {
        await expect(catalogPage.productCount).toHaveText('9 produits');
        // tri par défaut « Les plus populaires » : on vérifie les 9 prix attendus, sans ordre précis
        await expect(catalogPage.productPrices.filter({ hasText: '129,00' })).toHaveCount(2);
        await expect(catalogPage.productPrices.filter({ hasText: '149,00' })).toHaveCount(1);
        await expect(catalogPage.productPrices.filter({ hasText: '179,00' })).toHaveCount(1);
        await expect(catalogPage.productPrices.filter({ hasText: '219,00' })).toHaveCount(1);
        await expect(catalogPage.productPrices.filter({ hasText: '229,00' })).toHaveCount(1);
        await expect(catalogPage.productPrices.filter({ hasText: '249,00' })).toHaveCount(2);
        await expect(catalogPage.productPrices.filter({ hasText: '299,00' })).toHaveCount(1);
      });
    });

    test('CAT-10 - Les bornes de prix sont incluses @P3', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      await test.step('2. Saisir 249 en minimum et 249 en maximum', async () => {
        await catalogPage.fillMinPrice('249');
        await catalogPage.fillMaxPrice('249');
      });

      await test.step('3. Appliquer les filtres', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier les 2 produits à 249,00 €', async () => {
        await expect(catalogPage.productCount).toHaveText('2 produits');
        await expect(catalogPage.getProductCard('Smartphone Orbe A34')).toBeVisible();
        await expect(catalogPage.getProductCard('Casque sans fil Sonora Q40')).toBeVisible();
        await expect(catalogPage.productPrices).toContainText(['249,00', '249,00']);
      });
    });

    test('CAT-22 - Un prix minimum supérieur au maximum ne donne aucun résultat @P3', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      await test.step('2. Saisir 300 en minimum et 100 en maximum', async () => {
        await catalogPage.fillMinPrice('300');
        await catalogPage.fillMaxPrice('100');
      });

      await test.step('3. Appliquer les filtres', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier « 0 produit » et le bloc « Aucun produit ne correspond »', async () => {
        await expect(catalogPage.productCount).toHaveText('0 produit');
        await expect(catalogPage.noResultTitle).toBeVisible();
        // 2 liens « Effacer les filtres » : un dans les filtres, un dans le bloc vide
        await expect(catalogPage.page.getByRole('link', { name: 'Effacer les filtres' })).toHaveCount(2);
      });
    });

    test('CAT-11 - Filtre « Uniquement en stock » @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
        await expect(catalogPage.productCount).toHaveText('23 produits');
      });

      await test.step('2. Cocher « Uniquement en stock »', async () => {
        await catalogPage.checkInStock();
      });

      await test.step('3. Appliquer les filtres', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier 21 produits et l\'absence des 2 produits en rupture', async () => {
        await expect(catalogPage.productCount).toHaveText('21 produits');
        // les 2 produits pourraient être sur la page 2 : on trie par prix croissant pour les avoir en page 1
        await catalogPage.sortBy('Prix croissant');
        await expect(catalogPage.productCount).toHaveText('21 produits');
        await expect(catalogPage.getProductCard('Smartphone Kairo Lite')).toHaveCount(0);
        await expect(catalogPage.getProductCard('Platine vinyle Sonora Retro')).toHaveCount(0);
      });
    });

    test('CAT-12 - Filtre par note client @P3', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon Cuisine', async () => {
        await catalogPage.goto('cuisine');
      });

      await test.step('2. Choisir « 4 et plus » dans « Note des clients »', async () => {
        await catalogPage.chooseRating('4 et plus');
      });

      await test.step('3. Appliquer les filtres', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier que chaque produit a une note de 4 ou plus', async () => {
        await expect(catalogPage.productCount).toHaveText('4 produits');
        // les produits sans avis n'ont pas de note : 4 cartes, 4 notes
        await expect(catalogPage.productRatings).toHaveCount(4);
        await expect(catalogPage.productRatings.filter({ hasText: 'Note : 5,0' })).toHaveCount(2);
        await expect(catalogPage.productRatings.filter({ hasText: 'Note : 4,5' })).toHaveCount(1);
        await expect(catalogPage.productRatings.filter({ hasText: 'Note : 4,0' })).toHaveCount(1);
      });
    });

    test('CAT-14 - Retirer un filtre avec sa pastille @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon Mode filtré sur « Pas Léger »', async () => {
        await catalogPage.goto('mode');
        await catalogPage.filterByBrand('Pas Léger');
        await expect(catalogPage.productCount).toHaveText('4 produits');
      });

      await test.step('2. Cliquer sur la pastille « Pas Léger »', async () => {
        await catalogPage.removeFilter('Pas Léger');
      });

      await test.step('Vérifier que la pastille disparaît, la case est décochée et le compteur revient à 20', async () => {
        await expect(catalogPage.getActiveFilterChip('Pas Léger')).toBeHidden();
        await expect(catalogPage.getBrandCheckbox('Pas Léger')).not.toBeChecked();
        await expect(catalogPage.productCount).toHaveText('20 produits');
      });
    });

    test('CAT-15 - Effacer tous les filtres @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon High-tech', async () => {
        await catalogPage.goto('high-tech');
      });

      await test.step('2. Filtrer sur la marque « Sonora » et un prix maximum de 500', async () => {
        await catalogPage.checkBrand('Sonora');
        await catalogPage.fillMaxPrice('500');
        await catalogPage.applyFilters();
        await expect(catalogPage.activeFilterChips).toHaveCount(2);
      });

      await test.step('3. Cliquer sur « Effacer les filtres »', async () => {
        await catalogPage.clearFilters();
      });

      await test.step('Vérifier que les pastilles disparaissent et que le compteur revient à 23', async () => {
        await expect(catalogPage.activeFilterChips).toHaveCount(0);
        await expect(catalogPage.productCount).toHaveText('23 produits');
      });
    });

    test('CAT-16 - Aucun produit ne correspond aux filtres @P2', async ({ catalogPage }) => {
      await test.step('1. Ouvrir le rayon Cuisine', async () => {
        await catalogPage.goto('cuisine');
      });

      await test.step('2. Saisir 5000 en prix minimum', async () => {
        await catalogPage.fillMinPrice('5000');
      });

      await test.step('3. Appliquer les filtres', async () => {
        await catalogPage.applyFilters();
      });

      await test.step('Vérifier « 0 produit » et le bloc « Aucun produit ne correspond »', async () => {
        await expect(catalogPage.productCount).toHaveText('0 produit');
        await expect(catalogPage.noResultTitle).toBeVisible();
        // 2 liens « Effacer les filtres » : un dans les filtres, un dans le bloc vide
        await expect(catalogPage.page.getByRole('link', { name: 'Effacer les filtres' })).toHaveCount(2);
      });
    });

    test("CAT-17 - Les filtres sont conservés dans l'adresse de la page @P3", async ({ page, context, catalogPage }) => {
      await test.step('1. Filtrer le rayon Mode sur « Pas Léger »', async () => {
        await catalogPage.goto('mode');
        await catalogPage.filterByBrand('Pas Léger');
        await expect(catalogPage.productCount).toHaveText('4 produits');
      });

      // 2. Copier l'adresse de la page
      const filteredAddress = page.url();
      // 3. Un nouvel onglet dans le même navigateur (les cookies sont déjà acceptés)
      const newTab = await context.newPage();

      await test.step("2. et 3. Copier l'adresse et l'ouvrir dans un nouvel onglet", async () => {
        await newTab.goto(filteredAddress);
      });

      await test.step('Vérifier le même résultat : 4 produits et la pastille « Pas Léger »', async () => {
        await expect(newTab.getByRole('status')).toHaveText('4 produits');
        await expect(newTab.getByRole('link', { name: 'Retirer le filtre Pas Léger' })).toBeVisible();
      });
    });
  });

  test.describe('Cartes produit', () => {
    test("CAT-18 - Contenu d'une carte produit en promotion @P2", async ({ catalogPage }) => {
      const orbeCard = catalogPage.getProductCard('Smartphone Orbe A54');

      await test.step('1. Ouvrir le sous-rayon Smartphones', async () => {
        await catalogPage.goto('smartphones');
      });

      await test.step('Vérifier la marque, le nom, la note et le nombre d\'avis', async () => {
        await expect(orbeCard.getByTestId('brand')).toHaveText('Orbe');
        await expect(orbeCard.getByRole('heading', { level: 3 })).toHaveText('Smartphone Orbe A54');
        await expect(orbeCard.getByTestId('rating')).toHaveText('Note : 3,7 sur 5');
        await expect(orbeCard.getByTestId('reviews')).toHaveText('(6)');
      });

      await test.step('Vérifier le badge, le prix et l\'ancien prix', async () => {
        await expect(orbeCard.getByTestId('badge')).toHaveText('-13 %');
        await expect(orbeCard.getByTestId('price')).toContainText('349,00');
        await expect(orbeCard.getByTestId('old-price')).toContainText('399,00');
      });

      await test.step('Vérifier le bouton « Choisir » (produit avec options)', async () => {
        await expect(orbeCard.getByRole('link', { name: 'Choisir' })).toBeVisible();
      });
    });

    test("CAT-19 - Carte d'un produit en rupture de stock @P2", async ({ catalogPage }) => {
      const kairoCard = catalogPage.getProductCard('Smartphone Kairo Lite');

      await test.step('1. Ouvrir le sous-rayon Smartphones', async () => {
        await catalogPage.goto('smartphones');
      });

      await test.step('Vérifier « Rupture de stock » et l\'absence des boutons Ajouter et Choisir', async () => {
        await expect(kairoCard).toContainText('Rupture de stock');
        await expect(kairoCard.getByRole('button', { name: 'au panier' })).toHaveCount(0);
        await expect(kairoCard.getByRole('link', { name: 'Choisir' })).toHaveCount(0);
      });
    });
  });

  test.describe('Erreurs', () => {
    test("CAT-20 - Un rayon inexistant affiche la page d'erreur @P2", async ({ catalogPage }) => {
      await test.step("1. Ouvrir l'adresse d'un rayon inexistant", async () => {
        await catalogPage.goto('inexistant');
      });

      await test.step("Vérifier que la page « Ce rayon est vide » s'affiche", async () => {
        await expect(catalogPage.errorTitle).toBeVisible();
      });
    });
  });
});
