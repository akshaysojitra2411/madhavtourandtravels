/**
 * Page Controller (Powered by MongoDB with Mongoose)
 * Madhav Tour & Travels
 */

const { Setting, Car, Package, Inquiry } = require("../models/db");
const mongoose = require("mongoose");
const reviewsData = require("../data/reviewsData");
const fleetData = require("../data/fleetData");
const packagesData = require("../data/packagesData");
const telegramService = require("../services/telegramService");
const whatsappService = require("../services/whatsappService");

// Default fallback company info
const defaultCompany = {
  name: "Madhav Tour & Travels",
  tagline: "Experience the Journey, Enjoy the Destination",
  phone: "+91 76000 30010",
  secondaryPhone: "+91 76000 30050",
  phoneRaw: "+917600030010",
  secondaryPhoneRaw: "+917600030050",
  whatsapp: "917600030010",
  email: "booking@madhavtourtravels.com",
  address: "Madhav Tour & Travels, Ring Road, Surat, Gujarat - 395002",
  workingHours: "24 Hours / 7 Days a Week (365 Days)",
  stats: {
    experienceYears: 16,
    kmsCovered: "1,450,000+",
    happyTravelers: "52,000+",
    verifiedFleet: "180+",
    googleRating: "4.9/5",
    verifiedReviewsCount: "2,400+"
  }
};

// Route distances matrix & Indian Locations helper
const { 
  calculateHighwayKm, 
  findLocationByName, 
  KNOWN_HIGHWAY_ROUTES, 
  getRouteKey 
} = require("../public/js/citiesData");

const routeDistances = {
  ...KNOWN_HIGHWAY_ROUTES,
  "surat-ahmedabad": { from: "Surat", to: "Ahmedabad", distanceKm: 260, tolls: 420 },
  "ahmedabad-surat": { from: "Ahmedabad", to: "Surat", distanceKm: 260, tolls: 420 },
  "surat-mumbai": { from: "Surat", to: "Mumbai", distanceKm: 280, tolls: 460 },
  "mumbai-surat": { from: "Mumbai", to: "Surat", distanceKm: 280, tolls: 460 },
  "surat-vadodara": { from: "Surat", to: "Vadodara", distanceKm: 150, tolls: 240 },
  "vadodara-surat": { from: "Vadodara", to: "Surat", distanceKm: 150, tolls: 240 },
  "surat-statue-of-unity": { from: "Surat", to: "Statue of Unity (Ekta Nagar)", distanceKm: 155, tolls: 250 },
  "statue-of-unity-surat": { from: "Statue of Unity (Ekta Nagar)", to: "Surat", distanceKm: 155, tolls: 250 },
  "surat-somnath": { from: "Surat", to: "Somnath", distanceKm: 560, tolls: 780 },
  "somnath-surat": { from: "Somnath", to: "Surat", distanceKm: 560, tolls: 780 },
  "surat-veraval": { from: "Surat", to: "Veraval", distanceKm: 555, tolls: 770 },
  "veraval-surat": { from: "Veraval", to: "Surat", distanceKm: 555, tolls: 770 },
  "surat-dwarka": { from: "Surat", to: "Dwarka", distanceKm: 660, tolls: 890 },
  "dwarka-surat": { from: "Dwarka", to: "Surat", distanceKm: 660, tolls: 890 },
  "surat-shirdi": { from: "Surat", to: "Shirdi", distanceKm: 320, tolls: 510 },
  "shirdi-surat": { from: "Shirdi", to: "Surat", distanceKm: 320, tolls: 510 },
  "surat-rajkot": { from: "Surat", to: "Rajkot", distanceKm: 440, tolls: 620 },
  "rajkot-surat": { from: "Rajkot", to: "Surat", distanceKm: 440, tolls: 620 },
  "surat-bhavnagar": { from: "Surat", to: "Bhavnagar", distanceKm: 360, tolls: 520 },
  "bhavnagar-surat": { from: "Bhavnagar", to: "Surat", distanceKm: 360, tolls: 520 },
  "surat-junagadh": { from: "Surat", to: "Junagadh", distanceKm: 510, tolls: 720 },
  "junagadh-surat": { from: "Junagadh", to: "Surat", distanceKm: 510, tolls: 720 },
  "surat-sasan-gir": { from: "Surat", to: "Sasan Gir", distanceKm: 540, tolls: 750 },
  "sasan-gir-surat": { from: "Sasan Gir", to: "Surat", distanceKm: 540, tolls: 750 },
  "surat-diu": { from: "Surat", to: "Diu", distanceKm: 560, tolls: 780 },
  "diu-surat": { from: "Diu", to: "Surat", distanceKm: 560, tolls: 780 },
  "surat-jamnagar": { from: "Surat", to: "Jamnagar", distanceKm: 525, tolls: 740 },
  "jamnagar-surat": { from: "Jamnagar", to: "Surat", distanceKm: 525, tolls: 740 },
  "surat-porbandar": { from: "Surat", to: "Porbandar", distanceKm: 595, tolls: 820 },
  "porbandar-surat": { from: "Porbandar", to: "Surat", distanceKm: 595, tolls: 820 },
  "surat-palitana": { from: "Surat", to: "Palitana", distanceKm: 390, tolls: 560 },
  "palitana-surat": { from: "Palitana", to: "Surat", distanceKm: 390, tolls: 560 },
  "surat-bhuj": { from: "Surat", to: "Bhuj", distanceKm: 580, tolls: 800 },
  "bhuj-surat": { from: "Bhuj", to: "Surat", distanceKm: 580, tolls: 800 },
  "surat-saputara": { from: "Surat", to: "Saputara", distanceKm: 160, tolls: 150 },
  "saputara-surat": { from: "Saputara", to: "Surat", distanceKm: 160, tolls: 150 },
  "surat-airport": { from: "Surat (Doorstep)", to: "Surat Airport (STV)", distanceKm: 20, tolls: 0 },
  "delhi-agra": { from: "Delhi / NCR", to: "Agra (Taj Mahal)", distanceKm: 230, tolls: 450 },
  "agra-delhi": { from: "Agra (Taj Mahal)", to: "Delhi / NCR", distanceKm: 230, tolls: 450 },
  "delhi-jaipur": { from: "Delhi / NCR", to: "Jaipur (Pink City)", distanceKm: 280, tolls: 520 },
  "jaipur-delhi": { from: "Jaipur (Pink City)", to: "Delhi / NCR", distanceKm: 280, tolls: 520 },
  "airport-transfer": { from: "Doorstep Pickup", to: "Airport T1/T2/T3", distanceKm: 45, tolls: 150 }
};

