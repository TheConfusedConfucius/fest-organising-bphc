class Event {
  constructor(id, name, description, startTime, endTime, fest, price, organizerPhone, clubs) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.startTime = startTime;
    this.endTime = endTime;
    this.fest = fest;            // which of the 5 fests this belongs to — ties into the theme-switching UI requirement
    this.organizerPhone = organizerPhone;
    this.clubs=clubs;
    this.price=price;
	}

  isHappeningNow(now = new Date()) {
    return now >= this.startTime && now <= this.endTime;
  }
}

module.exports = Event;
