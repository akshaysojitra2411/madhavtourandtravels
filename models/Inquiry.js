const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema({
  reference: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true },
  phone: { type: String, required: true, trim: true },
  email: { type: String, trim: true, default: "" },
  pickup: { type: String, default: "" },
  drop_location: { type: String, default: "" },
  travel_date: { type: String, default: "" },
  car_type: { type: String, default: "" },
  trip_type: { type: String, default: "one-way" },
  estimated_fare: { type: Number, default: 0 },
  message: { type: String, default: "" },
  status: { type: String, default: "Pending", enum: ["Pending", "Confirmed", "Completed", "Cancelled"] },
  status_person1: { type: String, default: "Pending", enum: ["Pending", "Confirmed", "Completed", "Cancelled"] },
  status_person2: { type: String, default: "Pending", enum: ["Pending", "Confirmed", "Completed", "Cancelled"] },
  cancellation_charge: { type: Number, default: 0 },
  assigned_to: { type: String, default: "Unassigned", trim: true },
  created_at: { type: Date, default: Date.now },
  updated_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Inquiry", inquirySchema);