async function getLiveCompanyInfo() {
  if (mongoose.connection.readyState !== 1) {
    return defaultCompany;
  }
  try {
    const settingsRows = await Setting.find({});
    const info = { ...defaultCompany };
    settingsRows.forEach(r => {
      if (r.key === "company_name" && r.value) info.name = r.value;
      if (r.key === "phone" && r.value && !r.value.includes("98765")) {
        let val = r.value.trim();
        if (!val.startsWith("+91")) {
          val = "+91 " + val.replace(/^\+?91\s*/, "");
        }
        info.phone = val;
        let digits = val.replace(/\D/g, "");
        if (!digits.startsWith("91") && digits.length === 10) {
          digits = "91" + digits;
        }
        info.phoneRaw = "+" + digits;
      }
      if (r.key === "secondary_phone" && r.value && !r.value.includes("98111")) {
        let val = r.value.trim();
        if (!val.startsWith("+91")) {
          val = "+91 " + val.replace(/^\+?91\s*/, "");
        }
        info.secondaryPhone = val;
        let digits = val.replace(/\D/g, "");
        if (!digits.startsWith("91") && digits.length === 10) {
          digits = "91" + digits;
        }
        info.secondaryPhoneRaw = "+" + digits;
      }
      if (r.key === "whatsapp" && r.value && !r.value.includes("98765")) {
        info.whatsapp = r.value.replace(/\D/g, "");
      }
      if (r.key === "email" && r.value) info.email = r.value;
      if (r.key === "address" && r.value) info.address = r.value;
      if (r.key === "tagline" && r.value) info.tagline = r.value;
    });
    return info;
  } catch (e) {
    return defaultCompany;
  }
}

/**
 * Render Homepage (Dynamically populated from MongoDB)
 */
