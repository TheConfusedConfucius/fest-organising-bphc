class CheckIn {
  constructor(id, personId, gateId, checkedInAt = new Date()) {
    this.id = id;
    this.personId = personId;
    this.gateId = gateId;
    this.checkedInAt = checkedInAt;
  }
}

module.exports = CheckIn;
