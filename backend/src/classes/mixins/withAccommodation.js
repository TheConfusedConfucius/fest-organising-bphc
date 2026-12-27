const withAccommodation = (Base) => class extends Base {
  constructor(...args) {
    super(...args);
    this.accommodation = null;
  }

  assignAccommodation(building, roomNumber) {
    this.accommodation = { building, roomNumber };
  }
};

module.exports = withAccommodation;