exports.renderHome = async (req, res) => {
  try {
    const company = await getLiveCompanyInfo();
    let fleetRows = [];
    let packageRows = [];
    try {
      fleetRows = await Car.find({ is_available: true }).sort({ sort_order: 1, name: 1 });
      packageRows = await Package.find({ is_active: true }).sort({ sort_order: 1 });
    } catch (dbErr) {
      fleetRows = fleetData;
      packageRows = packagesData;
    }
    if (!fleetRows || fleetRows.length === 0) fleetRows = fleetData;
    if (!packageRows || packageRows.length === 0) packageRows = packagesData;

    const fleet = fleetRows.map(car => ({
      id: car.id,
      name: car.name,
      category: car.category,
      categoryLabel: car.category_label,
      tag: car.tag,
      highlight: car.highlight,
      perKm: car.per_km,
      localPackage: car.local_package,
      outstationMinKm: car.outstation_min_km,
      driverAllowance: car.driver_allowance,
      capacity: {
        passengers: car.passengers,
        luggage: car.luggage,
        ac: car.ac_type
      },
      features: car.features || [],
      idealFor: car.ideal_for,
      rating: car.rating,
      imageType: car.image_type,
      image: (car.image ? car.image.replace(/\.png$/i, ".jpg") : null) || `/images/cars/${car.image_type ? car.image_type.replace(/^(sedan-|muv-|suv-|tempo-)/, "") : "dzire"}.jpg`
    }));

    const packages = packageRows.map(pkg => ({
      id: pkg.id,
      title: pkg.title,
      category: pkg.category,
      duration: pkg.duration,
      route: pkg.route,
      startingPrice: pkg.starting_price,
      badge: pkg.badge,
      image: pkg.image || `/images/packages/jaipur.jpg`,
      highlights: pkg.highlights || [],
      inclusions: pkg.includes || [],
      idealFor: pkg.route
    }));

    res.render("index", {
      title: "Madhav Tour & Travels | Premium Car Rental & Outstation Taxi Booking",
      metaDescription: "Reliable outstation cab booking, luxury car rentals, airport taxi, and tempo traveller services across Gujarat and India with transparent billing.",
      company,
      fleet,
      packages,
      reviews: reviewsData,
      routeDistances,
      currentPath: "/"
    });
  } catch (err) {
    console.error("Home render error:", err);
    res.status(500).send("Server Error loading home page.");
  }
};

/**
 * Render Dedicated Fleet Page
 */
exports.renderFleetPage = async (req, res) => {
  try {
    const company = await getLiveCompanyInfo();
    const fleetRows = await Car.find({ is_available: true }).sort({ sort_order: 1, name: 1 });

    const fleet = fleetRows.map(car => ({
      id: car.id,
      name: car.name,
      category: car.category,
      categoryLabel: car.category_label,
      tag: car.tag,
      highlight: car.highlight,
      perKm: car.per_km,
      localPackage: car.local_package,
      outstationMinKm: car.outstation_min_km,
      driverAllowance: car.driver_allowance,
      capacity: {
        passengers: car.passengers,
        luggage: car.luggage,
        ac: car.ac_type
      },
      features: car.features || [],
      idealFor: car.ideal_for,
      rating: car.rating,
      imageType: car.image_type,
      image: (car.image ? car.image.replace(/\.png$/i, ".jpg") : null) || `/images/cars/${car.image_type ? car.image_type.replace(/^(sedan-|muv-|suv-|tempo-)/, "") : "dzire"}.jpg`
    }));

    res.render("pages/fleet", {
      title: "Our Luxury Fleet & Rates | Madhav Tour & Travels",
      metaDescription: "Explore our fleet of verified sedans, luxury MUVs, Toyota Innova Crysta, and Tempo Travellers. Transparent per-km rates with zero hidden charges.",
      company,
      fleet,
      currentPath: "/fleet"
    });
  } catch (err) {
    console.error("Fleet page render error:", err);
    res.status(500).send("Server Error loading fleet page.");
  }
};

/**
 * Render Dedicated Car Rental & Cab Services Page (Option A - 100% Pure Car Rental Focus)
 */
