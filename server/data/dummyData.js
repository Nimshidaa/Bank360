const { faker } = require('@faker-js/faker');
faker.seed(123);

const generateTransactions = (count = 100) => {
  return Array.from({ length: count }).map(() => {
    const customerName = faker.person.fullName();
    const accountId = `ACC-${faker.string.alphanumeric(8).toUpperCase()}`;
    const amount = parseFloat(faker.finance.amount({ min: 10, max: 10000, dec: 2 }));

    return {
      id: faker.string.alphanumeric(10).toUpperCase(),
      date: faker.date.past().toISOString(),
      customerName: customerName,
      accountId: accountId,
      type: faker.helpers.arrayElement(['Debit', 'Credit']),
      amount: amount,
      currency: 'AED',
      merchant: faker.company.name(),
      category: faker.helpers.arrayElement(['Shopping', 'Travel', 'Bills', 'Transfer']),
      status: faker.helpers.arrayElement(['Completed', 'Pending', 'Failed']),
      riskLevel: faker.helpers.arrayElement(['Low', 'Medium', 'High']),
      mcc: faker.number.int({ min: 1000, max: 9999 }).toString(),
      paymentMethod: faker.helpers.arrayElement(['Card', 'ACH', 'Wire']),
      location: `${faker.location.city()}, ${faker.location.country()}`,
      ipAddress: faker.internet.ipv4(),
      deviceType: faker.helpers.arrayElement(['Mobile', 'Desktop']),
      authCode: faker.string.alphanumeric(6).toUpperCase(),
      fraudSignals: faker.helpers.arrayElements(['Velocity spike', 'Geo mismatch', 'New device', 'High amount'], { min: 0, max: 2 }).join(', ') || 'None',
      createdBySystem: faker.helpers.arrayElement(['Core Banking', 'External']),
      description: `Transaction for AED ${amount} at ${faker.company.name()}`
    };
  });
};

const generateCustomers = (count = 20) => {
  return Array.from({ length: count }).map(() => ({
    id: faker.string.uuid(),
    name: faker.person.fullName(),
    email: faker.internet.email(),
    accountType: faker.helpers.arrayElement(['Checking', 'Savings', 'Investment']),
    balance: parseFloat(faker.finance.amount({ min: 1000, max: 50000, dec: 2 })),
    riskScore: faker.number.int({ min: 0, max: 100 }), // 0-100, higher is riskier
    joinedDate: faker.date.past({ years: 5 }).toISOString(),
  }));
};

const generateSpendingAnalytics = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  return months.map(month => ({
    month,
    spending: faker.number.int({ min: 1000, max: 5000 })
  }));
};

const generateCategoryAnalytics = () => {
  return ['Food', 'Transport', 'Utilities', 'Entertainment', 'Shopping'].map(category => ({
    category,
    amount: faker.number.int({ min: 100, max: 2000 })
  }));
};

// Initial Data Load
const transactions = generateTransactions(200);
const customers = generateCustomers(24);
const analytics = {
  spending: generateSpendingAnalytics(),
  categories: generateCategoryAnalytics()
};

module.exports = {
  transactions,
  customers,
  analytics
};
