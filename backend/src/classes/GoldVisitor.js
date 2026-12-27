// GoldVisitor.js
const Visitor = require('./Visitor');

class GoldVisitor extends Visitor {
  getTier() {
    return 'gold';
  }
}

module.exports = GoldVisitor;
