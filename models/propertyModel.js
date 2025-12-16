import mongoose from "mongoose";

const visitSlotSchema = new mongoose.Schema({
  date: String,
  startTime: String,
  endTime: String,
  maxVisitors: Number,
  visitors: { type: [String], default: [] },
  fullyBooked: { type: Boolean, default: false }
});

function slotsOverlap(a, b) {
  const startA = new Date(`${a.date} ${a.startTime}`);
  const endA = new Date(`${a.date} ${a.endTime}`);
  const startB = new Date(`${b.date} ${b.startTime}`);
  const endB = new Date(`${b.date} ${b.endTime}`);
  return startA < endB && endA > startB;
}

const propertySchema = new mongoose.Schema({
  propertyId: String,
  title: String,
  description: String,
  location: Object,
  price: Number,
  image: String,
  propertyType: String,
  visitSlots: [visitSlotSchema]
});

propertySchema.pre("save", function () {
  for (let slot of this.visitSlots) {
    if (slot.visitors.length > slot.maxVisitors) {
      throw new Error("Visitors exceed maxVisitors");
    }
    slot.fullyBooked = slot.visitors.length >= slot.maxVisitors;
  }

  for (let i = 0; i < this.visitSlots.length; i++) {
    for (let j = i + 1; j < this.visitSlots.length; j++) {
      if (slotsOverlap(this.visitSlots[i], this.visitSlots[j])) {
        throw new Error("Visit slots cannot overlap");
      }
    }
  }
});

const Property = mongoose.model("Property", propertySchema);

export default Property;
