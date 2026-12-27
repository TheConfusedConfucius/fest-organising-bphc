// Speaker.js
const SpecialGuest = require('./SpecialGuest');

class Speaker extends SpecialGuest {
  constructor(id, name, passwordHash, email, pointOfContactId, topic, honorarium = 0) {
    super(id, name, passwordHash, email, pointOfContactId, honorarium);
    this.topic = topic;
  }

  getGuestType() {
    return 'speaker';
  }
}

module.exports = Speaker;
