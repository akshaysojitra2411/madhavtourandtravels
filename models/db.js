/**
 * MongoDB Connection & Database Layer with Mongoose
 * Madhav Tour & Travels - Production Architecture
 */

// Resolve IPv4 first to prevent ISP IPv6 handshake timeouts on Atlas
const dns = require("dns");
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder("ipv4first");
}

require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Admin = require("./Admin");
const Inquiry = require("./Inquiry");
const Car = require("./Car");
const Package = require("./Package");
const Setting = require("./Setting");

const fleetData = require("../data/fleetData");
const packagesData = require("../data/packagesData");

const DEFAULT_ATLAS_URI = "mongodb+srv://madhavtourandtravel1_db_user:08St0gVuNssbLa7q@madhavtourandtravel.clgwuza.mongodb.net/madhav_tour_travels?retryWrites=true&w=majority";
let MONGODB_URI = process.env.MONGODB_URI || DEFAULT_ATLAS_URI;
if (MONGODB_URI.includes("<") && MONGODB_URI.includes(">")) {
  console.log("Notice: MONGODB_URI in .env contains a placeholder (<YOUR_PASSWORD>). Using local MongoDB until password is set.");
  MONGODB_URI = "mongodb://127.0.0.1:27017/madhav_tour_travels";
}

async function connectDB() {
  // Reuse existing database connection in serverless environments
  if (mongoose.connection.readyState === 1 || mongoose.connection.readyState === 2) {
    return;
  }
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      connectTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10
    });
    console.log("Connected to MongoDB successfully at:", MONGODB_URI.replace(/:([^:@]+)@/, ":****@"));

    await seedInitialData();
  } catch (err) {
    console.error("MongoDB Connection Error:", err.message);
    if (MONGODB_URI.includes("mongodb.net")) {
      console.log("Atlas connection timed out. Attempting local MongoDB fallback...");
      try {
        await mongoose.connect("mongodb://127.0.0.1:27017/madhav_tour_travels", {
          serverSelectionTimeoutMS: 3000
        });
        console.log("Connected to local MongoDB successfully.");
        await seedInitialData();
      } catch (localErr) {
        console.warn("Local MongoDB fallback also offline:", localErr.message);
      }
    }
  }
}

async function seedInitialData() {
  try {
    // 1. Seed Default Admin Users (Person 1 and Person 2)
    const admin1 = await Admin.findOne({ username: "admin" });
    if (!admin1) {
      const passwordHash = bcrypt.hashSync("madhav@2026", 10);
      await Admin.create({
        username: "admin",
        password_hash: passwordHash,
        full_name: "Madhav Head (Person 1)",
        role: "admin"
      });
      console.log("Admin 1 seeded: admin / madhav@2026");
    }

    const admin2 = await Admin.findOne({ username: "person2" });
    if (!admin2) {
      const passwordHash = bcrypt.hashSync("madhav@2026", 10);
      await Admin.create({
        username: "person2",
        password_hash: passwordHash,
        full_name: "Madhav Dispatch (Person 2)",
        role: "admin"
      });
      console.log("Admin 2 seeded: person2 / madhav@2026");
    }

    // 2. Seed Default Settings
    const defaultSettings = [
      { key: "company_name", value: "Madhav Tour & Travels" },
      { key: "tagline", value: "Experience the Journey, Enjoy the Destination" },
      { key: "phone", value: "+91 76000 30010" },
      { key: "secondary_phone", value: "+91 76000 30050" },
      { key: "whatsapp", value: "917600030010" },
      { key: "email", value: "booking@madhavtourtravels.com" },
      { key: "address", value: "Madhav Tour & Travels, Ring Road, Surat, Gujarat - 395002" },
      { key: "working_hours", value: "24 Hours / 7 Days a Week (365 Days)" },
      { key: "staff_person_1", value: "Person 1" },
      { key: "staff_person_2", value: "Person 2" },
      { key: "doorstep_cancellation_fee", value: "500" }
    ];

    for (const setting of defaultSettings) {
      const exists = await Setting.findOne({ key: setting.key });
      if (!exists) {
        await Setting.create(setting);
      } else if (["phone", "secondary_phone", "whatsapp"].includes(setting.key)) {
        if (exists.value.includes("98765") || exists.value.includes("98111")) {
          exists.value = setting.value;
          await exists.save();
        }
      }
    }

    // 3. Seed or Synchronize Fleet Vehicles
    const carCount = await Car.countDocuments();
    const fleetIds = fleetData.map(f => f.id);
    const existingCars = await Car.find({ id: { $in: fleetIds } });

    if (carCount !== fleetData.length || existingCars.length !== fleetData.length) {
      await Car.deleteMany({});
      let order = 1;
      for (const f of fleetData) {
        await Car.create({
          id: f.id,
          name: f.name,
          category: f.category,
          category_label: f.categoryLabel,
          tag: f.tag || "",
          highlight: f.highlight || "",
          per_km: f.perKm,
          local_package: f.localPackage,
          outstation_min_km: f.outstationMinKm || 250,
          driver_allowance: f.driverAllowance || 350,
          passengers: f.capacity ? f.capacity.passengers : 4,
          luggage: f.capacity ? f.capacity.luggage : 2,
          ac_type: f.capacity ? f.capacity.ac : "AC",
          features: f.features || [],
          ideal_for: f.idealFor || "",
          rating: f.rating || 4.9,
          image_type: f.imageType || "",
          image: f.image || "",
          sort_order: order++,
          is_available: true
        });
      }
      console.log(`Synchronized ${fleetData.length} fleet vehicles into MongoDB.`);
    }

    // Ensure all car image paths in MongoDB use official jpg format
    for (const f of fleetData) {
      await Car.updateOne(
        { id: f.id },
        { $set: { image: f.image } }
      );
    }

    // 4. Seed Tour Packages
    const pkgCount = await Package.countDocuments();
    if (pkgCount === 0) {
      let order = 1;
      for (const p of packagesData) {
        await Package.create({
          id: p.id,
          title: p.title,
          category: p.category,
          duration: p.duration,
          route: p.route,
          starting_price: p.startingPrice,
          badge: p.badge || "",
          image: p.image || "",
          image_type: p.id,
          highlights: p.highlights || [],
          itinerary: (p.highlights || []).join(" | "),
          includes: p.inclusions || [],
          excludes: ["Monument Entry Tickets", "Personal Expenses", "GST 5%"],
          sort_order: order++,
          is_active: true
        });
      }
      console.log(`Seeded ${packagesData.length} tour packages into MongoDB.`);
    }
  } catch (err) {
    console.error("MongoDB Seeding error:", err.message);
  }
}

module.exports = {
  mongoose,
  connectDB,
  Admin,
  Inquiry,
  Car,
  Package,
  Setting
};
