import { Page, Locator } from '@playwright/test';

export class HomePage {
  readonly page: Page;
  readonly mainTitle: Locator;
  readonly promosButton: Locator;
  readonly newProductsButton: Locator;
  readonly heroText: Locator;
  readonly christmasGarland: Locator;
  readonly seasonGarland: Locator;
  readonly quickAccessMenu: Locator;
  readonly quickAccessTiles: Locator;
  readonly quickAccessIcons: Locator;
  readonly highTechTile: Locator;
  // section « La sélection du moment »
  readonly selectionSection: Locator;
  readonly selectionCards: Locator;
  readonly selectionNames: Locator;
  readonly selectionPrices: Locator;
  readonly selectionOldPrices: Locator;
  readonly selectionBadges: Locator;
  readonly enceinteLink: Locator;
  readonly pullCard: Locator;
  readonly addSerumButton: Locator;
  // section « Les plus fortes baisses »
  readonly biggestDropsSection: Locator;
  readonly biggestDropsCards: Locator;
  readonly biggestDropsNames: Locator;
  readonly biggestDropsPrices: Locator;
  readonly biggestDropsOldPrices: Locator;
  readonly biggestDropsBadges: Locator;
  // section « Nouveautés »
  readonly newProductsSection: Locator;
  readonly newProductsCards: Locator;
  readonly newProductsNames: Locator;
  readonly newProductsBrands: Locator;
  readonly newProductsPrices: Locator;
  readonly newProductsAddButtons: Locator;
  readonly newProductsChooseLinks: Locator;
  readonly smartphoneKairoCard: Locator;
  readonly carafeCard: Locator;
  // section « Les mieux notés par nos clients »
  readonly topRatedSection: Locator;
  readonly topRatedCards: Locator;
  readonly topRatedNames: Locator;
  readonly topRatedRatings: Locator;
  readonly topRatedReviews: Locator;
  readonly errorMessages: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainTitle = page.getByRole('heading', { level: 1 });
    this.heroText = page.getByText('139 produits choisis dans huit rayons');
    // exact: true car « Toutes les promos » et « Voir toutes les nouveautés » existent aussi
    this.promosButton = page.getByRole('link', { name: 'Voir les promos', exact: true });
    this.newProductsButton = page.getByRole('link', { name: 'Les nouveautés', exact: true });
    // la guirlande sous l'en-tête, affichée seulement avec le thème de Noël
    this.christmasGarland = page.locator('.noel-guirlande');
    // la guirlande des autres thèmes (Saint-Valentin, Pâques) : seule l'image change
    this.seasonGarland = page.locator('.decor-guirlande');
    this.quickAccessMenu = page.getByRole('navigation', { name: 'Accès rapide' });
    this.quickAccessTiles = this.quickAccessMenu.getByRole('link');
    // les icônes des tuiles sont des dessins (svg), pas des images
    this.quickAccessIcons = this.quickAccessMenu.locator('svg');
    // pas le compteur dans le nom : il change si un produit est ajouté
    this.highTechTile = this.quickAccessMenu.getByRole('link', { name: 'High-tech' });

    // chaque section est repérée par son titre, puis on cherche dans ses cartes produit
    this.selectionSection = page.getByRole('region', { name: 'La sélection du moment' });
    this.selectionCards = this.selectionSection.getByTestId('product-card');
    this.selectionNames = this.selectionCards.getByRole('heading', { level: 3 });
    this.selectionPrices = this.selectionSection.getByTestId('price');
    this.selectionOldPrices = this.selectionSection.getByTestId('old-price');
    this.selectionBadges = this.selectionSection.getByTestId('badge');
    this.enceinteLink = this.selectionSection.getByRole('link', { name: 'Enceinte Bluetooth Pulse Mini' });
    this.pullCard = this.selectionCards.filter({ hasText: 'Pull col rond mérinos' });
    // « au panier » dans le nom : le bouton cœur s'appelle « Ajouter Sérum vitamine C aux favoris »
    this.addSerumButton = this.selectionSection.getByRole('button', { name: 'Ajouter Sérum vitamine C au panier' });

    this.biggestDropsSection = page.getByRole('region', { name: 'Les plus fortes baisses' });
    this.biggestDropsCards = this.biggestDropsSection.getByTestId('product-card');
    this.biggestDropsNames = this.biggestDropsCards.getByRole('heading', { level: 3 });
    this.biggestDropsPrices = this.biggestDropsSection.getByTestId('price');
    this.biggestDropsOldPrices = this.biggestDropsSection.getByTestId('old-price');
    this.biggestDropsBadges = this.biggestDropsSection.getByTestId('badge');

    // exact: true car le titre « Nouveautés » est aussi dans « Voir toutes les nouveautés »
    this.newProductsSection = page.getByRole('region', { name: 'Nouveautés', exact: true });
    this.newProductsCards = this.newProductsSection.getByTestId('product-card');
    this.newProductsNames = this.newProductsCards.getByRole('heading', { level: 3 });
    this.newProductsBrands = this.newProductsSection.getByTestId('brand');
    this.newProductsPrices = this.newProductsSection.getByTestId('price');
    // « au panier » et pas « Ajouter » : les boutons des favoris commencent aussi par « Ajouter »
    this.newProductsAddButtons = this.newProductsSection.getByRole('button', { name: 'au panier' });
    this.newProductsChooseLinks = this.newProductsSection.getByRole('link', { name: 'Choisir' });
    // filter : on prend toutes les cartes et on garde celle qui contient ce texte
    this.smartphoneKairoCard = this.newProductsCards.filter({ hasText: 'Smartphone Kairo Lite' });
    this.carafeCard = this.newProductsCards.filter({ hasText: 'Carafe en verre Source' });

    this.topRatedSection = page.getByRole('region', { name: 'Les mieux notés par nos clients' });
    this.topRatedCards = this.topRatedSection.getByTestId('product-card');
    this.topRatedNames = this.topRatedCards.getByRole('heading', { level: 3 });
    this.topRatedRatings = this.topRatedSection.getByTestId('rating');
    this.topRatedReviews = this.topRatedSection.getByTestId('reviews');

    this.errorMessages = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/');
  }

  async goToPromos() {
    await this.promosButton.click();
  }

  async goToNewProducts() {
    await this.newProductsButton.click();
  }

  async goToHighTechTile() {
    await this.highTechTile.click();
  }

  async goToEnceinte() {
    await this.enceinteLink.click();
  }

  async choosePull() {
    await this.pullCard.getByRole('link', { name: 'Choisir' }).click();
  }

  async addSerumToCart() {
    await this.addSerumButton.click();
  }

  async goToSmartphoneKairo() {
    await this.smartphoneKairoCard.getByRole('link', { name: 'Smartphone Kairo Lite' }).click();
  }
}
