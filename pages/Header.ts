import { Page, Locator } from '@playwright/test';

export class Header {
  readonly page: Page;
  readonly rayonsMenu: Locator;
  readonly rayonsLinks: Locator;
  readonly loginLink: Locator;
  readonly accountLink: Locator;
  readonly cartCount: Locator;
  readonly smartphonesLink: Locator;
  readonly computersLink: Locator;
  readonly audioLink: Locator;
  readonly photoVideoLink: Locator;
  readonly allHighTechLink: Locator;
  readonly logoLink: Locator;
  readonly favoritesLink: Locator;
  readonly trackOrderLink: Locator;
  readonly helpLink: Locator;
  // menu du compte (au survol de « Bonjour ... » quand on est connecté)
  readonly myAccountMenuLink: Locator;
  readonly myOrdersMenuLink: Locator;
  readonly myFavoritesLinks: Locator;
  readonly adminMenuLink: Locator;
  readonly logoutButton: Locator;
  // barre de recherche et suggestions
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly suggestionsList: Locator;
  readonly suggestions: Locator;
  readonly seeAllResultsLink: Locator;
  readonly searchForm: Locator;
  // affichage mobile et clavier
  readonly skipLink: Locator;
  readonly openMenuButton: Locator;
  readonly closeMenuButton: Locator;
  readonly mobileMenu: Locator;

  constructor(page: Page) {
    this.page = page;
    // exact: true car le pied de page a aussi une navigation « Plan des rayons »
    this.rayonsMenu = page.getByRole('navigation', { name: 'Rayons', exact: true });
    this.rayonsLinks = this.rayonsMenu.getByRole('link');
    this.loginLink = page.getByRole('banner').getByRole('link', { name: 'Se connecter' });
    this.accountLink = page.getByRole('banner').getByRole('link', { name: /Bonjour/ });
    this.cartCount = page.getByTestId('cart-count');
    // liens du sous-menu qui s'ouvre au survol de « High-tech »
    this.smartphonesLink = this.rayonsMenu.getByRole('link', { name: 'Smartphones' });
    this.computersLink = this.rayonsMenu.getByRole('link', { name: 'Ordinateurs' });
    this.audioLink = this.rayonsMenu.getByRole('link', { name: 'Audio' });
    this.photoVideoLink = this.rayonsMenu.getByRole('link', { name: 'Photo & vidéo' });
    this.allHighTechLink = this.rayonsMenu.getByRole('link', { name: 'Tout le rayon high-tech' });
    // le logo affiche « rayon. » mais son nom pour Playwright est « Rayon, retour à l'accueil »
    this.logoLink = page.getByRole('banner').getByRole('link', { name: "Rayon, retour à l'accueil" });
    this.favoritesLink = page.getByRole('banner').getByRole('link', { name: 'Mes favoris' });
    // le bandeau tout en haut s'appelle « Liens utiles » (le pied de page a aussi un lien « Suivre ma commande »)
    this.trackOrderLink = page.getByRole('navigation', { name: 'Liens utiles' }).getByRole('link', { name: 'Suivre ma commande' });
    this.helpLink = page.getByRole('navigation', { name: 'Liens utiles' }).getByRole('link', { name: 'Aide' });

    const accountArea = page.getByRole('navigation', { name: 'Mon espace' });
    this.myAccountMenuLink = accountArea.getByRole('link', { name: 'Mon compte' });
    this.myOrdersMenuLink = accountArea.getByRole('link', { name: 'Mes commandes' });
    // 2 liens « Mes favoris » quand on est connecté : l'icône cœur et la ligne du menu
    this.myFavoritesLinks = accountArea.getByRole('link', { name: 'Mes favoris' });
    this.adminMenuLink = accountArea.getByRole('link', { name: 'Administration' });
    this.logoutButton = accountArea.getByRole('button', { name: 'Se déconnecter' });

    this.searchInput = page.getByRole('searchbox', { name: 'Rechercher un produit' });
    this.searchButton = page.getByRole('button', { name: 'Lancer la recherche' });
    // la liste des suggestions apparaît après un court délai : Playwright attend tout seul
    this.suggestionsList = page.getByRole('listbox', { name: 'Suggestions' });
    this.suggestions = this.suggestionsList.getByRole('option');
    this.seeAllResultsLink = this.suggestionsList.getByRole('link', { name: 'Voir les' });
    this.searchForm = page.getByRole('search');

    // lien caché tout en haut de la page : il apparaît seulement quand on arrive dessus avec Tab
    this.skipLink = page.getByRole('link', { name: 'Aller au contenu' });
    // le bouton « burger » et le menu qui s'ouvre sur le côté, visibles seulement sur un petit écran
    this.openMenuButton = page.getByRole('button', { name: 'Ouvrir le menu' });
    this.closeMenuButton = page.getByRole('button', { name: 'Fermer le menu' });
    this.mobileMenu = page.getByRole('dialog', { name: 'Menu' });
  }

  async openMobileMenu() {
    await this.openMenuButton.click();
  }

  // dans le menu mobile, chaque rayon se déplie quand on clique sur son nom
  async openMobileRayon(rayonName: string) {
    await this.mobileMenu.getByText(rayonName, { exact: true }).click();
  }

  async clickMobileMenuLink(name: string) {
    await this.mobileMenu.getByRole('link', { name: name, exact: true }).click();
  }

  async hoverAccount() {
    await this.accountLink.hover();
  }

  // le bouton « Se déconnecter » est dans le menu qui s'ouvre au survol de « Bonjour ... »
  async logout() {
    await this.accountLink.hover();
    await this.logoutButton.click();
  }

  // fill() tape le texte d'un coup, ce qui déclenche les suggestions
  async typeSearch(text: string) {
    await this.searchInput.fill(text);
  }

  // taper le texte puis valider avec Entrée
  async search(text: string) {
    await this.searchInput.fill(text);
    await this.searchInput.press('Enter');
  }

  async clickSuggestion(productName: string) {
    await this.suggestions.filter({ hasText: productName }).click();
  }

  async clickSeeAllResults() {
    await this.seeAllResultsLink.click();
  }

  async goToRayon(rayonName: string) {
    await this.rayonsMenu.getByRole('link', { name: rayonName, exact: true }).click();
  }

  async hoverRayon(rayonName: string) {
    await this.rayonsMenu.getByRole('link', { name: rayonName, exact: true }).hover();
  }

  async clickLogo() {
    await this.logoLink.click();
  }

  async goToLogin() {
    await this.loginLink.click();
  }

  async goToHelp() {
    await this.helpLink.click();
  }

  async goToFavorites() {
    await this.favoritesLink.click();
  }

  async goToTrackOrder() {
    await this.trackOrderLink.click();
  }

  async goToSmartphones() {
    await this.smartphonesLink.click();
  }

  async goToAllHighTech() {
    await this.allHighTechLink.click();
  }
}
