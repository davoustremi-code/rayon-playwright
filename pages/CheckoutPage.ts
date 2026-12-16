import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;
  readonly title: Locator;
  readonly steps: Locator;
  readonly currentStep: Locator;
  // une étape terminée devient un lien dans la barre des étapes
  readonly addressStepLink: Locator;
  // message rouge en haut : « Certains champs sont à corriger. » (ou l'erreur de paiement)
  readonly formError: Locator;
  // Étape 1 : adresse
  readonly addressTitle: Locator;
  readonly homeAddressRadio: Locator;
  readonly officeAddressRadio: Locator;
  readonly newAddressRadio: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly streetInput: Locator;
  readonly zipCodeInput: Locator;
  readonly cityInput: Locator;
  readonly phoneInput: Locator;
  readonly saveAddressCheckbox: Locator;
  readonly goToShippingButton: Locator;
  // Étape 2 : livraison
  readonly shippingTitle: Locator;
  readonly deliveryAddress: Locator;
  readonly shippingRadios: Locator;
  readonly standardShippingRadio: Locator;
  readonly expressShippingRadio: Locator;
  readonly relayShippingRadio: Locator;
  readonly goToPaymentButton: Locator;
  // Étape 3 : paiement
  readonly paymentTitle: Locator;
  readonly cardRadio: Locator;
  readonly paypalRadio: Locator;
  readonly cardHolderInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cardExpiryInput: Locator;
  readonly cardCvcInput: Locator;
  readonly termsCheckbox: Locator;
  readonly termsLink: Locator;
  readonly payButton: Locator;
  readonly paymentError: Locator;
  // boutons « Retour » des étapes Livraison et Paiement
  readonly backLink: Locator;
  // Récapitulatif à droite
  readonly orderSummary: Locator;
  readonly summary: Locator;
  readonly total: Locator;
  readonly editCartLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.steps = page.getByTestId('checkout-steps');
    // l'étape en cours est la seule marquée aria-current dans la liste des étapes
    this.currentStep = this.steps.locator('[aria-current="step"]');
    this.addressStepLink = this.steps.getByRole('link', { name: 'Adresse' });
    this.formError = page.getByRole('alert').filter({ hasText: 'Certains champs sont à corriger.' });

    this.addressTitle = page.getByRole('heading', { name: 'Adresse de livraison' });
    // les cartes d'adresse : le nom du bouton radio commence par le nom de l'adresse
    this.homeAddressRadio = page.getByRole('radio', { name: 'Domicile' });
    this.officeAddressRadio = page.getByRole('radio', { name: 'Bureau' });
    this.newAddressRadio = page.getByRole('radio', { name: 'Nouvelle adresse' });
    this.firstNameInput = page.getByLabel('Prénom');
    this.lastNameInput = page.getByLabel('Nom', { exact: true });
    // exact: true car « Complément d'adresse » contient aussi « adresse »
    this.streetInput = page.getByLabel('Adresse', { exact: true });
    this.zipCodeInput = page.getByLabel('Code postal');
    this.cityInput = page.getByLabel('Ville');
    this.phoneInput = page.getByLabel('Téléphone');
    this.saveAddressCheckbox = page.getByLabel('Enregistrer cette adresse dans mon compte');
    this.goToShippingButton = page.getByRole('button', { name: 'Continuer vers la livraison' });

    this.shippingTitle = page.getByRole('heading', { name: 'Mode de livraison' });
    this.deliveryAddress = page.getByText('Livraison à :');
    this.shippingRadios = page.getByRole('group', { name: 'Mode de livraison' }).getByRole('radio');
    this.standardShippingRadio = page.getByLabel('Livraison standard');
    this.expressShippingRadio = page.getByLabel('Livraison express 24 h');
    this.relayShippingRadio = page.getByLabel('Point relais');
    this.goToPaymentButton = page.getByRole('button', { name: 'Continuer vers le paiement' });

    this.paymentTitle = page.getByRole('heading', { name: 'Paiement', exact: true });
    this.cardRadio = page.getByRole('radio', { name: 'Carte bancaire' });
    this.paypalRadio = page.getByRole('radio', { name: 'PayPal' });
    this.cardHolderInput = page.getByLabel('Nom du titulaire');
    this.cardNumberInput = page.getByLabel('Numéro de carte');
    this.cardExpiryInput = page.getByLabel("Date d'expiration");
    this.cardCvcInput = page.getByLabel('Code de sécurité');
    this.termsCheckbox = page.getByRole('checkbox', { name: /conditions générales de vente/ });
    // le lien dans le texte de la case : il ouvre les CGV dans un nouvel onglet
    // exact: true car le pied de page a un lien « Conditions générales de vente » (avec une majuscule)
    this.termsLink = page.getByRole('link', { name: 'conditions générales de vente', exact: true });
    this.payButton = page.getByRole('button', { name: /Payer/ });
    this.paymentError = page.getByTestId('payment-error');

    this.backLink = page.getByRole('link', { name: 'Retour', exact: true });

    // tout l'encadré « Ma commande » (produits + totaux) ; summary = seulement les totaux
    this.orderSummary = page.getByRole('complementary', { name: 'Ma commande' });
    this.summary = page.getByTestId('checkout-summary');
    this.total = page.getByTestId('checkout-total');
    this.editCartLink = page.getByRole('link', { name: 'Modifier le panier' });
  }

  async goto() {
    await this.page.goto('/commande.php');
  }

  // ouvre directement une étape : 'adresse', 'livraison' ou 'paiement'
  async gotoStep(step: string) {
    await this.page.goto('/commande.php?etape=' + step);
  }

  async clickAddressStep() {
    await this.addressStepLink.click();
  }

  async clickBack() {
    await this.backLink.click();
  }

  // Étape 1 : adresse
  async chooseOfficeAddress() {
    await this.officeAddressRadio.check();
  }

  async chooseNewAddress() {
    await this.newAddressRadio.check();
  }

  async fillStreet(street: string) {
    await this.streetInput.fill(street);
  }

  async fillZipCode(zipCode: string) {
    await this.zipCodeInput.fill(zipCode);
  }

  async fillCity(city: string) {
    await this.cityInput.fill(city);
  }

  async fillPhone(phone: string) {
    await this.phoneInput.fill(phone);
  }

  // remplit tout le formulaire « Nouvelle adresse » (sans valider)
  async fillNewAddress(firstName: string, lastName: string, street: string, zipCode: string, city: string, phone: string) {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.streetInput.fill(street);
    await this.zipCodeInput.fill(zipCode);
    await this.cityInput.fill(city);
    await this.phoneInput.fill(phone);
  }

  async checkSaveAddress() {
    await this.saveAddressCheckbox.check();
  }

  async clickGoToShipping() {
    await this.goToShippingButton.click();
  }

  // Étape 2 : livraison
  async chooseStandardShipping() {
    await this.standardShippingRadio.check();
  }

  async chooseExpressShipping() {
    await this.expressShippingRadio.check();
  }

  async chooseRelayShipping() {
    await this.relayShippingRadio.check();
  }

  async clickGoToPayment() {
    await this.goToPaymentButton.click();
  }

  // Étape 3 : paiement
  async choosePaypal() {
    await this.paypalRadio.check();
  }

  async fillCardHolder(holder: string) {
    await this.cardHolderInput.fill(holder);
  }

  async fillCardNumber(cardNumber: string) {
    await this.cardNumberInput.fill(cardNumber);
  }

  async fillCardExpiry(expiry: string) {
    await this.cardExpiryInput.fill(expiry);
  }

  async fillCardCvc(cvc: string) {
    await this.cardCvcInput.fill(cvc);
  }

  // remplit les 4 champs de la carte (sans payer)
  async fillCard(holder: string, cardNumber: string, expiry: string, cvc: string) {
    await this.cardHolderInput.fill(holder);
    await this.cardNumberInput.fill(cardNumber);
    await this.cardExpiryInput.fill(expiry);
    await this.cardCvcInput.fill(cvc);
  }

  async clickTermsLink() {
    await this.termsLink.click();
  }

  async acceptTerms() {
    await this.termsCheckbox.check();
  }

  async clickPay() {
    await this.payButton.click();
  }

  // remplit la carte, accepte les CGV et paie (utilisé dans beaucoup de tests)
  async payWithCard(holder: string, cardNumber: string, expiry: string, cvc: string) {
    await this.fillCard(holder, cardNumber, expiry, cvc);
    await this.termsCheckbox.check();
    await this.payButton.click();
  }
}
