/**
 * Comprehensive India Cities, States, Airports & Tourist Destinations Database
 * Reference: Google Maps Geocoding & Place Autocomplete
 * Madhav Tour & Travels
 */

const INDIA_LOCATIONS = [
  // GUJARAT - Key Hubs, Pilgrimage & Tourism
  { name: "Ahmedabad", state: "Gujarat", type: "city", tag: "Major Hub", lat: 23.0225, lng: 72.5714 },
  { name: "Sardar Vallabhbhai Patel International Airport (AMD)", state: "Ahmedabad, Gujarat", type: "airport", tag: "Airport", lat: 23.0734, lng: 72.6347 },
  { name: "Surat", state: "Gujarat", type: "city", tag: "Major Hub", lat: 21.1702, lng: 72.8311 },
  { name: "Surat Airport (STV)", state: "Surat, Gujarat", type: "airport", tag: "Airport", lat: 21.1141, lng: 72.7419 },
  { name: "Vadodara (Baroda)", state: "Gujarat", type: "city", tag: "Cultural Capital", lat: 22.3072, lng: 73.1812 },
  { name: "Vadodara Airport (BDQ)", state: "Vadodara, Gujarat", type: "airport", tag: "Airport", lat: 22.3361, lng: 73.2263 },
  { name: "Rajkot", state: "Gujarat", type: "city", tag: "Saurashtra Hub", lat: 22.3039, lng: 70.8022 },
  { name: "Rajkot Hirasar International Airport (HSR)", state: "Rajkot, Gujarat", type: "airport", tag: "Airport", lat: 22.3615, lng: 71.0222 },
  { name: "Somnath (Somnath Temple)", state: "Gir Somnath, Gujarat", type: "pilgrimage", tag: "1st Jyotirlinga", lat: 20.8880, lng: 70.4012 },
  { name: "Dwarka (Dwarkadhish Temple)", state: "Devbhumi Dwarka, Gujarat", type: "pilgrimage", tag: "Char Dham", lat: 22.2442, lng: 68.9685 },
  { name: "Statue of Unity (Kevadia / Ekta Nagar)", state: "Narmada, Gujarat", type: "tourist", tag: "Top Attraction", lat: 21.8380, lng: 73.7191 },
  { name: "Sasan Gir (Gir National Park)", state: "Junagadh, Gujarat", type: "tourist", tag: "Asiatic Lion Safari", lat: 21.1340, lng: 70.5700 },
  { name: "Bhavnagar", state: "Gujarat", type: "city", tag: "City", lat: 21.7645, lng: 72.1519 },
  { name: "Jamnagar", state: "Gujarat", type: "city", tag: "Oil City", lat: 22.4707, lng: 70.0577 },
  { name: "Junagadh (Girnar)", state: "Gujarat", type: "tourist", tag: "Girnar Hill & Temples", lat: 21.5222, lng: 70.4579 },
  { name: "Bhuj (Kutch)", state: "Gujarat", type: "tourist", tag: "White Rann Gateway", lat: 23.2420, lng: 69.6669 },
  { name: "White Rann of Kutch (Dhordo / Tent City)", state: "Kutch, Gujarat", type: "tourist", tag: "Rann Utsav", lat: 23.8290, lng: 69.5100 },
  { name: "Gandhidham", state: "Gujarat", type: "city", tag: "Kandla Port Hub", lat: 23.0753, lng: 70.1337 },
  { name: "Porbandar", state: "Gujarat", type: "city", tag: "Birthplace of Gandhiji", lat: 21.6417, lng: 69.6293 },
  { name: "Anand", state: "Gujarat", type: "city", tag: "Milk Capital / Amul", lat: 22.5645, lng: 72.9289 },
  { name: "Nadiad (Santram Mandir)", state: "Gujarat", type: "city", tag: "City", lat: 22.6916, lng: 72.8634 },
  { name: "Gandhinagar (Akshardham)", state: "Gujarat", type: "city", tag: "State Capital", lat: 23.2156, lng: 72.6369 },
  { name: "Navsari", state: "Gujarat", type: "city", tag: "Twin City of Surat", lat: 20.9467, lng: 72.9520 },
  { name: "Vapi", state: "Gujarat", type: "city", tag: "Industrial Hub", lat: 20.3893, lng: 72.9106 },
  { name: "Valsad", state: "Gujarat", type: "city", tag: "Alfonso Mango Hub", lat: 20.5992, lng: 72.9342 },
  { name: "Bharuch", state: "Gujarat", type: "city", tag: "Narmada Gateway", lat: 21.7051, lng: 72.9959 },
  { name: "Ankleshwar", state: "Gujarat", type: "city", tag: "Industrial Hub", lat: 21.6264, lng: 73.0152 },
  { name: "Mehsana (Sun Temple Modhera Circuit)", state: "Gujarat", type: "city", tag: "North Gujarat Hub", lat: 23.5880, lng: 72.3693 },
  { name: "Palanpur", state: "Gujarat", type: "city", tag: "Diamond & Hill Gateway", lat: 24.1724, lng: 72.4346 },
  { name: "Ambaji Temple", state: "Banaskantha, Gujarat", type: "pilgrimage", tag: "51 Shakti Peeth", lat: 24.3330, lng: 72.8500 },
  { name: "Palitana (Shatrunjaya Hills)", state: "Bhavnagar, Gujarat", type: "pilgrimage", tag: "Sacred Jain Tirth", lat: 21.5230, lng: 71.8280 },
  { name: "Pavagadh (Mahakali Temple)", state: "Panchmahal, Gujarat", type: "pilgrimage", tag: "Shakti Peeth & Ropeway", lat: 22.4844, lng: 73.5283 },
  { name: "Dakor (Ranchhodraiji Temple)", state: "Kheda, Gujarat", type: "pilgrimage", tag: "Lord Krishna Tirth", lat: 22.7533, lng: 73.1511 },
  { name: "Patan (Rani Ki Vav)", state: "Gujarat", type: "tourist", tag: "UNESCO World Heritage", lat: 23.8493, lng: 72.1266 },
  { name: "Modhera (Sun Temple)", state: "Gujarat", type: "tourist", tag: "Architectural Marvel", lat: 23.5835, lng: 72.1333 },
  { name: "Mandvi (Kutch Beach)", state: "Kutch, Gujarat", type: "tourist", tag: "Vijay Vilas Palace", lat: 22.8339, lng: 69.3558 },
  { name: "Morbi", state: "Gujarat", type: "city", tag: "Ceramic Capital", lat: 22.8120, lng: 70.8377 },
  { name: "Veraval", state: "Gir Somnath, Gujarat", type: "city", tag: "Coastal Port", lat: 20.9000, lng: 70.3667 },
  { name: "Diu (Island & Beaches)", state: "Daman and Diu", type: "tourist", tag: "Beach Resort", lat: 20.7144, lng: 70.9874 },
  { name: "Daman", state: "Daman and Diu", type: "tourist", tag: "Coastal Getaway", lat: 20.3974, lng: 72.8328 },
  { name: "Silvassa", state: "Dadra and Nagar Haveli", type: "tourist", tag: "Nature Hub", lat: 20.2763, lng: 73.0083 },

  // MAHARASHTRA
  { name: "Mumbai (All Areas / Doorstep)", state: "Maharashtra", type: "city", tag: "Financial Capital", lat: 19.0760, lng: 72.8777 },
  { name: "Chhatrapati Shivaji Maharaj International Airport (BOM T1/T2)", state: "Mumbai, Maharashtra", type: "airport", tag: "International Airport", lat: 19.0896, lng: 72.8656 },
  { name: "Thane", state: "Maharashtra", type: "city", tag: "City of Lakes", lat: 19.2183, lng: 72.9781 },
  { name: "Navi Mumbai (Panvel)", state: "Maharashtra", type: "city", tag: "City", lat: 19.0330, lng: 73.0297 },
  { name: "Pune", state: "Maharashtra", type: "city", tag: "Oxford of the East", lat: 18.5204, lng: 73.8567 },
  { name: "Pune Airport (PNQ)", state: "Pune, Maharashtra", type: "airport", tag: "Airport", lat: 18.5822, lng: 73.9197 },
  { name: "Nashik", state: "Maharashtra", type: "city", tag: "Wine Capital & Kumbh City", lat: 19.9975, lng: 73.7898 },
  { name: "Shirdi (Sai Baba Samadhi Temple)", state: "Ahmednagar, Maharashtra", type: "pilgrimage", tag: "Sacred Pilgrimage", lat: 19.7645, lng: 74.4762 },
  { name: "Trimbakeshwar", state: "Nashik, Maharashtra", type: "pilgrimage", tag: "12 Jyotirlinga", lat: 19.9328, lng: 73.5308 },
  { name: "Shani Shingnapur", state: "Ahmednagar, Maharashtra", type: "pilgrimage", tag: "Lord Shani Temple", lat: 19.4005, lng: 74.8217 },
  { name: "Lonavala & Khandala", state: "Pune, Maharashtra", type: "tourist", tag: "Hill Station", lat: 18.7557, lng: 73.4091 },
  { name: "Mahabaleshwar & Panchgani", state: "Satara, Maharashtra", type: "tourist", tag: "Queen of Hill Stations", lat: 17.9307, lng: 73.6477 },
  { name: "Alibaug", state: "Raigad, Maharashtra", type: "tourist", tag: "Coastal Beach Town", lat: 18.6414, lng: 72.8722 },
  { name: "Chhatrapati Sambhajinagar (Aurangabad)", state: "Maharashtra", type: "tourist", tag: "Ajanta & Ellora Caves", lat: 19.8762, lng: 75.3433 },
  { name: "Nagpur", state: "Maharashtra", type: "city", tag: "Orange City & Zero Mile", lat: 21.1458, lng: 79.0882 },
  { name: "Kolhapur (Mahalakshmi Temple)", state: "Maharashtra", type: "pilgrimage", tag: "Shakti Peeth", lat: 16.7050, lng: 74.2433 },
  { name: "Matheran", state: "Raigad, Maharashtra", type: "tourist", tag: "Eco Hill Station", lat: 18.9866, lng: 73.2675 },
  { name: "Lavasa", state: "Pune, Maharashtra", type: "tourist", tag: "Hill Resort", lat: 18.4093, lng: 73.5073 },

  // RAJASTHAN
  { name: "Jaipur (Pink City)", state: "Rajasthan", type: "city", tag: "Heritage Capital", lat: 26.9124, lng: 75.7873 },
  { name: "Jaipur International Airport (JAI)", state: "Jaipur, Rajasthan", type: "airport", tag: "Airport", lat: 26.8242, lng: 75.8122 },
  { name: "Udaipur (City of Lakes)", state: "Rajasthan", type: "tourist", tag: "Romantic Heritage Hub", lat: 24.5854, lng: 73.7125 },
  { name: "Udaipur Airport (UDR)", state: "Udaipur, Rajasthan", type: "airport", tag: "Airport", lat: 24.6177, lng: 73.8961 },
  { name: "Jodhpur (Sun City & Blue City)", state: "Rajasthan", type: "tourist", tag: "Mehrangarh Fort", lat: 26.2389, lng: 73.0243 },
  { name: "Jaisalmer (Golden City)", state: "Rajasthan", type: "tourist", tag: "Thar Desert & Sam Dunes", lat: 26.9157, lng: 70.9083 },
  { name: "Mount Abu", state: "Sirohi, Rajasthan", type: "tourist", tag: "Only Hill Station of RJ", lat: 24.5926, lng: 72.7156 },
  { name: "Ajmer (Dargah Sharif)", state: "Rajasthan", type: "pilgrimage", tag: "Sufi Shrine", lat: 26.4499, lng: 74.6399 },
  { name: "Pushkar (Brahma Temple & Holy Sarovar)", state: "Ajmer, Rajasthan", type: "pilgrimage", tag: "Sacred Lake", lat: 26.4899, lng: 74.5511 },
  { name: "Khatu Shyam Ji", state: "Sikar, Rajasthan", type: "pilgrimage", tag: "Barbarika Dham", lat: 27.3620, lng: 75.4050 },
  { name: "Salasar Balaji", state: "Churu, Rajasthan", type: "pilgrimage", tag: "Hanuman Ji Mandir", lat: 27.7210, lng: 74.7210 },
  { name: "Nathdwara (Shreenathji Temple)", state: "Rajsamand, Rajasthan", type: "pilgrimage", tag: "Pushtimarg Dham", lat: 24.9333, lng: 73.8167 },
  { name: "Ranthambore (Sawai Madhopur)", state: "Rajasthan", type: "tourist", tag: "Tiger Safari Reserve", lat: 25.9928, lng: 76.3683 },
  { name: "Bikaner", state: "Rajasthan", type: "city", tag: "Junagarh Fort & Sweets", lat: 28.0229, lng: 73.3119 },
  { name: "Chittorgarh", state: "Rajasthan", type: "tourist", tag: "Historic Victory Fort", lat: 24.8887, lng: 74.6269 },
  { name: "Kota", state: "Rajasthan", type: "city", tag: "Chambal Valley & Education", lat: 25.2138, lng: 75.8648 },
  { name: "Kumbhalgarh", state: "Rajsamand, Rajasthan", type: "tourist", tag: "Great Wall of India", lat: 25.1528, lng: 73.5872 },

  // DELHI NCR & NORTH INDIA
  { name: "New Delhi (Delhi NCR)", state: "Delhi", type: "city", tag: "National Capital", lat: 28.6139, lng: 77.2090 },
  { name: "Indira Gandhi International Airport (DEL T1/T2/T3)", state: "New Delhi", type: "airport", tag: "International Gateway", lat: 28.5562, lng: 77.1000 },
  { name: "Gurgaon (Gurugram)", state: "Haryana (NCR)", type: "city", tag: "Cyber City & Corporate Hub", lat: 28.4595, lng: 77.0266 },
  { name: "Noida & Greater Noida", state: "Uttar Pradesh (NCR)", type: "city", tag: "IT & Expressway Hub", lat: 28.5355, lng: 77.3910 },
  { name: "Faridabad", state: "Haryana (NCR)", type: "city", tag: "Industrial City", lat: 28.4089, lng: 77.3178 },
  { name: "Ghaziabad", state: "Uttar Pradesh (NCR)", type: "city", tag: "NCR Hub", lat: 28.6692, lng: 77.4538 },
  { name: "Agra (Taj Mahal & Agra Fort)", state: "Uttar Pradesh", type: "tourist", tag: "Wonder of the World", lat: 27.1767, lng: 78.0081 },
  { name: "Mathura & Vrindavan", state: "Uttar Pradesh", type: "pilgrimage", tag: "Braj Bhoomi", lat: 27.4924, lng: 77.6737 },
  { name: "Haridwar (Har Ki Pauri)", state: "Uttarakhand", type: "pilgrimage", tag: "Holy Ganga Ghats", lat: 29.9457, lng: 78.1642 },
  { name: "Rishikesh (Yoga Capital)", state: "Uttarakhand", type: "tourist", tag: "River Rafting & Ashrams", lat: 30.0869, lng: 78.2676 },
  { name: "Dehradun", state: "Uttarakhand", type: "city", tag: "Doon Valley Capital", lat: 30.3165, lng: 78.0322 },
  { name: "Jolly Grant Airport (DED)", state: "Dehradun, Uttarakhand", type: "airport", tag: "Airport", lat: 30.1897, lng: 78.1803 },
  { name: "Mussoorie", state: "Uttarakhand", type: "tourist", tag: "Queen of the Hills", lat: 30.4598, lng: 78.0644 },
  { name: "Nainital", state: "Uttarakhand", type: "tourist", tag: "Lake City", lat: 29.3919, lng: 79.4542 },
  { name: "Jim Corbett National Park", state: "Ramnagar, Uttarakhand", type: "tourist", tag: "Wildlife Jungle Safari", lat: 29.5300, lng: 78.7747 },
  { name: "Kedarnath (Kedarnath Dham)", state: "Rudraprayag, Uttarakhand", type: "pilgrimage", tag: "Char Dham & Jyotirlinga", lat: 30.7346, lng: 79.0669 },
  { name: "Badrinath (Badrinath Temple)", state: "Chamoli, Uttarakhand", type: "pilgrimage", tag: "Char Dham", lat: 30.7433, lng: 79.4938 },
  { name: "Chandigarh", state: "Punjab & Haryana", type: "city", tag: "City Beautiful", lat: 30.7333, lng: 76.7794 },
  { name: "Amritsar (Golden Temple & Wagah Border)", state: "Punjab", type: "pilgrimage", tag: "Sri Harmandir Sahib", lat: 31.6340, lng: 74.8723 },
  { name: "Shimla", state: "Himachal Pradesh", type: "tourist", tag: "Summer Capital & Mall Road", lat: 31.1048, lng: 77.1734 },
  { name: "Manali & Solang Valley", state: "Himachal Pradesh", type: "tourist", tag: "Snow & Rohtang Pass", lat: 32.2432, lng: 77.1892 },
  { name: "Dharamshala & McLeodGanj", state: "Himachal Pradesh", type: "tourist", tag: "Kangra Valley", lat: 32.2190, lng: 76.3234 },
  { name: "Dalhousie & Khajjiar", state: "Himachal Pradesh", type: "tourist", tag: "Mini Switzerland", lat: 32.5387, lng: 75.9710 },

  // UTTAR PRADESH & BIHAR
  { name: "Lucknow", state: "Uttar Pradesh", type: "city", tag: "City of Nawabs", lat: 26.8467, lng: 80.9462 },
  { name: "Varanasi (Kashi Vishwanath)", state: "Uttar Pradesh", type: "pilgrimage", tag: "Oldest Living City", lat: 25.3176, lng: 82.9739 },
  { name: "Ayodhya (Shri Ram Janmabhoomi Mandir)", state: "Uttar Pradesh", type: "pilgrimage", tag: "Ram Mandir Dham", lat: 26.7922, lng: 82.1998 },
  { name: "Maharishi Valmiki International Airport (AYJ)", state: "Ayodhya, Uttar Pradesh", type: "airport", tag: "Airport", lat: 26.7380, lng: 82.1550 },
  { name: "Prayagraj (Triveni Sangam)", state: "Uttar Pradesh", type: "pilgrimage", tag: "Kumbh Mela Sangam", lat: 25.4358, lng: 81.8463 },
  { name: "Kanpur", state: "Uttar Pradesh", type: "city", tag: "Industrial Hub", lat: 26.4499, lng: 80.3319 },
  { name: "Patna", state: "Bihar", type: "city", tag: "State Capital", lat: 25.5941, lng: 85.1376 },
  { name: "Bodh Gaya (Mahabodhi Temple)", state: "Gaya, Bihar", type: "pilgrimage", tag: "UNESCO Buddhist Holy Site", lat: 24.6961, lng: 84.9913 },

  // MADHYA PRADESH & GOA
  { name: "Indore", state: "Madhya Pradesh", type: "city", tag: "Cleanest City & Food Hub", lat: 22.7196, lng: 75.8577 },
  { name: "Devi Ahilyabai Holkar Airport (IDR)", state: "Indore, Madhya Pradesh", type: "airport", tag: "Airport", lat: 22.7217, lng: 75.8011 },
  { name: "Ujjain (Mahakaleshwar Jyotirlinga)", state: "Madhya Pradesh", type: "pilgrimage", tag: "Bhasma Aarti Dham", lat: 23.1765, lng: 75.7885 },
  { name: "Omkareshwar (Jyotirlinga Temple)", state: "Khandwa, Madhya Pradesh", type: "pilgrimage", tag: "Narmada Island Jyotirlinga", lat: 22.2436, lng: 76.1508 },
  { name: "Bhopal", state: "Madhya Pradesh", type: "city", tag: "City of Lakes", lat: 23.2599, lng: 77.4126 },
  { name: "Gwalior (Gwalior Fort)", state: "Madhya Pradesh", type: "city", tag: "Historic Fort City", lat: 26.2183, lng: 78.1828 },
  { name: "Khajuraho (Temples)", state: "Madhya Pradesh", type: "tourist", tag: "UNESCO Heritage", lat: 24.8318, lng: 79.9199 },
  { name: "Jabalpur (Bhedaghat Dhuandhar)", state: "Madhya Pradesh", type: "city", tag: "Marble Rocks", lat: 23.1815, lng: 79.9864 },
  { name: "Goa (North Goa - Calangute/Baga)", state: "Goa", type: "tourist", tag: "Beach & Nightlife", lat: 15.5439, lng: 73.7553 },
  { name: "Goa (South Goa - Colva/Palolem)", state: "Goa", type: "tourist", tag: "Serene Beaches & Resorts", lat: 15.2267, lng: 73.9167 },
  { name: "Manohar International Airport, MOPA (GOX)", state: "North Goa, Goa", type: "airport", tag: "New International Airport", lat: 15.7289, lng: 73.8647 },
  { name: "Dabolim Airport (GOI)", state: "South Goa, Goa", type: "airport", tag: "Airport", lat: 15.3808, lng: 73.8314 },

  // SOUTH INDIA METROS & PILGRIMAGES
  { name: "Bengaluru (Bangalore)", state: "Karnataka", type: "city", tag: "Silicon Valley of India", lat: 12.9716, lng: 77.5946 },
  { name: "Kempegowda International Airport (BLR T1/T2)", state: "Bengaluru, Karnataka", type: "airport", tag: "International Airport", lat: 13.1986, lng: 77.7066 },
  { name: "Mysuru (Mysore Palace)", state: "Karnataka", type: "tourist", tag: "Heritage City", lat: 12.2958, lng: 76.6394 },
  { name: "Coorg (Madikeri)", state: "Karnataka", type: "tourist", tag: "Scotland of India", lat: 12.4244, lng: 75.7382 },
  { name: "Hyderabad", state: "Telangana", type: "city", tag: "City of Pearls & Biryani", lat: 17.3850, lng: 78.4867 },
  { name: "Rajiv Gandhi International Airport (HYD)", state: "Hyderabad, Telangana", type: "airport", tag: "International Airport", lat: 17.2403, lng: 78.4294 },
  { name: "Tirupati (Sri Venkateswara Balaji Temple)", state: "Andhra Pradesh", type: "pilgrimage", tag: "World Richest Temple", lat: 13.6288, lng: 79.4192 },
  { name: "Chennai", state: "Tamil Nadu", type: "city", tag: "Gateway of South India", lat: 13.0827, lng: 80.2707 },
  { name: "Madurai (Meenakshi Amman Temple)", state: "Tamil Nadu", type: "pilgrimage", tag: "Ancient Temple City", lat: 9.9252, lng: 78.1198 },
  { name: "Rameswaram (Ramanathaswamy Temple)", state: "Tamil Nadu", type: "pilgrimage", tag: "Char Dham & Jyotirlinga", lat: 9.2876, lng: 79.3129 },
  { name: "Kochi (Cochin)", state: "Kerala", type: "city", tag: "Queen of Arabian Sea", lat: 9.9312, lng: 76.2673 },
  { name: "Munnar", state: "Kerala", type: "tourist", tag: "Tea Garden Hill Station", lat: 10.0889, lng: 77.0595 },

  // EAST & ODISHA
  { name: "Kolkata", state: "West Bengal", type: "city", tag: "City of Joy", lat: 22.5726, lng: 88.3639 },
  { name: "Netaji Subhash Chandra Bose Airport (CCU)", state: "Kolkata, West Bengal", type: "airport", tag: "Airport", lat: 22.6547, lng: 88.4467 },
  { name: "Bhubaneswar", state: "Odisha", type: "city", tag: "Temple City", lat: 20.2961, lng: 85.8245 },
  { name: "Puri (Jagannath Temple & Golden Beach)", state: "Odisha", type: "pilgrimage", tag: "Char Dham", lat: 19.8135, lng: 85.8312 },
  { name: "Darjeeling", state: "West Bengal", type: "tourist", tag: "Himalayan Tea Capital", lat: 27.0410, lng: 88.2663 },
  { name: "Gangtok", state: "Sikkim", type: "tourist", tag: "Himalayan Capital", lat: 27.3389, lng: 88.6065 },
  { name: "Guwahati (Kamakhya Temple)", state: "Assam", type: "pilgrimage", tag: "Gateway to North East", lat: 26.1445, lng: 91.7362 }
];

