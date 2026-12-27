class CheckIn {
  constructor(id, personId, guardId, checkedInAt = new Date()) {
    this.id = id;
    this.personId = personId;
    this.guardId = guardId;
    this.checkedInAt = checkedInAt;
  }
}

module.exports = CheckIn;
