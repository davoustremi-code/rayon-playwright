import { Page, Locator } from '@playwright/test';

export class CheckoutPage {
  readonly page: Page;
  readonly title: Locator;
  readonly steps: Locator;
  readonly currentStep: Locator;
  // Étape 1 : adresse
  readonly addressTitle: Locator;
  readonly streetInput: Locator;
  readonly zipCodeInput: Locator;
  readonly cityInput: Locator;
  readonly phoneInput: Locator;
  readonly goToShippingButton: Locator;
  // Étape 2 : livraison
  readonly standardShippingRadio: Locator;
  readonly goToPaymentButton: Locator;
  // Étape 3 : paiement
  readonly cardHolderInput: Locator;
  readonly cardNumberInput: Locator;
  readonly cardExpiryInput: Locator;
  readonly cardCvcInput: Locator;
  readonly termsCheckbox: Locator;
  readonly payButton: Locator;
  readonly paymentError: Locator;
  // Récapitulatif à droite
  readonly orderSummary: Locator;
  readonly summary: Locator;
  readonly total: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.steps = page.getByTestId('checkout-steps');
    // l'étape en cours est la seule marquée aria-current dans la liste des étapes
    this.currentStep = this.steps.locator('[aria-current="step"]');

    this.addressTitle = page.getByRole('heading', { name: 'Adresse de livraison' });
    // exact: true car « Complément d'adresse » contient aussi « adresse »
    this.streetInput = page.getByLabel('Adresse', { exact: true });
    this.zipCodeInput = page.getByLabel('Code postal');
    this.cityInput = page.getByLabel('Ville');
    this.phoneInput = page.getByLabel('Téléphone');
    this.goToShippingButton = page.getByRole('button', { name: 'Continuer vers la livraison' });

    this.standardShippingRadio = page.getByLabel('Livraison standard');
    this.goToPaymentButton = page.getByRole('button', { name: 'Continuer vers le paiement' });

    this.cardHolderInput = page.getByLabel('Nom du titulaire');
    this.cardNumberInput = page.getByLabel('Numéro de carte');
    this.cardExpiryInput = page.getByLabel("Date d'expiration");
    this.cardCvcInput = page.getByLabel('Code de sécurité');
    this.termsCheckbox = page.getByRole('checkbox', { name: /conditions générales de vente/ });
    this.payButton = page.getByRole('button', { name: /Payer/ });
    this.paymentError = page.getByTestId('payment-error');

    // tout l'encadré « Ma commande » (produits + totaux) ; summary = seulement les totaux
    this.orderSummary = page.getByRole('complementary', { name: 'Ma commande' });
    this.summary = page.getByTestId('checkout-summary');
    this.total = page.getByTestId('checkout-total');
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

  async clickGoToShipping() {
    await this.goToShippingButton.click();
  }

  async chooseStandardShipping() {
    await this.standardShippingRadio.check();
  }

  async clickGoToPayment() {
    await this.goToPaymentButton.click();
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

  async acceptTerms() {
    await this.termsCheckbox.check();
  }

  async clickPay() {
    await this.payButton.click();
  }
}
