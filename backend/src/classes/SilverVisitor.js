// SilverVisitor.js
const Visitor = require('./Visitor');

class SilverVisitor extends Visitor {
  getTier() {
    return 'silver';
  }
}

module.exports = SilverVisitor;
