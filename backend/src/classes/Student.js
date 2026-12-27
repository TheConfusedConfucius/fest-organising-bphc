const Person = require('./Person');

class Student extends Person {
  constructor(id, name, passwordHash, email) {
    super(id, name, passwordHash, email);
  }

  getPermissions() {
    return ['attend_fest'];
  }
}

module.exports = Student;
