class CouponPurchase {
  constructor(id, personId, personName, items) {
    this.id = id;                 // this is your "Transaction ID"
    this.personId = personId;
    this.personName = personName;
    this.items = items;           // [{ denomination: 50, quantity: 4 }, ...]
    this.status = 'pending_collection';
  }

  getTotalAmount() {
    return this.items.reduce((sum, i) => sum + i.denomination * i.quantity, 0);
  }

  getQRPayload() {
    return { transactionId: this.id, personName: this.personName, coupons: this.items };
  }

  markCollected() {
    if (this.status === 'collected') {
      throw new Error('Already collected — rejecting duplicate collection attempt');
    }
    this.status = 'collected';
  }
}

module.exports = CouponPurchase;