// Predefined Highway Road Distances (Verified Google Maps By-Road Navigation)
const KNOWN_HIGHWAY_ROUTES = {
  "surat-somnath": { distanceKm: 560, tolls: 780 },
  "somnath-surat": { distanceKm: 560, tolls: 780 },
  "surat-veraval": { distanceKm: 555, tolls: 770 },
  "veraval-surat": { distanceKm: 555, tolls: 770 },
  "surat-dwarka": { distanceKm: 660, tolls: 890 },
  "dwarka-surat": { distanceKm: 660, tolls: 890 },
  "surat-rajkot": { distanceKm: 440, tolls: 620 },
  "rajkot-surat": { distanceKm: 440, tolls: 620 },
  "surat-bhavnagar": { distanceKm: 360, tolls: 520 },
  "bhavnagar-surat": { distanceKm: 360, tolls: 520 },
  "surat-junagadh": { distanceKm: 510, tolls: 720 },
  "junagadh-surat": { distanceKm: 510, tolls: 720 },
  "surat-sasan-gir": { distanceKm: 540, tolls: 750 },
  "sasan-gir-surat": { distanceKm: 540, tolls: 750 },
  "surat-diu": { distanceKm: 560, tolls: 780 },
  "diu-surat": { distanceKm: 560, tolls: 780 },
  "surat-jamnagar": { distanceKm: 525, tolls: 740 },
  "jamnagar-surat": { distanceKm: 525, tolls: 740 },
  "surat-porbandar": { distanceKm: 595, tolls: 820 },
  "porbandar-surat": { distanceKm: 595, tolls: 820 },
  "surat-palitana": { distanceKm: 390, tolls: 560 },
  "palitana-surat": { distanceKm: 390, tolls: 560 },
  "surat-bhuj": { distanceKm: 580, tolls: 800 },
  "bhuj-surat": { distanceKm: 580, tolls: 800 },
  "surat-ahmedabad": { distanceKm: 260, tolls: 420 },
  "ahmedabad-surat": { distanceKm: 260, tolls: 420 },
  "surat-mumbai": { distanceKm: 280, tolls: 460 },
  "mumbai-surat": { distanceKm: 280, tolls: 460 },
  "surat-vadodara": { distanceKm: 150, tolls: 240 },
  "vadodara-surat": { distanceKm: 150, tolls: 240 },
  "surat-statue-of-unity": { distanceKm: 155, tolls: 250 },
  "statue-of-unity-surat": { distanceKm: 155, tolls: 250 },
  "surat-shirdi": { distanceKm: 320, tolls: 510 },
  "shirdi-surat": { distanceKm: 320, tolls: 510 },
  "surat-saputara": { distanceKm: 160, tolls: 150 },
  "saputara-surat": { distanceKm: 160, tolls: 150 },
  "surat-nashik": { distanceKm: 240, tolls: 360 },
  "nashik-surat": { distanceKm: 240, tolls: 360 },
  "surat-pune": { distanceKm: 420, tolls: 650 },
  "pune-surat": { distanceKm: 420, tolls: 650 },
  "surat-udaipur": { distanceKm: 500, tolls: 750 },
  "udaipur-surat": { distanceKm: 500, tolls: 750 },
  "surat-jaipur": { distanceKm: 890, tolls: 1250 },
  "jaipur-surat": { distanceKm: 890, tolls: 1250 },
  "surat-mount-abu": { distanceKm: 480, tolls: 680 },
  "mount-abu-surat": { distanceKm: 480, tolls: 680 },
  "surat-daman": { distanceKm: 120, tolls: 180 },
  "daman-surat": { distanceKm: 120, tolls: 180 },
  "surat-vapi": { distanceKm: 115, tolls: 180 },
  "vapi-surat": { distanceKm: 115, tolls: 180 },
  "surat-valsad": { distanceKm: 90, tolls: 140 },
  "valsad-surat": { distanceKm: 90, tolls: 140 },
  "surat-navsari": { distanceKm: 40, tolls: 60 },
  "navsari-surat": { distanceKm: 40, tolls: 60 },
  "surat-airport": { distanceKm: 20, tolls: 0 },
  "ahmedabad-somnath": { distanceKm: 410, tolls: 580 },
  "somnath-ahmedabad": { distanceKm: 410, tolls: 580 },
  "ahmedabad-dwarka": { distanceKm: 440, tolls: 620 },
  "dwarka-ahmedabad": { distanceKm: 440, tolls: 620 },
  "ahmedabad-statue-of-unity": { distanceKm: 200, tolls: 300 },
  "statue-of-unity-ahmedabad": { distanceKm: 200, tolls: 300 },
  "mumbai-somnath": { distanceKm: 840, tolls: 1240 },
  "somnath-mumbai": { distanceKm: 840, tolls: 1240 },
  "mumbai-dwarka": { distanceKm: 940, tolls: 1350 },
  "dwarka-mumbai": { distanceKm: 940, tolls: 1350 },
  "mumbai-bhavnagar": { distanceKm: 640, tolls: 980 },
  "bhavnagar-mumbai": { distanceKm: 640, tolls: 980 },
  "delhi-agra": { distanceKm: 230, tolls: 450 },
  "agra-delhi": { distanceKm: 230, tolls: 450 },
  "delhi-jaipur": { distanceKm: 280, tolls: 520 },
  "jaipur-delhi": { distanceKm: 280, tolls: 520 },
  "airport-transfer": { distanceKm: 45, tolls: 150 }
};

