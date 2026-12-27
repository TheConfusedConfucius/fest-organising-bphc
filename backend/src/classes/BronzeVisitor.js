// BronzeVisitor.js
const Visitor = require('./Visitor');

class BronzeVisitor extends Visitor {
  getTier() {
    return 'bronze';
  }
}

module.exports = BronzeVisitor;
