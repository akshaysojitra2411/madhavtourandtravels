/**
 * Tour Packages Architecture for Madhav Tour & Travels
 * Real destination imagery and full inclusions
 */

const packages = [
  {
    id: "same-day-agra",
    title: "Same Day Taj Mahal & Agra Fort Tour",
    category: "Heritage Circuit",
    duration: "1 Day (12-14 Hours)",
    route: "Delhi → Yamuna Expressway → Agra → Delhi",
    startingPrice: 4200,
    badge: "Bestseller",
    image: "/images/packages/agra.jpg",
    highlights: [
      "Taj Mahal Sunrise / Day Visit",
      "Agra Fort UNESCO World Heritage Site",
      "Yamuna Expressway fast transit",
      "Doorstep Pickup & Drop"
    ],
    inclusions: [
      "AC Chauffeur Driven Taxi with Fuel",
      "All Highway Tolls, State Taxes & Parking",
      "Professional Driver Allowance"
    ],
    idealFor: "Couples, Tourists on tight schedules, Same-day business trips"
  },
  {
    id: "golden-triangle",
    title: "Classic Golden Triangle Circuit",
    category: "Heritage & Culture",
    duration: "4 Days / 3 Nights",
    route: "Delhi → Agra → Fatehpur Sikri → Jaipur → Delhi",
    startingPrice: 14500,
    badge: "Most Popular",
    image: "/images/packages/jaipur.jpg",
    highlights: [
      "Delhi: India Gate & Qutub Minar",
      "Agra: Taj Mahal & red sandstone Agra Fort",
      "Fatehpur Sikri: Buland Darwaza",
      "Jaipur: Amber Fort, Hawa Mahal & City Palace"
    ],
    inclusions: [
      "Dedicated Vehicle for entire 4 Days itinerary",
      "All Interstate Taxes (Haryana, UP, Rajasthan)",
      "Daily Driver Day & Night Allowances",
      "Fuel charges and toll fees covered"
    ],
    idealFor: "First-time visitors to India, Family cultural vacations"
  },
  {
    id: "delhi-jaipur-round",
    title: "Jaipur Pink City Royal Getaway",
    category: "Weekend Getaway",
    duration: "2 Days / 1 Night",
    route: "Delhi → Delhi-Mumbai Expressway → Jaipur",
    startingPrice: 7800,
    badge: "Express Highway",
    image: "/images/packages/jaipur.jpg",
    highlights: [
      "Travel via new Delhi-Mumbai Expressway",
      "Amber Fort & Nahargarh sunset view",
      "Chokhi Dhani traditional cultural evening",
      "Full local Jaipur sightseeing"
    ],
    inclusions: [
      "Round Trip AC Taxi with dedicated driver",
      "Expressway tolls & state permits",
      "Doorstep pickup anywhere in Delhi NCR"
    ],
    idealFor: "Weekend travelers, Photography enthusiasts"
  },
  {
    id: "himachal-shimla-manali",
    title: "Himachal Mountain Escape (Shimla & Manali)",
    category: "Hill Station Escapes",
    duration: "6 Days / 5 Nights",
    route: "Delhi → Shimla → Kullu → Manali → Solang Valley → Delhi",
    startingPrice: 22500,
    badge: "Hill Specialist",
    image: "/images/packages/manali.jpg",
    highlights: [
      "Mall Road & Kufri in Shimla",
      "River Rafting & Shawl factories in Kullu",
      "Solang Valley & Atal Tunnel snow gateway",
      "Hadimba Temple & Old Manali cafes"
    ],
    inclusions: [
      "Specialist Hill Chauffeur (10+ yrs mountain experience)",
      "Green Cess, Himachal State Permit, Tolls & Parking",
      "Chauffeur night lodging & daily allowance"
    ],
    idealFor: "Honeymooners, Families seeking snow and mountains"
  },
  {
    id: "haridwar-rishikesh-spiritual",
    title: "Haridwar & Rishikesh Divine Yatra",
    category: "Spiritual Pilgrimage",
    duration: "3 Days / 2 Nights",
    route: "Delhi → Meerut Expressway → Haridwar → Rishikesh → Delhi",
    startingPrice: 9500,
    badge: "Spiritual Peace",
    image: "/images/packages/dwarka.jpg",
    highlights: [
      "Evening Ganga Aarti at Har Ki Pauri",
      "Mansa Devi & Chandi Devi ropeway temples",
      "Ram Jhula, Laxman Jhula & Beatles Ashram",
      "River rafting and beach camping option"
    ],
    inclusions: [
      "Doorstep pickup anywhere in Delhi NCR",
      "Uttarakhand commercial permit & toll fees",
      "Chauffeur assistance for senior citizen comfort"
    ],
    idealFor: "Senior citizens, Family pilgrimage, Yoga seekers"
  },
  {
    id: "char-dham-tempo",
    title: "Char Dham Yatra by Luxury Tempo Traveller",
    category: "Extended Pilgrimage",
    duration: "10 Days / 9 Nights",
    route: "Delhi → Haridwar → Yamunotri → Gangotri → Kedarnath → Badrinath → Delhi",
    startingPrice: 84000,
    badge: "All-Inclusive Group",
    image: "/images/packages/chardham.jpg",
    highlights: [
      "Complete sacred quad circuit covering Yamunotri, Gangotri, Kedarnath & Badrinath",
      "Pushback reclining seats for mountain comfort",
      "2 Verified commercial hill chauffeurs for safety rotation",
      "All state permits, tolls & parking covered"
    ],
    inclusions: [
      "All state tourist permits, hill green cess, parking",
      "Both driver allowances, night charges & fuel",
      "Luggage tarpaulin weather protection",
      "24x7 control room GPS monitoring"
    ],
    idealFor: "Extended family groups, Devotees, Community yatras"
  }
];

module.exports = packages;