// Match location query string to canonical route key
function getRouteKey(from, to) {
  if (!from || !to) return null;
  const f = from.toLowerCase();
  const t = to.toLowerCase();

  const matchCity = (s) => {
    if (s.includes("somnath") || s.includes("veraval")) return "somnath";
    if (s.includes("dwarka")) return "dwarka";
    if (s.includes("statue") || s.includes("ekta nagar") || s.includes("kevadia")) return "statue-of-unity";
    if (s.includes("ahmedabad") || s.includes("amd")) return "ahmedabad";
    if (s.includes("mumbai") || s.includes("bom")) return "mumbai";
    if (s.includes("vadodara") || s.includes("baroda") || s.includes("bdq")) return "vadodara";
    if (s.includes("surat") || s.includes("stv")) return "surat";
    if (s.includes("shirdi")) return "shirdi";
    if (s.includes("rajkot")) return "rajkot";
    if (s.includes("bhavnagar")) return "bhavnagar";
    if (s.includes("junagadh") || s.includes("girnar")) return "junagadh";
    if (s.includes("sasan") || s.includes("gir")) return "sasan-gir";
    if (s.includes("diu")) return "diu";
    if (s.includes("jamnagar")) return "jamnagar";
    if (s.includes("porbandar")) return "porbandar";
    if (s.includes("palitana")) return "palitana";
    if (s.includes("saputara")) return "saputara";
    if (s.includes("bhuj") || s.includes("kutch")) return "bhuj";
    if (s.includes("udaipur")) return "udaipur";
    if (s.includes("jaipur")) return "jaipur";
    if (s.includes("delhi")) return "delhi";
    if (s.includes("agra")) return "agra";
    if (s.includes("pune")) return "pune";
    if (s.includes("nashik")) return "nashik";
    return null;
  };

  const c1 = matchCity(f);
  const c2 = matchCity(t);
  if (c1 && c2 && c1 !== c2) {
    return `${c1}-${c2}`;
  }
  return null;
}

