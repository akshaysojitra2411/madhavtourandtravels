/**
 * Admin Panel Controller (Powered by MongoDB with Mongoose)
 * Madhav Tour & Travels - Full CRUD & Client Management
 */

const { Admin, Inquiry, Car, Package, Setting } = require("../models/db");
const bcrypt = require("bcryptjs");
const telegramService = require("../services/telegramService");
const whatsappService = require("../services/whatsappService");

// Render Admin Login Page
exports.renderLogin = (req, res) => {
  if (req.session && req.session.adminUser) {
    return res.redirect("/admin/dashboard");
  }
  res.render("admin/login", {
    title: "Client Admin Login | Madhav Tour & Travels",
    error: req.session.loginError || null,
    success: req.session.loginSuccess || null
  });
  delete req.session.loginError;
  delete req.session.loginSuccess;
};

// Handle Admin Login POST
exports.handleLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      req.session.loginError = "Please enter both username and password.";
      return res.redirect("/admin/login");
    }

    const user = await Admin.findOne({ username: username.trim() });
    if (!user) {
      req.session.loginError = "Invalid username or password.";
      return res.redirect("/admin/login");
    }

    const isMatch = bcrypt.compareSync(password, user.password_hash);
    if (!isMatch) {
      req.session.loginError = "Invalid username or password.";
      return res.redirect("/admin/login");
    }

    req.session.adminUser = {
      id: user._id.toString(),
      username: user.username,
      fullName: user.full_name,
      role: user.role
    };

    const returnUrl = req.session.returnTo || "/admin/dashboard";
    delete req.session.returnTo;
    res.redirect(returnUrl);
  } catch (err) {
    console.error("Login error:", err);
    req.session.loginError = "An error occurred during sign in.";
    res.redirect("/admin/login");
  }
};

// Handle Admin Logout
exports.handleLogout = (req, res) => {
  req.session.destroy(() => {
    res.redirect("/admin/login");
  });
};

// Render Admin Dashboard
exports.renderDashboard = async (req, res) => {
  try {
    // 1. Metric Counts from MongoDB
    const totalInquiries = await Inquiry.countDocuments();
    const pendingInquiries = await Inquiry.countDocuments({ status: "Pending" });
    const confirmedInquiries = await Inquiry.countDocuments({ status: "Confirmed" });
    const completedInquiries = await Inquiry.countDocuments({ status: "Completed" });
    const totalFleet = await Car.countDocuments();
    const totalPackages = await Package.countDocuments();

    // 2. Recent 8 Inquiries
    const recentInquiries = await Inquiry.find().sort({ created_at: -1 }).limit(8);

    // 3. System Settings
    const settingsRows = await Setting.find({});
    const settings = {};
    settingsRows.forEach(r => settings[r.key] = r.value);

    res.render("admin/dashboard", {
      title: "Admin Dashboard | Madhav Tour & Travels",
      activePage: "dashboard",
      stats: {
        totalInquiries,
        pendingInquiries,
        confirmedInquiries,
        completedInquiries,
        totalFleet,
        totalPackages
      },
      recentInquiries,
      settings
    });
  } catch (err) {
    console.error("Dashboard error:", err);
    res.status(500).send("Error loading dashboard.");
  }
};

// Render Inquiries & Bookings List (with filter & search)
exports.renderInquiries = async (req, res) => {
  try {
    const { status, search } = req.query;
    const filter = {};

    if (status && status !== "all") {
      filter.status = status;
    }

    if (search && search.trim() !== "") {
      const s = search.trim();
      filter.$or = [
        { name: { $regex: s, $options: "i" } },
        { phone: { $regex: s, $options: "i" } },
        { reference: { $regex: s, $options: "i" } },
        { pickup: { $regex: s, $options: "i" } },
        { drop_location: { $regex: s, $options: "i" } }
      ];
    }

    const inquiries = await Inquiry.find(filter).sort({ created_at: -1 });
    const pendingCount = await Inquiry.countDocuments({ status: "Pending" });
    const settingsRows = await Setting.find({});
    const settings = {};
    settingsRows.forEach(r => settings[r.key] = r.value);

    res.render("admin/inquiries", {
      title: "Customer Inquiries & Bookings | Madhav Tour & Travels",
      activePage: "inquiries",
      inquiries,
      filterStatus: status || "all",
      searchQuery: search || "",
      pendingCount,
      settings
    });
  } catch (err) {
    console.error("Inquiries list error:", err);
    res.status(500).send("Error loading inquiries.");
  }
};

