const mongoose = require("mongoose");

const carSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  category: { type: String, required: true },
  category_label: { type: String, required: true },
  tag: { type: String, default: "" },
  highlight: { type: String, default: "" },
  per_km: { type: Number, required: true },
  local_package: { type: Number, required: true },
  outstation_min_km: { type: Number, default: 250 },
  driver_allowance: { type: Number, default: 350 },
  passengers: { type: Number, default: 4 },
  luggage: { type: Number, default: 2 },
  ac_type: { type: String, default: "Chilled AC" },
  features: { type: [String], default: [] },
  ideal_for: { type: String, default: "" },
  rating: { type: Number, default: 4.9 },
  image_type: { type: String, default: "" },
  image: { type: String, default: "" },
  sort_order: { type: Number, default: 1 },
  is_available: { type: Boolean, default: true }
});

module.exports = mongoose.model("Car", carSchema);