exports.renderServicesPage = async (req, res) => {
  try {
    const company = await getLiveCompanyInfo();
    const fleetRows = await Car.find({ is_available: true }).sort({ sort_order: 1, name: 1 });

    const fleet = fleetRows.map(car => ({
      id: car.id,
      name: car.name,
      category: car.category,
      categoryLabel: car.category_label,
      tag: car.tag,
      perKm: car.per_km,
      localPackage: car.local_package,
      outstationMinKm: car.outstation_min_km,
      driverAllowance: car.driver_allowance,
      capacity: {
        passengers: car.passengers,
        luggage: car.luggage,
        ac: car.ac_type
      },
      image: (car.image ? car.image.replace(/\.png$/i, ".jpg") : null) || `/images/cars/${car.image_type ? car.image_type.replace(/^(sedan-|muv-|suv-|tempo-)/, "") : "dzire"}.jpg`
    }));

    const services = [
      {
        id: "one-way",
        title: "One-Way Outstation Taxi (Drop Cab)",
        tagline: "Pay Only One Way — Zero Return Fare Penalty",
        description: "Travel smoothly between cities across Gujarat, Maharashtra, Rajasthan, and North India. Pay exclusively for the distance travelled, with no return kilometer or empty car penalty.",
        badge: "Most Popular",
        icon: "route",
        features: [
          "Fixed upfront per-km pricing with zero hidden surcharges",
          "Doorstep pick-up from home, hotel, or office address",
          "Includes all standard highway toll taxes and state permits",
          "Verified commercial chauffeurs with highway route mastery",
          "Over 2,500+ active intercity routes across India"
        ],
        sampleRoutes: [
          { route: "Surat ➔ Ahmedabad", dist: "~260 km", fare: "From ₹3,480" },
          { route: "Surat ➔ Mumbai", dist: "~280 km", fare: "From ₹3,650" },
          { route: "Surat ➔ Vadodara", dist: "~150 km", fare: "From ₹2,100" },
          { route: "Surat ➔ Statue of Unity", dist: "~155 km", fare: "From ₹2,200" },
          { route: "Surat ➔ Shirdi Saibaba", dist: "~320 km", fare: "From ₹4,100" }
        ]
      },
      {
        id: "round-trip",
        title: "Round-Trip Intercity Car Rental",
        tagline: "Your Private Chauffeur Dedicated For Your Entire Journey",
        description: "The ideal road trip solution for family vacations, business travel, and temple yatras. Your private sanitized vehicle and experienced chauffeur stay with you throughout the multi-day tour.",
        badge: "Best Value",
        icon: "repeat",
        features: [
          "Multi-day car retention with transparent 250 km/day minimum billing",
          "Stop anywhere for photos, meals, sightseeing, or shopping",
          "Sanitized executive sedans (Dzire/Etios) & luxury MUVs (Innova Crysta)",
          "Transparent daily driver allowance with zero hidden hotel/food claims",
          "Custom multi-city itineraries (e.g. Ahmedabad-Somnath-Dwarka-Girnar-Ahmedabad)"
        ],
        sampleRoutes: [
          { route: "Ahmedabad ↔ Somnath & Dwarka Yatra", dist: "3-4 Days", fare: "From ₹11/km" },
          { route: "Ahmedabad ↔ Statue of Unity Circuit", dist: "1-2 Days", fare: "From ₹11/km" },
          { route: "Mumbai ↔ Shirdi & Trimbakeshwar", dist: "2-3 Days", fare: "From ₹12/km" },
          { route: "Delhi ↔ Jaipur & Ranthambore", dist: "3-4 Days", fare: "From ₹11/km" },
          { route: "Jaipur ↔ Udaipur Royal Circuit", dist: "3-5 Days", fare: "From ₹12/km" }
        ]
      },
      {
        id: "airport",
        title: "Airport Transfers & Terminal Pickups",
        tagline: "Flight-Tracked On-Time Airport Cab Guarantee",
        description: "Zero stress terminal transit. We monitor your flight live and ensure your clean air-conditioned cab and chauffeur are waiting at the terminal exit before you land.",
        badge: "Guaranteed Punctual",
        icon: "plane",
        features: [
          "Real-time flight arrival & delay tracking (No extra waiting fee for delayed flights)",
          "Curbside meet-and-greet with chauffeur assistance for luggage",
          "Doorstep service across all neighborhoods and satellite towns",
          "Fixed terminal package rates with tolls and airport parking included",
          "Covers SVPIA Ahmedabad (AMD), Mumbai (BOM T1/T2), Delhi (DEL T1/T2/T3), Surat (STV), Vadodara (BDQ)"
        ],
        sampleRoutes: [
          { route: "Doorstep ➔ Ahmedabad Airport (SVPIA T1/T2)", dist: "Flat Package", fare: "From ₹1,200" },
          { route: "Doorstep ➔ Mumbai International Airport (BOM)", dist: "Flat Package", fare: "From ₹1,500" },
          { route: "Doorstep ➔ New Delhi IGI Airport (DEL T3)", dist: "Flat Package", fare: "From ₹1,400" },
          { route: "Doorstep ➔ Surat Airport (STV)", dist: "Flat Package", fare: "From ₹950" }
        ]
      },
      {
        id: "local-hourly",
        title: "Hourly Local Cab Rental (8h/80km & 12h/120km)",
        tagline: "Dedicated Car & Chauffeur At Your Disposal In The City",
        description: "Need a car for a day of meetings, wedding shopping, family gatherings, or local city sightseeing? Hire a chauffeur-driven cab by the hour with zero parking hassles.",
        badge: "Flexible City Use",
        icon: "clock",
        features: [
          "Standard packages: 8 Hours / 80 Kms or 12 Hours / 120 Kms",
          "Economical per-extra-km and per-extra-hour rates clearly mentioned upfront",
          "No multiple app cab cancellations or surge pricing in peak hours",
          "Chauffeur handles all city traffic, parking queues, and directions",
          "Available across Ahmedabad, Gandhinagar, Surat, Vadodara, Rajkot, Mumbai, Delhi NCR"
        ],
        sampleRoutes: [
          { route: "Economy Sedan (Dzire / Etios) - 8h / 80km", dist: "Local Package", fare: "₹2,000 / day" },
          { route: "Ertiga AC MUV (6+1 Seater) - 8h / 80km", dist: "Local Package", fare: "₹2,600 / day" },
          { route: "Toyota Innova Crysta (Luxury) - 8h / 80km", dist: "Local Package", fare: "₹3,200 / day" },
          { route: "AC Tempo Traveller (13 Seater) - 8h / 80km", dist: "Local Package", fare: "₹4,500 / day" }
        ]
      },
      {
        id: "corporate-wedding",
        title: "Corporate Fleet & Wedding Luxury Hire",
        tagline: "Executive VIP Sedans, Luxury SUVs & Group Movers",
        description: "Premium transportation solutions for corporate MNC delegations, conferences, events, luxury wedding doli cars, and baratis transport.",
        badge: "VIP & Luxury",
        icon: "briefcase",
        features: [
          "Executive fleet: Toyota Fortuner, Innova Crysta, BMW/Audi on prior booking",
          "Group transit: 13, 17, 20 & 26 Seater Luxury AC Tempo Travellers",
          "Uniformed English/Hindi/Gujarati speaking professional chauffeurs",
          "Monthly corporate billing with GST compliant invoicing",
          "Dedicated 24/7 corporate fleet dispatch coordinator"
        ],
        sampleRoutes: [
          { route: "Wedding Doli & Groom Car Hire (Fortuner / Luxury)", dist: "Full Day / Event", fare: "Custom Quote" },
          { route: "MNC Delegation & Airport Shuttle Services", dist: "Daily / Monthly", fare: "Corporate Contract" },
          { route: "Barat & Family Group Tempo Traveller (17/20 Seater)", dist: "Outstation / Local", fare: "From ₹22/km" }
        ]
      }
    ];

    res.render("pages/services", {
      title: "Car Rental & Chauffeur Cab Services | Madhav Tour & Travels",
      metaDescription: "Professional chauffeur-driven car rental services: One-Way outstation drop cabs, round-trip intercity taxi, airport transfers, and hourly city hire across Gujarat and India.",
      company,
      fleet,
      services,
      currentPath: "/services"
    });
  } catch (err) {
    console.error("Services page render error:", err);
    res.status(500).send("Server Error loading services page.");
  }
};