// Update Inquiry Status (Person 1 or Person 2 confirmation marks booking as Confirmed)
exports.updateInquiryStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, person } = req.body;
    const currentInquiry = await Inquiry.findById(id);
    if (!currentInquiry) {
      return res.status(404).json({ success: false, message: "Inquiry not found." });
    }

    let newP1 = currentInquiry.status_person1 || currentInquiry.status || "Pending";
    let newP2 = currentInquiry.status_person2 || "Pending";

    if (person === "p1" || person === "person1") {
      newP1 = status;
    } else if (person === "p2" || person === "person2") {
      newP2 = status;
    } else {
      newP1 = status;
      newP2 = status;
    }

    // If either Person 1 or Person 2 confirms, overall booking status becomes Confirmed
    let overallStatus = "Pending";
    if (newP1 === "Confirmed" || newP2 === "Confirmed") {
      overallStatus = "Confirmed";
    } else if (newP1 === "Completed" && newP2 === "Completed") {
      overallStatus = "Completed";
    } else if (newP1 === "Completed" || newP2 === "Completed") {
      overallStatus = "Completed";
    } else if (newP1 === "Cancelled" && newP2 === "Cancelled") {
      overallStatus = "Cancelled";
    } else if (newP1 === "Cancelled" || newP2 === "Cancelled") {
      overallStatus = "Pending";
    }

    const updateFields = {
      status_person1: newP1,
      status_person2: newP2,
      status: overallStatus,
      updated_at: new Date()
    };

    if (req.body.cancellation_charge !== undefined) {
      updateFields.cancellation_charge = Number(req.body.cancellation_charge) || 0;
    } else if (overallStatus === "Cancelled" && (!currentInquiry.cancellation_charge || currentInquiry.cancellation_charge === 0)) {
      const defaultSetting = await Setting.findOne({ key: "doorstep_cancellation_fee" });
      updateFields.cancellation_charge = defaultSetting ? (Number(defaultSetting.value) || 500) : 500;
    }

    const updated = await Inquiry.findByIdAndUpdate(id, updateFields, { new: true });

    if (req.xhr || (req.headers.accept && req.headers.accept.indexOf("json") > -1)) {
      return res.json({
        success: true,
        message: "Status updated successfully!",
        overallStatus: updated.status,
        status_person1: updated.status_person1,
        status_person2: updated.status_person2,
        cancellation_charge: updated.cancellation_charge
      });
    }
    res.redirect("/admin/inquiries");
  } catch (err) {
    console.error("Update status error:", err);
    res.status(500).json({ success: false, message: "Failed to update status." });
  }
};

// Update Cancellation Charge
exports.updateCancellationCharge = async (req, res) => {
  try {
    const { id } = req.params;
    const { cancellation_charge } = req.body;
    const charge = Number(cancellation_charge) || 0;
    const updated = await Inquiry.findByIdAndUpdate(
      id,
      { cancellation_charge: charge, updated_at: new Date() },
      { new: true }
    );
    if (req.xhr || (req.headers.accept && req.headers.accept.indexOf("json") > -1)) {
      return res.json({ success: true, cancellation_charge: updated.cancellation_charge });
    }
    res.redirect("/admin/inquiries");
  } catch (err) {
    console.error("Update cancellation charge error:", err);
    res.status(500).json({ success: false, message: "Failed to update cancellation charge." });
  }
};

// Poll for real-time booking notifications
exports.pollNotifications = async (req, res) => {
  try {
    const sinceTimestamp = req.query.since ? Number(req.query.since) : (Date.now() - 10000);
    const sinceDate = new Date(sinceTimestamp);

    const newInquiries = await Inquiry.find({
      created_at: { $gt: sinceDate }
    }).sort({ created_at: -1 });

    const pendingCount = await Inquiry.countDocuments({ status: "Pending" });
    const confirmedCount = await Inquiry.countDocuments({ status: "Confirmed" });

    res.json({
      success: true,
      timestamp: Date.now(),
      newCount: newInquiries.length,
      inquiries: newInquiries,
      pendingCount,
      confirmedCount
    });
  } catch (err) {
    console.error("Notification polling error:", err);
    res.status(500).json({ success: false, error: err.message });
  }
};

