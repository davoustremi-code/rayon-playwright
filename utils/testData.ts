import { fakerFR as faker } from '@faker-js/faker';

// Données générées avec Faker (en français) pour les formulaires du site.

export function createUser() {
  return {
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    // e-mail unique en @rayon.test : les adresses .test ne partent jamais
    email: 'test.' + faker.string.alphanumeric(10).toLowerCase() + '@rayon.test',
    // règle du site : 8 caractères minimum, 1 majuscule, 1 chiffre
    password: 'Rayon' + faker.string.numeric(4) + '!',
  };
}

export function createAddress() {
  return {
    street: faker.location.streetAddress(),
    zipCode: faker.location.zipCode('#####'),
    city: faker.location.city(),
    // règle du site : numéro français
    phone: '06' + faker.string.numeric(8),
  };
}

export function createCard() {
  const nextYear = new Date().getFullYear() + 2;
  return {
    holder: faker.person.fullName(),
    number: '4242424242424242', // carte de test acceptée
    expiry: '12/' + String(nextYear).slice(2), // décembre, dans 2 ans
    cvc: faker.string.numeric(3),
  };
}

export function createProduct() {
  return {
    // nom unique pour retrouver le produit dans l'admin
    name: 'Lampe test ' + faker.string.alphanumeric(10).toLowerCase(),
    brand: 'Lumen',
    subCategory: 'Maison & déco > Luminaires',
    price: '42',
    stock: '5',
    shortDescription: 'Produit de test',
  };
}
