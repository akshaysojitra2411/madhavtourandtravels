/**
 * Madhav Tour & Travels - Web Application Server
 * Strictly: Node.js + Express.js + CSS + MongoDB (Mongoose) + EJS
 */

// Resolve IPv4 first to prevent ISP IPv6 handshake timeouts on Atlas
const dns = require("dns");
if (dns.setDefaultResultOrder) {
  dns.setDefaultResultOrder("ipv4first");
}

require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const pageRoutes = require("./routes/pageRoutes");
const adminRoutes = require("./routes/adminRoutes");
const { connectDB } = require("./models/db");

// Connect to MongoDB Database
connectDB();

const app = express();
const PORT = process.env.PORT || 3000;

// View engine setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Body parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection middleware for serverless requests
app.use(async (req, res, next) => {
  try {
    await connectDB();
  } catch (err) {
    // Continue with request
  }
  next();
});

// Session Management for Client Admin
app.use(session({
  secret: process.env.SESSION_SECRET || "madhav-tour-travels-secret-2026-key",
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
    sameSite: "lax"
  }
}));

// Serve static assets
app.use(express.static(path.join(__dirname, "public"), {
  maxAge: process.env.NODE_ENV === "production" ? "1d" : 0
}));

// Provide session user to all views
app.use((req, res, next) => {
  res.locals.adminUser = req.session.adminUser || null;
  next();
});

// Admin Panel Routes
app.use("/admin", adminRoutes);

// Public Frontend Page Routes
app.use("/", pageRoutes);

// 404 Handler
app.use((req, res) => {
  res.status(404).render("index", {
    title: "404 - Page Not Found | Madhav Tour & Travels",
    metaDescription: "Page not found.",
    company: {
      name: "Madhav Tour & Travels",
      phone: "+91 76000 30010",
      secondaryPhone: "+91 76000 30050",
      whatsapp: "917600030010",
      phoneRaw: "+917600030010",
      secondaryPhoneRaw: "+917600030050"
    },
    fleet: [],
    packages: [],
    reviews: [],
    routeDistances: {},
    currentPath: req.path
  });
});

// Central Error Handler
app.use((err, req, res, next) => {
  console.error("Internal Server Error:", err);
  res.status(500).json({
    success: false,
    message: "An internal server error occurred."
  });
});

// Start server locally or export for Vercel Serverless
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`\n======================================================`);
    console.log(`  🚗 MADHAV TOUR & TRAVELS SERVER ONLINE`);
    console.log(`  🌐 Public Website:  http://localhost:${PORT}`);
    console.log(`  🔐 Admin Dashboard: http://localhost:${PORT}/admin`);
    console.log(`  🔑 Default Login:   admin / madhav@2026`);
    console.log(`======================================================\n`);
  });
}

module.exports = app;

