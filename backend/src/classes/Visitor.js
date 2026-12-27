const Person = require('./Person');

class Visitor extends Person {
  constructor(id, name, passwordHash, email, festCardBalance = 0) {
    if (new.target === Visitor) {
      throw new Error('Visitor is abstract; instantiate a tier subclass instead');
    }
    super(id, name, passwordHash, email);
    this.festCardBalance = festCardBalance;
    this.accommodation = null; // { building, roomNumber } — set only if this visitor opted into it
  }

  getPermissions() {
    return ['attend_fest', 'use_fest_card'];
  }

  getTier() {
    throw new Error('Subclasses must implement getTier()');
  }

  assignAccommodation(building, roomNumber) {
    this.accommodation = { building, roomNumber };
  }

  getQRPayload() {
    // this is what actually gets encoded into the QR — tier decides what a gate scanner sees
    return {
      visitorId: this.id,
      tier: this.getTier(),
      accommodation: this.accommodation,
    };
  }
}

module.exports = Visitor;
