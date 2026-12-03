import { Page, Locator } from '@playwright/test';

// La page « Mon compte » a plusieurs rubriques (tableau de bord, commandes, informations, adresses, favoris).
export class AccountPage {
  readonly page: Page;
  readonly mainContent: Locator;
  readonly title: Locator;
  // message vert (ou bleu) en haut de la page, ex. « Adresse ajoutée. »
  readonly successMessage: Locator;

  // Tableau de bord
  readonly welcomeTitle: Locator;
  readonly ordersStat: Locator;
  readonly spentStat: Locator;
  readonly favoritesStat: Locator;
  readonly lastOrderPanel: Locator;

  // Mes commandes
  readonly orderDetailLinks: Locator;
  readonly noOrderTitle: Locator;
  readonly startShoppingButton: Locator;

  // Détail d'une commande
  readonly orderTitle: Locator;
  readonly orderNotFoundTitle: Locator;
  readonly orderStatus: Locator;
  readonly trackingSteps: Locator;
  readonly cancelOrderButton: Locator;

  // Mes informations
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly emailHint: Locator;
  readonly phoneInput: Locator;
  readonly newsletterCheckbox: Locator;
  readonly saveInformationButton: Locator;
  readonly currentPasswordInput: Locator;
  readonly newPasswordInput: Locator;
  readonly newPasswordConfirmInput: Locator;
  readonly changePasswordButton: Locator;

  // Mes adresses
  readonly addAddressLink: Locator;
  readonly editAddressLinks: Locator;
  readonly addressLabelInput: Locator;
  readonly addressStreetInput: Locator;
  readonly addressZipCodeInput: Locator;
  readonly addressCityInput: Locator;
  readonly saveAddressButton: Locator;

  // Mes favoris
  readonly favoritesTitle: Locator;
  readonly favoriteCards: Locator;
  readonly noFavoriteTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainContent = page.getByRole('main');
    // exact: true car le titre de l'inscription « Créer mon compte » contient aussi « mon compte »
    this.title = page.getByRole('heading', { level: 1, name: 'Mon compte', exact: true });
    this.successMessage = page.getByRole('status');

    this.welcomeTitle = page.getByRole('heading', { level: 2, name: 'Bonjour' });
    // chaque chiffre du tableau de bord est dans un bloc avec son texte (« commandes », « d'achats », « favoris ») :
    // locator('..') remonte au bloc parent, qui contient le chiffre
    this.ordersStat = page.getByText('commandes', { exact: true }).locator('..');
    this.spentStat = page.getByText("d'achats", { exact: true }).locator('..');
    this.favoritesStat = page.getByText('favoris', { exact: true }).locator('..');
    this.lastOrderPanel = page.getByRole('heading', { name: 'Ma dernière commande' }).locator('..');

    // un lien « Détail » par commande, nommé « Voir la commande RY-... »
    this.orderDetailLinks = page.getByRole('link', { name: 'Voir la commande' });
    this.noOrderTitle = page.getByRole('heading', { name: 'Aucune commande pour le moment' });
    this.startShoppingButton = page.getByRole('link', { name: 'Commencer mes achats' });

    this.orderTitle = page.getByRole('heading', { level: 2, name: 'Commande RY-' });
    // commande qui n'existe pas ou qui appartient à un autre client
    this.orderNotFoundTitle = page.getByRole('heading', { name: 'Commande introuvable' });
    this.orderStatus = page.getByTestId('order-status');
    this.trackingSteps = page.getByRole('list', { name: 'Suivi de la commande' }).getByRole('listitem');
    this.cancelOrderButton = page.getByRole('button', { name: 'Annuler la commande' });

    this.firstNameInput = page.getByLabel('Prénom');
    this.lastNameInput = page.getByLabel('Nom', { exact: true });
    this.emailInput = page.getByRole('main').getByLabel('Adresse e-mail');
    this.emailHint = page.getByText("Pour changer d'adresse e-mail, contactez le service client.");
    this.phoneInput = page.getByLabel('Téléphone');
    this.newsletterCheckbox = page.getByLabel('Recevoir la newsletter');
    this.saveInformationButton = page.getByRole('button', { name: 'Enregistrer', exact: true });
    this.currentPasswordInput = page.getByLabel('Mot de passe actuel');
    this.newPasswordInput = page.getByLabel('Nouveau mot de passe');
    this.newPasswordConfirmInput = page.getByLabel('Confirmer', { exact: true });
    this.changePasswordButton = page.getByRole('button', { name: 'Modifier le mot de passe' });

