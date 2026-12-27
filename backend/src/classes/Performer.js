// Performer.js
const SpecialGuest = require('./SpecialGuest');

class Performer extends SpecialGuest {
  constructor(id, name, passwordHash, email, pointOfContactId, actType, honorarium = 0) {
    super(id, name, passwordHash, email, pointOfContactId, honorarium);
    this.actType = actType; // Usually Concert
  }

  getGuestType() {
    return 'performer';
  }
}

module.exports = Performer;
