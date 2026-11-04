const express = require("express");
const router = express.Router();
const pageController = require("../controllers/pageController");

// Public Frontend Page Routes (Option A - 100% Pure Car Rental Multi-Page Architecture)
router.get("/", pageController.renderHome);
router.get("/fleet", pageController.renderFleetPage);
router.get("/services", pageController.renderServicesPage);
router.get("/packages", (req, res) => res.redirect("/services"));
router.get("/rates", pageController.renderRatesPage);
router.get("/about", pageController.renderAboutPage);
router.get("/why-us", (req, res) => res.redirect("/about"));
router.get("/reviews", (req, res) => res.redirect("/about#reviews"));
router.get("/contact", pageController.renderContactPage);

// JSON APIs for Live Interactivity
router.get("/api/fleet", pageController.getFleetApi);
router.get("/api/fleet/:id", pageController.getFleetById);
router.post("/api/estimate-fare", pageController.estimateFareApi);
router.post("/api/inquiry", pageController.submitInquiryApi);

module.exports = router;