    this.addAddressLink = page.getByRole('link', { name: 'Ajouter une adresse' });
    // un lien « Modifier » par adresse, nommé « Modifier l'adresse Domicile »
    this.editAddressLinks = page.getByRole('link', { name: "Modifier l'adresse" });
    this.addressLabelInput = page.getByLabel("Nom de l'adresse");
    // exact: true car « Complément d'adresse » et « Nom de l'adresse » contiennent aussi « adresse »
    this.addressStreetInput = page.getByLabel('Adresse', { exact: true });
    this.addressZipCodeInput = page.getByLabel('Code postal');
    this.addressCityInput = page.getByLabel('Ville');
    this.saveAddressButton = page.getByRole('button', { name: "Enregistrer l'adresse" });

    this.favoritesTitle = page.getByRole('heading', { level: 2, name: 'Mes favoris' });
    this.favoriteCards = page.getByRole('main').getByTestId('product-card');
    this.noFavoriteTitle = page.getByRole('heading', { name: 'Aucun favori' });
  }

  async goto() {
    await this.page.goto('/compte.php');
  }

  // une rubrique du compte : 'commandes', 'informations', 'adresses', 'favoris'
  async gotoSection(section: string) {
    await this.page.goto('/compte.php?section=' + section);
  }

  // le détail d'une commande à partir de sa référence (ex. RY-2026-0006)
  async gotoOrder(reference: string) {
    await this.page.goto('/compte.php?section=commande&ref=' + reference);
  }

  // Mes commandes
  getOrderRow(reference: string) {
    return this.page.getByRole('row').filter({ hasText: reference });
  }

  async openOrderDetail(reference: string) {
    await this.page.getByRole('link', { name: 'Voir la commande ' + reference }).click();
  }

  async clickCancelOrder() {
    await this.cancelOrderButton.click();
  }

  // Mes informations
  async fillFirstName(firstName: string) {
    await this.firstNameInput.fill(firstName);
  }

  async fillPhone(phone: string) {
    await this.phoneInput.fill(phone);
  }

  async clickSaveInformation() {
    await this.saveInformationButton.click();
  }

  // remplit les 3 champs du mot de passe puis valide
  async changePassword(currentPassword: string, newPassword: string, newPasswordConfirm: string) {
    await this.currentPasswordInput.fill(currentPassword);
    await this.newPasswordInput.fill(newPassword);
    await this.newPasswordConfirmInput.fill(newPasswordConfirm);
    await this.changePasswordButton.click();
  }

  // Mes adresses
  // la carte d'une adresse : locator('..') remonte du nom de l'adresse à sa carte
  getAddressTile(label: string) {
    return this.mainContent.getByText(label, { exact: true }).locator('..');
  }

  async clickAddAddress() {
    await this.addAddressLink.click();
  }

  async clickEditAddress(label: string) {
    await this.page.getByRole('link', { name: "Modifier l'adresse " + label }).click();
  }

  async clickSetDefaultAddress(label: string) {
    await this.getAddressTile(label).getByRole('button', { name: 'Définir par défaut' }).click();
  }

  async clickDeleteAddress(label: string) {
    await this.page.getByRole('button', { name: "Supprimer l'adresse " + label }).click();
  }

  async fillAddressCity(city: string) {
    await this.addressCityInput.fill(city);
  }

  async clickSaveAddress() {
    await this.saveAddressButton.click();
  }

  // remplit tout le formulaire d'adresse et l'enregistre (utilisé dans plusieurs tests)
  async fillAddressForm(label: string, firstName: string, lastName: string, street: string, zipCode: string, city: string) {
    await this.addressLabelInput.fill(label);
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.addressStreetInput.fill(street);
    await this.addressZipCodeInput.fill(zipCode);
    await this.addressCityInput.fill(city);
    await this.saveAddressButton.click();
  }
}
