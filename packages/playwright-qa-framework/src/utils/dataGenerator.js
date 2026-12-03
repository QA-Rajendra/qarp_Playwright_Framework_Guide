const crypto = require('crypto');

const DEMO_FIRST_NAMES = ['Aarav', 'Vivaan', 'Ananya', 'Ishaan', 'Diya', 'Kabir', 'Meera', 'Rohan'];
const DEMO_LAST_NAMES = ['Patil', 'Kulkarni', 'Sharma', 'Deshmukh', 'Joshi', 'Verma', 'Nair', 'Gupta'];
const DEMO_CITIES = ['Pune', 'Nashik', 'Nagpur', 'Thane', 'Bengaluru', 'Jaipur'];

function loadFaker() {
  try {
    const mod = require('@faker-js/faker');
    return mod.fakerEN_IN || mod.faker || null;
  } catch {
    return null;
  }
}

function randomDigits(count) {
  let out = '';
  while (out.length < count) {
    out += String(crypto.randomInt(0, 10));
  }
  return out;
}

function pickRandom(list) {
  return list[crypto.randomInt(0, list.length)];
}

/**
 * Generates unique demo test user/student data safe for concurrent or loop Playwright runs.
 * Uses @faker-js/faker when installed, with a pure Node crypto fallback for zero-dep checks.
 * @param {object} [overrides]
 */
function generateAdmissionData(overrides = {}) {
  const faker = loadFaker();
  const firstName = faker ? faker.person.firstName() : pickRandom(DEMO_FIRST_NAMES);
  const middleName = faker ? faker.person.middleName() : pickRandom(DEMO_FIRST_NAMES);
  const lastName = faker ? faker.person.lastName() : pickRandom(DEMO_LAST_NAMES);
  const city = faker ? faker.location.city() : pickRandom(DEMO_CITIES);
  const address = faker ? faker.location.streetAddress() : `${crypto.randomInt(10, 999)} Demo Street, ${city}`;

  const mobile = '9' + randomDigits(9);
  const fathermobile = '8' + randomDigits(9);
  const uniqueId = `${Date.now()}${randomDigits(4)}`;
  const email = `${firstName.toLowerCase()}.${uniqueId}@example.com`;
  const fatherEmail = `parent.${uniqueId}@example.com`;
  const grNumber = crypto.randomInt(1000, 99999);
  const twelveDigitNumber = randomDigits(12);
  const panNumber = `ABCDE${randomDigits(4)}K`;
  const dteNumber = `DTE${new Date().getFullYear()}${randomDigits(6)}`;

  return {
    firstName,
    middleName,
    lastName,
    mobile,
    fathermobile,
    email,
    fatherEmail,
    password: process.env.STUDENT_PASSWORD || 'DemoPass@123',
    address,
    twelveDigitNumber,
    panNumber,
    grNumber,
    dteNumber,
    motherFirstName: faker ? faker.person.firstName('female') : pickRandom(DEMO_FIRST_NAMES),
    fatherFirstName: faker ? faker.person.firstName('male') : pickRandom(DEMO_FIRST_NAMES),
    fatherMiddleName: faker ? faker.person.firstName('male') : pickRandom(DEMO_FIRST_NAMES),
    placeOfBirth: city,
    homeUniversity: city,
    stateMeritNo: String(crypto.randomInt(1000, 9999)),
    schoolName10th: `${city} Public School`,
    schoolName12th: `${city} Higher Secondary School`,
    examSeatNo10th: `SSC${randomDigits(6)}`,
    examSeatNo12th: `HSC${randomDigits(6)}`,
    transactionId: `TXN${uniqueId.slice(-12)}`,
    ...overrides,
  };
}

module.exports = {
  generateAdmissionData,
  generateUniqueUser: generateAdmissionData,
};