/**
 * Render Dedicated Packages Page (Kept for backwards compatibility)
 */
exports.renderPackagesPage = async (req, res) => {
  try {
    const company = await getLiveCompanyInfo();
    const packageRows = await Package.find({ is_active: true }).sort({ sort_order: 1 });

    const packages = packageRows.map(pkg => ({
      id: pkg.id,
      title: pkg.title,
      category: pkg.category,
      duration: pkg.duration,
      route: pkg.route,
      startingPrice: pkg.starting_price,
      badge: pkg.badge,
      image: pkg.image || `/images/packages/jaipur.jpg`,
      highlights: pkg.highlights || [],
      inclusions: pkg.includes || [],
      idealFor: pkg.route
    }));

    res.render("pages/packages", {
      title: "Holiday & Pilgrimage Tour Packages | Madhav Tour & Travels",
      metaDescription: "Handcrafted tour packages across Gujarat, Rajasthan, and North India. Somnath, Dwarka, Statue of Unity, Udaipur, and Char Dham tours with dedicated chauffeur.",
      company,
      packages,
      currentPath: "/packages"
    });
  } catch (err) {
    console.error("Packages page render error:", err);
    res.status(500).send("Server Error loading packages page.");
  }
};

/**
 * Render Dedicated Tariff & Rates Page
 */
