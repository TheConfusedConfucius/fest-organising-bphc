class Wallet {
  constructor(ownerId, balance = 0) {
    this.ownerId = ownerId;
    this.balance = balance;
  }

  topUp(amount) {
    if (amount <= 0) throw new Error('Top-up amount must be positive');
    this.balance += amount;
  }

  deduct(amount) {
    if (amount > this.balance) throw new Error('Insufficient balance');
    this.balance -= amount;
  }
}

module.exports = Wallet;
