class Booking {
  constructor(id, bookableId, requesterId, startTime, endTime, purpose, headcount, status = 'pending') {
    this.id = id;
    this.bookableId = bookableId;
    this.requesterId = requesterId;   // a Person id — FOB, Vendor, Sponsor, whoever's requesting
    this.startTime = startTime;
    this.endTime = endTime;
    this.purpose = purpose;
    this.headcount = headcount;
    this.status = status;             // 'pending' | 'approved' | 'rejected'
  }

  overlapsWith(other) {
    return this.startTime < other.endTime && other.startTime < this.endTime;
  }

  approve() {
    this.status = 'approved';
  }

  reject() {
    this.status = 'rejected';
  }
}

module.exports = Booking;
