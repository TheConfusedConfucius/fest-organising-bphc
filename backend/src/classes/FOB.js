const Person = require('./Person');

class FOB extends Person {
  constructor(id, name, passwordHash, email, canViewDashboard = false, canScanEntry = false) {
    super(id, name, passwordHash, email);
    this.canViewDashboard = canViewDashboard;
    this.canScanEntry = canScanEntry;
  }

  getPermissions() {
    const perms = ['manage_fest_events'];
    if (this.canViewDashboard) perms.push('view_dashboard');
    if (this.canScanEntry) perms.push('scan_entry');
    return perms;
  }
}

module.exports = FOB;