exports.renderRatesPage = async (req, res) => {
  try {
    const company = await getLiveCompanyInfo();
    const fleetRows = await Car.find({ is_available: true }).sort({ sort_order: 1, name: 1 });

    const fleet = fleetRows.map(car => ({
      id: car.id,
      name: car.name,
      category: car.category,
      categoryLabel: car.category_label,
      tag: car.tag,
      perKm: car.per_km,
      localPackage: car.local_package,
      outstationMinKm: car.outstation_min_km,
      driverAllowance: car.driver_allowance,
      capacity: {
        passengers: car.passengers,
        luggage: car.luggage,
        ac: car.ac_type
      },
      image: (car.image ? car.image.replace(/\.png$/i, ".jpg") : null) || `/images/cars/${car.image_type ? car.image_type.replace(/^(sedan-|muv-|suv-|tempo-)/, "") : "dzire"}.jpg`
    }));

    res.render("pages/rates", {
      title: "Transparent Car Rental Tariff & Per-KM Rates | Madhav Tour & Travels",
      metaDescription: "Complete tariff chart for local 8h/80km packages, outstation per-km rates, driver allowances, and toll policies. 100% transparent billing guarantee.",
      company,
      fleet,
      currentPath: "/rates"
    });
  } catch (err) {
    console.error("Rates page render error:", err);
    res.status(500).send("Server Error loading rates page.");
  }
};

/**
 * Render Dedicated About Us Page
 */
exports.renderAboutPage = async (req, res) => {
  try {
    const company = await getLiveCompanyInfo();

    res.render("pages/about", {
      title: "About Madhav Tour & Travels | 16+ Years of Travel Excellence",
      metaDescription: "Learn about Madhav Tour & Travels. 16+ years of verified chauffeur excellence, 1,450,000+ kms covered, and 52,000+ satisfied travelers.",
      company,
      reviews: reviewsData,
      currentPath: "/about"
    });
  } catch (err) {
    console.error("About page render error:", err);
    res.status(500).send("Server Error loading about page.");
  }
};

/**
 * Render Dedicated Contact & Booking Hub Page
 */
exports.renderContactPage = async (req, res) => {
  try {
    const company = await getLiveCompanyInfo();

    res.render("pages/contact", {
      title: "Contact & 24/7 Cab Booking Dispatch | Madhav Tour & Travels",
      metaDescription: "Contact Madhav Tour & Travels 24/7 dispatch office. Instant WhatsApp cab booking, corporate inquiries, and airport transfer reservations.",
      company,
      currentPath: "/contact"
    });
  } catch (err) {
    console.error("Contact page render error:", err);
    res.status(500).send("Server Error loading contact page.");
  }
};

/**
 * Get fleet JSON API
 */
exports.getFleetApi = async (req, res) => {
  try {
    const { category } = req.query;
    const filter = { is_available: true };
    if (category && category !== "all") {
      filter.category = category;
    }
    const fleet = await Car.find(filter).sort({ sort_order: 1 });
    res.json({ success: true, count: fleet.length, data: fleet });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error loading fleet." });
  }
};

/**
 * Get single fleet car by ID
 */
exports.getFleetById = async (req, res) => {
  try {
    const { id } = req.params;
    const car = await Car.findOne({ id });
    if (!car) {
      return res.status(404).json({ success: false, message: "Vehicle not found" });
    }
    res.json({ success: true, data: car });
  } catch (err) {
    res.status(500).json({ success: false, message: "Error fetching car details." });
  }
};

/**
 * Fare Estimator API
 */