// Update Assigned Person (Person 1, Person 2, Unassigned)
exports.updateInquiryAssignee = async (req, res) => {
  try {
    const { id } = req.params;
    const { assigned_to } = req.body;
    await Inquiry.findByIdAndUpdate(id, { assigned_to, updated_at: new Date() });

    if (req.xhr || (req.headers.accept && req.headers.accept.indexOf("json") > -1)) {
      return res.json({ success: true, message: "Assigned person updated successfully!" });
    }
    res.redirect("/admin/inquiries");
  } catch (err) {
    console.error("Update assigned person error:", err);
    res.status(500).json({ success: false, message: "Failed to update assigned person." });
  }
};

// Delete Inquiry
exports.deleteInquiry = async (req, res) => {
  try {
    const { id } = req.params;
    await Inquiry.findByIdAndDelete(id);
    res.redirect("/admin/inquiries");
  } catch (err) {
    console.error("Delete inquiry error:", err);
    res.status(500).send("Error deleting inquiry.");
  }
};

// Delete All Inquiries from active database
exports.deleteAllInquiries = async (req, res) => {
  try {
    await Inquiry.deleteMany({});
    res.redirect("/admin/inquiries");
  } catch (err) {
    console.error("Delete all inquiries error:", err);
    res.status(500).send("Error deleting all inquiries.");
  }
};

// Render Fleet Management
exports.renderFleet = async (req, res) => {
  try {
    const fleet = await Car.find().sort({ sort_order: 1, name: 1 });
    res.render("admin/fleet", {
      title: "Manage Fleet | Madhav Tour & Travels Admin",
      activePage: "fleet",
      fleet
    });
  } catch (err) {
    console.error("Fleet admin error:", err);
    res.status(500).send("Error loading fleet.");
  }
};

// Add New Car
exports.createCar = async (req, res) => {
  try {
    const {
      id, name, category, category_label, tag, highlight, per_km,
      local_package, outstation_min_km, driver_allowance, passengers,
      luggage, ac_type, features, ideal_for, image_type, image_url
    } = req.body;

    const carId = id ? id.trim().toLowerCase().replace(/\s+/g, "-") : name.toLowerCase().replace(/[^a-z0-9]/g, "-");

    const featuresList = features ? features.split(",").map(f => f.trim()).filter(Boolean) : [
      "GPS Tracking", "Air Conditioning", "USB Charging", "Commercial Permit"
    ];

    const carCount = await Car.countDocuments();

    // Determine car image path from uploaded file, image_url, or fallback
    let carImagePath = "";
    if (req.file) {
      carImagePath = `/images/cars/${req.file.filename}`;
    } else if (image_url && image_url.trim()) {
      carImagePath = image_url.trim();
    } else {
      carImagePath = `/images/cars/${(image_type || "sedan-dzire").replace(/^(sedan-|muv-|suv-|tempo-)/, "")}.jpg`;
    }

    await Car.create({
      id: carId,
      name,
      category,
      category_label: category_label || category,
      tag: tag || "Popular",
      highlight: highlight || "Comfortable chauffeur-driven ride",
      per_km: parseFloat(per_km) || 12,
      local_package: parseFloat(local_package) || 2000,
      outstation_min_km: parseInt(outstation_min_km) || 250,
      driver_allowance: parseFloat(driver_allowance) || 350,
      passengers: parseInt(passengers) || 4,
      luggage: parseInt(luggage) || 2,
      ac_type: ac_type || "Chilled Dual AC",
      features: featuresList,
      ideal_for: ideal_for || "Outstation & City travel",
      rating: 4.9,
      image_type: image_type || "sedan-dzire",
      image: carImagePath,
      sort_order: carCount + 1,
      is_available: true
    });

    res.redirect("/admin/fleet");
  } catch (err) {
    console.error("Create car error:", err);
    res.status(500).send("Error adding vehicle. (ID may already exist)");
  }
};

// Edit Existing Car
exports.updateCar = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name, category, category_label, tag, highlight, per_km,
      local_package, outstation_min_km, driver_allowance, passengers,
      luggage, ac_type, features, ideal_for, is_available, image_url
    } = req.body;

    const featuresList = features ? features.split(",").map(f => f.trim()).filter(Boolean) : [];

    const updateData = {
      name,
      category,
      category_label,
      tag,
      highlight,
      per_km: parseFloat(per_km),
      local_package: parseFloat(local_package),
      outstation_min_km: parseInt(outstation_min_km),
      driver_allowance: parseFloat(driver_allowance),
      passengers: parseInt(passengers),
      luggage: parseInt(luggage),
      ac_type,
      features: featuresList,
      ideal_for,
      is_available: is_available === "1"
    };

    // Update image if file was uploaded or custom URL was entered
    if (req.file) {
      updateData.image = `/images/cars/${req.file.filename}`;
    } else if (image_url && image_url.trim()) {
      updateData.image = image_url.trim();
    }

    await Car.findOneAndUpdate({ id }, updateData);

    res.redirect("/admin/fleet");
  } catch (err) {
    console.error("Update car error:", err);
    res.status(500).send("Error updating vehicle.");
  }
};