// Calculate Haversine straight-line distance in kilometers
function calculateHaversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Determine if location is in South Gujarat or Maharashtra (East of Gulf of Khambhat)
function isEastOfGulf(lat, lng) {
  return lat <= 22.1 && lng >= 72.65;
}

// Determine if location is in Saurashtra or Diu (West of Gulf of Khambhat)
function isSaurashtra(lat, lng) {
  return lat <= 22.5 && lng <= 72.3;
}

// Driving road distance in km (Bypasses sea bodies like Gulf of Khambhat via land highways)
function calculateHighwayKm(loc1, loc2) {
  if (!loc1 || !loc2) return 250;

  // 1. Check known highway route matrix first
  const n1 = loc1.name || loc1;
  const n2 = loc2.name || loc2;
  if (typeof n1 === "string" && typeof n2 === "string") {
    const key = getRouteKey(n1, n2);
    if (key && KNOWN_HIGHWAY_ROUTES[key]) {
      return KNOWN_HIGHWAY_ROUTES[key].distanceKm;
    }
  }

  const lat1 = typeof loc1.lat === "number" ? loc1.lat : parseFloat(loc1.lat);
  const lon1 = typeof loc1.lng === "number" ? loc1.lng : parseFloat(loc1.lng || loc1.lon);
  const lat2 = typeof loc2.lat === "number" ? loc2.lat : parseFloat(loc2.lat);
  const lon2 = typeof loc2.lng === "number" ? loc2.lng : parseFloat(loc2.lng || loc2.lon);

  if (isNaN(lat1) || isNaN(lon1) || isNaN(lat2) || isNaN(lon2)) {
    return 250;
  }

  // 2. Check if route crosses the Gulf of Khambhat sea (Ro-Ro ferry water route)
  const crossesGulf = (isEastOfGulf(lat1, lon1) && isSaurashtra(lat2, lon2)) ||
                      (isSaurashtra(lat1, lon1) && isEastOfGulf(lat2, lon2));

  if (crossesGulf) {
    // Land highway bridgehead via Tarapur / Bagodara junction (NH48 / NH47 corridor)
    const wpLat = 22.50;
    const wpLon = 72.65;
    const leg1 = calculateHaversineKm(lat1, lon1, wpLat, wpLon) * 1.25;
    const leg2 = calculateHaversineKm(wpLat, wpLon, lat2, lon2) * 1.25;
    return Math.max(250, Math.round(leg1 + leg2));
  }

  // 3. Standard highway curvature multiplier
  const straightKm = calculateHaversineKm(lat1, lon1, lat2, lon2);
  return Math.max(30, Math.round(straightKm * 1.26));
}

