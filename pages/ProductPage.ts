import { Page, Locator } from '@playwright/test';

export class ProductPage {
  readonly page: Page;
  readonly mainContent: Locator;
  readonly title: Locator;
  readonly reviewsLink: Locator;
  readonly noReviewText: Locator;
  readonly price: Locator;
  readonly stockStatus: Locator;
  readonly addToCartButton: Locator;
  readonly unavailableButton: Locator;
  readonly addedToCartMessage: Locator;
  readonly seeCartLink: Locator;
  readonly breadcrumbItems: Locator;
  readonly breadcrumb: Locator;
  // galerie d'images
  readonly thumbnails: Locator;
  // options et quantité
  readonly optionRadios: Locator;
  readonly quantityInput: Locator;
  readonly decreaseButton: Locator;
  readonly increaseButton: Locator;
  readonly deliveryInfo: Locator;
  // onglets
  readonly descriptionTab: Locator;
  readonly specsTab: Locator;
  readonly reviewsTab: Locator;
  readonly specsTable: Locator;
  readonly reviewsPanel: Locator;
  readonly reviewsList: Locator;
  readonly ratingDistribution: Locator;
  // formulaire d'avis
  readonly loginToReviewLink: Locator;
  readonly reviewTitleInput: Locator;
  readonly reviewBodyInput: Locator;
  readonly reviewCharCount: Locator;
  readonly publishReviewButton: Locator;
  // produits du même rayon
  readonly relatedSection: Locator;
  readonly relatedProductNames: Locator;
  // page d'erreur 404
  readonly errorTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.getByRole('main');
    this.title = page.getByRole('heading', { level: 1 });
    this.reviewsLink = page.getByRole('link', { name: /avis/ });
    this.noReviewText = page.getByText('Aucun avis pour le moment');
    this.price = page.getByTestId('product-price');
    this.stockStatus = page.getByTestId('stock-status');
    this.addToCartButton = page.getByRole('button', { name: 'Ajouter au panier' });
    this.unavailableButton = page.getByRole('button', { name: 'Indisponible' });
    // le message disparaît seul après 4 secondes : Playwright attend qu'il apparaisse
    this.addedToCartMessage = page.getByText('Ajouté au panier');
    this.seeCartLink = page.getByRole('link', { name: 'Voir le panier' });
    this.breadcrumb = page.getByRole('navigation', { name: "Fil d'Ariane" });
    this.breadcrumbItems = this.breadcrumb.getByRole('listitem');

    this.thumbnails = page.getByRole('button', { name: "Voir l'image" });

    // chaque groupe d'options s'appelle « Stockage (obligatoire) », « Couleur (obligatoire) »...
    this.optionRadios = page.getByRole('group', { name: 'obligatoire' }).getByRole('radio');
    // exact: true car les boutons « Diminuer la quantité » et « Augmenter la quantité » contiennent aussi « quantité »
    this.quantityInput = page.getByRole('spinbutton', { name: 'Quantité', exact: true });
    this.decreaseButton = page.getByRole('button', { name: 'Diminuer la quantité' });
    this.increaseButton = page.getByRole('button', { name: 'Augmenter la quantité' });
    this.deliveryInfo = page.getByText('en 3 à 5 jours');

    this.descriptionTab = page.getByRole('tab', { name: 'Description' });
    this.specsTab = page.getByRole('tab', { name: 'Caractéristiques' });
    this.reviewsTab = page.getByRole('tab', { name: 'Avis' });
    this.specsTable = page.getByRole('table', { name: 'Caractéristiques techniques' });
    this.reviewsPanel = page.getByRole('tabpanel', { name: 'Avis' });
    this.reviewsList = this.reviewsPanel.getByRole('listitem');
    this.ratingDistribution = page.getByRole('table', { name: 'Répartition des notes' });

    this.loginToReviewLink = page.getByRole('link', { name: 'Connectez-vous' });
    this.reviewTitleInput = page.getByLabel("Titre de l'avis");
    this.reviewBodyInput = page.getByLabel('Votre avis');
    this.reviewCharCount = this.reviewsPanel.getByText('/ 1000 caractères');
    this.publishReviewButton = page.getByRole('button', { name: 'Publier mon avis' });

    this.relatedSection = page.getByRole('region', { name: 'Dans le même rayon' });
    this.relatedProductNames = this.relatedSection.getByTestId('product-card').getByRole('heading', { level: 3 });

    this.errorTitle = page.getByRole('heading', { name: 'Ce rayon est vide' });
  }

  // le nom du produit tel qu'il est écrit dans l'adresse, ex. 'lampe-de-bureau-arco-led'
  async goto(productName: string) {
    await this.page.goto('/produit.php?slug=' + productName);
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  // la marque change selon le produit, on la passe en paramètre
  getBrandLink(brand: string) {
    return this.page.getByRole('link', { name: brand, exact: true });
  }

  async clickBrand(brand: string) {
    await this.getBrandLink(brand).click();
  }

  async goToBreadcrumb(name: string) {
    await this.breadcrumb.getByRole('link', { name: name, exact: true }).click();
  }

  // l'image principale a pour texte alternatif le nom du produit
  getMainImage(productName: string) {
    return this.page.getByRole('img', { name: productName, exact: true });
  }

  getThumbnail(number: number) {
    return this.page.getByRole('button', { name: "Voir l'image " + number + ' sur 3' });
  }

  async clickThumbnail(number: number) {
    await this.page.getByRole('button', { name: "Voir l'image " + number + ' sur 3' }).click();
  }

  // une option = un bouton radio (ex. « 256 Go », « Bleu nuit »)
  async chooseOption(value: string) {
    await this.page.getByRole('radio', { name: value, exact: true }).check();
  }

  async increaseQuantity() {
    await this.increaseButton.click();
  }

  async fillQuantity(quantity: string) {
    await this.quantityInput.fill(quantity);
  }

  async openSpecsTab() {
    await this.specsTab.click();
  }

  async openReviewsTab() {
    await this.reviewsTab.click();
  }

  async clickReviewsLink() {
    await this.reviewsLink.click();
  }

  async clickLoginToReview() {
    await this.loginToReviewLink.click();
  }

  // les étoiles sont des boutons radio invisibles : on clique sur l'étoile dessinée,
  // qui a une infobulle (title) « 4 étoiles »
  async chooseRating(stars: string) {
    await this.page.getByTitle(stars, { exact: true }).click();
  }

  async fillReview(title: string, body: string) {
    await this.reviewTitleInput.fill(title);
    await this.reviewBodyInput.fill(body);
  }

  async publishReview() {
    await this.publishReviewButton.click();
  }
}