// Delete Car
exports.deleteCar = async (req, res) => {
  try {
    const { id } = req.params;
    await Car.findOneAndDelete({ id });
    res.redirect("/admin/fleet");
  } catch (err) {
    console.error("Delete car error:", err);
    res.status(500).send("Error deleting vehicle.");
  }
};

// Render Tour Packages Management
exports.renderPackages = async (req, res) => {
  try {
    const packages = await Package.find().sort({ sort_order: 1 });
    res.render("admin/packages", {
      title: "Manage Tour Packages | Madhav Tour & Travels Admin",
      activePage: "packages",
      packages
    });
  } catch (err) {
    console.error("Packages admin error:", err);
    res.status(500).send("Error loading packages.");
  }
};

// Create Package
exports.createPackage = async (req, res) => {
  try {
    const { title, category, duration, route, starting_price, badge, highlights, inclusions, ideal_for } = req.body;
    const pkgId = title.toLowerCase().replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-");

    const hlList = highlights ? highlights.split("\n").map(h => h.trim()).filter(Boolean) : [];
    const incList = inclusions ? inclusions.split("\n").map(i => i.trim()).filter(Boolean) : [];
    const pkgCount = await Package.countDocuments();

    await Package.create({
      id: pkgId,
      title,
      category,
      duration,
      route,
      starting_price: parseFloat(starting_price) || 5000,
      badge: badge || "Popular",
      highlights: hlList,
      includes: incList,
      excludes: ["Monument Entry Tickets", "Personal Expenses", "GST 5%"],
      ideal_for: ideal_for || "Families & Tourists",
      image: "/images/packages/jaipur.jpg",
      image_type: pkgId,
      sort_order: pkgCount + 1,
      is_active: true
    });

    res.redirect("/admin/packages");
  } catch (err) {
    console.error("Create package error:", err);
    res.status(500).send("Error creating package.");
  }
};

// Update Package
exports.updatePackage = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, category, duration, route, starting_price, badge, highlights, inclusions, ideal_for } = req.body;

    const hlList = highlights ? highlights.split("\n").map(h => h.trim()).filter(Boolean) : [];
    const incList = inclusions ? inclusions.split("\n").map(i => i.trim()).filter(Boolean) : [];

    await Package.findOneAndUpdate(
      { id },
      {
        title,
        category,
        duration,
        route,
        starting_price: parseFloat(starting_price),
        badge,
        highlights: hlList,
        includes: incList,
        ideal_for
      }
    );

    res.redirect("/admin/packages");
  } catch (err) {
    console.error("Update package error:", err);
    res.status(500).send("Error updating package.");
  }
};

// Delete Package
exports.deletePackage = async (req, res) => {
  try {
    const { id } = req.params;
    await Package.findOneAndDelete({ id });
    res.redirect("/admin/packages");
  } catch (err) {
    console.error("Delete package error:", err);
    res.status(500).send("Error deleting package.");
  }
};

// Render Settings Page
exports.renderSettings = async (req, res) => {
  try {
    const settingsRows = await Setting.find({});
    const settings = {};
    settingsRows.forEach(r => settings[r.key] = r.value);

    res.render("admin/settings", {
      title: "System & Contact Settings | Madhav Admin",
      activePage: "settings",
      settings,
      message: req.session.settingsMsg || null
    });
    delete req.session.settingsMsg;
  } catch (err) {
    console.error("Settings error:", err);
    res.status(500).send("Error loading settings.");
  }
};

