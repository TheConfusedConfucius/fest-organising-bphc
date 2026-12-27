class CouponRedeemer {
  constructor(id, couponId, vendorId, amount, timestamp = new Date()) {
    this.id = id;
    this.couponId = couponId;
    this.vendorId = vendorId;
    this.amount = amount;
    this.timestamp = timestamp;
  }
}

module.exports = CouponRedeemer;
