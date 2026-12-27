const Person = require('./Person');
const withAccommodation = require('./mixins/withAccommodation');

class SpecialGuest extends withAccommodation(Person) {
  constructor(id, name, passwordHash, email, pointOfContactId, honorarium = 0) {
    if (new.target === SpecialGuest) {
      throw new Error('SpecialGuest is abstract; instantiate Speaker or Performer instead');
    }
    super(id, name, passwordHash, email);
    this.pointOfContactId = pointOfContactId;
    this.honorarium = honorarium;     // mock amount only — no real payment gateway, per the brief
    this.paymentStatus = 'pending';   // 'pending' | 'paid'
  }

  getPermissions() {
    return ['view_own_schedule'];
  }

  getGuestType() {
    throw new Error('Subclasses must implement getGuestType()');
  }

  markPaid() {
    this.paymentStatus = 'paid';
  }
}

module.exports = SpecialGuest;