exports.estimateFareApi = async (req, res) => {
  try {
    const {
      pickup = "",
      drop = "",
      tripType = "one-way",
      carId = req.body.carType || "maruti-dzire",
      routeKey = "",
      customDistance = 0,
      days = 1,
      hours = 8
    } = req.body;

    const car = (await Car.findOne({ id: carId })) || {
      name: "Sedan Cab",
      category_label: "Sedan",
      per_km: 12,
      local_package: 2000,
      driver_allowance: 350,
      outstation_min_km: 250
    };

    const company = await getLiveCompanyInfo();
    const numDays = Math.max(1, parseInt(days) || 1);
    let distanceKm = 0;
    let tollEstimate = 0;
    let baseFare = 0;
    let driverAllowance = 0;
    let estimatedTotal = 0;
    let breakdown = {};

    if (tripType === "local") {
      const pkgHours = parseInt(hours) || 8;
      baseFare = car.local_package;
      distanceKm = 80;
      driverAllowance = 200;
      estimatedTotal = baseFare + driverAllowance;
      breakdown = {
        packageType: `Local ${pkgHours} Hours / 80 Kms Package`,
        baseFare: `₹${baseFare.toLocaleString("en-IN")}`,
        extraKmRate: `₹${car.per_km}/km after 80 km`,
        driverAllowance: `₹${driverAllowance}`
      };
    } else if (tripType === "airport") {
      distanceKm = 45;
      baseFare = Math.max(1200, Math.round(distanceKm * car.per_km * 1.5));
      tollEstimate = 150;
      estimatedTotal = baseFare + tollEstimate;
      breakdown = {
        packageType: "Airport Transfer (Doorstep Pickup & Terminal Drop)",
        distanceEstimate: `~${distanceKm} km`,
        baseFare: `₹${baseFare.toLocaleString("en-IN")}`,
        tollParking: `₹${tollEstimate} (Estimated Terminal Tolls)`
      };
    } else {
      // 1. First check known highway route key or canonical match from city names
      const autoKey = routeKey || (typeof getRouteKey === "function" ? getRouteKey(pickup, drop) : null);
      if (autoKey && routeDistances[autoKey]) {
        distanceKm = routeDistances[autoKey].distanceKm;
        tollEstimate = routeDistances[autoKey].tolls;
      } else if (customDistance && parseInt(customDistance) > 0) {
        distanceKm = parseInt(customDistance);
        tollEstimate = Math.round(distanceKm * 1.5);
      } else {
        const loc1 = findLocationByName(pickup);
        const loc2 = findLocationByName(drop);
        if (loc1 && loc2) {
          distanceKm = calculateHighwayKm(loc1, loc2);
          tollEstimate = Math.round(distanceKm * 1.45);
        } else {
          distanceKm = 260;
          tollEstimate = 420;
        }
      }

      if (tripType === "round-trip") {
        distanceKm = distanceKm * 2;
        tollEstimate = Math.round(tollEstimate * 1.8);
      }

      const minDailyKm = car.outstation_min_km || 250;
      const billedDistance = Math.max(distanceKm, minDailyKm * numDays);

      baseFare = Math.round(billedDistance * car.per_km);
      driverAllowance = car.driver_allowance * numDays;
      estimatedTotal = baseFare + tollEstimate + driverAllowance;

      breakdown = {
        tripType: tripType === "round-trip" ? `Round Trip (${numDays} Days)` : "One-Way Outstation",
        actualDistance: `${distanceKm} km`,
        billedDistance: `${billedDistance} km (${minDailyKm} km/day min)`,
        ratePerKm: `₹${car.per_km}/km`,
        baseFare: `₹${baseFare.toLocaleString("en-IN")}`,
        tollStateTax: `₹${tollEstimate.toLocaleString("en-IN")} (Estimated)`,
        driverAllowance: `₹${driverAllowance} (${numDays} days @ ₹${car.driver_allowance}/day)`
      };
    }

    const hrs = Math.max(1, Math.floor(distanceKm / 55));
    const mins = Math.round((distanceKm % 55) * 60 / 55);
    const durationText = hrs > 0 ? `~${hrs}h ${mins > 5 ? mins + 'm' : ''}` : `~${mins}m`;

    const waText = encodeURIComponent(
      `Hello Madhav Tour & Travels,\n` +
      `I would like to check availability and book a cab:\n` +
      `🚗 Vehicle: ${car.name} (${car.category_label})\n` +
      `📍 Route: ${pickup || "Ahmedabad"} → ${drop || "Destination"}\n` +
      `🛣️ Trip Type: ${tripType.toUpperCase()}\n` +
      `💰 Estimated Fare: ₹${estimatedTotal.toLocaleString("en-IN")}\n` +
      `Please confirm car availability and provide official quotation.`
    );
    const whatsappUrl = `https://wa.me/${company.whatsapp}?text=${waText}`;

    return res.json({
      success: true,
      car: {
        id: car.id,
        name: car.name,
        category: car.category_label,
        perKm: car.per_km
      },
      tripType,
      distanceKm,
      durationText,
      estimatedTotal,
      formattedTotal: `₹${estimatedTotal.toLocaleString("en-IN")}`,
      breakdown,
      whatsappUrl,
      callToBook: `tel:${company.phoneRaw}`
    });
  } catch (error) {
    console.error("Fare error:", error);
    res.status(500).json({ success: false, message: "Error calculating fare." });
  }
};

