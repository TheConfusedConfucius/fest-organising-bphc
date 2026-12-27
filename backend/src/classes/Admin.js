const Person = require('./Person');

class Admin extends Person {
  constructor(id, name, passwordHash, email, subtype) {
    super(id, name, passwordHash, email);
    this.subtype = subtype; // Can be profs, SU, App handlers
  }

  getPermissions() {
    return ['manage_all'];
  }
}

module.exports = Admin;
