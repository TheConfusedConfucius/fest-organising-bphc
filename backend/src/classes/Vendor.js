const Person = require('./Person');

class Vendor extends Person {
  constructor(id, name, passwordHash, email, stallCategory) {
    super(id, name, passwordHash, email);
    this.stallCategory = stallCategory; // e.g. 'food', 'games', 'merch'
  }

  getPermissions() {
    return ['book_stall', 'redeem_coupons'];
  }
}

module.exports = Vendor;