/**
 * Smart Search: Local Pre-cached Hubs + Real-time All-India Geocoding Fallback
 * Returns matches matching query across all Indian states and cities
 */
function searchIndianLocations(query, callback) {
  if (!query || query.trim().length === 0) {
    // Return top popular recommendations
    const popular = INDIA_LOCATIONS.slice(0, 7);
    callback(popular);
    return;
  }

  const clean = query.trim().toLowerCase();
  
  // 1. Instant local search from INDIA_LOCATIONS
  const localMatches = INDIA_LOCATIONS.filter(loc => {
    return (
      loc.name.toLowerCase().includes(clean) ||
      loc.state.toLowerCase().includes(clean) ||
      (loc.tag && loc.tag.toLowerCase().includes(clean))
    );
  }).slice(0, 8);

  // If we have solid local matches or query is very short, return immediately
  if (localMatches.length >= 4 || clean.length < 3) {
    callback(localMatches);
    return;
  }

  // 2. Fallback to OpenStreetMap Indian Geocoder (Free, all 28 states & villages)
  const nominatimUrl = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&limit=5&q=${encodeURIComponent(query)}`;

  fetch(nominatimUrl, { headers: { "Accept-Language": "en" } })
    .then(res => res.json())
    .then(data => {
      const externalMatches = data.map(item => {
        const parts = item.display_name.split(",").map(p => p.trim());
        const primary = parts[0];
        const secondary = parts.slice(1, 3).join(", ");
        return {
          name: primary,
          state: secondary || "India",
          type: "city",
          tag: "Verified Location",
          lat: parseFloat(item.lat),
          lng: parseFloat(item.lon)
        };
      });

      // Merge avoiding duplicate names
      const merged = [...localMatches];
      externalMatches.forEach(ext => {
        if (!merged.some(m => m.name.toLowerCase() === ext.name.toLowerCase())) {
          merged.push(ext);
        }
      });

      callback(merged.slice(0, 8));
    })
    .catch(() => {
      callback(localMatches);
    });
}

// Find location by name in local database
function findLocationByName(name) {
  if (!name) return null;
  const clean = name.trim().toLowerCase();
  return INDIA_LOCATIONS.find(loc => {
    return loc.name.toLowerCase().includes(clean) || clean.includes(loc.name.toLowerCase());
  }) || null;
}

// Attach to window object for frontend scripts
if (typeof window !== "undefined") {
  window.INDIA_LOCATIONS = INDIA_LOCATIONS;
  window.KNOWN_HIGHWAY_ROUTES = KNOWN_HIGHWAY_ROUTES;
  window.getRouteKey = getRouteKey;
  window.calculateHighwayKm = calculateHighwayKm;
  window.searchIndianLocations = searchIndianLocations;
  window.findLocationByName = findLocationByName;
}

// Module export for Node.js
if (typeof module !== "undefined" && module.exports) {
  module.exports = {
    INDIA_LOCATIONS,
    KNOWN_HIGHWAY_ROUTES,
    getRouteKey,
    calculateHighwayKm,
    searchIndianLocations,
    findLocationByName
  };
}
