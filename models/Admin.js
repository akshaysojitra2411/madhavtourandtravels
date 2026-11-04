const mongoose = require("mongoose");

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true, trim: true },
  password_hash: { type: String, required: true },
  full_name: { type: String, default: "Madhav Operations Head" },
  role: { type: String, default: "admin" },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Admin", adminSchema);
