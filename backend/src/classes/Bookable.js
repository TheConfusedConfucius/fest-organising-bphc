class Bookable {
  constructor(id, name, resourceType, capacity, location) {
    this.id = id;
    this.name = name;
    this.resourceType = resourceType;
    this.capacity = capacity;
    this.location = location;
  }
}

module.exports = Bookable;