/* Save incoming trip booking inquiry directly into MongoDB */
exports.submitInquiryApi = async (req, res) => {
  try {
    const { name, phone, email, pickup, drop, travelDate, travelTime, carType, tripType, message, estimatedFare } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Please provide your Full Name and a valid 10-digit Phone Number."
      });
    }

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit mobile number so our team can reach you."
      });
    }

    const inquiryRef = "MTT-" + Math.floor(100000 + Math.random() * 900000);
    const finalDate = travelDate ? (travelTime ? `${travelDate} at ${travelTime}` : travelDate) : "Immediate";
    const fareNumber = Number(estimatedFare) || 0;
    const inquiryPayload = {
      reference: inquiryRef,
      name: name.trim(),
      phone: cleanPhone,
      email: email ? email.trim() : "",
      pickup: pickup ? pickup.trim() : "Not specified",
      drop_location: drop ? drop.trim() : "Not specified",
      travel_date: finalDate,
      car_type: carType || "Any Available",
      trip_type: tripType || "Outstation",
      estimated_fare: fareNumber,
      message: message ? message.trim() : (fareNumber > 0 ? `Estimated Fare: ₹${fareNumber.toLocaleString("en-IN")}` : ""),
      status: "Pending",
      status_person1: "Pending",
      status_person2: "Pending"
    };

    // Save into MongoDB when database connection is active
    let inquiry = inquiryPayload;
    if (mongoose.connection.readyState === 1) {
      inquiry = await Inquiry.create(inquiryPayload);
    }

    // Dispatch instant notifications to Telegram and both WhatsApp numbers before responding
    const notificationData = {
      reference: inquiryRef,
      name: name.trim(),
      phone: cleanPhone,
      pickup: pickup ? pickup.trim() : "Not specified",
      drop: drop ? drop.trim() : "Not specified",
      travelDate: finalDate,
      carType: carType || "Any Available",
      tripType: tripType || "Outstation",
      estimatedFare: fareNumber,
      message: message ? message.trim() : ""
    };

    await Promise.allSettled([
      telegramService.sendInquiryNotification(notificationData).catch(err => {
        console.warn("[Telegram Notification Warning]", err.message);
      }),
      whatsappService.sendInquiryNotification(notificationData).catch(err => {
        console.warn("[WhatsApp Notification Warning]", err.message);
      })
    ]);

    const company = await getLiveCompanyInfo();
    const waText = encodeURIComponent(
      `*New Booking Inquiry [${inquiryRef}]*\n` +
      `👤 Name: ${name.trim()}\n` +
      `📞 Phone: ${cleanPhone}\n` +
      `📍 Route: ${pickup || "Not specified"} to ${drop || "Not specified"}\n` +
      `📅 Travel Date: ${finalDate}\n` +
      `🚗 Vehicle: ${carType || "Any Available"}\n` +
      `🛣️ Trip: ${tripType || "Outstation"}\n` +
      (fareNumber > 0 ? `💰 Estimated Fare: ₹${fareNumber.toLocaleString('en-IN')}\n` : "") +
      (message ? `📝 Notes: ${message.trim()}\n` : "") +
      `Please confirm car dispatch.`
    );
    const whatsappUrl = `https://wa.me/${company.whatsapp}?text=${waText}`;

    return res.json({
      success: true,
      reference: inquiryRef,
      inquiry,
      message: `Booking inquiry [${inquiryRef}] submitted successfully! Our dispatch manager will contact you within 5 minutes.`,
      whatsappUrl
    });
  } catch (error) {
    console.error("Inquiry error:", error);
    res.status(500).json({ success: false, message: "Server error handling inquiry." });
  }
};
