const Wallet = require('./Wallet');

class Person {
  #passwordHash;

  constructor(id, name, passwordHash, email) {
    if (new.target === Person) {
      throw new Error('Person is abstract and cannot be instantiated directly');
    }
    this.id = id;
    this.name = name;
    this.#passwordHash = passwordHash;
    this.email = email;
    this.wallet = new Wallet(id);
  }

  getPermissions() {
    throw new Error('Subclasses must implement getPermissions()');
  }

  async checkPassword(attempt, bcrypt) {
    return bcrypt.compare(attempt, this.#passwordHash);
  }
}

module.exports = Person;
