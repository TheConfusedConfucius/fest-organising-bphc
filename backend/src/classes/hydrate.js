const Admin = require('./Admin');
const Student = require('./Student');
const FOB = require('./FOB');
const Vendor = require('./Vendor');
const Sponsor = require('./Sponsor');
const GoldVisitor = require('./GoldVisitor');
const SilverVisitor = require('./SilverVisitor');
const BronzeVisitor = require('./BronzeVisitor');
const Speaker = require('./Speaker');
const Performer = require('./Performer');

function hydrateUser(row) {
  const { id, name, password_hash, email, role, role_profile } = row;
  const p = role_profile || {};

  switch (role) {
    case 'admin':
      return new Admin(id, name, password_hash, email, p.subtype);

    case 'student':
      return new Student(id, name, password_hash, email);

    case 'fob':
      return new FOB(id, name, password_hash, email, p.canViewDashboard, p.canScanEntry);

    case 'vendor':
      return new Vendor(id, name, password_hash, email, p.stallCategory);

    case 'sponsor':
      return new Sponsor(id, name, password_hash, email, p.company, p.pointOfContactId, p.contribution);

    case 'visitor': {
      const VisitorClass = { gold: GoldVisitor, silver: SilverVisitor, bronze: BronzeVisitor }[p.tier];
      return new VisitorClass(id, name, password_hash, email);
    }

    case 'special_guest': {
      const GuestClass = p.guestType === 'speaker' ? Speaker : Performer;
      return new GuestClass(id, name, password_hash, email, p.pointOfContactId, p.topicOrActType, p.honorarium);
    }

    default:
      throw new Error(`Unknown role: ${role}`);
  }
}

module.exports = hydrateUser;