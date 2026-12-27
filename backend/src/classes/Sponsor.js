const Person = require('./Person');

class Sponsor extends Person {
  constructor(id, name, passwordHash, email, company, pointOfContactId, contribution = 0) {
    super(id, name, passwordHash, email);
    this.company = company;
    this.pointOfContactId = pointOfContactId; // the campus person (usually FOB/POR) who's their contact
    this.contribution = contribution;          // mock amount only — no real payment gateways, per the brief
    this.adSpots = [];                          // 'arch', 'stage_banner', 'wall', etc.
  }

  getPermissions() {
    return ['view_sponsors', 'manage_ad_spots'];
  }

  addAdSpot(spot) {
    this.adSpots.push(spot);
  }
}

module.exports = Sponsor;
