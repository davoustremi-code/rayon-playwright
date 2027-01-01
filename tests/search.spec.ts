import { test, expect } from '../fixtures/fixtures';

// Tests rangés dans l'ordre du plan specs/recherche.md (même ID que CAS-DE-TEST.md).
// Les suggestions arrivent après un court délai : les expect attendent tout seuls (pas de waitForTimeout).
test.describe('Recherche', () => {
  test.beforeEach(async ({ homePage, cookieBanner }) => {
    await test.step("Ouvrir l'accueil et accepter les cookies", async () => {
      await homePage.goto();
      await cookieBanner.acceptAll();
      await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
    });
  });

  test.describe('Suggestions pendant la saisie', () => {
    test('REC-01 - Les suggestions apparaissent pendant la saisie @P1', async ({ header }) => {
      await test.step('1. Taper « casque » dans la barre de recherche, sans valider', async () => {
        await header.typeSearch('casque');
      });

      await test.step('Vérifier le texte « Recherche en cours… » puis les 2 suggestions', async () => {
        await expect(header.suggestionsList).toContainText('Recherche en cours…');
        await expect(header.suggestions).toHaveCount(2);
      });

      await test.step('Vérifier le sous-rayon et le prix de chaque suggestion', async () => {
        await expect(header.suggestions.nth(0)).toContainText('Casque vélo Urbain');
        await expect(header.suggestions.nth(0)).toContainText('Vélo');
        await expect(header.suggestions.nth(0)).toContainText('59,00');
        await expect(header.suggestions.nth(1)).toContainText('Casque sans fil Sonora Q40');
        await expect(header.suggestions.nth(1)).toContainText('Audio');
        await expect(header.suggestions.nth(1)).toContainText('249,00');
      });

      await test.step('Vérifier la dernière ligne « Voir les 2 résultats »', async () => {
        await expect(header.seeAllResultsLink).toHaveText('Voir les 2 résultats');
      });
    });

    test('REC-02 - Aucune suggestion en dessous de 2 caractères @P3', async ({ header }) => {
      await test.step('1. Taper « c » dans la barre de recherche', async () => {
        await header.typeSearch('c');
      });

      await test.step("Vérifier qu'aucune liste de suggestions n'apparaît", async () => {
        await expect(header.suggestionsList).toBeHidden();
      });
    });

    test("REC-03 - Les suggestions signalent l'absence de résultat @P2", async ({ header }) => {
      await test.step('1. Taper « zzzz » dans la barre de recherche', async () => {
        await header.typeSearch('zzzz');
      });

      await test.step('Vérifier le message « Aucun produit ne correspond à « zzzz ». »', async () => {
        await expect(header.suggestionsList).toHaveText('Aucun produit ne correspond à « zzzz ».');
      });
    });

    test('REC-12 - Les suggestions sont limitées à 5 @P2', async ({ header }) => {
      await test.step('1. Taper « table » dans la barre de recherche, sans valider', async () => {
        await header.typeSearch('table');
      });

      await test.step('Vérifier 5 suggestions et « Voir les 9 résultats »', async () => {
        await expect(header.suggestions).toHaveCount(5);
        await expect(header.seeAllResultsLink).toHaveText('Voir les 9 résultats');
      });
    });

    test('REC-04 - Cliquer sur une suggestion ouvre la fiche produit @P2', async ({ header, productPage }) => {
      await test.step('1. Taper « casque »', async () => {
        await header.typeSearch('casque');
      });

      await test.step('2. Cliquer sur « Casque sans fil Sonora Q40 » dans les suggestions', async () => {
        await header.clickSuggestion('Casque sans fil Sonora Q40');
      });

      await test.step("Vérifier que la fiche du produit s'affiche", async () => {
        await expect(productPage.title).toHaveText('Casque sans fil Sonora Q40');
      });
    });

    test('REC-13 - Le lien « Voir les N résultats » ouvre la page de résultats @P3', async ({ header, searchPage }) => {
      await test.step('1. Taper « table » dans la barre de recherche', async () => {
        await header.typeSearch('table');
      });

      await test.step('2. Cliquer sur « Voir les 9 résultats »', async () => {
        await header.clickSeeAllResults();
      });

      await test.step('Vérifier le titre, le compteur et le champ de recherche', async () => {
        await expect(searchPage.title).toHaveText('Résultats pour « table »');
        await expect(searchPage.productCount).toHaveText('9 produits');
        await expect(header.searchInput).toHaveValue('table');
      });
    });

    test('REC-05 - Les suggestions se pilotent au clavier @P3', async ({ page, header, productPage }) => {
      await test.step('1. Taper « casque »', async () => {
        await header.typeSearch('casque');
        await expect(header.suggestions).toHaveCount(2);
      });

      await test.step('2. Appuyer sur Flèche bas', async () => {
        await header.searchInput.press('ArrowDown');
      });

      await test.step('Vérifier que la première suggestion « Casque vélo Urbain » est sélectionnée', async () => {
        await expect(header.suggestions.first()).toContainText('Casque vélo Urbain');
        await expect(header.suggestions.first()).toHaveAttribute('aria-selected', 'true');
      });

      await test.step('3. Appuyer sur Entrée', async () => {
        await header.searchInput.press('Enter');
      });

      await test.step("Vérifier que la fiche « Casque vélo Urbain » s'affiche", async () => {
        await expect(productPage.title).toHaveText('Casque vélo Urbain');
      });

      await test.step('4. Revenir en arrière, retaper « casque » puis appuyer sur Échap', async () => {
        await page.goBack();
        await header.typeSearch('casque');
        await expect(header.suggestions).toHaveCount(2);
        await header.searchInput.press('Escape');
      });

      await test.step('Vérifier que la liste des suggestions est fermée', async () => {
        await expect(header.suggestionsList).toBeHidden();
      });
    });

    test('REC-15 - Cliquer en dehors ferme les suggestions @P3', async ({ header, homePage }) => {
      await test.step('1. Taper « casque » dans la barre de recherche', async () => {
        await header.typeSearch('casque');
      });

      await test.step("2. Attendre l'affichage des suggestions", async () => {
        await expect(header.suggestions).toHaveCount(2);
      });

      await test.step('3. Cliquer sur le titre principal de la page', async () => {
        await homePage.mainTitle.click();
      });

      await test.step("Vérifier que la liste des suggestions n'est plus visible", async () => {
        await expect(header.suggestionsList).toBeHidden();
      });
    });
  });

  test.describe('Page de résultats', () => {
    test('REC-06 - Valider la recherche affiche la page de résultats @smoke @P1', async ({ header, searchPage }) => {
      await test.step('1. Taper « casque »', async () => {
        await header.typeSearch('casque');
      });

      await test.step('2. Appuyer sur Entrée', async () => {
        await header.searchInput.press('Enter');
      });

      await test.step('Vérifier le titre, le compteur et le tri « Pertinence »', async () => {
        await expect(searchPage.title).toHaveText('Résultats pour « casque »');
        await expect(searchPage.productCount).toHaveText('2 produits');
        await expect(searchPage.sortSelect).toHaveValue('pertinence');
      });
    });

    test('REC-07 - Recherche par marque @P2', async ({ header, searchPage }) => {
      await test.step('1. Rechercher « Sonora »', async () => {
        await header.search('Sonora');
      });

      await test.step('Vérifier 3 produits, tous de la marque Sonora', async () => {
        await expect(searchPage.productCount).toHaveText('3 produits');
        await expect(searchPage.productBrands).toHaveText(['Sonora', 'Sonora', 'Sonora']);
      });
    });

    test('REC-08 - Recherche par référence produit @P3', async ({ header, searchPage }) => {
      await test.step('1. Rechercher « RY-10007 »', async () => {
        await header.search('RY-10007');
      });

      await test.step('Vérifier un seul produit : « Smartphone Nexo 15 »', async () => {
        await expect(searchPage.productCount).toHaveText('1 produit');
        await expect(searchPage.productNames).toHaveText(['Smartphone Nexo 15']);
      });
    });

    test('REC-09 - Recherche avec plusieurs mots @P2', async ({ header, searchPage }) => {
      await test.step('1. Rechercher « casque sonora »', async () => {
        await header.search('casque sonora');
      });

      await test.step('Vérifier un seul produit : « Casque sans fil Sonora Q40 »', async () => {
        await expect(searchPage.productCount).toHaveText('1 produit');
        await expect(searchPage.productNames).toHaveText(['Casque sans fil Sonora Q40']);
      });
    });

    test('REC-10 - La recherche ignore les majuscules et les accents @P3', async ({ header, searchPage }) => {
      await test.step('1. Rechercher « ECOUTEURS »', async () => {
        await header.search('ECOUTEURS');
      });

      await test.step('Vérifier que « Écouteurs Sonora Buds 3 » fait partie des résultats', async () => {
        await expect(searchPage.productNames.filter({ hasText: 'Écouteurs Sonora Buds 3' })).toBeVisible();
      });
    });

    test('REC-11 - Recherche sans résultat @P2', async ({ header, searchPage }) => {
      await test.step('1. Rechercher « xyzabc »', async () => {
        await header.search('xyzabc');
      });

      await test.step('Vérifier le titre, « 0 produit », le conseil et le bloc vide', async () => {
        await expect(searchPage.title).toHaveText('Résultats pour « xyzabc »');
        await expect(searchPage.productCount).toHaveText('0 produit');
        await expect(searchPage.spellingAdvice).toBeVisible();
        await expect(searchPage.noResultTitle).toBeVisible();
      });
    });

    test("REC-14 - Valider une recherche d'un seul caractère est bloqué @P3", async ({ header, homePage, searchPage }) => {
      await test.step('1. Taper « c » dans la barre de recherche', async () => {
        await header.typeSearch('c');
      });

      await test.step('2. Appuyer sur Entrée', async () => {
        await header.searchInput.press('Enter');
      });

      await test.step("Vérifier que la page de résultats ne s'ouvre pas", async () => {
        await expect(searchPage.title).not.toHaveText('Résultats pour « c »');
        await expect(homePage.mainTitle).toHaveText("Tout ce qu'il faut, rayon par rayon.");
      });
    });
  });
});
