const mongoose = require("mongoose");

const packageSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  category: { type: String, required: true },
  duration: { type: String, required: true },
  route: { type: String, required: true },
  starting_price: { type: Number, required: true },
  badge: { type: String, default: "" },
  image: { type: String, default: "" },
  image_type: { type: String, default: "" },
  highlights: { type: [String], default: [] },
  itinerary: { type: String, default: "" },
  includes: { type: [String], default: [] },
  excludes: { type: [String], default: [] },
  sort_order: { type: Number, default: 1 },
  is_active: { type: Boolean, default: true }
});

module.exports = mongoose.model("Package", packageSchema);
