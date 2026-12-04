const express = require("express");
const router = express.Router();
const path = require("path");
const fs = require("fs");
const multer = require("multer");
const adminController = require("../controllers/adminController");
const { requireAdmin } = require("../middleware/authMiddleware");

// Ensure vehicle uploads directory exists safely
const carUploadDir = path.join(__dirname, "../public/images/cars");
let carStorage;

try {
  if (!fs.existsSync(carUploadDir)) {
    fs.mkdirSync(carUploadDir, { recursive: true });
  }
  carStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, carUploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      const rawName = (req.body.id || req.body.name || "vehicle").toLowerCase();
      const cleanSlug = rawName.replace(/[^a-z0-9]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
      cb(null, `${cleanSlug || "car"}-${Date.now()}${ext}`);
    }
  });
} catch (e) {
  // Read-only filesystem fallback for Vercel serverless
  const tmpDir = "/tmp";
  carStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, tmpDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      cb(null, `car-${Date.now()}${ext}`);
    }
  });
}

// Multer file upload instance with 5MB size limit
const uploadCar = multer({
  storage: carStorage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|svg/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext || mime) {
      return cb(null, true);
    }
    cb(new Error("Only image files are allowed."));
  }
});

// Authentication Routes (Unprotected)
router.get("/login", adminController.renderLogin);
router.post("/login", adminController.handleLogin);
router.get("/logout", adminController.handleLogout);

// Protected Admin Routes
router.use(requireAdmin);

// Dashboard
router.get("/", (req, res) => res.redirect("/admin/dashboard"));
router.get("/dashboard", adminController.renderDashboard);

// Inquiries / Bookings Management
router.get("/inquiries", adminController.renderInquiries);
router.post("/inquiries/:id/status", adminController.updateInquiryStatus);
router.post("/inquiries/:id/assign", adminController.updateInquiryAssignee);
router.post("/inquiries/:id/cancellation-charge", adminController.updateCancellationCharge);
router.post("/inquiries/delete-all", adminController.deleteAllInquiries);
router.post("/inquiries/:id/delete", adminController.deleteInquiry);
router.get("/api/notifications/poll", adminController.pollNotifications);

// Fleet CRUD Management with photo upload support
router.get("/fleet", adminController.renderFleet);
router.post("/fleet/new", uploadCar.single("car_image"), adminController.createCar);
router.post("/fleet/:id/edit", uploadCar.single("car_image"), adminController.updateCar);
router.post("/fleet/:id/delete", adminController.deleteCar);

// Tour Packages CRUD Management
router.get("/packages", adminController.renderPackages);
router.post("/packages/new", adminController.createPackage);
router.post("/packages/:id/edit", adminController.updatePackage);
router.post("/packages/:id/delete", adminController.deletePackage);

// System Settings & Password
router.get("/settings", adminController.renderSettings);
router.post("/settings", adminController.updateSettings);
router.post("/settings/test-telegram", adminController.testTelegramAlert);
router.post("/settings/test-whatsapp", adminController.testWhatsAppAlert);
router.post("/change-password", adminController.changePassword);

module.exports = router;

