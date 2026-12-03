import { Page, Locator } from '@playwright/test';

export class ContactPage {
  readonly page: Page;
  readonly title: Locator;
  readonly nameInput: Locator;
  readonly emailInput: Locator;
  readonly subjectSelect: Locator;
  readonly orderReferenceInput: Locator;
  readonly messageInput: Locator;
  readonly charCount: Locator;
  readonly sendButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.nameInput = page.getByLabel('Nom complet');
    // exact: true car le champ de la newsletter s'appelle « E-mail pour la newsletter »
    this.emailInput = page.getByLabel('E-mail', { exact: true });
    this.subjectSelect = page.getByLabel('Sujet');
    this.orderReferenceInput = page.getByLabel('N° de commande');
    this.messageInput = page.getByLabel('Message');
    // le compteur sous le message, ex. « 7 / 2000 caractères »
    this.charCount = page.getByText('/ 2000 caractères');
    this.sendButton = page.getByRole('button', { name: 'Envoyer le message' });
    this.successMessage = page.getByTestId('contact-success');
  }

  async goto() {
    await this.page.goto('/contact.php');
  }

  async fillName(name: string) {
    await this.nameInput.fill(name);
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  // le sujet par son texte, ex. « Question sur un produit »
  async chooseSubject(subject: string) {
    await this.subjectSelect.selectOption({ label: subject });
  }

  async fillOrderReference(orderReference: string) {
    await this.orderReferenceInput.fill(orderReference);
  }

  async fillMessage(message: string) {
    await this.messageInput.fill(message);
  }

  async clickSend() {
    await this.sendButton.click();
  }

  // remplit nom, e-mail, sujet et message, sans envoyer (utilisé dans plusieurs tests)
  async fillContactForm(name: string, email: string, subject: string, message: string) {
    await this.nameInput.fill(name);
    await this.emailInput.fill(email);
    await this.subjectSelect.selectOption({ label: subject });
    await this.messageInput.fill(message);
  }
}
