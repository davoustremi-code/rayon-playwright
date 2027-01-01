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
  readonly newAddressTitle: Locator;
  // champs cachés du formulaire : le numéro de l'adresse et le jeton de sécurité
  readonly addressIdInput: Locator;
  readonly tokenInput: Locator;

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
    this.newAddressTitle = page.getByRole('heading', { name: 'Nouvelle adresse' });
    this.addressIdInput = page.getByRole('main').locator('input[name="id"]');
    // le même jeton est dans tous les formulaires de la page : on prend le premier
    this.tokenInput = page.locator('input[name="_token"]').first();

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

  // ouvre la commande la plus récente : c'est la première de « Mes commandes »
  async openLastOrder() {
    await this.gotoSection('commandes');
    await this.orderDetailLinks.first().click();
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
  async clickAddAddress() {
    await this.addAddressLink.click();
  }

  async clickEditAddress(label: string) {
    await this.page.getByRole('link', { name: "Modifier l'adresse " + label }).click();
  }

  // le formulaire de modification d'une adresse à partir de son numéro
  async gotoEditAddress(addressId: string) {
    await this.page.goto('/compte.php?section=adresse-form&id=' + addressId);
  }

  // le bouton « Définir par défaut » n'existe que sur les adresses qui ne sont pas déjà par défaut :
  // avec 2 adresses, il n'y en a qu'un
  async clickSetDefaultAddress() {
    await this.page.getByRole('button', { name: 'Définir par défaut' }).click();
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
