class Coupon {
  constructor(id, couponPurchaseId, denomination) {
    this.id = id;
    this.couponPurchaseId = couponPurchaseId;
    this.denomination = denomination;
    this.status = 'unredeemed';
  }

  redeem() {
    if (this.status === 'redeemed') {
      throw new Error('Coupon already redeemed — rejecting double-spend/forged reuse');
    }
    this.status = 'redeemed';
  }
}

module.exports = Coupon;