// Update Settings
exports.updateSettings = async (req, res) => {
  try {
    const keys = [
      "company_name", "phone", "secondary_phone", "whatsapp", "email", "address", "tagline",
      "staff_person_1", "staff_person_2", "doorstep_cancellation_fee",
      "telegram_bot_token", "telegram_chat_id", "telegram_notifications_enabled",
      "whatsapp_provider", "whatsapp_alerts_enabled", "whatsapp_alert_recipients",
      "greenapi_api_url", "greenapi_id_instance", "greenapi_api_token",
      "meta_wa_phone_number_id", "meta_wa_access_token", "meta_wa_template_name"
    ];
    for (const k of keys) {
      if (req.body[k] !== undefined) {
        let rawVal = req.body[k];
        if (Array.isArray(rawVal)) {
          rawVal = rawVal[rawVal.length - 1];
        }
        let val = String(rawVal).trim();
        if ((k === "phone" || k === "secondary_phone") && val) {
          if (!val.startsWith("+91")) {
            val = "+91 " + val.replace(/^\+?91\s*/, "");
          }
        }
        await Setting.findOneAndUpdate(
          { key: k },
          { key: k, value: val },
          { upsert: true, new: true }
        );
      }
    }
    req.session.settingsMsg = "Settings updated successfully!";
    res.redirect("/admin/settings");
  } catch (err) {
    console.error("Update settings error:", err);
    res.status(500).send("Error updating settings.");
  }
};

// Test Telegram Bot Alert
exports.testTelegramAlert = async (req, res) => {
  try {
    const botToken = req.body.telegram_bot_token ? String(req.body.telegram_bot_token).trim() : "";
    const chatId = req.body.telegram_chat_id ? String(req.body.telegram_chat_id).trim() : "";
    const result = await telegramService.sendTestNotification(botToken, chatId);
    if (result.success) {
      req.session.settingsMsg = `Success: Test alert sent to ${result.sentCount || 1} Telegram chat(s)! Check your phone/app.`;
    } else {
      req.session.settingsMsg = "Telegram Test Failed: " + (result.reason || "Check your Bot Token and Chat ID.");
    }
    res.redirect("/admin/settings");
  } catch (err) {
    req.session.settingsMsg = "Error sending Telegram test alert: " + err.message;
    res.redirect("/admin/settings");
  }
};

// Test Dual-Number WhatsApp Alert
exports.testWhatsAppAlert = async (req, res) => {
  try {
    const overrides = {
      provider: req.body.whatsapp_provider || "",
      recipientsRaw: req.body.whatsapp_alert_recipients || "",
      greenApiUrl: req.body.greenapi_api_url || "",
      greenIdInstance: req.body.greenapi_id_instance || "",
      greenApiToken: req.body.greenapi_api_token || "",
      metaPhoneNumberId: req.body.meta_wa_phone_number_id || "",
      metaAccessToken: req.body.meta_wa_access_token || "",
      metaTemplateName: req.body.meta_wa_template_name || ""
    };

    const result = await whatsappService.sendTestNotification(overrides);
    if (result.success) {
      const delivered = result.results
        .filter(r => r.success)
        .map(r => (r.recipient.includes("@") ? r.recipient : "+" + r.recipient))
        .join(", ");
      req.session.settingsMsg = `Success: WhatsApp test sent to ${result.sentCount}/${result.totalCount} numbers (${delivered}).`;
    } else {
      const firstErr = result.results?.find(r => !r.success)?.reason || result.reason || "Check your API credentials.";
      req.session.settingsMsg = "WhatsApp Test Failed: " + firstErr;
    }
    res.redirect("/admin/settings");
  } catch (err) {
    req.session.settingsMsg = "Error sending WhatsApp test alert: " + err.message;
    res.redirect("/admin/settings");
  }
};

// Change Password
exports.changePassword = async (req, res) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    const userId = req.session.adminUser.id;

    if (!new_password || new_password !== confirm_password) {
      req.session.settingsMsg = "Error: New password and confirm password do not match.";
      return res.redirect("/admin/settings");
    }

    const user = await Admin.findById(userId);
    if (!user) {
      req.session.settingsMsg = "Error: User not found.";
      return res.redirect("/admin/settings");
    }

    const isMatch = bcrypt.compareSync(current_password, user.password_hash);
    if (!isMatch) {
      req.session.settingsMsg = "Error: Current password entered is incorrect.";
      return res.redirect("/admin/settings");
    }

    const newHash = bcrypt.hashSync(new_password, 10);
    await Admin.findByIdAndUpdate(userId, { password_hash: newHash });

    req.session.settingsMsg = "Password changed successfully!";
    res.redirect("/admin/settings");
  } catch (err) {
    console.error("Change password error:", err);
    res.status(500).send("Error changing password.");
  }
};
