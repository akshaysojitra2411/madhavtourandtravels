# 🚗 Madhav Tour & Travels — Car Rental & Outstation Cab Web Application

A modern, high-converting, chauffeur-driven **Car Rental & Outstation Cab Booking** web platform built exclusively with **Node.js, Express.js, Standard CSS, and MongoDB (Mongoose)**.

---

## 🌟 Key Features

- **🗺️ Google Maps-Inspired Location Autocomplete:**
  - Real-time search across all 28 Indian States, Union Territories, Major Hubs, Airports, and Pilgrimage destinations (Somnath, Dwarka, Statue of Unity, Shirdi, Ujjain, Kashi, etc.).
  - Automatic Geocoding fallback for small towns and villages across India with zero latency.
  - Interactive **Location Swap Button (⇅)** with smooth 180° rotation and instant recalculation.

- **🎫 Live Highway Fare Estimator & Boarding Pass Preview:**
  - Highway curvature distance calculator using Haversine algorithm with calibrated Indian highway factor.
  - Live driving time estimation (e.g. `~262 km highway • ~4h 46m drive`).
  - Transparent cost breakdown (Base Fare, State Entry & Fastag Tolls, Commercial Driver Allowance).
  - 1-Click WhatsApp Booking with pre-filled message, vehicle, and exact quotation.

- **🚘 100% Pure Car Rental & Chauffeur Services:**
  - **One-Way Drop Taxi:** Pay only for one way with zero empty return kilometer charges.
  - **Round-Trip Outstation:** Multi-day family & business road trips with transparent 250 km/day minimum billing.
  - **Airport Transfers:** Live flight-tracked terminal pickups with zero waiting charges for delays.
  - **Hourly Local Rental:** 8h/80km & 12h/120km dedicated chauffeur packages for city meetings & weddings.

- **🚙 Pristine Fleet Collection:**
  - **Economy Sedan:** New 2024/2025 Maruti Suzuki Dzire (Full HD), Toyota Etios (₹11 - ₹12/km)
  - **Executive Sedan:** Maruti Suzuki Ciaz, Honda City (₹13.5 - ₹15/km)
  - **Family MUV:** Maruti Suzuki Ertiga Hybrid (₹14/km)
  - **Luxury MUV:** Toyota Innova Crysta (₹18/km)
  - **VIP Luxury SUV:** Toyota Fortuner 4x4 (₹35/km)
  - **Group Coaches:** Force Tempo Traveller 12/17/26 Seater & Force Urbania (₹26 - ₹38/km)

- **🔐 Full-Featured Admin Management Dashboard (`/admin`):**
  - **Booking Inquiries:** Real-time customer lead management with 1-click WhatsApp reply, phone dispatch, and status updates.
  - **Fleet Manager:** Add, edit, or remove vehicles, update per-km rates, and toggle availability.
  - **Tariff & Settings:** Manage company contact numbers, official addresses, and security passwords.

---

## 🛠️ Technology Stack

- **Backend:** Node.js & Express.js (MVC Pattern)
- **Database:** MongoDB with Mongoose ODM
- **Styling:** 100% Pure Standard CSS3 (Custom CSS Variables, Flexbox, Grid, Zero Tailwind/Bootstrap bloat)
- **Templates:** EJS (Modular layouts & partials)
- **Authentication:** `express-session` with encrypted `bcryptjs` password hashing

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18+)
- MongoDB running locally on `mongodb://127.0.0.1:27017`

### 2. Installation
```bash
# Clone the repository
git clone https://github.com/Nirmal-Solanki8/madhav-tour-and-travels.git

# Navigate into project directory
cd madhav-tour-and-travels

# Install dependencies
npm install

# Start the application
npm start
```

### 3. Access URLs
- **Public Portal:** [http://localhost:3000](http://localhost:3000)
- **Admin Dashboard:** [http://localhost:3000/admin](http://localhost:3000/admin)
  - **Default Username:** `admin`
  - **Default Password:** `madhav@2026`

---

## 📄 License
ISC License &copy; Madhav Tour & Travels.
