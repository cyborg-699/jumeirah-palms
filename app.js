/* =========================================================
   Jumeirah Palms & Resort — front-end application (vanilla JS)
   Single-page site with hash routing:  #/  #/accommodations  #/booking ...
   No build step. Data is stored in Firebase, with localStorage as the offline fallback.
   ========================================================= */
(function () {
  "use strict";

  /* ---------------------------------------------------------
     1. CONFIGURATION  (edit these as management confirms things)
     --------------------------------------------------------- */
  var SITE = {
    name: "Jumeirah Palms & Resort",
    domain: "jumeirahpalms.co.ke",
    phone: "+254 713 299 299",
    phoneHref: "tel:+254713299299",
    whatsappNumber: "254713299299",
    email: "jumeirahpalmsreservation@gmail.com",
    address: "Mount Kenya Road, near Reef Hotel, 00100 Nyali, Mombasa, Kenya",
    defaultTitle: "Jumeirah Palms & Resort | Coastal Luxury in Nyali, Mombasa",
    defaultDescription: "Discover Jumeirah Palms & Resort in Nyali, Mombasa. Explore coastal serviced accommodation, elegant apartment spaces and the beauty of Kenya's Indian Ocean coastline."
  };

  var MAPS = {
    apiKey: "", // not needed: the map uses a Google Maps embed
    verifiedCoordinates: { lat: -4.030114, lng: 39.719318 }, // e.g. { lat: -4.0, lng: 39.7 } once management verifies the exact pin
    placeId: "",
    propertyQuery: "Jumeirah Palms Resort, Mount Kenya Road, Nyali, Mombasa, Kenya",
    defaultZoom: 16.5,
    landmarks: [
      { id: "nyali-beach", name: "Nyali Beach", query: "Nyali Beach, Mombasa, Kenya" },
      { id: "reef-hotel", name: "Reef Hotel", query: "Reef Hotel, Nyali, Mombasa, Kenya" },
      { id: "city-mall", name: "City Mall", query: "City Mall Nyali, Mombasa, Kenya" },
      { id: "nyali-centre", name: "Nyali Centre", query: "Nyali Centre, Mombasa, Kenya" },
      { id: "haller-park", name: "Haller Park", query: "Haller Park, Bamburi, Mombasa, Kenya" },
      { id: "mamba-village", name: "Mamba Village", query: "Mamba Village Centre, Nyali, Mombasa, Kenya" },
      { id: "moi-airport", name: "Moi International Airport", query: "Moi International Airport, Mombasa, Kenya" }
    ]
  };

  var USD_TO_KES = 129; // approximate exchange rate, editable

  var SEASON_CFG = {
    lowMonths: [1, 2, 3, 5, 9, 10],
    midMonths: [4, 6, 7, 8, 11],
    easterWindows: [
      { start: "2027-03-24", end: "2027-03-30" }, // Easter dates
      { start: "2028-04-12", end: "2028-04-18" }
    ],
    festiveWindows: [
      { start: "2026-12-15", end: "2027-01-05" }, // festive season
      { start: "2027-12-15", end: "2028-01-05" }
    ]
  };

  var ADD_ONS = {
    airportTransfer: { label: "Airport transfer", price: 4500, perNight: false, note: "Per booking, subject to arrangement" },
    breakfast: { label: "Breakfast", price: 1800, perNight: true, note: "Per room, per night" },
    lateCheckout: { label: "Late checkout", price: 3000, perNight: false, note: "Per booking, subject to availability" }
  };

  var DIRECT_RATE = 11500;
  var LONG_STAY = [
    { minNights: 28, percent: 20, label: "Monthly stay discount (20%)" },
    { minNights: 14, percent: 12, label: "Extended stay discount (12%)" },
    { minNights: 7, percent: 7, label: "Weekly stay discount (7%)" }
  ];
  var MAX_ROOMS = 4, MAX_ADULTS = 8, MAX_CHILDREN = 6;


  var SEASON_LABELS = { low: "Low season", mid: "Mid season", easter: "Easter", festive: "December festive" };
  var SEASON_CAL = [
    { season: "low", label: "Low season", period: "January to March, May, September to October" },
    { season: "mid", label: "Mid season", period: "April, June to August, November" },
    { season: "easter", label: "Easter", period: "Configurable Easter holiday dates" },
    { season: "festive", label: "December festive", period: "Configurable December holiday dates" }
  ];

  /* ---------------------------------------------------------
     2. IMAGES — property photography.
        Managers and the owner can replace any of these from the
        staff portal (Photos tab). Built-in defaults live here.
     --------------------------------------------------------- */
  function bs(id, k) { return "https://cf.bstatic.com/xdata/images/hotel/max1024x768/" + id + ".jpg?k=" + k + "&o="; }
  function ta(p) { return "https://dynamic-media-cdn.tripadvisor.com/media/photo-o/" + p + "/caption.jpg?w=1400&h=-1&s=1"; }
  function ab(p) { return "https://a0.muscache.com/im/pictures/hosting/" + p + ".jpeg?im_w=1200"; }
  var AB = "Hosting-U3RheVN1cHBseUxpc3Rpbmc6MTM0OTk1MjA2OTM4NzE2MzczMA==/original/";
  var IMG_SRC = {
    b633438387: bs(633438387, "50c030a6fd531aaa862492c40c7564a8d03e7aa0959ae36b03214a0b54584514"),
    b630469837: bs(630469837, "e49085139d3143029ccb15c5981ff3cb02cb2913003afb95398a45b5d7dd8d4f"),
    b629050840: bs(629050840, "69cf993965a5413838bc33315f35c4530872740fb5cad4813ca077b0edd5cd25"),
    b629050267: bs(629050267, "f4e3e91fe81a955c33aff8951ed8abc6fa4a852f722d3e7c86026a048d534415"),
    b629050308: bs(629050308, "dc2a2db2578bbca1659e5f1216871c5330a72511f2259ebe7b90c030f64451aa"),
    b629050187: bs(629050187, "2a9d4d0899028bd946f1f14b8f42484dda765a773344d1288ed2d305f49ab4d8"),
    b629050278: bs(629050278, "8ba872fc185093c02f2878e8f38a78c66df73bf24ffaefd8531eb4a278e2c4c0"),
    b630470587: bs(630470587, "2e85a98f1b1ff666d51b97d1c0d2725b2499ac0a8ddac56cc8938b650c725dd0"),
    b630470440: bs(630470440, "66ecf6da7b61c7bc2b6652f69519f07f8bc5a77ae17d6624be65a5f88bffd8e6"),
    b630469606: bs(630469606, "54478fd906d0ad0c8df8c00a5e4c16c2af60a437378e56538e03e923b3bc7361"),
    b630469195: bs(630469195, "644ba3ef7045e40d5bc3a83b1f3f365d8ecf0932e0e461a22eff1bcc9651b16b"),
    b629050277: bs(629050277, "754e0443f71b90581b625c46fdfdd76ede640096de7fb470d6064468a4847db4"),
    b629050200: bs(629050200, "c887a2dc79bb98dd9b1544236d219ccb122cbc3eca10ef701c2f9b4066bf4b78"),
    b629050284: bs(629050284, "8a2a12857588e0c0fbb37e7a96a96a1c8f43f6c6abec6d6ea77b5614959027bd"),
    b629050298: bs(629050298, "af1feec8d3644575c6a1f5dd524dc4a99fd83df1f3653133408bb174b08083bf"),
    b629050303: bs(629050303, "83eb36a5615c0d88c49657da9fe2cb52a82b433486fb323d18e7eb212c200362"),
    b629050300: bs(629050300, "94d829b114034629679c9fdf50ddcd30dc3704cd8365b61809d01c0d8a495726"),
    b629050368: bs(629050368, "497fd7f019206295a9d64568c28177280bff528340882257ce539dd95d417672"),
    b629050384: bs(629050384, "e54d5c258ed15b1fbd6c88fc5280a84da74085f5d95a6b22d418ba1af0eb49c7"),
    b629050848: bs(629050848, "538099eed388b8e0a1c4a303f3406f4321342aba36adaca8f4a7011d0b616da2"),
    b633438022: bs(633438022, "e384d53a7b87be8a4b7096b38c444a4c9d6c78ec5bf1bc6ed2465885797f616d"),
    b633438023: bs(633438023, "b4b5f90f8700d0113e9ab7de0ca4bbf39e7cc67b436eb75587559fba9a0ff935"),
    b633438015: bs(633438015, "97564211f707b2279a29779b3b509e4d0c9e8084a193fa73557a55073e81afaa"),
    b633438010: bs(633438010, "3837f51aa6482c118a6ae604eaadcea2edd5fcd092bb649f31c56e371b404e8d"),
    b633438334: bs(633438334, "f9d4dec1d35614cd63bd9ab9f9dec2ffd4b203866b3c0420564b9558f6590548"),
    b633438009: bs(633438009, "1122c88011605c0d057265c4b540075d9239fba67e95d35a074ab293a66fb486"),
    b633438208: bs(633438208, "fe89f281ef92b40fef77b46a32fbf2f458e7c1875a92a33815f41ca25637e77c"),
    b623768912: bs(623768912, "eedca7d3434a8415864012db2ab246a1d650c072c75f575e5de67ed6706bf23d"),
    b716964626: bs(716964626, "bb592e3fb809350b15f3818fb08e6ad47de3ff4703187c01d6fc018c385ba841"),
    b716966088: bs(716966088, "f6479b62f9c82cc12e82cd2efc559fa91a4d0449b3b206d709a601c4b1690c0a"),
    t21: ta("34/c7/ad/21"), t20: ta("34/c7/ad/20"), t22: ta("34/c7/ad/22"), t23: ta("34/c7/ad/23"),
    t1f: ta("34/c7/ad/1f"), t1c: ta("34/c7/ad/1c"), t1b: ta("2e/92/77/1b"), t2e1f: ta("2e/92/77/1f"),
    t2e20: ta("2e/92/77/20"), t2e21: ta("2e/92/77/21"), t2e1e: ta("2e/92/77/1e"), t2e24: ta("2e/92/77/24"),
    t2e18: ta("2e/92/77/18"), t2e1c: ta("2e/92/77/1c"), t46: ta("30/50/33/46"), t48: ta("30/50/33/48"),
    aHero: ab(AB + "ebfb5298-45b1-47a8-b601-42c48f2c7d93"), aLiving: ab(AB + "c3e3a001-a823-4cc2-8bab-ad3779b85dfb"),
    aView: ab(AB + "2a0b3d6d-5640-48da-ad86-7d42697fee57"), aKitchen: ab(AB + "3f3733d3-6214-4fb6-970e-fab8509b9dc4"),
    aBalcony: ab(AB + "4ea98303-6447-4348-bfc3-3e1d51d60dd0"), aBed1: ab(AB + "5cc0023f-3365-4e63-82b9-41b7045c3542"),
    aBed2: ab("Hosting-1349952069387163730/original/98c3b2e1-e736-4e3c-a279-5f62870e98f6"), aBed3: ab(AB + "deb7d984-9f45-4ac8-8889-4a67e3cecba3")
  };

  // Named photo slots used across the pages. Each can be replaced from the Photos tab.
  var PHOTO_SLOTS = [
    ["hero-property", "Home page, first image", "t21"],
    ["exterior", "The resort", "b630469837"],
    ["pool", "Pool deck", "t46"],
    ["ocean-view", "Ocean view", "t1b"],
    ["studio", "Studio", "b630470587"],
    ["living", "Living area", "b633438387"],
    ["bedroom", "Bedroom", "aBed1"],
    ["kitchen", "Kitchen", "aKitchen"],
    ["dining", "Dining", "aLiving"],
    ["penthouse", "Penthouse", "aHero"],
    ["garden", "Outdoor spaces", "t20"],
    ["drone", "Resort grounds", "t23"],
    ["hero-coast", "Page headers", "t2e1f"],
    ["nyali-beach-palms", "Beachfront", "t22"],
    ["nyali-beach-2022", "Shoreline", "t2e20"],
    ["nyali-fishing-boat", "Sea and sky", "t1f"]
  ];
  var PHOTO_DEFAULTS = {}, PHOTOS = {};
  PHOTO_SLOTS.forEach(function (p) { PHOTO_DEFAULTS[p[0]] = IMG_SRC[p[2]]; PHOTOS[p[0]] = { file: IMG_SRC[p[2]], alt: "Jumeirah Palms Resort, " + p[1].toLowerCase() }; });
  function photoSrc(slot) { var p = PHOTOS[slot]; return (p && p.file) || ""; }
  function photoAlt(slot, label) { var p = PHOTOS[slot]; return label || (p && p.alt) || "Jumeirah Palms Resort"; }
  function isPlaceholder() { return false; }

  /* ---------------------------------------------------------
     3. CONTENT DATA
     --------------------------------------------------------- */
  var CONTENT = {
    heroHeadline: "Where the Indian Ocean meets effortless luxury.",
    heroSubtext: "Discover Jumeirah Palms & Resort, where elegant serviced residences meet the beauty and warmth of the Kenyan coast.",
    introHeadline: "A coastal sanctuary designed around your comfort.",
    introBody: "Jumeirah Palms & Resort is a beachfront hospitality and serviced-apartment address in Nyali, Mombasa. Fully furnished residences, an unhurried coastal rhythm and the warmth of Swahili hospitality come together in a place made for both short escapes and longer stays.",
    aboutTitle: "About Jumeirah Palms & Resort",
    aboutBody: "Set in Nyali on the Kenyan coast, Jumeirah Palms & Resort pairs modern architecture with the easy elegance of the Indian Ocean. Our serviced residences are designed for travellers who want space, privacy and thoughtful comfort, from weekend guests to corporate and relocating professionals.",
    finalCtaHeadline: "Your coastal escape starts here.",
    directBenefits: [
      "Our best rate per night when you book direct",
      "Resident offers for Kenya-based guests",
      "Promotional accommodation packages",
      "Book directly via WhatsApp or the reservations email"
    ],
    corporateBenefits: [
      "Monthly accommodation rates",
      "Housekeeping arrangements",
      "Utilities where included",
      "Wi-Fi where available",
      "Extended-stay discounts"
    ]
  };

  var STANDARD_RATES = { low: 13500, mid: 16000, easter: 16500, festive: 22000 };
  function im(name, alt) { return { ref: "slot:" + name, src: photoSrc(name), alt: photoAlt(name, alt) }; }
  function ix(key, alt) { return { ref: IMG_SRC[key], src: IMG_SRC[key], alt: alt }; }

  var ACCOMMODATIONS = [
    {
      id: "studio-pool-ocean-view", name: "Studio Pool & Ocean View", tagline: "Open-plan luxury with a private balcony",
      description: "Open-plan luxury accommodation with a private balcony, kitchenette and pool and Indian Ocean views.",
      longDescription: "An open-plan studio designed for effortless coastal living. The living and sleeping areas flow together beneath a private balcony, with a kitchenette for light meals and views across the pool towards the Indian Ocean. Ideal for couples and solo travellers who want a refined base in Nyali.",
      filters: ["ocean-view", "pool-ocean-view"],
      images: [im("studio", "Studio interior"), im("ocean-view", "Studio balcony view"), im("pool", "Pool view"), ix("b630470440", "Studio details"), ix("b629050187", "Studio bathroom")],
      sizeLabel: "Studio with balcony", bedrooms: "Studio (open plan)", bathrooms: "1, walk-in shower", beds: "Sleeps 2",
      capacity: 2, capacityLabel: "Up to 2 guests",
      amenities: ["Private balcony", "Kitchenette", "Pool & ocean views", "Open-plan living"],
      rates: STANDARD_RATES, visible: true, needsConfirmation: false
    },
    {
      id: "one-bedroom-pool-ocean-deluxe", name: "One-Bedroom Pool & Ocean View, Deluxe", tagline: "Separate bedroom, full kitchen, panoramic balcony",
      description: "Separate bedroom and lounge, full kitchen and panoramic pool and sea balcony.",
      longDescription: "A deluxe one-bedroom residence with a separate bedroom and a generous lounge. A full kitchen supports longer stays, while the panoramic balcony frames the pool and the sea. A natural fit for couples, small families and corporate guests.",
      filters: ["ocean-view", "pool-ocean-view"],
      images: [ix("b629050267", "Oceanfront one-bedroom residence"), ix("b629050840", "Deluxe lounge"), ix("b629050278", "Deluxe bedroom"), im("ocean-view", "Panoramic balcony"), ix("b630469606", "Kitchen")],
      sizeLabel: "95 m²", bedrooms: "1 bedroom + lounge", bathrooms: "1, walk-in shower", beds: "Sleeps 2 adults, up to 2 children",
      capacity: 4, capacityLabel: "2 adults + 2 children",
      amenities: ["Full kitchen", "Separate lounge", "Panoramic pool & sea balcony", "Fully furnished"],
      rates: STANDARD_RATES, visible: true, needsConfirmation: false
    },
    {
      id: "one-bedroom-ocean-standard", name: "One-Bedroom Ocean View, Standard", tagline: "Contemporary coastal interiors",
      description: "Contemporary coastal interiors, balcony, kitchenette and pool access.",
      longDescription: "A calm, contemporary one-bedroom apartment with coastal interiors, a balcony facing the ocean side, a kitchenette and pool access. A comfortable choice for short getaways and longer stays alike.",
      filters: ["ocean-view"],
      images: [im("living", "Standard lounge"), ix("b629050308", "Standard bedroom"), ix("b630469195", "Kitchenette"), ix("b629050277", "Bathroom"), im("ocean-view", "Ocean-view balcony")],
      sizeLabel: "95 m²", bedrooms: "1 bedroom", bathrooms: "1, walk-in shower", beds: "Sleeps 2 adults, up to 2 children",
      capacity: 4, capacityLabel: "2 adults + 2 children",
      amenities: ["Balcony", "Kitchenette", "Pool access", "Coastal interiors"],
      rates: STANDARD_RATES, visible: true, needsConfirmation: false
    },
    {
      id: "executive-penthouse-suite", name: "Executive Multi-Bedroom Penthouse Suite", tagline: "Space for families and groups",
      description: "Executive multi-bedroom accommodation suitable for families and groups.",
      longDescription: "Our most spacious offering: an executive penthouse with three en-suite bedrooms, rainfall showers and private balconies, a fully equipped chef's kitchen with coffee machine, a 75-inch Smart TV with streaming and a washing machine. Direct beach access, two free parking spaces and the resort pool and gym are included. Sleeps up to eight.",
      filters: ["multi-bedroom", "ocean-view"],
      images: [im("penthouse", "Penthouse living area"), ix("aView", "Penthouse ocean view"), im("kitchen", "Chef's kitchen"), ix("aBed1", "Primary suite"), ix("aBed2", "Second suite"), ix("aBed3", "Third bedroom"), ix("aBalcony", "Private balcony")],
      sizeLabel: "Up to 3,650 sq ft", bedrooms: "3 en-suite bedrooms", bathrooms: "3.5", beds: "2 king beds, 2 queen beds",
      capacity: 8, capacityLabel: "Up to 8 guests",
      amenities: ["75-inch Smart TV", "Washing machine", "Chef's kitchen", "Multiple bedrooms", "Suitable for groups"],
      rates: { low: 28000, mid: 28000, easter: 28000, festive: 28000 }, customQuotation: true, visible: true, needsConfirmation: false
    }
  ];

  var FILTERS = [
    { id: "all", label: "All Units" },
    { id: "ocean-view", label: "Ocean View" },
    { id: "pool-ocean-view", label: "Pool & Ocean View" },
    { id: "multi-bedroom", label: "Multi-Bedroom Suites" }
  ];

  var AMENITIES = [
    { id: "pool", title: "Oceanfront Pool & Sun Terrace", icon: "waves", image: "pool", size: "large", verified: false,
      description: "A resort-style pool and sun terrace with advertised views towards the Indian Ocean, made for slow mornings and golden afternoons.",
      items: ["Swimming pool", "Sun loungers", "Ocean views", "Relaxation areas"] },
    { id: "dining", title: "Coastal Dining & Beach Bar", icon: "utensils", image: "dining", size: "wide", verified: false,
      description: "Coastal dining with Swahili cuisine, fresh seafood, grilled platters and sunset refreshments.",
      items: ["Swahili cuisine", "Seafood", "Grilled platters", "Sunset refreshments"] },
    { id: "wellness", title: "Wellness & Recreation", icon: "leaf", image: "garden", size: "tall", verified: false,
      description: "A gym and fitness area, tropical gardens and coastal excursions arranged on request.",
      items: ["Fitness facilities", "Tropical gardens", "Jet skiing", "Camel rides", "Excursion arrangements"] },
    { id: "convenience", title: "Convenience", icon: "shield", image: "exterior", size: "regular", verified: false,
      description: "Everyday conveniences for a worry-free stay: parking, security, transfers on arrangement and accessibility.",
      items: ["Secure parking", "Security", "Airport transfers (subject to arrangement)", "Accessibility"] }
  ];

  var GALLERY_CATS = ["Residences", "Resort & pool", "Ocean views", "Penthouse", "Dining"];
  /* Add your own photos here: ["https://…/photo.jpg", "Residences", "Caption"] (categories: Residences, Resort & pool, Ocean views, Penthouse, Dining) */
  var EXTRA_GALLERY = ["7e8c1ff5", "784596ba", "959c37e2", "bb5fc79f", "9c4b45d4"].map(function (h, n) { return ["https://media.vrbo.com/lodging/113000000/112100000/112096100/112096079/" + h + ".jpg?impolicy=resizecrop&rw=3840&ra=fit", "Residences", ["Staying at Jumeirah Palms", "A look around the property", "Life at the resort", "Your coastal getaway", "Welcome to Jumeirah Palms"][n]]; });
  var GALLERY_DEFAULTS = [
    ["t21", "Resort & pool", "Pool deck facing the Indian Ocean"], ["t46", "Resort & pool", "Sun loungers beside the pool"],
    ["t1b", "Ocean views", "Balcony with an ocean outlook"], ["b630469837", "Resort & pool", "Jumeirah Palms Resort in Nyali"],
    ["b633438387", "Residences", "Apartment opening onto its balcony"], ["b629050267", "Residences", "Oceanfront one-bedroom residence"],
    ["b629050187", "Residences", "Private bathroom"], ["t20", "Resort & pool", "Open-air terrace"],
    ["t22", "Ocean views", "Beachfront at Jumeirah Palms"], ["b629050840", "Residences", "Light-filled living area"],
    ["b629050308", "Residences", "A restful bedroom"], ["b629050278", "Residences", "Bedroom with fresh linen"],
    ["t2e1f", "Ocean views", "Sea view from the residences"], ["b630470587", "Residences", "Guest lounge seating"],
    ["b630470440", "Residences", "Inside a coastal residence"], ["b630469606", "Residences", "Self-catering kitchen"],
    ["t23", "Resort & pool", "Resort grounds"], ["b630469195", "Residences", "Compact kitchenette"],
    ["b629050277", "Residences", "En-suite bathroom"], ["b629050200", "Residences", "Finishing touches in the residence"],
    ["t2e20", "Ocean views", "The Nyali shoreline"], ["b629050284", "Residences", "Dining corner"],
    ["b629050298", "Residences", "Bedroom for a quiet night"], ["b629050303", "Residences", "Living room for slow afternoons"],
    ["t1f", "Resort & pool", "Pool at dusk"], ["b629050300", "Residences", "Residence interior with coastal character"],
    ["b629050368", "Residences", "Balcony seating"], ["b629050384", "Residences", "Guest washroom"],
    ["t1c", "Resort & pool", "Poolside afternoon"], ["b629050848", "Residences", "Comfortable sleeping space"],
    ["b633438022", "Residences", "Sitting area to unwind in"], ["b633438023", "Residences", "Bedroom retreat"],
    ["t2e21", "Ocean views", "Indian Ocean from the deck"], ["b633438015", "Residences", "Fitted kitchen"],
    ["b633438010", "Residences", "A home away from home"], ["b633438334", "Residences", "Private balcony"],
    ["b633438009", "Residences", "Residence bathroom"], ["b633438208", "Residences", "Details of the stay"],
    ["t2e1e", "Resort & pool", "Resort walkway"], ["b623768912", "Residences", "Thoughtfully furnished interior"],
    ["b716964626", "Residences", "Relaxed family living space"], ["b716966088", "Residences", "Bedroom made up for arrival"],
    ["t2e24", "Ocean views", "Coastline view"], ["t2e18", "Resort & pool", "The resort after dark"],
    ["t2e1c", "Resort & pool", "Pool terrace"], ["t48", "Resort & pool", "Wide view of the pool deck"],
    ["aHero", "Penthouse", "Penthouse living room"], ["aView", "Penthouse", "Penthouse ocean view"],
    ["aKitchen", "Penthouse", "Penthouse kitchen"], ["aBalcony", "Penthouse", "Penthouse balcony"],
    ["aBed1", "Penthouse", "Penthouse primary suite"], ["aBed2", "Penthouse", "Penthouse second suite"],
    ["aBed3", "Penthouse", "Penthouse third bedroom"], ["aLiving", "Dining", "Dining and living space"]
  ].concat(EXTRA_GALLERY).map(function (g, i) { return { id: "g-" + (IMG_SRC[g[0]] ? g[0] : "u" + i), ref: IMG_SRC[g[0]] || g[0], category: g[1], alt: g[2], aspect: i % 5 === 1 ? "portrait" : "landscape", builtIn: true }; });
  var GALLERY = []; // rebuilt by rebuildGallery() from defaults + management changes

  var FAQS = [
    { id: "f1", q: "What time is check-in?", a: "Check-in is from 12:00 PM." },
    { id: "f2", q: "What time is checkout?", a: "Checkout is between 10:00 AM and 11:00 AM. Late checkout may be arranged subject to availability." },
    { id: "f3", q: "Is there a security deposit?", a: "A refundable security deposit applies, subject to confirmed policy. Management will confirm the amount and refund terms at booking." },
    { id: "f4", q: "Are children allowed?", a: "Yes. Children are welcome, and our one-bedroom residences take up to two children. Tell us your group size and we will recommend the right unit." },
    { id: "f5", q: "Are pets permitted?", a: "Please contact us before travelling with a pet so we can advise." },
    { id: "f6", q: "Is parking available?", a: "Yes. Free private parking is available on site." },
    { id: "f7", q: "Is Wi-Fi available?", a: "Yes. Free Wi-Fi is available in all areas." },
    { id: "f8", q: "Are airport transfers available?", a: "Airport transfers are subject to arrangement. Contact us with your flight details and we will advise on availability and cost." },
    { id: "f9", q: "What is the cancellation policy?", a: "Cancellation terms depend on your dates and rate. The reservations team will share them with your confirmation." },
    { id: "f10", q: "Can I reserve using WhatsApp?", a: "Yes. You can send a reservation enquiry on WhatsApp at +254 713 299 299. Reservations are only confirmed once the resort replies to you directly." },
    { id: "f11", q: "Are long-stay arrangements available?", a: "Yes. Monthly accommodation rates, housekeeping arrangements and extended-stay discounts are offered for corporate and relocating guests. Terms are confirmed on enquiry." },
    { id: "f12", q: "Are parties permitted?", a: "No. A no-parties policy applies at Jumeirah Palms & Resort." }
  ];
  var POLICY = { checkIn: "From 12:00 PM", checkOut: "10:00 AM to 11:00 AM", parties: "Not permitted", deposit: "Refundable, subject to confirmed policy", transfers: "Subject to arrangement" };

  // Only genuine, management-approved reviews may go here. None supplied yet, so none are shown.
  var TESTIMONIALS = []; // { id, quote, displayName, rating, date: "YYYY-MM-DD", source, approved: true }

  /* ---------------------------------------------------------
     4. UTILITIES
     --------------------------------------------------------- */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  var ICONS = {
    menu: '<line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    "chevron-down": '<path d="m6 9 6 6 6-6"/>',
    "chevron-left": '<path d="m15 18-6-6 6-6"/>',
    "chevron-right": '<path d="m9 18 6-6-6-6"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    home: '<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
    bed: '<path d="M2 20v-8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v8"/><path d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v4"/><path d="M12 4v6"/><path d="M2 18h20"/>',
    compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
    "message-square": '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    "bar-chart": '<path d="M3 3v18h18"/><path d="M8 17V9"/><path d="M13 17V5"/><path d="M18 17v-6"/>',
    layout: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/>',
    sliders: '<path d="M4 21v-7"/><path d="M4 10V3"/><path d="M12 21v-9"/><path d="M12 8V3"/><path d="M20 21v-5"/><path d="M20 12V3"/><path d="M2 14h4"/><path d="M10 8h4"/><path d="M18 16h4"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    printer: '<path d="M6 9V2h12v7"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect width="12" height="8" x="6" y="14"/>',
    receipt: '<path d="M4 2v20l3-2 3 2 3-2 3 2 3-2 1 .7V2l-3 2-3-2-3 2-3-2-3 2Z"/><path d="M8 8h8"/><path d="M8 12h8"/>',
    "log-out": '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    "message-circle": '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    "map-pin": '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
    "calendar-check": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    anchor: '<path d="M12 22V8"/><path d="M5 12H2a10 10 0 0 0 20 0h-3"/><circle cx="12" cy="5" r="3"/>',
    armchair: '<path d="M19 9V6a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v3"/><path d="M3 16a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5a2 2 0 0 0-4 0v1.5a.5.5 0 0 1-.5.5h-9a.5.5 0 0 1-.5-.5V11a2 2 0 0 0-4 0z"/><path d="M5 18v2"/><path d="M19 18v2"/>',
    building: '<path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z"/><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2"/><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/><path d="M10 6h4"/><path d="M10 10h4"/><path d="M10 14h4"/><path d="M10 18h4"/>',
    maximize: '<polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" x2="14" y1="3" y2="10"/><line x1="3" x2="10" y1="21" y2="14"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    bath: '<path d="M9 6 6.5 3.5a1.5 1.5 0 0 0-1-.5C4.683 3 4 3.683 4 4.5V17a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"/><line x1="10" x2="8" y1="5" y2="7"/><line x1="2" x2="22" y1="12" y2="12"/><line x1="7" x2="7" y1="19" y2="21"/><line x1="17" x2="17" y1="19" y2="21"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    "check-circle": '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    percent: '<path d="M3.85 8.62a4 4 0 0 1 4.78-4.77 4 4 0 0 1 6.74 0 4 4 0 0 1 4.78 4.78 4 4 0 0 1 0 6.74 4 4 0 0 1-4.77 4.78 4 4 0 0 1-6.75 0 4 4 0 0 1-4.78-4.77 4 4 0 0 1 0-6.76Z"/><path d="m15 9-6 6"/><path d="M9 9h.01"/><path d="M15 15h.01"/>',
    briefcase: '<rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
    waves: '<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    "arrow-up-right": '<path d="M7 7h10v10"/><path d="M7 17 17 7"/>',
    quote: '<path d="M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/><path d="M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    navigation: '<polygon points="3 11 22 2 13 21 11 13 3 11"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
    plus: '<path d="M5 12h14"/><path d="M12 5v14"/>',
    minus: '<path d="M5 12h14"/>',
    reset: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    expand: '<path d="m15 15 6 6"/><path d="m15 9 6-6"/><path d="M21 16v5h-5"/><path d="M21 8V3h-5"/><path d="M3 16v5h5"/><path d="m3 21 6-6"/><path d="M3 8V3h5"/><path d="M9 9 3 3"/>',
    shrink: '<path d="m15 15 6 6m-6-6v4.8m0-4.8h4.8"/><path d="M9 19.8V15m0 0H4.2M9 15l-6 6"/><path d="M15 4.2V9m0 0h4.8M15 9l6-6"/><path d="M9 4.2V9m0 0H4.2M9 9 3 3"/>',
    alert: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
    calendar: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
    "calendar-days": '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/><path d="M8 14h.01"/><path d="M12 14h.01"/><path d="M16 14h.01"/><path d="M8 18h.01"/><path d="M12 18h.01"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    images: '<path d="M18 22H4a2 2 0 0 1-2-2V6"/><path d="m22 13-1.3-1.3a2.4 2.4 0 0 0-3.4 0L12 17"/><circle cx="12" cy="8" r="2"/><rect width="16" height="16" x="6" y="2" rx="2"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    "eye-off": '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.53 13.53 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" x2="22" y1="2" y2="22"/>',
    whatsapp: '<path d="M3 21l1.65-4.5A8.5 8.5 0 1 1 8 19.6Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.3-1.9-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-1.9Z"/>'
  };
  ICONS.download = '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>';
  function icon(name, extra) {
    return '<svg class="icon ' + (extra || "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  function logoMark() {
    return '<img class="mark" src="logo-mark.png" alt="Jumeirah Palms emblem" width="44" height="44">';
  }
  function logo(variant) {
    return '<span class="logo ' + (variant || "") + '">' + logoMark() + '<span class="word"><b>Jumeirah Palms</b><i>&amp; Resort · Nyali</i></span></span>';
  }

  /* ---- dates ---- */
  function pad(n) { return String(n).padStart(2, "0"); }
  function parseISO(v) { var p = v.split("-").map(Number); return new Date(p[0], (p[1] || 1) - 1, p[2] || 1); }
  function toISO(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function todayISO() { return toISO(new Date()); }
  function addDays(v, n) { var d = parseISO(v); d.setDate(d.getDate() + n); return toISO(d); }
  function nightsBetween(a, b) {
    if (!a || !b) return 0;
    var diff = Math.round((parseISO(b) - parseISO(a)) / 86400000);
    return diff > 0 ? diff : 0;
  }
  function eachNight(a, b) { var n = nightsBetween(a, b), out = []; for (var i = 0; i < n; i++) out.push(addDays(a, i)); return out; }
  function formatDate(v, opts) {
    if (!v) return "";
    return parseISO(v).toLocaleDateString("en-GB", opts || { day: "numeric", month: "short", year: "numeric" });
  }
  function validateStay(ci, co) {
    if (!ci) return "Please select a check-in date.";
    if (!co) return "Please select a check-out date.";
    if (ci < todayISO()) return "Check-in cannot be in the past.";
    if (co <= ci) return "Check-out must be after check-in.";
    if (nightsBetween(ci, co) > 180) return "Stays longer than 180 nights need a custom enquiry.";
    return null;
  }

  /* ---- pricing ---- */
  function inWindow(date, wins) { return wins.some(function (w) { return date >= w.start && date <= w.end; }); }
  function seasonForDate(date) {
    if (inWindow(date, SEASON_CFG.festiveWindows)) return "festive";
    if (inWindow(date, SEASON_CFG.easterWindows)) return "easter";
    var m = parseISO(date).getMonth() + 1;
    if (SEASON_CFG.midMonths.indexOf(m) > -1) return "mid";
    if (SEASON_CFG.lowMonths.indexOf(m) > -1) return "low";
    return "mid";
  }
  function calculateBreakdown(o) {
    var nights = nightsBetween(o.checkIn, o.checkOut);
    var nightly = eachNight(o.checkIn, o.checkOut).map(function (date) {
      var season = seasonForDate(date);
      return { date: date, season: season, rate: o.rates[season] };
    });
    var perRoom = nightly.reduce(function (s, n) { return s + n.rate; }, 0);
    var roomSubtotal = perRoom * o.rooms;
    var lines = [];
    if (nights > 0) {
      var a = o.addOns;
      if (a.airportTransfer) lines.push({ label: ADD_ONS.airportTransfer.label, amount: ADD_ONS.airportTransfer.price });
      if (a.breakfast) lines.push({ label: ADD_ONS.breakfast.label + " (" + nights + " night" + (nights > 1 ? "s" : "") + " x " + o.rooms + " room" + (o.rooms > 1 ? "s" : "") + ")", amount: ADD_ONS.breakfast.price * nights * o.rooms });
      if (a.lateCheckout) lines.push({ label: ADD_ONS.lateCheckout.label, amount: ADD_ONS.lateCheckout.price });
    }
    var addOnsTotal = lines.reduce(function (s, l) { return s + l.amount; }, 0);
    var tier = null;
    for (var i = 0; i < LONG_STAY.length; i++) { if (nights >= LONG_STAY[i].minNights) { tier = LONG_STAY[i]; break; } }
    var discount = tier ? Math.round(roomSubtotal * (tier.percent / 100)) : 0;
    return { nights: nights, nightly: nightly, roomSubtotal: roomSubtotal, addOnsTotal: addOnsTotal, addOnLines: lines, discount: discount, discountLabel: tier && tier.label, total: Math.max(0, roomSubtotal + addOnsTotal - discount) };
  }
  function groupNights(nightly) {
    var map = {}, order = [];
    nightly.forEach(function (n) {
      var k = n.season + "-" + n.rate;
      if (map[k]) map[k].nights++; else { map[k] = { season: n.season, nights: 1, rate: n.rate }; order.push(k); }
    });
    return order.map(function (k) { return map[k]; });
  }
  function lowestRate(r) { return Math.min(r.low, r.mid, r.easter, r.festive); }

  /* ---- money ---- */
  function fmt(kes) {
    if (S.currency === "KES") return "KES " + Math.round(kes).toLocaleString("en-KE");
    return "USD " + (kes / USD_TO_KES).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 });
  }

  /* ---- validation ---- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, PHONE_RE = /^\+?[0-9\s\-()]{7,20}$/;
  function validateGuest(v) {
    var e = {};
    if (v.fullName.trim().length < 2) e.fullName = "Please enter your full name.";
    if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
    if (!PHONE_RE.test(v.phone.trim())) e.phone = "Please enter a valid phone number.";
    if (v.whatsapp.trim() && !PHONE_RE.test(v.whatsapp.trim())) e.whatsapp = "Please enter a valid WhatsApp number.";
    if (v.country.trim().length < 2) e.country = "Please enter your country.";
    if (v.specialRequests.length > 600) e.specialRequests = "Please keep special requests under 600 characters.";
    return e;
  }
  function validateContact(v) {
    var e = {};
    if (v.name.trim().length < 2) e.name = "Please enter your name.";
    if (!EMAIL_RE.test(v.email.trim())) e.email = "Please enter a valid email address.";
    if (v.phone.trim() && !PHONE_RE.test(v.phone.trim())) e.phone = "Please enter a valid phone number.";
    if (v.message.trim().length < 10) e.message = "Please write at least 10 characters.";
    return e;
  }
  function hasKeys(o) { return Object.keys(o).length > 0; }

  /* ---- whatsapp / maps links ---- */
  var DEFAULT_WA = "Hello Jumeirah Palms & Resort. I would like to enquire about accommodation and availability.";
  function waUrl(msg) { return "https://wa.me/" + SITE.whatsappNumber + "?text=" + encodeURIComponent(msg || DEFAULT_WA); }
  function bookingWaMessage(i) {
    var l = ["Hello Jumeirah Palms & Resort. I would like to enquire about a stay."];
    if (i.accName) l.push("Accommodation: " + i.accName);
    if (i.checkIn) l.push("Check-in: " + formatDate(i.checkIn));
    if (i.checkOut) l.push("Check-out: " + formatDate(i.checkOut));
    if (i.adults !== undefined) l.push("Guests: " + i.adults + " adult" + (i.adults === 1 ? "" : "s") + (i.children ? ", " + i.children + " child" + (i.children === 1 ? "" : "ren") : ""));
    if (i.price) l.push("Estimated price (website estimate, not confirmed): " + i.price);
    if (i.reference) l.push("Reference: " + i.reference);
    l.push("Please confirm availability and the final rate.");
    return l.join("\n");
  }
  function mapDest() { var c = MAPS.verifiedCoordinates; return c ? c.lat + "," + c.lng : MAPS.propertyQuery; }
  function exploreUrl() { return "https://maps.app.goo.gl/URwcWBNy9n3d54aJ6"; }
  function exploreUrlOld() {
    var b = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(mapDest());
    return MAPS.placeId ? b + "&query_place_id=" + encodeURIComponent(MAPS.placeId) : b;
  }
  function directionsUrl() {
    var b = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(mapDest());
    return MAPS.placeId ? b + "&destination_place_id=" + encodeURIComponent(MAPS.placeId) : b;
  }
  function landmarkUrl(q) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q); }

  /* ---- storage ---- */
  var PREFIX = "jpr:v1:";
  function readLocal(k, seed) { try { var r = localStorage.getItem(PREFIX + k); return r ? JSON.parse(r) : seed; } catch (e) { return seed; } }
  function writeLocal(k, v) { try { localStorage.setItem(PREFIX + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }

  /* ---------------------------------------------------------
     DATA LAYER — the ONLY place that reads/writes bookings & enquiries.
     • Cloud mode: Firebase (Firestore) through the window.JPFB bridge (see the
       <script type="module"> block in index.html).
     • Local mode: localStorage fallback when Firebase cannot load (e.g. offline).
     --------------------------------------------------------- */
  var ROLE_RANK = { staff: 1, chef: 1, admin: 2, owner: 3 };
  function fbReady() { return !!(window.JPFB && window.JPFB.ready); }
  function withTimeout(p, ms) {
    return new Promise(function (res, rej) { var t = setTimeout(function () { rej(new Error("timeout")); }, ms); p.then(function (v) { clearTimeout(t); res(v); }, function (e) { clearTimeout(t); rej(e); }); });
  }
  var Data = (function () {
    var listeners = [], bc = null, cloudOn = false, cache = { b: [], e: [], u: [], a: [], r: [], o: [] }, unsubs = [];
    try { bc = new BroadcastChannel("jpr-sync"); bc.onmessage = function () { emit(); }; } catch (e) { bc = null; }
    function emit() { listeners.forEach(function (f) { try { f(); } catch (e) { /* ignore */ } }); }
    window.addEventListener("storage", function (e) { if (e.key && e.key.indexOf(PREFIX) === 0) emit(); });
    function touch() { if (bc) { try { bc.postMessage(1); } catch (e) { /* ignore */ } } emit(); }
    function patchIn(key, idKey, id, patch) {
      var all = readLocal(key, []);
      all = all.map(function (x) { return x[idKey] === id ? Object.assign({}, x, patch) : x; });
      writeLocal(key, all); touch();
    }
    function localAdd(key, item) { var a = readLocal(key, []); a.unshift(item); writeLocal(key, a); touch(); }
    function fail(msg) { return function (err) { toast(msg + (err && err.code ? " (" + err.code + ")" : "")); }; }
    return {
      live: function () { return cloudOn; },
      startCloud: function (rank, role) {
        if (cloudOn || !fbReady()) return; cloudOn = true; var f = window.JPFB;
        var onErr = function (err) { toast("Live data error: " + ((err && (err.code || err.message)) || "unknown")); };
        if (f.subscribeOrders) unsubs.push(f.subscribeOrders(function (l) { cache.o = l; emit(); }, function () { /* orders rules may not be published yet */ }));
        if (role === "chef") return;
        unsubs.push(f.subscribeBookings(function (l) { cache.b = l; emit(); }, onErr));
        unsubs.push(f.subscribeEnquiries(function (l) { cache.e = l; emit(); }, onErr));
        if (rank >= 2) {
          unsubs.push(f.subscribeUsers(function (l) { cache.u = l; emit(); }, onErr));
          unsubs.push(f.subscribeActivity(function (l) { cache.a = l; emit(); }, onErr));
          unsubs.push(f.subscribeTeamRequests(function (l) { cache.r = l; emit(); }, onErr));
        }
      },
      stopCloud: function () { unsubs.forEach(function (u) { try { u(); } catch (e) { /* ignore */ } }); unsubs = []; cloudOn = false; cache = { b: [], e: [], u: [], a: [], r: [], o: [] }; },
      listBookings: function () { return cloudOn ? cache.b : readLocal("bookings", []); },
      listEnquiries: function () { return cloudOn ? cache.e : readLocal("enquiries", []); },
      listOrders: function () { return cloudOn ? cache.o : readLocal("orders", []); },
      addOrder: function (o) {
        if (fbReady() && window.JPFB.createOrder) return withTimeout(window.JPFB.createOrder(o), 10000).then(function () { return { ok: true }; }).catch(function (e) { console.error("Order failed", e); return { ok: false, code: (e && (e.code || e.message)) || "unknown" }; });
        localAdd("orders", o); return Promise.resolve({ ok: true });
      },
      updateOrder: function (id, patch) {
        if (cloudOn) return window.JPFB.updateOrder(id, patch).catch(fail("Could not update the order"));
        patchIn("orders", "id", id, patch); return Promise.resolve();
      },
      listUsers: function () { return cache.u; },
      listActivity: function () { return cloudOn ? cache.a : readLocal("activity", []); },
      listTeamRequests: function () { return cloudOn ? cache.r : []; },
      // returns Promise<{sent:boolean, mode:"cloud"|"local"}>
      addBooking: function (b) {
        writeLocal("last-booking-request", b);
        if (fbReady()) {
          return withTimeout(window.JPFB.createBooking(b), 10000).then(function () {
            var refs = readLocal("my-refs", []); if (refs.indexOf(b.reference) < 0) { refs.push(b.reference); writeLocal("my-refs", refs.slice(-20)); }
            if (window.JPFB.createStay) { var now = new Date().toISOString(); window.JPFB.createStay({ reference: b.reference, accommodationId: b.accommodationId, checkIn: b.checkIn, checkOut: b.checkOut, rooms: b.rooms || 1, status: "pending", uid: b.uid || "", createdAt: now, updatedAt: now }).catch(function () { /* stays rules may not be published yet */ }); }
            return { sent: true, mode: "cloud" };
          })
            .catch(function () { localAdd("bookings", b); return { sent: false, mode: "cloud" }; });
        }
        localAdd("bookings", b); return Promise.resolve({ sent: false, mode: "local" });
      },
      updateBooking: function (ref, patch) {
        if (cloudOn) { if (patch.status && window.JPFB.updateStay) window.JPFB.updateStay(ref, { status: patch.status, updatedAt: patch.updatedAt || new Date().toISOString() }).catch(function () { /* stays rules may not be published yet */ }); return window.JPFB.updateBooking(ref, patch).catch(fail("Could not save the change")); }
        patchIn("bookings", "reference", ref, patch); return Promise.resolve();
      },
      addEnquiry: function (e) {
        if (fbReady()) {
          return withTimeout(window.JPFB.createEnquiry(e), 10000).then(function () { return { sent: true, mode: "cloud" }; })
            .catch(function () { localAdd("enquiries", e); return { sent: false, mode: "cloud" }; });
        }
        localAdd("enquiries", e); return Promise.resolve({ sent: false, mode: "local" });
      },
      updateEnquiry: function (id, patch) {
        if (cloudOn) return window.JPFB.updateEnquiry(id, patch).catch(fail("Could not save the change"));
        patchIn("enquiries", "id", id, patch); return Promise.resolve();
      },
      logActivity: function (entry) {
        if (cloudOn) { window.JPFB.logActivity(entry).catch(function () { /* non-critical */ }); return; }
        var a = readLocal("activity", []); a.unshift(entry); writeLocal("activity", a.slice(0, 200)); touch();
      },
      subscribe: function (f) { listeners.push(f); }
    };
  })();

  /* ---------------------------------------------------------
     5. STATE
     --------------------------------------------------------- */
  function emptyDraft() {
    return {
      accommodationId: "", checkIn: "", checkOut: "", adults: 2, children: 0, rooms: 1,
      addOns: { airportTransfer: false, breakfast: false, lateCheckout: false },
      guest: { fullName: "", email: "", phone: "", whatsapp: "", country: "Kenya", specialRequests: "" }
    };
  }
  var S = {
    currency: readLocal("currency", "KES") === "USD" ? "USD" : "KES",
    draft: emptyDraft(),
    search: { checkIn: "", checkOut: "", adults: 2, children: 0, type: "all", error: null, results: null },
    est: { accId: "", checkIn: "", checkOut: "", adults: 2, children: 0 },
    filter: "all", galCat: "All", lb: null, faqOpen: "f1",
    step: 0, stayError: null, guestErrors: {}, busy: false,
    contact: { v: { name: "", email: "", phone: "", message: "" }, e: {}, done: false },
    guest: { mode: "login", email: "", password: "", name: "", phone: "", whatsapp: "", country: "Kenya", err: null, busy: false, profile: null, rating: 0, ratingSaved: false, ratingBusy: false },
    menu: false, modal: null,
    staff: { tab: "dashboard", filter: "all", q: "", email: "", pass: "", err: null, period: "90", calY: null, calM: null, chatSelected: "", chatMessage: "", apply: { name: "", email: "", role: "staff", password: "", err: null, busy: false }, nu: { name: "", email: "", role: "staff", password: "", e: {}, err: null } }
  };
  var app, navRoot, modalRoot, footRoot;

  function getPath(path) {
    var o = S, p = path.split(".");
    for (var i = 0; i < p.length - 1; i++) o = o[p[i]];
    return { obj: o, key: p[p.length - 1] };
  }
  function setPath(path, val) {
    var r = getPath(path); r.obj[r.key] = val;
    if (r.key === "checkIn" && r.obj.checkOut && val && r.obj.checkOut <= val) r.obj.checkOut = addDays(val, 1);
  }
  function getVal(path) { var r = getPath(path); return r.obj[r.key]; }

  /* ---------------------------------------------------------
     6. UI BUILDING BLOCKS
     --------------------------------------------------------- */
  function btn(label, o) {
    o = o || {};
    var cls = "btn btn-" + (o.v || "gold") + (o.size ? " btn-" + o.size : "") + (o.block ? " btn-block" : "") + (o.cls ? " " + o.cls : "");
    var attrs = o.attrs || "";
    if (o.href && o.ext) return '<a class="' + cls + '" href="' + esc(o.href) + '" target="_blank" rel="noopener noreferrer"' + attrs + ">" + label + "</a>";
    if (o.href) return '<a class="' + cls + '" href="' + esc(o.href) + '"' + attrs + ">" + label + "</a>";
    return '<button type="' + (o.type || "button") + '" class="' + cls + '"' + (o.disabled ? " disabled" : "") + (o.act ? ' data-act="' + o.act + '"' : "") + attrs + ">" + label + "</button>";
  }
  function notice(html, dark) { return '<div role="note" class="notice' + (dark ? " dark" : "") + '">' + icon("info") + "<div>" + html + "</div></div>"; }
  function heading(o) {
    return '<div class="sh' + (o.center ? " center" : "") + (o.light ? " light" : "") + '">' +
      (o.eyebrow ? '<p class="eyebrow">' + esc(o.eyebrow) + "</p>" : "") + "<h2>" + o.title + "</h2>" + (o.desc ? "<p>" + esc(o.desc) + "</p>" : "") + "</div>";
  }
  function rv(i) { return ' class="reveal" style="transition-delay:' + (i ? i * 80 : 0) + 'ms"'; }
  function rvc(cls, i) { return ' class="' + cls + ' reveal" style="transition-delay:' + (i ? i * 80 : 0) + 'ms"'; }

  /* ---- resort calendar: writes into the native date input, so app logic is unchanged ---- */
  function openCal(id) {
    var input = document.getElementById(id); if (!input) return;
    var path = input.getAttribute("data-bind") || "", isOut = /checkOut$/.test(path), pair = /check(In|Out)$/.test(path);
    var other = pair ? path.replace(/check(In|Out)$/, isOut ? "checkIn" : "checkOut") : "";
    function el(p) { return p ? document.querySelector('input[type="date"][data-bind="' + p + '"]') : null; }
    function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
    function at(s) { return new Date(s + "T12:00"); }
    var o = el(other), sel = input.value, mate = o ? o.value : "", min = input.min || "", max = input.max || "";
    var view = at(sel || (isOut && mate) || min || todayISO()); view.setDate(1);
    var box = document.createElement("div"); box.className = "jpc"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Choose a date");
    var back = document.activeElement;
    function month(n) {
      var d = new Date(view.getFullYear(), view.getMonth() + n, 1, 12), h = "<i></i>".repeat((d.getDay() + 6) % 7);
      var from = isOut ? mate : sel, to = isOut ? sel : mate;
      for (var k = new Date(d); k.getMonth() === d.getMonth(); k.setDate(k.getDate() + 1)) {
        var v = iso(k), off = (min && v < min) || (max && v > max);
        var c = v === sel || v === mate ? "end" : from && to && v > from && v < to ? "mid" : "";
        h += '<button type="button" data-day="' + v + '" class="' + c + '"' + (off ? " disabled" : "") + ' aria-label="' + k.toLocaleDateString("en-GB", { dateStyle: "full" }) + '">' + k.getDate() + "</button>";
      }
      return '<div class="jpc-mo"><h4>' + d.toLocaleDateString("en-GB", { month: "long", year: "numeric" }) + '</h4><div class="jpc-g">' + ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].map(function (x) { return "<b>" + x + "</b>"; }).join("") + h + "</div></div>";
    }
    function draw() {
      box.innerHTML = '<div class="jpc-card"><div class="jpc-top"><button type="button" data-mon="-1" aria-label="Previous month">←</button><span>' + (!pair ? "Choose your date" : isOut ? "Choose your check-out" : "Choose your check-in") +
        '</span><button type="button" data-mon="1" aria-label="Next month">→</button></div><div class="jpc-mos">' + month(0) + month(1) + '</div><button type="button" class="jpc-x" data-shut>Close</button></div>';
    }
    function shut() { box.remove(); document.removeEventListener("keydown", key, true); if (back && back.isConnected) back.focus(); }
    function key(e) {
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); shut(); return; }
      if (e.key === "Tab") { var f = $$("button:not([disabled])", box).filter(function (b) { return b.offsetParent; }), n = f.indexOf(document.activeElement); e.preventDefault(); e.stopPropagation(); f[(n + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    }
    function commit(node, v) { node.value = v; node.dispatchEvent(new Event("input", { bubbles: true })); node.dispatchEvent(new Event("change", { bubbles: true })); }
    box.addEventListener("click", function (e) {
      e.stopPropagation();
      var b = e.target.closest("button");
      if (!b) { if (e.target === box) shut(); return; }
      if (b.hasAttribute("data-shut")) return shut();
      if (b.hasAttribute("data-mon")) { view.setMonth(view.getMonth() + Number(b.getAttribute("data-mon"))); draw(); return; }
      var v = b.getAttribute("data-day"), live = el(path) || document.getElementById(id);
      if (live) commit(live, v);
      if (pair && !isOut) {
        var next = el(other);
        if (next) { isOut = true; var tmp = path; path = other; other = tmp; mate = v; sel = next.value > v ? next.value : ""; min = next.min > v ? next.min : addDays(v, 1); max = next.max || ""; draw(); return; }
      }
      shut();
    });
    document.addEventListener("keydown", key, true);
    document.body.appendChild(box); draw();
    var first = box.querySelector(".jpc-g .end, .jpc-g button:not([disabled])"); if (first) first.focus();
  }

  var uid = 0;
  function field(o) {
    var id = "f" + (++uid), val = o.path ? getVal(o.path) : o.value;
    var tag = o.tag || "input";
    var common = ' id="' + id + '"' + (o.path ? ' data-bind="' + o.path + '"' : "") + (o.rr ? " data-rr" : "") + (o.req ? " required" : "") + (o.err ? ' aria-invalid="true"' : "") + (o.ac ? ' autocomplete="' + o.ac + '"' : "");
    var ctl;
    if (tag === "select") {
      ctl = "<select" + common + ">" + o.opts.map(function (op) { return '<option value="' + esc(op[0]) + '"' + (String(val) === String(op[0]) ? " selected" : "") + ">" + esc(op[1]) + "</option>"; }).join("") + "</select>";
    } else if (tag === "textarea") {
      ctl = "<textarea" + common + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + ">" + esc(val) + "</textarea>";
    } else if ((o.type || "text") === "date") {
      var dateText = val ? formatDate(String(val), { day: "numeric", month: "short", year: "numeric" }) : "Add date";
      ctl = '<div class="jp-date-control"><button type="button" class="jp-date-trigger" data-act="date-open" data-target="' + id + '" aria-controls="' + id + '" aria-label="Choose ' + esc(o.label) + ' date">' +
        '<span class="jp-date-trigger-icon">' + icon("calendar-days") + '</span><span class="jp-date-trigger-copy"><b>' + esc(dateText) + '</b></span></button>' +
        '<input class="jp-date-native"' + common + ' type="date" value="' + esc(val) + '"' + (o.min ? ' min="' + o.min + '"' : "") + ' tabindex="-1" aria-hidden="true"></div>';
    } else {
      ctl = "<input" + common + ' type="' + (o.type || "text") + '" value="' + esc(val) + '"' + (o.min ? ' min="' + o.min + '"' : "") + (o.ph ? ' placeholder="' + esc(o.ph) + '"' : "") + ">";
    }
    return '<div class="field' + (o.err ? " invalid" : "") + '"><label for="' + id + '">' + esc(o.label) + (o.req ? ' <span class="req">*</span>' : "") + "</label>" + ctl +
      (o.hint && !o.err ? '<p class="hint">' + esc(o.hint) + "</p>" : "") + (o.err ? '<p class="err" role="alert">' + esc(o.err) + "</p>" : "") + "</div>";
  }
  function counter(label, path, min, max) {
    var v = getVal(path);
    return '<div class="field"><span class="lbl">' + esc(label) + '</span><div class="counter" role="group" aria-label="' + esc(label) + '">' +
      '<button type="button" data-act="ctr" data-path="' + path + '" data-d="-1" data-min="' + min + '" data-max="' + max + '" aria-label="Decrease ' + esc(label) + '"' + (v <= min ? " disabled" : "") + ">−</button>" +
      '<output aria-live="polite">' + v + "</output>" +
      '<button type="button" data-act="ctr" data-path="' + path + '" data-d="1" data-min="' + min + '" data-max="' + max + '" aria-label="Increase ' + esc(label) + '"' + (v >= max ? " disabled" : "") + ">+</button></div></div>";
  }

  function pageHeader(o) {
    return '<section class="page-header on-dark"><img src="' + esc(o.image || photoSrc("nyali-beach-2022")) + '" alt="" aria-hidden="true"><div class="container">' +
      (o.eyebrow ? '<p class="eyebrow">' + esc(o.eyebrow) + "</p>" : "") + "<h1>" + o.title + "</h1>" +
      (o.desc ? '<p class="lead">' + esc(o.desc) + "</p>" : "") + (o.extra || "") + "</div></section>";
  }

  function carousel(images, o) {
    o = o || {};
    if (!images.length) return '<div class="carousel"></div>';
    var id = o.id || "";
    return '<div class="carousel' + (o.wide ? " r16-10" : "") + '" data-carousel="' + id + '" data-i="0" role="group" aria-roledescription="carousel" aria-label="Accommodation images">' +
      images.map(function (im, i) { return '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" loading="' + (o.eager && i === 0 ? "eager" : "lazy") + '" class="' + (i === 0 ? "on" : "") + '" onerror="this.classList.add(\'bad\')">'; }).join("") +
      (images[0].alt ? '<p class="car-cap" aria-live="polite">' + esc(images[0].alt) + "</p>" : "") +
      (images.length > 1 ?
        '<button type="button" class="arrow prev" data-act="car" data-d="-1" aria-label="Previous image">' + icon("chevron-left") + "</button>" +
        '<button type="button" class="arrow next" data-act="car" data-d="1" aria-label="Next image">' + icon("chevron-right") + "</button>" +
        '<div class="dots">' + images.map(function (_, i) { return '<button type="button" data-act="car-go" data-go="' + i + '" aria-label="Show image ' + (i + 1) + " of " + images.length + '" class="' + (i === 0 ? "on" : "") + '"></button>'; }).join("") + "</div>" : "") + "</div>";
  }

  function accCard(a, compact, i) {
    return "<div" + rv(i) + '><article class="acc-card">' + carousel(a.images) +
      '<div class="body">' + availChip(a) + '<h3><a href="#/accommodations/' + a.id + '">' + esc(a.name) + "</a></h3>" +
      '<p class="desc">' + esc(a.description) + "</p>" +
      '<dl class="specs"><div><dt class="sr-only">Size</dt>' + icon("maximize") + "<dd>" + esc(a.sizeLabel) + "</dd></div>" +
      '<div><dt class="sr-only">Bedrooms</dt>' + icon("bed") + "<dd>" + esc(a.bedrooms) + "</dd></div>" +
      '<div><dt class="sr-only">Occupancy</dt>' + icon("users") + "<dd>" + esc(a.capacityLabel) + "</dd></div></dl>" +
      (!compact ? '<p class="xs muted mt-2">Beds: ' + esc(a.beds) + "</p>" + '<ul class="chips">' + a.amenities.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="foot"><div class="price-row"><p class="eyebrow">' + (a.customQuotation ? "Custom quotation from" : "From") + '</p><p class="price">' + fmt(lowestRate(a.rates)) + "<small>/ night</small></p></div>" +
      '<div class="actions">' + btn("View Details", { v: "dark", size: "sm", href: "#/accommodations/" + a.id }) +
      (!compact ? btn("View Rates", { v: "outline", size: "sm", act: "rates", attrs: ' data-id="' + a.id + '"' }) : "") +
      btn("Book Now", { size: "sm", act: "book", attrs: ' data-acc="' + a.id + '"' }) + "</div></div></div></article></div>";
  }

  function visibleAcc() { return ACCOMMODATIONS.filter(function (a) { return a.visible; }); }
  function findAcc(id) { return ACCOMMODATIONS.filter(function (a) { return a.id === id; })[0]; }

  /* ---------------------------------------------------------
     7. PAGES
     --------------------------------------------------------- */
  function coastalGuideHtml() {
    return '<section class="jp-coast-guide section-xl" id="discover-coast" aria-labelledby="jp-coast-title"><div class="container wide">' +
      '<div class="jp-coast-intro"><div><p class="eyebrow">THE NORTH COAST · MOMBASA</p><h2 id="jp-coast-title">Make the coast part of your stay.</h2></div><p>Nyali places you on Mombasa’s north coast, with Indian Ocean shoreline, marine experiences and the city’s Swahili heritage all part of the wider destination. Here are a few ideas to help guests plan beyond the residence.</p></div>' +
      '<div class="jp-coast-grid">' +
      '<article class="jp-coast-story jp-coast-story-main"><a class="jp-coast-image" href="#/gallery"><img src="' + esc(photoSrc("nyali-beach-palms")) + '" alt="The beachfront at Jumeirah Palms, Nyali" loading="lazy"></a><div class="jp-coast-copy"><span class="jp-coast-index">01 / THE SHORELINE</span><h3>Nyali Beach</h3><p>A stretch of Mombasa’s north-coast shoreline for beach walks, sea views and time beside the Indian Ocean. Sea conditions and tides change, so check local guidance before swimming or arranging water activities.</p><a href="' + landmarkUrl("Nyali Beach, Mombasa, Kenya") + '" target="_blank" rel="noopener noreferrer">Explore Nyali Beach ' + icon("arrow-up-right") + '</a></div></article>' +
      '<article class="jp-coast-story"><a class="jp-coast-image" href="#/gallery"><img src="' + esc(photoSrc("nyali-beach-2022")) + '" alt="The Indian Ocean seen from Jumeirah Palms" loading="lazy"></a><div class="jp-coast-copy"><span class="jp-coast-index">02 / UNDER THE SURFACE</span><h3>Mombasa Marine National Park</h3><p>A protected marine environment with coral gardens and resident marine life. Snorkelling and diving are among the experiences available through authorised operators.</p><a href="https://kws.go.ke/park/mombasa-marine-national-park-reserve/" target="_blank" rel="noopener noreferrer">Visitor information ' + icon("arrow-up-right") + '</a></div></article>' +
      '<article class="jp-coast-story"><a class="jp-coast-image" href="#/gallery"><img src="' + esc(photoSrc("nyali-fishing-boat")) + '" alt="Evening at Jumeirah Palms, Nyali" loading="lazy"></a><div class="jp-coast-copy"><span class="jp-coast-index">03 / CULTURE & HERITAGE</span><h3>Fort Jesus & Old Town</h3><p>Explore Mombasa’s layered coastal history at Fort Jesus, built by the Portuguese in the late sixteenth century and inscribed on UNESCO’s World Heritage List in 2011.</p><a href="https://whc.unesco.org/en/list/1295/" target="_blank" rel="noopener noreferrer">Discover the UNESCO site ' + icon("arrow-up-right") + '</a></div></article>' +
      '</div>' +
      '</div></section>';
  }


  function holidayPackagesHtml() {
    var packages = [
      { n: "01", name: "A coastal weekend", stay: "2 nights · 3 days", slot: "pool", alt: "Jumeirah Palms Resort pool deck", desc: "A short Nyali reset with time for the pool, beach walks and the wider Mombasa coastline." },
      { n: "02", name: "A family coast break", stay: "3 nights · 4 days", slot: "bedroom", alt: "Jumeirah Palms Resort apartment bedroom", desc: "A relaxed base for families who want apartment-style space and easy access to Nyali attractions." },
      { n: "03", name: "An extended escape", stay: "7 nights or more", slot: "ocean-view", alt: "Jumeirah Palms Resort sea-facing balcony", desc: "A longer coastal stay for remote work, relocation, repeat visits or simply more time by the ocean." }
    ];
    return '<section class="jp-holiday-section section-xl" aria-labelledby="jp-holiday-title"><div class="container wide"><div class="jp-holiday-head"><div><p class="eyebrow">PLAN YOUR MOMBASA HOLIDAY</p><h2 id="jp-holiday-title">A coast break, shaped around you.</h2></div><p>Choose a stay length to start the conversation. The reservations team will confirm available accommodation, final rates and any requested extras before a booking is accepted.</p></div><div class="jp-holiday-grid">' +
      packages.map(function (p, i) { return '<article class="jp-holiday-item jp-holiday-item-' + (i + 1) + '"><a class="jp-holiday-image" href="#/accommodations"><img src="' + esc(photoSrc(p.slot)) + '" alt="' + esc(p.alt) + '" loading="lazy"><span class="jp-holiday-number">' + p.n + '</span></a><div class="jp-holiday-copy"><p class="jp-holiday-stay">' + p.stay + '</p><h3>' + p.name + '</h3><p>' + p.desc + '</p><a href="#/contact">Request a tailored quote ' + icon("arrow-up-right") + '</a></div></article>'; }).join("") +
      '</div><div class="jp-holiday-note"><span>GOOD TO KNOW</span><p>Holiday-package prices and inclusions are quoted for your selected dates. Transfers, meals and excursions are not included unless confirmed in writing by the resort.</p></div></div></section>';
  }

  function stayPlanningHtml() {
    var steps = [
      ["01", "Choose a residence", "Compare the available accommodation types, listed capacity and features. Ask the team to confirm any details marked as provisional."],
      ["02", "Set your dates", "Enter check-in, check-out and guest numbers to view an indicative estimate. The estimate is not a live availability confirmation."],
      ["03", "Send a request", "Submit your preferred stay and the reservations team will confirm availability, final pricing and the next steps directly."]
    ];
    return '<section class="jp-plan-section section-lg" aria-labelledby="jp-plan-title"><div class="container wide"><div class="jp-plan-head"><p class="eyebrow">A SIMPLE WAY TO ARRANGE YOUR STAY</p><h2 id="jp-plan-title">From first look to confirmed plans.</h2><p>Clear information at every step, with the reservations team available when you need help.</p></div><div class="jp-plan-steps">' +
      steps.map(function (st) { return '<article class="jp-plan-step"><span>' + st[0] + '</span><h3>' + st[1] + '</h3><p>' + st[2] + '</p></article>'; }).join("") +
      '</div><div class="jp-plan-actions"><a href="#/accommodations">Compare residences ' + icon("arrow-up-right") + '</a><a href="#search" data-act="scroll-search">Check dates &amp; estimate ' + icon("arrow-up-right") + '</a><a href="#/contact">Ask the reservations team ' + icon("arrow-up-right") + '</a></div></div></section>';
  }

  function officialJumeirahReferenceHtml() {
    var images = [
      { slot: "exterior", alt: "Jumeirah Palms Resort exterior in Nyali, Mombasa", cap: "The property · Exterior" },
      { slot: "pool", alt: "Jumeirah Palms Resort pool deck", cap: "Poolside · Outdoor relaxation" },
      { slot: "bedroom", alt: "Bedroom in a Jumeirah Palms Resort apartment", cap: "The residence · Bedroom" },
      { slot: "living", alt: "Living room in a Jumeirah Palms Resort apartment", cap: "The residence · Living area" },
      { slot: "kitchen", alt: "Kitchenette in a Jumeirah Palms Resort apartment", cap: "The residence · Kitchenette" },
      { slot: "ocean-view", alt: "Jumeirah Palms Resort apartment balcony and sea outlook", cap: "Coastal outlook · Balcony" }
    ];
    return '<section class="jp-brand-reference section-lg" aria-labelledby="jp-reference-title"><div class="container wide"><div class="jp-reference-head"><div><p class="eyebrow">THE PROPERTY · NYALI, MOMBASA</p><h2 id="jp-reference-title">A closer look at Jumeirah Palms.</h2></div><p>The residences, outdoor spaces and sea-facing setting, ready for your stay.</p></div><div class="jp-reference-grid jp-property-photo-grid">' +
      images.map(function (im, i) { return '<figure class="jp-reference-figure jp-reference-' + (i + 1) + '"><a href="#/gallery"><img src="' + esc(photoSrc(im.slot)) + '" alt="' + esc(im.alt) + '" loading="lazy"></a><figcaption>' + esc(im.cap) + '</figcaption></figure>'; }).join("") +
      '</div><p class="jp-reference-more"><a href="#/gallery">See the full gallery ' + icon("arrow-up-right") + '</a></p></div></section>';
  }

  function pHome() {
    return heroHtml() + searchHtml() + homeFoodHtml() + introHtml() + featuredHtml() + amenPreviewHtml() + holidayPackagesHtml() + stayPlanningHtml() + coastalGuideHtml() + officialJumeirahReferenceHtml() + offersPreviewHtml() + testimonialsHtml() + locPreviewHtml() + finalCta();
  }

  function homeFoodHtml() {
    return '<section class="home-food"><div class="container"><div class="home-food-card"><div class="home-food-imgs">' + ["m2", "g3", "l1"].map(function (id) { return '<span class="jd-img" data-food="' + id + '"' + foodStyle(id) + ">" + icon("utensils") + "</span>"; }).join("") + '</div><div class="home-food-copy"><p class="eyebrow">Dining</p><h2 class="serif">Hungry? Order to your residence.</h2><p>Coastal dishes, grills and fresh juices, sent straight to our kitchen.</p>' + btn("Order food", { href: "#/dining" }) + "</div></div></div></section>";
  }
  function homeReviewTicker() {
    var rating = Math.max(0, Math.min(5, Number(S.guest.rating) || 0));
    var signedIn = !!S.auth.user && S.auth.status === "guest";
    var hint = S.guest.ratingSaved ? "Thank you" : (signedIn ? "Rate your stay" : "Sign in to rate");
    var stars = "";
    for (var i = 1; i <= 5; i++) {
      stars += '<button type="button" class="jp-rating-star' + (i <= rating ? ' is-active' : '') + '" data-act="guest-rate" data-v="' + i + '"' +
        (S.guest.ratingBusy ? ' disabled' : '') + ' role="radio" aria-checked="' + (rating === i) + '" aria-label="Rate ' + i + ' out of 5 stars" title="' + i + ' out of 5 stars">★</button>';
    }
    return '<div class="jp-home-review" aria-label="Guest rating"><span class="jp-home-review-label">GUEST RATING</span>' +
      '<div class="jp-rating-stars" role="radiogroup" aria-label="Rate your stay from one to five stars">' + stars + '</div>' +
      '<span class="jp-home-review-hint" aria-live="polite">' + (S.guest.ratingBusy ? 'Saving…' : hint) + '</span></div>';
  }

  function heroHtml() {
    var slides = [["hero-property", "Jumeirah Palms Resort pool and ocean-facing deck, Nyali, Mombasa"], ["exterior", "Jumeirah Palms Resort exterior, Nyali, Mombasa"], ["ocean-view", "Ocean view from Jumeirah Palms"]];
    return '<section class="hero on-dark jp-hero" aria-label="Welcome to Jumeirah Palms & Resort">' +
      homeReviewTicker() +
      slides.map(function (s, i) { return '<img class="hero-slide' + (i === 0 ? " on" : "") + '" src="' + esc(photoSrc(s[0])) + '" alt="' + (i === 0 ? esc(s[1]) : "") + '"' + (i ? ' aria-hidden="true"' : "") + ' loading="' + (i === 0 ? 'eager' : 'lazy') + '">'; }).join("") +
      '<div class="jp-hero-glow" aria-hidden="true"></div><div class="jp-hero-grain" aria-hidden="true"></div>' +
      '<div class="hero-inner jp-hero-inner"><div class="jp-hero-copy"><p class="eyebrow">Nyali · Mombasa · Kenya</p>' +
      '<div class="jp-hero-kicker"><span class="jp-kicker-orbit"><i></i><i></i><i></i></span><span>Serviced residences on the Kenyan coast</span></div>' +
      '<h1>' + esc(CONTENT.heroHeadline) + '</h1><p class="sub">' + esc(CONTENT.heroSubtext) + '</p>' +
      '<div class="cta">' + btn('Explore the residences', { size: 'lg', href: '#/accommodations' }) + btn('Plan your stay', { size: 'lg', v: 'outline-light', act: 'book' }) + '</div>' +
      '<div class="jp-hero-footnote"><span>01 / COASTAL LIVING</span><span>SHORT ESCAPES · EXTENDED STAYS</span></div></div>' +
      '<aside class="jp-hero-feature" aria-label="The Jumeirah Palms experience"><div class="jp-feature-top"><span>THE JUMEIRAH PALMS EXPERIENCE</span><span class="jp-feature-dot"></span></div>' +
      '<div class="jp-feature-emblem">' + logoMark() + '</div><p class="jp-feature-title">Room to slow down.<br><em>Space to feel at home.</em></p>' +
      '<p class="jp-feature-copy">A coastal address for weekends away, longer stays and everything in between.</p>' +
      '<a href="#search" data-act="scroll-search" class="jp-feature-link">Explore stay options ' + icon('arrow-up-right') + '</a></aside></div>' +
      '<div class="jp-hero-bottom"><span>INDIAN OCEAN · NYALI</span><span class="jp-scroll-cue"><i></i> SCROLL TO DISCOVER</span></div>' +
      '</section>';
  }

  function homeProofStrip() {
    var items = [
      ['01', 'Nyali, Mombasa', 'A coastal address on Kenya’s Indian Ocean shore'],
      ['02', 'Serviced residences', 'Furnished spaces designed around everyday comfort'],
      ['03', 'Short & extended stays', 'Enquire directly about the stay that suits you']
    ];
    return '<section class="jp-proof-strip" aria-label="At a glance"><div class="jp-proof-inner">' + items.map(function (p) {
      return '<div class="jp-proof-item"><span class="jp-proof-no">' + p[0] + '</span><div><strong>' + p[1] + '</strong><small>' + p[2] + '</small></div><span class="jp-proof-arrow">' + icon('arrow-up-right') + '</span></div>';
    }).join('') + '</div></section>';
  }

  function searchHtml() {
    var s = S.search, today = todayISO(), nights = nightsBetween(s.checkIn, s.checkOut);
    var h = '<section id="search" aria-label="Check availability" class="search jp-search"><div class="search-card"><form data-form="search" novalidate><div class="search-grid">' +
      field({ label: "Check-in", type: "date", path: "search.checkIn", min: today, rr: true }) +
      field({ label: "Check-out", type: "date", path: "search.checkOut", min: s.checkIn ? addDays(s.checkIn, 1) : today, rr: true }) +
      counter("Adults", "search.adults", 1, MAX_ADULTS) + counter("Children", "search.children", 0, MAX_CHILDREN) +
      field({ label: "Accommodation", tag: "select", path: "search.type", opts: FILTERS.map(function (f) { return [f.id, f.label]; }) }) +
      '<div class="end">' + btn(icon("calendar-check") + " Check Availability", { type: "submit", block: true, size: "lg" }) + "</div></div>" +
      '<div aria-live="polite">' + (s.error ? '<p role="alert" class="err-text mt-4">' + esc(s.error) + "</p>" : (nights > 0 ? '<p class="xs muted mt-4">' + nights + " night" + (nights > 1 ? "s" : "") + " selected</p>" : "")) + "</div></form>";
    if (s.results) {
      h += '<div class="results">' + notice("<strong>Estimated totals.</strong> Calculated from our seasonal rates. The reservations team confirms availability and the final rate.");
      if (!s.results.length) h += '<p class="small muted mt-5">No accommodation matches this type. Try “All Units”.</p>';
      else h += '<ul class="result-list">' + s.results.map(function (r) {
        return '<li class="result' + (r.fits ? "" : " dim") + '"><div><h3>' + esc(r.name) + '</h3><p class="xs muted mt-1">' + formatDate(s.checkIn) + " to " + formatDate(s.checkOut) + " · " + r.nights + " night" + (r.nights > 1 ? "s" : "") + '</p><p class="xs muted mt-1">' + esc(r.seasons) + "</p>" +
          (!r.fits ? '<p class="xs mt-2" style="color:var(--red);font-weight:500">Your party of ' + (s.adults + s.children) + " may exceed this unit’s listed occupancy (" + esc(r.capacityLabel) + ").</p>" : "") + "</div>" +
          '<div class="flex items-end justify-between gap-3 mt-4"><div><p class="eyebrow">' + (r.custom ? "Estimate, quotation required" : "Estimated total") + '</p><p class="price">' + fmt(r.total) + "</p></div>" +
          btn("Request", { size: "sm", act: "search-request", attrs: ' data-id="' + r.id + '"' }) + "</div></li>";
      }).join("") + "</ul>";
      h += "</div>";
    }
    return h + "</div></section>";
  }

  function runSearch() {
    var s = S.search, err = validateStay(s.checkIn, s.checkOut);
    s.error = err;
    if (err) { s.results = null; return; }
    var guests = s.adults + s.children;
    s.results = visibleAcc().filter(function (a) { return s.type === "all" || a.filters.indexOf(s.type) > -1; }).map(function (a) {
      var b = calculateBreakdown({ rates: a.rates, checkIn: s.checkIn, checkOut: s.checkOut, rooms: 1, addOns: {} });
      return { id: a.id, name: a.name, capacityLabel: a.capacityLabel, nights: b.nights, total: b.total, custom: !!a.customQuotation,
        seasons: groupNights(b.nightly).map(function (g) { return g.nights + " x " + SEASON_LABELS[g.season]; }).join(", "), fits: guests <= a.capacity };
    });
  }

  function introHtml() {
    var pillars = [["anchor", "Direct Nyali Beachfront", "A coastal address on the Indian Ocean in Nyali, Mombasa."], ["armchair", "Fully Furnished Residences", "Serviced apartments with kitchens and balconies, ready to live in."], ["building", "Corporate & Long-Stay Ready", "Monthly arrangements for executives and relocating professionals."]];
    return '<section class="section-lg"><div class="container"><div class="two-col"><div' + rv() + '><div class="photo-stack"><img class="a" src="' + esc(photoSrc("exterior")) + '" alt="Jumeirah Palms Resort" loading="lazy"><img class="b" src="' + esc(photoSrc("pool")) + '" alt="Pool terrace at Jumeirah Palms" loading="lazy"></div></div>' +
      "<div" + rv(1) + ">" + heading({ eyebrow: "The Jumeirah Palms experience", title: esc(CONTENT.introHeadline), desc: CONTENT.introBody }) +
      '<ul class="pillars">' + pillars.map(function (p) { return '<li class="pillar"><span class="ico-circle">' + icon(p[0]) + "</span><div><h3>" + p[1] + "</h3><p>" + p[2] + "</p></div></li>"; }).join("") + "</ul>" +
      '<p class="xs mt-6" style="color:rgba(22,22,22,.5)">Facilities and services are published only after management verification.</p></div></div></div></section>';
  }

  function featuredHtml() {
    return '<section class="section-lg bg-white"><div class="container"><div class="head-row">' + heading({ eyebrow: "Accommodations", title: "Residences made for the coast." }) + btn("View all accommodations", { v: "outline", href: "#/accommodations" }) + "</div>" +
      '<div class="card-grid three mt-14">' + visibleAcc().slice(0, 3).map(function (a, i) { return accCard(a, true, i); }).join("") + "</div></div></section>";
  }

  function bento(preview) {
    return '<div class="bento">' + AMENITIES.map(function (c, i) {
      var inner = '<img src="' + esc(photoSrc(c.image)) + '" alt="' + esc(photoAlt(c.image, c.title)) + '" loading="lazy" decoding="async"><div class="txt"><span class="ico">' + icon(c.icon) + "</span><h3>" + esc(c.title) + "</h3><p>" + esc(c.description) + '</p><span class="more">' + (preview ? "Explore amenities" : "View details") + " " + icon("arrow-up-right") + "</span></div>";
      var cls = "tile on-dark " + c.size + " reveal";
      var st = ' style="transition-delay:' + i * 60 + 'ms"';
      return preview ? '<a href="#/amenities" class="' + cls + '"' + st + ">" + inner + "</a>" : '<button type="button" class="' + cls + '"' + st + ' data-act="amenity" data-id="' + c.id + '" aria-haspopup="dialog">' + inner + "</button>";
    }).join("") + "</div>";
  }
  function amenPreviewHtml() {
    return '<section class="section-xl" aria-labelledby="amen-title"><div class="container"><div class="head-row"><div id="amen-title">' + heading({ eyebrow: "Amenities & dining", title: "Unhurried days, beautifully equipped.", desc: "Places to relax, dine and explore, all within the resort or a short walk away." }) + "</div>" + btn("All amenities", { v: "outline", href: "#/amenities" }) + '</div><div class="mt-14">' + bento(true) + "</div></div></section>";
  }

  function offersPreviewHtml() {
    return '<section class="section-lg bg-obsidian on-dark"><div class="container"><div class="two-col"><div>' + heading({ light: true, eyebrow: "Offers & long-stay", title: "Stay longer. Pay less.", desc: "Direct-booking staycations and extended-stay arrangements for corporate and relocating guests." }) +
      '<div class="flex flex-wrap gap-4 mt-8">' + btn("See offers", { href: "#/offers" }) + btn("Long-stay enquiries", { v: "outline-light", href: "#/offers" }) + "</div></div>" +
      '<div class="offer-mini"><div><p class="eyebrow">Direct booking staycation</p><p class="n">' + fmt(DIRECT_RATE) + "</p><small>per night</small></div>" +
      '<div><p class="eyebrow">Corporate &amp; relocation</p><p class="t">Monthly rates &amp; extended-stay discounts</p><small>Quotation on enquiry</small></div></div></div></div></section>';
  }

  function testimonialsBody() {
    var ok = TESTIMONIALS.filter(function (t) { return t.approved; });
    if (!ok.length) return '<div class="empty-card">' + icon("quote") + '<p class="t">Guest reviews will appear here.</p><p class="d">We only publish genuine guest reviews that management has approved. None have been added yet, so nothing is shown rather than anything invented.</p></div>';
    return '<div class="quote-grid">' + ok.map(function (t) {
      var stars = ""; for (var i = 0; i < 5; i++) stars += icon("star", i < t.rating ? "fill" : "");
      return '<figure class="quote"><div class="stars" role="img" aria-label="' + t.rating + ' out of 5 stars">' + stars + "</div><blockquote>“" + esc(t.quote) + "”</blockquote><figcaption><b>" + esc(t.displayName) + "</b><small>" + formatDate(t.date, { month: "long", year: "numeric" }) + (t.source ? " · " + esc(t.source) : "") + "</small></figcaption></figure>";
    }).join("") + "</div>";
  }
  function testimonialsHtml() {
    return '<section id="guest-reviews" class="section-xl bg-white"><div class="container">' + heading({ center: true, eyebrow: "Guest voices", title: "Words from our guests." }) + '<div class="mt-14">' + testimonialsBody() + "</div></div></section>";
  }

  function mapBox(variant, cls) {
    return '<div class="map ' + cls + '" data-map="' + variant + '"></div>';
  }
  function locPreviewHtml() {
    return '<section class="section-xl"><div class="container"><div class="two-col loc"><div>' + heading({ eyebrow: "Location", title: "Discover our location from above.", desc: "Explore Jumeirah Palms & Resort from a different perspective. Discover our location in Nyali, surrounded by the beauty of the Kenyan coast and the Indian Ocean." }) +
      '<p class="small muted mt-6">' + esc(SITE.address) + '</p><div class="mt-8">' + btn("Explore the map", { href: "#/location" }) + "</div></div>" + mapBox("preview", "h-prev") + "</div></div></section>";
  }
  function finalCta() {
    return '<section class="final-cta on-dark" aria-label="Book your stay"><img src="' + esc(photoSrc("nyali-beach-2022")) + '" alt="" aria-hidden="true" loading="lazy"><div class="container"><h2>' + esc(CONTENT.finalCtaHeadline) + '</h2><div class="mt-10">' + btn("Book Your Stay", { size: "lg", act: "book" }) + "</div></div></section>";
  }

  /* ---- about ---- */
  function pAbout() {
    var values = [["Coastal luxury", "Architecture and interiors that feel refined, calm and open to the sea."], ["Swahili warmth", "Hospitality rooted in the generosity of the Kenyan coast."], ["Room to live", "Furnished residences with kitchens and balconies, built for longer stays too."]];
    return pageHeader({ eyebrow: "About", title: "Coastal hospitality, thoughtfully designed.", desc: "Serviced residences on the Kenyan coast for short escapes and longer stays.", image: photoSrc("exterior") }) +
      '<section class="section-lg"><div class="container"><div class="two-col"><div' + rv() + '><h2 class="h2" style="font-size:3rem;line-height:1.1">' + esc(CONTENT.aboutTitle) + '</h2><p class="mt-6 muted" style="line-height:1.7;color:rgba(22,22,22,.75)">' + esc(CONTENT.aboutBody) + '</p><div class="flex flex-wrap gap-3 mt-8">' + btn("View accommodations", { href: "#/accommodations" }) + btn("Contact us", { v: "outline", href: "#/contact" }) + "</div></div>" +
      '<img class="about-photo" src="' + esc(photoSrc("hero-coast")) + '" alt="Nyali Beach coastline near the resort in Mombasa, Kenya; nearby location photograph, not a property photograph" loading="lazy"></div>' +
      '<ul class="about-values">' + values.map(function (v) { return "<li><h3>" + v[0] + "</h3><p>" + v[1] + "</p></li>"; }).join("") + "</ul></div></section>";
  }

  /* ---- accommodations ---- */
  function pAccommodations() {
    var vis = visibleAcc();
    var counts = FILTERS.map(function (f) { return { id: f.id, label: f.label, count: f.id === "all" ? vis.length : vis.filter(function (a) { return a.filters.indexOf(f.id) > -1; }).length }; });
    var list = S.filter === "all" ? vis : vis.filter(function (a) { return a.filters.indexOf(S.filter) > -1; });
    return pageHeader({ eyebrow: "Accommodations", title: "Find your coastal residence.", desc: "Studios, one-bedroom apartments and an executive penthouse, each designed for comfort on the Kenyan coast." }) +
      '<section class="section" aria-label="Accommodation catalogue"><div class="container"><div role="tablist" aria-label="Filter accommodations" class="pills">' +
      counts.map(function (f) { return '<button type="button" role="tab" class="pill" aria-selected="' + (S.filter === f.id) + '" data-act="filter" data-id="' + f.id + '">' + esc(f.label) + ' <span class="n">(' + f.count + ")</span></button>"; }).join("") + "</div>" +
      '<p class="small muted mt-6" aria-live="polite">Showing ' + list.length + " of " + vis.length + ' units</p><div class="card-grid xl-three mt-8">' + list.map(function (a, i) { return accCard(a, false, i); }).join("") + "</div>" +
      (!list.length ? '<p class="text-center muted mt-10">No units match this filter.</p>' : "") +
      '<div class="mt-10">' + notice("Prices are per room per night and exclude optional add-ons.") + "</div></div></section>";
  }

  function pDetail(id) {
    var a = findAcc(id);
    if (!a) return pageHeader({ title: "Accommodation not found" }) + '<div class="container text-center section"><p class="muted">We could not find that accommodation.</p><div class="mt-6">' + btn("View all accommodations", { href: "#/accommodations" }) + "</div></div>";
    if (S.est.accId !== id) S.est = { accId: id, checkIn: "", checkOut: "", adults: 2, children: 0 };
    var similar = visibleAcc().filter(function (x) { return x.id !== a.id; }).slice(0, 2);
    var specs = [["maximize", "Size", a.sizeLabel], ["bed", "Bedrooms", a.bedrooms], ["bath", "Bathrooms", a.bathrooms], ["bed", "Beds", a.beds], ["users", "Occupancy", a.capacityLabel]];
    return pageHeader({ eyebrow: "Accommodation", title: esc(a.name), desc: a.tagline, image: a.images[0] && a.images[0].src, extra: '<div class="back"><a href="#/accommodations">← All accommodations</a></div>' }) +
      '<div class="container section"><div class="detail-grid"><div class="min-w-0 detail">' +
      '<div class="rounded-shadow" data-gallery="main">' + carousel(a.images, { wide: true, eager: true, id: "main" }) + "</div>" +
      '<div class="thumbs hide-scrollbar" aria-label="Image thumbnails">' + a.images.map(function (im, i) { return '<button type="button" data-act="thumb" data-go="' + i + '" aria-label="Image ' + (i + 1) + '" aria-pressed="' + (i === 0) + '"><img src="' + esc(im.src) + '" alt="" loading="lazy"></button>'; }).join("") + "</div>" +
      "<h2>Overview</h2><p class=\"lead\">" + esc(a.longDescription) + "</p>" +
      "<h2>Specifications</h2><dl class=\"spec-grid\">" + specs.map(function (s) { return '<div class="spec-box">' + icon(s[0]) + '<div><dt class="eyebrow">' + s[1] + "</dt><dd>" + esc(s[2]) + "</dd></div></div>"; }).join("") + "</dl>" +
      "<h2>Facilities</h2><ul class=\"tick-list\">" + a.amenities.map(function (x) { return "<li>" + icon("check") + esc(x) + "</li>"; }).join("") + "</ul>" +
      "<h2>Occupancy</h2><p class=\"small mt-4\" style=\"color:rgba(22,22,22,.75)\">" + esc(a.capacityLabel) + ". Please confirm the exact occupancy limit when you enquire.</p>" +
      "<h2>Seasonal pricing</h2>" + rateTable(a) +
      (a.customQuotation ? '<div class="mt-4">' + notice("Priced by quotation. The rates shown are the starting price per night.") + "</div>" : "") +
      
      '</div><aside class="sticky-aside" aria-label="Availability and booking"><div id="estimator">' + estimatorHtml(a) + '</div><div class="mt-4">' + btn("Start a booking request", { v: "dark", size: "lg", block: true, act: "book", attrs: ' data-acc="' + a.id + '"' }) + "</div></aside></div>" +
      (similar.length ? '<div class="mt-24"><h2 class="h2" style="font-size:3rem">Similar accommodations</h2><div class="card-grid mt-8">' + similar.map(function (x, i) { return accCard(x, true, i); }).join("") + "</div></div>" : "") + "</div>";
  }
  function rateTable(a) {
    return '<div class="rate-table"><table><caption class="sr-only">Nightly rates by season</caption><thead><tr><th scope="col">Season</th><th scope="col" class="hide-sm">Period</th><th scope="col" class="right">Per night</th></tr></thead><tbody>' +
      SEASON_CAL.map(function (s) { return '<tr><th scope="row">' + s.label + '</th><td class="hide-sm">' + s.period + '</td><td class="right per">' + fmt(a.rates[s.season]) + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  function estimatorHtml(a) {
    var e = S.est, today = todayISO();
    var err = e.checkIn && e.checkOut ? validateStay(e.checkIn, e.checkOut) : null;
    var b = e.checkIn && e.checkOut && !err ? calculateBreakdown({ rates: a.rates, checkIn: e.checkIn, checkOut: e.checkOut, rooms: 1, addOns: {} }) : null;
    var over = e.adults + e.children > a.capacity;
    var msg = bookingWaMessage({ accName: a.name, checkIn: e.checkIn, checkOut: e.checkOut, adults: e.adults, children: e.children, price: b ? fmt(b.total) : "" });
    return '<div class="estimator"><h3>Check dates &amp; estimate</h3><div class="form-grid cols-2 mt-5">' +
      field({ label: "Check-in", type: "date", path: "est.checkIn", min: today, rr: true }) + field({ label: "Check-out", type: "date", path: "est.checkOut", min: e.checkIn ? addDays(e.checkIn, 1) : today, rr: true }) +
      counter("Adults", "est.adults", 1, 8) + counter("Children", "est.children", 0, 6) + "</div>" +
      '<div aria-live="polite">' + (err ? '<p role="alert" class="err-text mt-4">' + esc(err) + "</p>" : "") +
      (over ? '<p class="xs mt-3" style="color:var(--red);font-weight:500">Your party exceeds the listed occupancy (' + esc(a.capacityLabel) + ").</p>" : "") +
      (b ? '<div class="estimate-box"><p class="xs muted">' + formatDate(e.checkIn) + " to " + formatDate(e.checkOut) + " · " + b.nights + " night" + (b.nights > 1 ? "s" : "") + "</p><ul>" +
        groupNights(b.nightly).map(function (g) { return "<li><span>" + g.nights + " x " + SEASON_LABELS[g.season] + " @ " + fmt(g.rate) + "</span><span>" + fmt(g.nights * g.rate) + "</span></li>"; }).join("") +
        (b.discount > 0 ? '<li class="disc"><span>' + esc(b.discountLabel) + "</span><span>-" + fmt(b.discount) + "</span></li>" : "") + '</ul><p class="total"><span class="eyebrow">' + (a.customQuotation ? "Estimate" : "Estimated total") + "</span><b>" + fmt(b.total) + "</b></p></div>" : "") + "</div>" +
      '<div class="mt-5">' + notice("Estimate only, calculated on this website. It is not live availability and not a confirmed price.") + "</div>" +
      '<div class="flex flex-wrap gap-3 mt-5">' + btn("Book Now", { act: "book-est", attrs: ' data-acc="' + a.id + '"' }) + btn("Ask on WhatsApp", { v: "outline", href: waUrl(msg), ext: true }) + "</div></div>";
  }

  /* ---- amenities ---- */
  function pAmenities() {
    return pageHeader({ eyebrow: "Amenities & dining", title: "Everything within easy reach.", desc: "Slow mornings by the pool, coastal dining and effortless convenience.", image: photoSrc("pool") }) +
      '<section class="section"><div class="container">' + bento(false) + '<div class="mt-10">' + notice("Select any tile for details. These categories are proposals: no facility is advertised as existing until management verifies it.") + "</div></div></section>";
  }

  /* ---- offers ---- */
  function pOffers() {
    return pageHeader({ eyebrow: "Offers & long-stay", title: "Stay longer. Pay less.", desc: "Promotions for direct bookings and tailored arrangements for corporate and relocating guests." }) +
      '<section id="offers" class="section-lg bg-obsidian on-dark" aria-label="Offers and long-stay" style="padding-top:80px"><div class="container"><div class="offers-grid" style="margin-top:0">' +
      '<div' + rv() + '><article class="offer gold">' + icon("percent") + "<h3>Direct Booking Staycation</h3>" +
      '<p class="big">' + fmt(DIRECT_RATE) + "<small>per night</small></p><p class=\"xs mt-1\" style=\"color:rgba(255,255,255,.5)\">Our direct booking rate.</p>" +
      '<ul class="ticks">' + CONTENT.directBenefits.map(function (b) { return "<li>" + icon("check") + esc(b) + "</li>"; }).join("") + "</ul>" +
      '<div class="actions">' + btn("Request this offer", { act: "book" }) + "</div></article></div>" +
      "<div" + rv(1) + '><article class="offer">' + icon("briefcase") + "<h3>Corporate &amp; Relocation</h3><p class=\"small mt-4\" style=\"color:rgba(255,255,255,.7)\">For executives, corporate travellers, relocating professionals and extended-stay guests.</p>" +
      '<ul class="ticks">' + CONTENT.corporateBenefits.map(function (b) { return "<li>" + icon("check") + esc(b) + "</li>"; }).join("") + "</ul>" +
      '<div class="tiers"><p class="eyebrow">Automatic stay discounts in the booking estimate</p><ul>' + LONG_STAY.slice().reverse().map(function (t) { return "<li>" + t.minNights + "+ nights: " + t.percent + "% off the room subtotal</li>"; }).join("") + "</ul></div>" +
      '<div class="actions">' + btn("Make an enquiry", { act: "enquiry" }) + btn("Contact us", { v: "outline-light", href: "#/contact" }) + "</div></article></div></div>" +
      '<div class="mt-8">' + notice("Offers, discounts and monthly rates are confirmed with your booking.", true) + "</div></div></section>";
  }

  /* ---- gallery ---- */
  function galleryList() { return S.galCat === "All" ? GALLERY : GALLERY.filter(function (g) { return g.category === S.galCat; }); }
  function pGallery() {
    var list = galleryList();
    var used = GALLERY_CATS.filter(function (c) { return GALLERY.some(function (g) { return g.category === c; }); });
    var tabs = ["All"].concat(used);
    if (tabs.indexOf(S.galCat) < 0) S.galCat = "All";
    var hero = GALLERY[0] ? GALLERY[0].src : photoSrc("hero-property");
    return pageHeader({ eyebrow: "Gallery", title: "Inside Jumeirah Palms.", desc: "The residences, the pool deck and the Indian Ocean, as you will find them in Nyali.", image: hero }) +
      '<section class="section jp-gallery" aria-label="Photo gallery"><div class="container wide">' +
      '<div class="jp-gal-bar"><div role="tablist" aria-label="Gallery categories" class="jp-gal-tabs">' +
      tabs.map(function (t) {
        var n = t === "All" ? GALLERY.length : GALLERY.filter(function (g) { return g.category === t; }).length;
        return '<button type="button" role="tab" class="jp-gal-tab" aria-selected="' + (S.galCat === t) + '" data-act="galcat" data-id="' + esc(t) + '">' + esc(t) + '<span>' + n + '</span></button>';
      }).join("") + '</div></div>' +
      (list.length ? '<ul class="jp-gal-grid">' + list.map(function (g, i) {
        return '<li class="jp-gal-cell' + (i % 7 === 0 ? ' is-feature' : '') + '"><button type="button" class="jp-gal-item" data-act="lb" data-i="' + i + '" aria-label="Open photo: ' + esc(g.alt) + '"><img src="' + esc(thumb(g.src)) + '" alt="' + esc(g.alt) + '" loading="' + (i < 8 ? "eager" : "lazy") + '" decoding="async"><span class="jp-gal-cap"><small>' + esc(g.category) + '</small><b>' + esc(g.alt) + '</b></span></button></li>';
      }).join("") + '</ul>' : '<p class="text-center muted mt-10">No photos in this category yet.</p>') +
      '<div class="jp-gal-cta"><p>Seen a residence you like?</p>' + btn("Plan your stay", { act: "book" }) + '</div>' +
      '</div></section>';
  }
  function hiRes(u) {
    return String(u).replace(/([?&]w=)1400/, "$13840").replace(/im_w=1200/, "im_w=2560").replace("/max1024x768/", "/max1920x1080/");
  }
  function thumb(u) {
    return String(u).replace(/([?&]w=)1400/, "$11400");
  }
  function warmGallery() {
    if (navigator.connection && navigator.connection.saveData) return;
    GALLERY.slice(0, 30).forEach(function (g) { var im = new Image(); im.decoding = "async"; im.src = thumb(g.src); });
  }
  window.addEventListener("load", function () { setTimeout(warmGallery, 1500); });
  function lbPad(n) { return (n < 10 ? "0" : "") + n; }
  function lbTitle(c) { var w = String(c).split(" "); return "<span>" + esc(w[0]) + "</span>" + (w.length > 1 ? " <em>" + esc(w.slice(1).join(" ")) + "</em>" : ""); }
  function lightboxHtml() {
    var list = galleryList(), n = list.length, g = list[S.lb];
    if (!g) return "";
    var canFs = !!(document.fullscreenEnabled && $("#lb-root") && $("#lb-root").requestFullscreen);
    var rail = list.map(function (x, i) {
      return '<button type="button" class="lb2-thumb' + (i === S.lb ? " on" : "") + '" data-act="lb-go" data-i="' + i + '" aria-label="Photo ' + (i + 1) + ": " + esc(x.alt) + '"' + (i === S.lb ? ' aria-current="true"' : "") + '><img src="' + esc(thumb(x.src)) + '" alt="" loading="lazy" decoding="async"></button>';
    }).join("");
    return '<div class="lb2 on-dark" role="dialog" aria-modal="true" aria-label="Photo viewer"><div class="lb2-panel">' +
      '<img class="lb2-bg" fetchpriority="high" src="' + esc(g.src) + '" onerror="this.onerror=null;this.src=this.dataset.lo" data-lo="' + esc(g.src) + '" alt="' + esc(g.alt) + '">' +
      '<div class="lb2-shade"></div>' +
      '<p class="lb2-brand">Jumeirah <em>Palms</em></p>' +
      '<div class="lb2-tools">' + (canFs ? '<button type="button" data-act="lb-full" aria-label="Toggle full screen">' + icon("maximize") + "</button>" : "") + '<button type="button" class="lb2-close" data-act="lb-close" aria-label="Close viewer">' + icon("x") + "</button></div>" +
      '<div class="lb2-title"><p class="lb2-eyebrow"><i></i>' + esc(g.category) + '</p><h2>' + esc(g.alt) + "</h2></div>" +
      '<div class="lb2-info"><p class="lb2-cap">' + esc(g.alt) + '</p><span class="lb2-tag">' + esc(g.category) + '</span><a class="lb2-cta" href="#/booking" data-act="book">Reserve a stay <b>→</b></a></div>' +
      '<div class="lb2-count" aria-live="polite"><button type="button" class="lb2-arrow" data-act="lb-nav" data-d="-1" aria-label="Previous photo">←</button>' +
      '<div class="lb2-num"><strong>' + lbPad(S.lb + 1) + "</strong><span> / " + n + '</span><div class="lb2-bar"><i style="width:' + ((S.lb + 1) / n * 100).toFixed(2) + '%"></i></div></div>' +
      '<button type="button" class="lb2-arrow" data-act="lb-nav" data-d="1" aria-label="Next photo">→</button></div>' +
      '<div class="lb2-rail hide-scrollbar" aria-label="Photo thumbnails">' + rail + "</div></div></div>";
  }

  /* ---- location ---- */
  function pLocation() {
    return pageHeader({ eyebrow: "Location", title: "Nyali, Mombasa.", desc: "Mount Kenya Road, near Reef Hotel. Explore our surroundings from above.", image: photoSrc("drone") }) +
      '<section class="section-lg bg-sand"><div class="container">' + heading({ eyebrow: "Location", title: "Discover our location from above.", desc: "Explore Jumeirah Palms & Resort from a different perspective. Discover our location in Nyali, surrounded by the beauty of the Kenyan coast and the Indian Ocean." }) +
      '<div class="loc-grid">' + mapBox("full", "h-460") + '<aside class="loc-aside" aria-label="Location information"><h3>' + esc(SITE.name) + '</h3><ul class="info-list"><li>' + icon("map-pin") + esc(SITE.address) + '</li><li style="align-items:center">' + icon("phone") + '<a href="' + SITE.phoneHref + '">' + SITE.phone + "</a></li></ul>" +
      '<div class="stack">' + btn(icon("navigation") + " Directions", { href: directionsUrl(), ext: true, block: true, v: "dark" }) + btn("Explore on Google Maps " + icon("external"), { href: exploreUrl(), ext: true, block: true, v: "outline" }) + btn("Book your stay", { block: true, act: "book" }) + "</div>" +
      '<h4 class="eyebrow mt-8" style="font-family:var(--font-sans)">Nearby</h4><ul class="nearby">' + MAPS.landmarks.map(function (l) {
        return '<li data-lm="' + l.id + '"><a href="' + landmarkUrl(l.query) + '" target="_blank" rel="noopener noreferrer" data-lm-link>' + esc(l.name) + icon("external") + '</a><button type="button" data-act="lm" data-id="' + l.id + '" hidden>' + esc(l.name) + "<small>Show on map</small></button></li>";
      }).join("") + "</ul></aside></div>" +
      '<div class="mt-6">' + notice("Map provided by Google Maps.") + "</div></div></section>" + coastalGuideHtml() + stayPlanningHtml();
  }

  /* ---- contact ---- */
  function pContact() {
    var c = S.contact, rows = [["phone", "Telephone", SITE.phone, SITE.phoneHref, false], ["message-circle", "WhatsApp", SITE.phone, waUrl(), true], ["mail", "Reservations email", SITE.email, "mailto:" + SITE.email, false], ["map-pin", "Address", SITE.address, "", false]];
    return pageHeader({ eyebrow: "Contact", title: "We would love to hear from you.", desc: "Reach the reservations team by phone, WhatsApp or email." }) +
      '<section class="section"><div class="container"><div class="contact-grid"><div class="min-w-0"><ul class="contact-list">' +
      rows.map(function (r) { return "<li><span class=\"ico-circle\">" + icon(r[0]) + '</span><div class="min-w-0"><p class="eyebrow">' + r[1] + "</p>" + (r[3] ? '<a href="' + esc(r[3]) + '"' + (r[4] ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + esc(r[2]) + "</a>" : "<p>" + esc(r[2]) + "</p>") + "</div></li>"; }).join("") +
      '</ul><div class="mt-8">' + btn("Get directions", { href: directionsUrl(), ext: true, v: "dark" }) + '</div></div><div class="min-w-0">' + contactForm(c) + "</div></div>" +
      '<div class="mt-16">' + mapBox("preview", "h-380") + "</div></div></section>";
  }
  function contactForm(c) {
    if (c.done) return '<div class="done-card" role="status">' + icon("check-circle") + "<h3>" + (c.sent ? "Message sent" : "Message not delivered") + "</h3><p>" + (c.sent ? "Thank you. Our reservations team has received your message and will reply shortly. For anything urgent, use WhatsApp or phone." : "We could not deliver your message online, so it was only kept in this browser and <strong>has not been sent</strong>. Please contact the team now by WhatsApp, phone or email.") + "</p>" +
      '<div class="row">' + btn("Send on WhatsApp", { href: waUrl("Hello Jumeirah Palms & Resort. This is " + c.v.name + ".\n" + c.v.message), ext: true }) + btn("Write another", { v: "outline", act: "contact-again" }) + "</div></div>";
    return '<form class="form-card" data-form="contact" novalidate aria-label="Contact enquiry form"><h3>Send an enquiry</h3>' +
      field({ label: "Full name", req: true, path: "contact.v.name", err: c.e.name, ac: "name" }) +
      '<div class="form-grid cols-2">' + field({ label: "Email", req: true, type: "email", path: "contact.v.email", err: c.e.email, ac: "email" }) + field({ label: "Phone (optional)", type: "tel", path: "contact.v.phone", err: c.e.phone, ac: "tel" }) + "</div>" +
      field({ label: "Message", req: true, tag: "textarea", path: "contact.v.message", err: c.e.message, ph: "Dates, guests, questions…" }) +
      notice(fbReady() ? "Your message goes straight to our reservations team." : "You appear to be offline. Please reach us on WhatsApp or email.") + "<div>" + btn("Submit enquiry", { type: "submit", size: "lg" }) + "</div></form>";
  }

  /* ---- FAQ ---- */
  function pFaq() {
    return pageHeader({ eyebrow: "FAQ", title: "Good to know.", desc: "Answers to common questions about your stay." }) +
      '<section class="section"><div class="container narrow-4"><div class="faq">' + FAQS.map(function (f) {
        var open = S.faqOpen === f.id;
        return '<div><h3><button type="button" aria-expanded="' + open + '" aria-controls="faq-' + f.id + '" data-act="faq" data-id="' + f.id + '">' + esc(f.q) + icon("chevron-down") + '</button></h3><div id="faq-' + f.id + '" role="region" class="ans"' + (open ? "" : " hidden") + ">" + esc(f.a) + "</div></div>";
      }).join("") + '</div><div class="text-center mt-10"><p class="small muted">Still have a question?</p><div class="mt-4">' + btn("Contact us", { href: "#/contact" }) + "</div></div></div></section>";
  }

  /* ---- legal ---- */
  function pPrivacy() {
    return pageHeader({ eyebrow: "Legal", title: "Privacy policy." }) + '<section class="section"><div class="container narrow-3"><div class="legal">' +
      notice("Draft template. Management and legal counsel must review and approve this text before launch, including compliance with the Kenya Data Protection Act, 2019.") +
      "<h2>Information we may collect</h2><p>When you contact us or make an enquiry we may collect your name, email address, telephone or WhatsApp number, country and any details you choose to share about your stay.</p>" +
      "<h2>How we use it</h2><p>We use this information to respond to enquiries, discuss availability and rates, and arrange your stay. We do not sell personal information.</p>" +
      "<h2>How we use your details</h2><p>When you submit a booking request or enquiry, the details you enter (name, email, phone, stay dates and requests) are sent to our database, provided by Google Firebase, and are visible only to authorised Jumeirah Palms &amp; Resort staff. We use them to respond to you and manage your stay.</p>" +
      '<h2>Your choices</h2><p>You may ask us to access, correct or delete your information by contacting <a href="mailto:' + SITE.email + '">' + SITE.email + "</a>.</p>" +
      "<h2>Third-party services</h2><p>Maps are provided by Google Maps and WhatsApp links open WhatsApp. Those services have their own privacy policies.</p></div></div></section>";
  }
  function pTerms() {
    return pageHeader({ eyebrow: "Legal", title: "Terms & conditions." }) + '<section class="section"><div class="container narrow-3"><div class="legal">' +
      notice("Draft template. Management and legal counsel must review and approve these terms before launch.") +
      "<h2>Reservations</h2><p>A reservation is confirmed only when Jumeirah Palms &amp; Resort replies to you directly and confirms it. Estimates shown on this website are not live availability and are not confirmed prices.</p>" +
      "<h2>Check-in and checkout</h2><p>Check-in: " + POLICY.checkIn + ". Checkout: " + POLICY.checkOut + ".</p>" +
      "<h2>Deposit</h2><p>A refundable security deposit may apply: " + POLICY.deposit + ".</p>" +
      "<h2>Conduct</h2><p>Parties: " + POLICY.parties + ". Guests are responsible for damage to the property during their stay.</p>" +
      "<h2>Transfers and extras</h2><p>Airport transfers: " + POLICY.transfers + ".</p>" +
      "<h2>Cancellation</h2><p>Cancellation terms depend on your dates and rate, and are shared with your reservation confirmation.</p>" +
      "<h2>Currency</h2><p>Prices are set in Kenya shillings. USD values are approximate and shown for convenience.</p></div></div></section>";
  }

  /* ---- booking ---- */
  function bookingBreakdown() {
    var d = S.draft, a = findAcc(d.accommodationId);
    if (!a || validateStay(d.checkIn, d.checkOut)) return null;
    return calculateBreakdown({ rates: a.rates, checkIn: d.checkIn, checkOut: d.checkOut, rooms: d.rooms, addOns: d.addOns });
  }
  function pBooking() {
    var d = S.draft, a = findAcc(d.accommodationId), b = bookingBreakdown(), today = todayISO();
    var guests = d.adults + d.children, over = a ? guests > a.capacity * d.rooms : false;
    var steps = ["Reservation", "Guest details", "Review"];
    var h = pageHeader({ eyebrow: "Reservation", title: "Reserve your stay.", desc: "Choose your dates and residence, then send your reservation request to our team." }) +
      '<section class="section" style="padding:64px 0"><div class="container"><ol class="steps" aria-label="Booking steps">' + steps.map(function (s, i) {
        return '<li class="' + (i === S.step ? "cur" : i < S.step ? "done" : "") + '"' + (i === S.step ? ' aria-current="step"' : "") + ">" + (i < S.step ? icon("check") : "<span>" + (i + 1) + "</span>") + " " + s + "</li>";
      }).join("") + '</ol><div class="booking-grid"><div class="panel"><div style="margin-bottom:32px">' + notice(fbReady() ? "This is a reservation <b>request</b>. It does not check live availability, does not take payment, and is not confirmed until our team replies to you." : "You appear to be offline. Your request will be kept on this device; please also send it to us on WhatsApp.") + "</div>";

    if (S.step === 0) {
      h += '<div class="stack-6"><h2>Reservation</h2>' +
        field({ label: "Accommodation", req: true, tag: "select", path: "draft.accommodationId", rr: true, opts: [["", "Select an accommodation…"]].concat(visibleAcc().map(function (x) { return [x.id, x.name]; })) }) +
        '<div class="form-grid cols-2">' + field({ label: "Check-in", req: true, type: "date", path: "draft.checkIn", min: today, rr: true }) + field({ label: "Check-out", req: true, type: "date", path: "draft.checkOut", min: d.checkIn ? addDays(d.checkIn, 1) : today, rr: true }) + "</div>" +
        '<div class="form-grid cols-3">' + counter("Adults", "draft.adults", 1, MAX_ADULTS) + counter("Children", "draft.children", 0, MAX_CHILDREN) + counter("Rooms", "draft.rooms", 1, MAX_ROOMS) + "</div>" +
        (over && a ? '<p class="err-text">Your party of ' + guests + " may exceed the listed occupancy (" + esc(a.capacityLabel) + "). The resort will confirm what is possible.</p>" : "") +
        '<fieldset><legend class="eyebrow" style="margin-bottom:12px;display:block">Optional add-ons</legend><div class="stack-5" style="gap:12px">' +
        Object.keys(ADD_ONS).map(function (k) {
          var x = ADD_ONS[k];
          return '<label class="addon"><span><input type="checkbox" data-bind="draft.addOns.' + k + '" data-rr' + (d.addOns[k] ? " checked" : "") + '><span><b>' + x.label + "</b><small>" + x.note + "</small></span></span><span class=\"small\" style=\"font-weight:600\">" + fmt(x.price) + "</span></label>";
        }).join("") + "</div></fieldset>" +
        (S.stayError ? '<p role="alert" class="err-text">' + esc(S.stayError) + "</p>" : "") + "<div>" + btn("Continue", { size: "lg", act: "step0" }) + "</div></div>";
    } else if (S.step === 1) {
      var e = S.guestErrors;
      var guestPrompt = S.auth.status === "guest" ? '<p class="auth-prefilled">' + icon("check-circle") + ' Saved guest profile loaded. <a href="#/account">Manage your details</a>.</p>' : '<p class="auth-prefilled">Already have an account? <a href="#/account?next=/booking">Sign in to autofill your details</a> or <a href="#/account?next=/booking" data-act="guest-open-signup">create an account</a>.</p>';
      h += '<div class="stack-5"><h2>Guest details</h2>' + guestPrompt + field({ label: "Full name", req: true, path: "draft.guest.fullName", err: e.fullName, ac: "name" }) +
        '<div class="form-grid cols-2">' + field({ label: "Email", req: true, type: "email", path: "draft.guest.email", err: e.email, ac: "email" }) + field({ label: "Phone number", req: true, type: "tel", path: "draft.guest.phone", err: e.phone, ac: "tel" }) +
        field({ label: "WhatsApp number", type: "tel", path: "draft.guest.whatsapp", err: e.whatsapp, hint: "Optional. Leave blank if the same as phone." }) + field({ label: "Country", req: true, path: "draft.guest.country", err: e.country, ac: "country-name" }) + "</div>" +
        field({ label: "Special requests", tag: "textarea", path: "draft.guest.specialRequests", err: e.specialRequests }) +
        '<div class="flex flex-wrap gap-3">' + btn("Back", { v: "outline", act: "step-back", attrs: ' data-to="0"' }) + btn("Review", { size: "lg", act: "step1" }) + "</div></div>";
    } else if (a && b) {
      var g = d.guest, plural = function (n, w) { return n + " " + w + (n === 1 ? "" : "s"); };
      var rows = [["Accommodation", a.name], ["Dates", formatDate(d.checkIn) + " to " + formatDate(d.checkOut)], ["Nights", String(b.nights)],
        ["Guests", plural(d.adults, "adult") + ", " + d.children + " child" + (d.children === 1 ? "" : "ren") + " · " + plural(d.rooms, "room")],
        ["Guest", g.fullName], ["Contact", g.email + " · " + g.phone], ["Country", g.country], ["Add-ons", b.addOnLines.length ? b.addOnLines.map(function (l) { return l.label; }).join(", ") : "None"]];
      h += '<div class="stack-6"><h2>Review your request</h2><dl class="kv">' + rows.map(function (r) { return '<div><dt class="eyebrow">' + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" +
        (g.specialRequests ? '<p style="border:1px solid rgba(22,22,22,.1);border-radius:16px;padding:16px" class="small"><span class="eyebrow" style="display:block">Special requests</span>' + esc(g.specialRequests) + "</p>" : "") +
        '<p class="big-price">' + fmt(b.total) + " <small>estimated total</small></p>" + notice("No payment is requested or taken here. Our team will confirm availability and arrange payment with you directly.") +
        '<div class="flex flex-wrap gap-3">' + btn("Back", { v: "outline", act: "step-back", attrs: ' data-to="1"' }) + btn(S.busy ? "Creating summary…" : "Create booking request summary", { size: "lg", act: "submit-booking", disabled: S.busy }) + "</div></div>";
    } else {
      h += '<div class="stack-6"><h2>Review your request</h2><p class="muted">Please go back and choose an accommodation and valid dates.</p><div>' + btn("Back to start", { v: "outline", act: "step-back", attrs: ' data-to="0"' }) + "</div></div>";
    }
    h += "</div>" + estimateSide(a, b) + "</div></div></section>";
    return h;
  }
  function estimateSide(a, b) {
    var d = S.draft;
    var h = '<aside class="estimate-side on-dark" aria-label="Price summary"><h2>Your estimate</h2>' + (a ? '<p class="small mt-2" style="color:rgba(255,255,255,.7)">' + esc(a.name) + "</p>" : '<p class="small mt-2" style="color:rgba(255,255,255,.6)">Choose an accommodation to begin.</p>');
    if (b) {
      h += '<div class="rows"><p style="color:rgba(255,255,255,.6)">' + formatDate(d.checkIn) + " to " + formatDate(d.checkOut) + " · " + b.nights + " night" + (b.nights > 1 ? "s" : "") + " · " + d.rooms + " room" + (d.rooms > 1 ? "s" : "") + "</p>" +
        groupNights(b.nightly).map(function (g) { return '<div><span class="sub">' + g.nights + " x " + SEASON_LABELS[g.season] + " @ " + fmt(g.rate) + (d.rooms > 1 ? " x " + d.rooms : "") + "</span><span>" + fmt(g.nights * g.rate * d.rooms) + "</span></div>"; }).join("") +
        b.addOnLines.map(function (l) { return '<div><span class="sub">' + esc(l.label) + "</span><span>" + fmt(l.amount) + "</span></div>"; }).join("") +
        (b.discount > 0 ? '<div style="color:var(--gold)"><span>' + esc(b.discountLabel) + "</span><span>-" + fmt(b.discount) + "</span></div>" : "") +
        '<div class="total"><span class="eyebrow">' + (a && a.customQuotation ? "Estimate" : "Estimated total") + "</span><b>" + fmt(b.total) + "</b></div></div>";
    } else h += '<p class="small mt-5" style="color:rgba(255,255,255,.6)">Select dates to see a nightly breakdown.</p>';
    return h + '<p class="xs mt-5" style="line-height:1.6;color:rgba(255,255,255,.5)">Estimate only. Not live availability, not a confirmed price. No payment is taken.</p></aside>';
  }

  function pSummary() {
    var bk = readLocal("last-booking-request", null);
    var head = pageHeader({ eyebrow: "Booking request summary", title: "Request summary." });
    if (!bk) return head + '<div class="container text-center section"><p class="serif h-3xl">No booking request found.</p><p class="small muted mt-2">Start a request to see a summary here.</p><div class="mt-6">' + btn("Start a booking request", { href: "#/booking" }) + "</div></div>";
    var a = findAcc(bk.accommodationId), n = nightsBetween(bk.checkIn, bk.checkOut);
    var rows = [["Accommodation", a ? a.name : bk.accommodationId], ["Check-in", formatDate(bk.checkIn)], ["Check-out", formatDate(bk.checkOut)], ["Nights", String(n)],
      ["Guests", bk.adults + " adult" + (bk.adults > 1 ? "s" : "") + ", " + bk.children + " child" + (bk.children === 1 ? "" : "ren")], ["Rooms", String(bk.rooms)], ["Guest", bk.guest.fullName], ["Email", bk.guest.email], ["Phone", bk.guest.phone], ["WhatsApp", bk.guest.whatsapp || "Same as phone"], ["Country", bk.guest.country]];
    var msg = bookingWaMessage({ accName: a && a.name, checkIn: bk.checkIn, checkOut: bk.checkOut, adults: bk.adults, children: bk.children, price: fmt(bk.estimatedTotal), reference: bk.reference });
    return head + '<section class="section" style="padding:64px 0"><div class="container narrow-4">' + '<div role="alert"' + (bk.sent ? " hidden" : "") + ' class="demo-banner' + (bk.sent ? " ok" : "") + '">' + icon(bk.sent ? "check-circle" : "alert") + '<div><p class="t">' + (bk.sent ? "REQUEST RECEIVED — NOT YET CONFIRMED." : bk.mode === "cloud" ? "REQUEST NOT DELIVERED." : "NOT SENT.") + '</p><p class="d">' + (bk.sent ? "Our reservations team has your request and will confirm availability and payment details by email or WhatsApp. Availability is not guaranteed until you receive our confirmation. No payment has been taken." : "We could not reach our system, so this request was only kept in your browser and <strong>has not been received</strong> by Jumeirah Palms &amp; Resort. Please send it to the team with the WhatsApp button below.") + '</p></div></div>' +
      '<div class="panel mt-8" style="padding:28px"><div class="flex flex-wrap items-end justify-between gap-4"><div><p class="eyebrow">Reference</p><p class="serif" style="font-size:2.25rem">' + esc(bk.reference) + '</p></div><div style="text-align:right"><p class="eyebrow">Request status</p><p id="sum-status" class="small" style="font-weight:600;text-transform:uppercase;letter-spacing:.1em">' + (bk.sent ? "Received · awaiting confirmation" : "Not submitted") + '</p></div></div>' +
      '<dl class="kv mt-8">' + rows.map(function (r) { return '<div><dt class="eyebrow">' + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + '</dl><p class="mt-8" style="border-top:1px solid rgba(22,22,22,.1);padding-top:24px"><span class="eyebrow" style="display:block">Estimated price</span><span class="big-price" style="font-size:3rem">' + fmt(bk.estimatedTotal) + '</span> <span class="xs muted">estimate, not a confirmed price</span></p>' +
      '<div class="flex flex-wrap gap-3 mt-8">' + btn("Send WhatsApp enquiry", { href: waUrl(msg), ext: true }) + btn("Back to accommodations", { v: "outline", href: "#/accommodations", act: "reset-draft" }) + btn("Print", { v: "ghost", act: "print" }) + "</div></div></div></section>";
  }

  /* ---------------------------------------------------------
     7b. STAFF / ADMIN / OWNER PORTAL  (#/staff)
         staff = operations · admin = + team, rates, activity · owner = + insights
     --------------------------------------------------------- */
  var seen = { sig: null, b: 0, e: 0 };
  var cloudInit = false;
  S.auth = { status: "loading", user: null, profile: null, err: null, busy: false };
  function roundOwner() {
    if (!isStaffRoute() || !staffRole()) return;
    $$("div:not([data-rd]),section:not([data-rd]),article:not([data-rd]),aside:not([data-rd]),table:not([data-rd]),input:not([data-rd]),select:not([data-rd]),textarea:not([data-rd]),button:not([data-rd])").forEach(function (e) {
      if (!e.closest(".staff, .modal")) return;
      e.setAttribute("data-rd", "");
      var cs = getComputedStyle(e), r = cs.borderTopLeftRadius;
      var boxed = (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") || parseFloat(cs.borderTopWidth) > 0;
      if (!boxed || r.indexOf("%") > -1 || e.matches(".staff, .chef, .s-shell, .s-top, .s-side, .chef-top, input[type=checkbox], input[type=radio]")) return;
      if (parseFloat(r) < 14) e.style.setProperty("border-radius", "16px", "important");
      if (e.matches("div,section,article,aside") && e.clientHeight > 44 && e.textContent.trim() && parseFloat(cs.paddingLeft) < 12 && !e.querySelector("img,table")) {
        e.style.setProperty("padding-left", "16px", "important"); e.style.setProperty("padding-right", "16px", "important");
      }
      if (e.tagName === "TABLE") { e.style.borderCollapse = "separate"; e.style.borderSpacing = "0"; e.style.overflow = "hidden"; }
    });
  }
  var roundQueued = false;
  new MutationObserver(function () { if (roundQueued) return; roundQueued = true; requestAnimationFrame(function () { roundQueued = false; roundOwner(); }); }).observe(document.body, { childList: true, subtree: true });
  function isStaffRoute() { return route.parts[0] === "staff" || route.parts[0] === "chef"; }
  function staffMode() { return fbReady() ? "cloud" : (window.JPFB_FAILED ? "unavailable" : "wait"); }
  function staffRole() { return S.auth.profile ? S.auth.profile.role : null; }
  function staffRank() { return ROLE_RANK[staffRole()] || 0; }
  function staffName() { return (S.auth.profile && (S.auth.profile.name || S.auth.profile.email)) || (S.auth.user && S.auth.user.email) || ""; }
  function kes(n) { return "KES " + Math.round(n || 0).toLocaleString("en-KE"); }
  function kesShort(n) { return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e3 ? Math.round(n / 1e3) + "k" : String(Math.round(n)); }

  var STATUS = { pending: "Pending", confirmed: "Confirmed", completed: "Completed", cancelled: "Cancelled" };
  var ENQ_STATUS = { "new": "New", replied: "Replied", closed: "Closed" };
  var ROLE_LABEL = { staff: "Staff / worker", chef: "Chef / kitchen", admin: "Manager", owner: "Owner" };
  var STAFF_TABS = [
    ["dashboard", "Dashboard", "layout", 1], ["reservations", "Reservations", "calendar-check", 1], ["enquiries", "Guest enquiries", "mail", 1], ["kitchen", "Kitchen orders", "utensils", 1, true],
    ["team", "Team & permissions", "users", 2], ["approvals", "Access requests", "shield", 2, true], ["activity", "Activity log", "clipboard-list", 2, true], ["insights", "Analytics", "layout", 3, true], ["rates", "Rates & prices", "sliders", 2], ["photos", "Gallery", "images", 2]
  ];
  var PAY_METHODS = ["M-Pesa", "Cash", "Card", "Bank transfer", "Other"];

  function badge(st, label) { return '<span class="s-badge s-' + esc(st) + '">' + esc(label || st) + "</span>"; }
  function fmtStamp(v) {
    if (!v) return "";
    var d = new Date(v); if (isNaN(d)) return esc(v);
    return d.toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }
  function waPhone(p) {
    var d = String(p || "").replace(/[^\d+]/g, "");
    if (d.charAt(0) === "+") return d.slice(1);
    if (d.charAt(0) === "0") return "254" + d.slice(1);
    return d;
  }
  function waTo(phone, msg) { return "https://wa.me/" + waPhone(phone) + "?text=" + encodeURIComponent(msg); }

  function toast(msg) {
    var box = $("#toasts"); if (!box) { box = document.createElement("div"); box.id = "toasts"; document.body.appendChild(box); }
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    box.appendChild(t);
    setTimeout(function () { t.classList.add("out"); }, 5200); setTimeout(function () { t.remove(); }, 5800);
  }
  function beep() {
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      var c = new C(), o = c.createOscillator(), g = c.createGain();
      o.type = "sine"; o.frequency.value = 880; g.gain.value = 0.06; o.connect(g); g.connect(c.destination);
      o.start(); o.stop(c.currentTime + 0.18); setTimeout(function () { c.close(); }, 400);
    } catch (e) { /* ignore */ }
  }
  /* ---- notification centre, tutorials, kitchen menu ---- */
  var NC = (function () {
    var KEY = "notifs-v1", items = null;
    function load() { if (items) return items; var v = readLocal(KEY, []); items = Array.isArray(v) ? v : []; return items; }
    function save() { writeLocal(KEY, items.slice(0, 50)); }
    function unread() { return load().filter(function (n) { return !n.read; }).length; }
    function badge() { var c = unread(); return c > 99 ? "99+" : String(c); }
    function bell(kind) {
      var c = unread();
      return '<a href="#/" class="nc-bell nc-' + kind + (c ? " has-new" : "") + '" data-nc="open" aria-label="Notifications' + (c ? ", " + c + " new" : "") + '">' + icon("bell") + '<span class="nc-label">Alerts</span><b class="nc-badge"' + (c ? "" : " hidden") + ">" + badge() + "</b></a>";
    }
    function ago(iso) { var m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000); return m < 1 ? "just now" : m < 60 ? m + " min ago" : m < 1440 ? Math.floor(m / 60) + " h ago" : Math.floor(m / 1440) + " d ago"; }
    function paintPanel() {
      var p = $("#nc-panel"); if (!p) return; var list = load();
      $(".nc-list", p).innerHTML = list.length ? list.map(function (n) {
        return '<button type="button" class="nc-item' + (n.read ? "" : " unread") + '" data-nc-go="' + esc(n.id) + '"><i></i><span><b>' + esc(n.title) + "</b><em>" + esc(n.body) + "</em><small>" + ago(n.at) + "</small></span></button>";
      }).join("") : '<p class="nc-empty">No notifications yet.</p>';
    }
    function refresh() {
      var c = unread();
      $$(".nc-bell").forEach(function (el) { el.classList.toggle("has-new", c > 0); var b = $(".nc-badge", el); if (b) { b.textContent = badge(); b.hidden = !c; } });
      paintPanel();
    }
    function add(o) {
      load();
      if (o.key && items.some(function (n) { return n.key === o.key; })) return;
      items.unshift({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), key: o.key || "", title: o.title || "Notification", body: o.body || "", href: o.href || "", at: new Date().toISOString(), read: false });
      items = items.slice(0, 50); save(); refresh();
      toast(o.title + " · tap the bell");
    }
    function stay(s) {
      var ok = s.status === "confirmed" || s.status === "completed";
      add({ key: "stay:" + s.reference + ":" + s.status, title: s.status === "confirmed" ? "Booking confirmed" : s.status === "cancelled" ? "Booking cancelled" : "Stay update", body: stayToast(s), href: ok ? "#/receipt/" + encodeURIComponent(s.reference) : "#/track?ref=" + encodeURIComponent(s.reference) });
    }
    function close() { var p = $("#nc-panel"); if (p) p.remove(); }
    function open() {
      close();
      var p = document.createElement("div"); p.id = "nc-panel"; p.className = "nc-scrim";
      p.innerHTML = '<div class="nc-card" role="dialog" aria-modal="true" aria-label="Notifications"><div class="nc-head"><h3>Notifications</h3><span><button type="button" data-nc="readall">Mark all read</button><button type="button" data-nc="clear">Clear</button><button type="button" data-nc="close" aria-label="Close">&times;</button></span></div><div class="nc-list"></div></div>';
      document.body.appendChild(p); paintPanel();
    }
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-nc],[data-nc-go],.nc-scrim"); if (!t) return;
      if (t.classList.contains("nc-scrim")) { if (e.target === t) close(); return; }
      e.preventDefault(); e.stopPropagation();
      var a = t.getAttribute("data-nc"), g = t.getAttribute("data-nc-go");
      if (g) {
        var n = load().filter(function (x) { return x.id === g; })[0];
        if (n) { n.read = true; save(); }
        close(); refresh();
        if (n && n.href) location.hash = n.href.charAt(0) === "#" ? n.href : "#" + n.href;
        return;
      }
      if (a === "open") open();
      else if (a === "close") close();
      else if (a === "readall") { load().forEach(function (x) { x.read = true; }); save(); refresh(); }
      else if (a === "clear") { items = []; save(); refresh(); }
    }, true);
    return { add: add, stay: stay, bell: bell, refresh: refresh };
  })();

  var TUT = (function () {
    var T = {
      guest: ["Welcome guide", [
        ["The menu", "Tap the round menu button at the top to reach every page: residences, dining, gallery, location and more."],
        ["Book a stay", "Open Accommodations, choose your dates and send a reservation request. Our team confirms it for you."],
        ["The bell", "Every update about your booking or food order lands in the bell. Tap a notification to jump straight to it."],
        ["Order food", "Open Order Food, add dishes and choose where to deliver. Look out for Today's best from the chef."],
        ["Your account", "Use the people icon to sign in or create an account so your details are saved for next time."],
        ["Install the app", "Tap the download icon beside the menu button to add the app to your phone."]
      ]],
      staff: ["Staff guide", [
        ["Reservations", "New requests appear on your desk. Open one to accept, decline or add a note."],
        ["Enquiries", "Guest messages arrive in Enquiries. Reply by WhatsApp or email from the card."],
        ["Kitchen", "Open the Kitchen tab to see live food orders and move them from new to delivered."],
        ["The bell", "New requests, enquiries and orders are collected in the bell at the top."],
        ["Guest site", "The external-link icon takes you back to the guest website. Sign out when you finish."]
      ]],
      admin: ["Manager guide", [
        ["Dashboard", "See bookings, enquiries and activity at a glance, then act on anything pending."],
        ["Payments and receipts", "Record payments, print or email receipts from a booking."],
        ["Team", "Approve staff and chef applications and switch accounts on or off."],
        ["Prices", "Update rates in the Prices tab. Changes apply to the guest site straight away."],
        ["Photos", "Long-press (phone) or right-click (computer) any photo on the guest site to change it. The Photos tab manages the guest gallery."],
        ["The bell", "Every alert is saved in the bell so nothing is missed."]
      ]],
      owner: ["Owner guide", [
        ["Executive board", "Revenue, occupancy and trends are on your board. Use the period buttons to change the range."],
        ["Team and roles", "Approve admins, owners, staff and chefs, and change roles from the Team tab."],
        ["Prices and photos", "Edit prices, and long-press or right-click any photo on the guest site to replace it everywhere it appears."],
        ["Activity", "The Activity tab records who changed what."],
        ["The bell", "All alerts are collected in the bell."]
      ]],
      kitchen: ["Kitchen guide", [
        ["Orders board", "New orders appear on the left. Move each one to Preparing, Ready and Delivered."],
        ["Sound", "Switch the new order sound on or off at the top."],
        ["Menu", "Tap Menu to post a new dish and choose Today's best. Guests see it on the dining page."],
        ["Guest site", "Tap Guest site to go back to the guest website."]
      ]]
    }, cur = null, i = 0;
    function btnHtml(kind, label) { return '<button type="button" class="tut-btn" data-tut="' + kind + '" aria-label="Tutorial" title="Tutorial">' + icon("help") + (label ? "<span>" + label + "</span>" : "") + "</button>"; }
    function kindFor(role) { return role === "owner" ? "owner" : role === "admin" ? "admin" : "staff"; }
    function paint() {
      var d = T[cur], s = d[1][i], last = i === d[1].length - 1;
      var el = $("#tut"); if (!el) return;
      el.innerHTML = '<div class="tut-card" role="dialog" aria-modal="true" aria-label="' + esc(d[0]) + '"><p class="tut-eyebrow">' + esc(d[0]) + " · " + (i + 1) + "/" + d[1].length + "</p><h3>" + esc(s[0]) + "</h3><p>" + esc(s[1]) + '</p><div class="tut-dots">' + d[1].map(function (x, k) { return "<i" + (k === i ? ' class="on"' : "") + "></i>"; }).join("") + '</div><div class="tut-row"><button type="button" data-tutn="skip">Skip</button>' + (i ? '<button type="button" data-tutn="back">Back</button>' : "") + '<button type="button" class="tut-next" data-tutn="next">' + (last ? "Done" : "Next") + "</button></div></div>";
    }
    function open(kind) {
      if (!T[kind]) return; cur = kind; i = 0;
      var el = $("#tut"); if (!el) { el = document.createElement("div"); el.id = "tut"; el.className = "tut-scrim"; document.body.appendChild(el); }
      S.menu = false; var d = $("#mobile-drawer"); if (d) d.classList.remove("open"); var o = $("#radial-navigation"); if (o) o.classList.remove("open");
      paint();
    }
    function close() { var el = $("#tut"); if (el) el.remove(); }
    document.addEventListener("click", function (e) {
      var o = e.target.closest && e.target.closest("[data-tut]");
      if (o) { e.preventDefault(); e.stopPropagation(); open(o.getAttribute("data-tut")); return; }
      var n = e.target.closest && e.target.closest("[data-tutn]");
      if (n) {
        e.preventDefault(); e.stopPropagation();
        var a = n.getAttribute("data-tutn"), len = T[cur][1].length;
        if (a === "skip") close(); else if (a === "back") { i = Math.max(0, i - 1); paint(); } else if (i >= len - 1) close(); else { i++; paint(); }
        return;
      }
      if (e.target.classList && e.target.classList.contains("tut-scrim")) close();
    }, true);
    return { btn: btnHtml, kind: kindFor };
  })();
  function tutBtn(k, l) { return TUT.btn(k, l); }

  var MenuX = (function () {
    var doc = null, started = false, last = "";
    function cur() { if (!doc) { var v = readLocal("menu-extra-v1", null); doc = { items: (v && v.items) || [], best: (v && v.best) || null }; } return doc; }
    function apply(d) {
      doc = { items: (d && d.items) || [], best: (d && d.best) || null };
      for (var i = MENU.length - 1; i >= 0; i--) if (MENU[i].custom) { delete MENU_BY_ID[MENU[i].id]; MENU.splice(i, 1); }
      doc.items.forEach(function (x) {
        if (!x || !x.id || MENU_BY_ID[x.id]) return;
        var m = { id: String(x.id), cat: x.cat, name: String(x.name || ""), desc: String(x.desc || ""), price: Number(x.price) || 0, tags: x.tags || [], custom: true };
        MENU.push(m); MENU_BY_ID[m.id] = m;
      });
    }
    function best() { var b = cur().best; if (!b || b.date !== todayISO() || !MENU_BY_ID[b.id]) return null; return { item: MENU_BY_ID[b.id], note: b.note || "" }; }
    function banner() {
      var b = best(); if (!b) return "";
      return '<section class="jd-best" aria-label="Today\'s best"><div><p class="jd-best-eyebrow">' + icon("star") + " Today's best</p><h2 class=\"serif\">" + esc(b.item.name) + "</h2><p>" + esc(b.note || b.item.desc) + '</p></div><div class="jd-best-side"><b class="jd-price">' + kes(b.item.price) + '</b><button type="button" class="jd-add" data-act="cart-add" data-id="' + esc(b.item.id) + '">' + icon("plus") + " Add</button></div></section>";
    }
    function manager() {
      var b = best(), opts = MENU.map(function (m) { return '<option value="' + esc(m.id) + '"' + (b && b.item.id === m.id ? " selected" : "") + ">" + esc(m.name) + "</option>"; }).join("");
      var cats = MENU_CATS.map(function (c) { return '<option value="' + c[0] + '">' + esc(c[1]) + "</option>"; }).join("");
      var mine = cur().items.map(function (x) { return "<li><span><b>" + esc(x.name) + "</b> · " + kes(x.price) + '</span><button type="button" data-mx="del" data-id="' + esc(x.id) + '">Remove</button></li>'; }).join("");
      return '<div class="mx"><section class="mx-card"><h3>Today\'s best</h3><p class="xs">Shown on the guest dining page for today only.</p><select id="mx-best">' + opts + '</select><input id="mx-note" maxlength="140" placeholder="Short note, e.g. Fresh catch of the day" value="' + esc(b ? b.note : "") + '"><div class="mx-row"><button type="button" class="mx-go" data-mx="best">Set today\'s best</button><button type="button" data-mx="best-clear">Clear</button></div></section>' +
        '<section class="mx-card"><h3>Post a new dish</h3><input id="mx-name" maxlength="80" placeholder="Dish name"><select id="mx-cat">' + cats + '</select><textarea id="mx-desc" maxlength="200" rows="2" placeholder="Description"></textarea><input id="mx-price" type="number" min="0" inputmode="numeric" placeholder="Price in KES"><input id="mx-tags" maxlength="60" placeholder="Tags, comma separated (optional)"><button type="button" class="mx-go" data-mx="add">Post dish</button></section>' +
        '<section class="mx-card"><h3>Dishes you posted</h3>' + (mine ? '<ul class="mx-list">' + mine + "</ul>" : '<p class="xs">None yet.</p>') + "</section></div>";
    }
    function save(next, msg) {
      if (!fbReady() || !window.JPFB.saveMenu) { toast("Sign in online to update the menu."); return; }
      next.updatedAt = new Date().toISOString();
      window.JPFB.saveMenu(next).then(function () { apply(next); last = JSON.stringify(next); writeLocal("menu-extra-v1", { items: next.items, best: next.best }); toast(msg); render(); })
        .catch(function (er) { toast("Could not save the menu (" + ((er && (er.code || er.message)) || "error") + ")."); });
    }
    function val(id) { var el = document.getElementById(id); return el ? el.value.trim() : ""; }
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-mx]"); if (!t) return;
      e.preventDefault(); e.stopPropagation();
      var a = t.getAttribute("data-mx"), d = cur(), next = { items: d.items.slice(), best: d.best };
      if (a === "view") { S.staff.chefView = S.staff.chefView === "menu" ? "orders" : "menu"; render(); }
      else if (a === "best") { var id = val("mx-best"); if (!MENU_BY_ID[id]) return; next.best = { id: id, note: val("mx-note"), date: todayISO() }; save(next, "Today's best updated."); }
      else if (a === "best-clear") { next.best = null; save(next, "Today's best cleared."); }
      else if (a === "del") { var did = t.getAttribute("data-id"); next.items = next.items.filter(function (x) { return x.id !== did; }); if (next.best && next.best.id === did) next.best = null; save(next, "Dish removed."); }
      else if (a === "add") {
        var name = val("mx-name"), price = Number(val("mx-price"));
        if (!name) { toast("Enter the dish name."); return; }
        if (!(price > 0)) { toast("Enter a price greater than 0."); return; }
        next.items.push({ id: "x" + Date.now().toString(36), cat: val("mx-cat") || "mains", name: name, desc: val("mx-desc"), price: Math.round(price), tags: val("mx-tags").split(",").map(function (s) { return s.trim(); }).filter(Boolean).slice(0, 4) });
        save(next, "Dish posted. Guests can order it now.");
      }
    }, true);
    function start() {
      apply(cur());
      var go = function () {
        if (started || !window.JPFB || !window.JPFB.subscribeMenu) return; started = true;
        window.JPFB.subscribeMenu(function (d) {
          var sig = JSON.stringify(d || null); if (sig === last) return; last = sig;
          apply(d); writeLocal("menu-extra-v1", { items: doc.items, best: doc.best });
          if (!typingNow() && !S.modal && (route.path === "/dining" || route.parts[0] === "chef" || route.parts[0] === "staff")) render();
        }, function () { /* keep local copy */ });
      };
      go(); window.addEventListener("jpfb-ready", go);
    }
    return { start: start, banner: banner, manager: manager };
  })();

  var DL = (function () {
    function btn() {
      var ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream, sa = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone;
      if (sa || (!window.__jpInstallEvt && !ios)) return "";
      return '<button type="button" class="dl-btn" data-jp="install" aria-label="Install app" title="Install app">' + icon("download") + "</button>";
    }
    return { btn: btn };
  })();
  function installBtn() { return DL.btn(); }
  window.addEventListener("jp-install-ready", function () { if (navRoot) renderNav(); });

  function desktopNotify(title, body) {
    try { if ("Notification" in window && Notification.permission === "granted") new Notification(title, { body: body, icon: "logo-192.png" }); } catch (e) { /* ignore */ }
  }
  function logAct(action, ref, detail) {
    Data.logActivity({ at: new Date().toISOString(), by: staffName(), role: staffRole() || "", action: action, ref: ref || "", detail: detail || "" });
  }

  /* ---- money helpers ---- */
  function paidOf(b) { return (b.payments || []).reduce(function (s, p) { return s + (Number(p.amount) || 0); }, 0); }
  function balanceOf(b) { return Math.max(0, (b.estimatedTotal || 0) - paidOf(b)); }
  function bookingLines(b) {
    var a = findAcc(b.accommodationId), lines = [];
    if (b.pricing && b.pricing.lines) return b.pricing;
    if (a && b.checkIn && b.checkOut) {
      var br = calculateBreakdown({ rates: a.rates, checkIn: b.checkIn, checkOut: b.checkOut, rooms: b.rooms || 1, addOns: b.addOns || {} });
      groupNights(br.nightly).forEach(function (g) { lines.push({ label: g.nights + " night" + (g.nights > 1 ? "s" : "") + " · " + SEASON_LABELS[g.season] + " @ " + kes(g.rate) + ((b.rooms || 1) > 1 ? " x " + b.rooms + " rooms" : ""), amount: g.nights * g.rate * (b.rooms || 1) }); });
      br.addOnLines.forEach(function (l) { lines.push({ label: l.label, amount: l.amount }); });
      if (br.discount > 0) lines.push({ label: br.discountLabel, amount: -br.discount });
    }
    return { lines: lines, total: b.estimatedTotal };
  }

  /* ---- guest and team identity helpers ---- */
  function authProviderButtons(context) {
    return '<div class="auth-provider-grid" aria-label="Alternative sign-in methods">' +
      '<button type="button" class="auth-provider" data-auth-provider="google" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.76h3.56c2.08-1.92 3.28-4.74 3.28-8.09Z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.56-2.76c-.99.66-2.25 1.06-3.72 1.06-2.86 0-5.28-1.93-6.15-4.52H2.17v2.84A11 11 0 0 0 12 23Z"/><path fill="#FBBC05" d="M5.85 14.12A6.6 6.6 0 0 1 5.5 12c0-.74.13-1.46.35-2.12V7.04H2.17A11 11 0 0 0 1 12c0 1.78.43 3.46 1.17 4.96l3.68-2.84Z"/><path fill="#EA4335" d="M12 5.36c1.62 0 3.07.56 4.21 1.67l3.16-3.16C17.45 2.22 14.97 1 12 1a11 11 0 0 0-9.83 6.04l3.68 2.84C6.72 7.29 9.14 5.36 12 5.36Z"/></svg><span>Continue with Google</span></button>' +
      '<button type="button" class="auth-provider" data-auth-provider="apple" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.37 12.98c.02 2.1 1.84 2.8 1.86 2.81-.02.05-.29 1.01-.96 2-.58.86-1.18 1.72-2.13 1.74-.93.02-1.23-.56-2.29-.56-1.06 0-1.39.54-2.27.58-.91.04-1.6-.93-2.18-1.79-1.19-1.73-2.1-4.88-.88-7.01.6-1.06 1.67-1.73 2.83-1.75.88-.02 1.71.61 2.26.61.55 0 1.58-.75 2.67-.64.46.02 1.75.19 2.58 1.42-.07.04-1.54.9-1.53 2.59ZM14.62 6.95c.48-.58.8-1.38.71-2.18-.69.03-1.52.46-2.02 1.04-.44.51-.83 1.33-.73 2.11.77.06 1.56-.39 2.04-.97Z"/></svg><span>Continue with Apple</span></button>' +
      '<button type="button" class="auth-provider" data-auth-provider="microsoft" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#F25022" d="M2 2h9.2v9.2H2z"/><path fill="#7FBA00" d="M12.8 2H22v9.2h-9.2z"/><path fill="#00A4EF" d="M2 12.8h9.2V22H2z"/><path fill="#FFB900" d="M12.8 12.8H22V22h-9.2z"/></svg><span>Continue with Microsoft</span></button>' +
      '<button type="button" class="auth-provider" data-auth-provider="facebook" data-auth-context="' + esc(context) + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.88 11.86v-8.4H7.08V12h3.04V9.36c0-3 1.79-4.66 4.52-4.66 1.31 0 2.68.23 2.68.23v2.95h-1.51c-1.49 0-1.95.92-1.95 1.86V12h3.32l-.53 3.46h-2.79v8.4A12 12 0 0 0 24 12z"/></svg><span>Continue with Facebook</span></button>' +
      '</div><p class="auth-provider-note">Google, Apple, Microsoft and Facebook need to be enabled and configured in Firebase Authentication before their buttons can sign users in.</p>';
  }
  function authDivider() { return '<div class="auth-divider"><span>OR</span></div>'; }
  function applyGuestProfile(p) {
    p = p || {}; S.guest.profile = p;
    S.guest.name = p.name || p.displayName || S.guest.name || "";
    S.guest.email = p.email || (S.auth.user && S.auth.user.email) || S.guest.email || "";
    S.guest.phone = p.phone || S.guest.phone || ""; S.guest.whatsapp = p.whatsapp || S.guest.whatsapp || "";
    S.guest.country = p.country || S.guest.country || "Kenya";
    S.guest.rating = Math.max(0, Math.min(5, Number(p.rating) || 0));
    S.guest.ratingSaved = S.guest.rating > 0;
    S.draft.guest.fullName = S.guest.name; S.draft.guest.email = S.guest.email;
    S.draft.guest.phone = S.guest.phone; S.draft.guest.whatsapp = S.guest.whatsapp; S.draft.guest.country = S.guest.country;
  }
  function guestAccountPage() {
    var g = S.guest, signed = !!S.auth.user && S.auth.status === "guest";
    if (S.auth.user && S.auth.profile && ROLE_RANK[S.auth.profile.role]) return '<section class="auth-page"><div class="auth-card"><p class="eyebrow">TEAM ACCOUNT</p><h1>You are signed in to the team system.</h1><p class="small muted mt-3">Your current account has ' + esc(ROLE_LABEL[S.auth.profile.role] || S.auth.profile.role) + ' access. Use the staff portal to open your workspace.</p><div class="mt-6">' + btn("Open staff portal", { href: "#/staff" }) + ' ' + btn("Sign out", { v: "outline", act: "guest-logout" }) + '</div></div></section>';
    if (S.auth.user && S.auth.status === "loading") return '<section class="auth-page"><div class="auth-card"><p class="eyebrow">GUEST ACCOUNT</p><h1>Loading your details…</h1><p class="small muted mt-3">Connecting securely to your saved guest profile.</p></div></section>';
    if (signed) return '<section class="auth-page"><div class="auth-card"><p class="eyebrow">YOUR JUMEIRAH PALMS ACCOUNT</p><h1>Welcome back.</h1><p class="small muted mt-2">Your guest details are saved securely and can be filled into future reservation requests.</p><form data-form="guest-profile" class="auth-form mt-6" novalidate>' +
      field({ label: "Full name", req: true, path: "guest.name", ac: "name" }) + field({ label: "Email address", type: "email", path: "guest.email", ac: "email" }) +
      '<div class="form-grid cols-2">' + field({ label: "Phone number", type: "tel", path: "guest.phone", ac: "tel" }) + field({ label: "WhatsApp number", type: "tel", path: "guest.whatsapp", ac: "tel" }) + '</div>' +
      field({ label: "Country", path: "guest.country", ac: "country-name" }) + (g.err ? '<p class="err-text" role="alert">' + esc(g.err) + '</p>' : '') +
      '<div class="flex flex-wrap gap-3">' + btn(g.busy ? "Saving…" : "Save guest details", { type: "submit", disabled: g.busy }) + btn("Continue booking", { v: "outline", href: "#/booking" }) + btn("Sign out", { v: "ghost", act: "guest-logout" }) + tutBtn("guest", "Tutorial") + '</div></form></div></section>';
    var signup = g.mode === "signup";
    return pHome() + '<div class="login-pop" role="dialog" aria-modal="true" aria-label="Log in or sign up"><div class="login-card"><a class="login-x" href="#/" aria-label="Close">' + icon("x") + '</a><h1>' + (signup ? 'Create your account' : 'Log in or sign up') + '</h1><p class="login-sub">' + (signup ? 'Save your details once and make future reservation requests faster.' : 'Sign in to use your saved guest details when making a reservation.') + '</p>' + authProviderButtons("guest") + authDivider() +
      '<form data-form="' + (signup ? 'guest-signup' : 'guest-login') + '" class="auth-form" novalidate>' +
      (signup ? field({ label: "Full name", req: true, path: "guest.name", ac: "name", err: g.errName }) : '') +
      field({ label: "Email address", req: true, type: "email", path: "guest.email", ac: "email" }) +
      (signup ? '<div class="form-grid cols-2">' + field({ label: "Phone number", type: "tel", path: "guest.phone", ac: "tel" }) + field({ label: "WhatsApp number", type: "tel", path: "guest.whatsapp", ac: "tel" }) + '</div>' + field({ label: "Country", path: "guest.country", ac: "country-name" }) : '') +
      field({ label: "Password", req: true, type: "password", path: "guest.password", ac: signup ? "new-password" : "current-password", err: g.errPassword, hint: signup ? "Use at least 8 characters." : "" }) +
      (g.err ? '<p class="err-text" role="alert">' + esc(g.err) + '</p>' : '') + btn(g.busy ? "Please wait…" : (signup ? "Create guest account" : "Continue"), { type: "submit", size: "lg", block: true, disabled: g.busy }) +
      '</form><p class="auth-switch">' + (signup ? 'Already registered? <a href="#/account" data-act="guest-mode" data-mode="login">Sign in</a>' : 'New to Jumeirah Palms? <a href="#/account" data-act="guest-mode" data-mode="signup">Create an account</a>') + '</p></div></div>';
  }
  function teamAccessPage() {
    var a = S.staff.apply, signed = !!S.auth.user;
    if (signed && S.auth.profile && ROLE_RANK[S.auth.profile.role]) { location.hash = "#/staff"; return connecting(); }
    return '<section class="auth-page auth-team-page"><div class="auth-card"><a class="auth-back" href="#/staff">← Back to team sign in</a><p class="eyebrow">TEAM ACCESS APPLICATION</p><h1>Request resort access.</h1><p class="small muted mt-2">Create your sign-in or use Google, Apple, Microsoft or Facebook. Every new team account stays locked until an administrator or owner approves it.</p>' +
      (signed ? '<div class="auth-account-hint">Signed in as <b>' + esc(S.auth.user.email || '') + '</b>. Submit your requested access level below.</div>' : authProviderButtons("team")) +
      (!signed ? authDivider() : '') + '<form data-form="team-register" class="auth-form mt-6" novalidate>' +
      field({ label: "Full name", req: true, path: "staff.apply.name", ac: "name" }) +
      (signed ? '<p class="auth-prefilled">Account email: <b>' + esc(S.auth.user.email || '') + '</b></p>' : field({ label: "Work email address", req: true, type: "email", path: "staff.apply.email", ac: "email" })) +
      field({ label: "Requested role", tag: "select", path: "staff.apply.role", opts: [["staff", "Staff / worker"], ["chef", "Chef / kitchen"], ["admin", "Manager"], ["owner", "Owner"]] }) +
      (!signed ? field({ label: "Create password", req: true, type: "password", path: "staff.apply.password", ac: "new-password", hint: "At least 8 characters. Your account remains inactive until approval." }) : '') +
      (a.err ? '<p class="err-text" role="alert">' + esc(a.err) + '</p>' : '') + btn(a.busy ? "Submitting request…" : (signed ? "Submit access request" : "Create account & request access"), { type: "submit", block: true, size: "lg", disabled: a.busy }) +
      '</form><p class="auth-privacy">Submitting a request does not grant access. Managers may approve staff accounts; admin and owner roles require owner approval.</p></div></section>';
  }

  /* ---- login / gates ---- */
  function connecting() { return '<section class="s-login"><div class="s-login-card text-center">' + logo("dark") + '<p class="small muted mt-6" role="status">Connecting to the secure reservations system…</p></div></section>'; }
  function staffUnavailable() { return '<section class="s-login"><div class="s-login-card"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">SECURE TEAM ACCESS</p><h1>Portal temporarily unavailable</h1><p class="small muted mt-3">The secure sign-in service could not be reached. Staff, admin and owner access is disabled until Firebase Authentication reconnects. This protects private resort information.</p><div class="mt-6">' + notice("Check the Firebase configuration and network connection, then reload this page. The public guest website remains available.") + '</div><div class="mt-6">' + btn("Try again", { act: "staff-retry" }) + ' <a class="btn btn-outline" href="#/">Guest website</a></div></div></section>'; }
  function staffLogin() {
    var st = S.staff;
    return '<section class="s-login"><div class="s-login-card"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">SECURE TEAM ACCESS</p><h1>Welcome back.</h1><p class="small muted mt-2">Sign in with your authorised resort account. Your assigned role automatically opens the correct workspace.</p>' +
      authProviderButtons("staff") + authDivider() +
      '<form data-form="staff-login" novalidate class="mt-6" style="display:grid;gap:16px">' +
      field({ label: "Work email", type: "email", path: "staff.email", ac: "username" }) +
      field({ label: "Password", type: "password", path: "staff.pass", err: st.err, ac: "current-password" }) +
      btn(S.auth.busy ? "Signing in…" : "Sign in", { type: "submit", block: true, size: "lg", disabled: S.auth.busy }) + "</form>" +
      '<p class="xs mt-4"><a href="#" data-act="staff-reset" class="gold-deep-text" style="text-decoration:underline">Forgot your password?</a></p>' +
      '<p class="auth-switch">New team member? <a href="#/team-access">Request an account</a></p><p class="auth-switch">Kitchen team? <a href="#/chef">Open the chef portal</a></p>' +
      '<div class="mt-6">' + notice("Staff, administrator and owner accounts are activated only after approval by the authorised management team.") + '</div><p class="xs mt-6 text-center"><a href="#/">← Back to the guest website</a></p></div></section>';
  }
  function chefLogin() {
    var st = S.staff;
    return '<section class="s-login s-login-chef"><div class="s-login-card"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">KITCHEN PORTAL</p><h1>Chef sign in.</h1><p class="small muted mt-2">Sign in with your approved chef account.</p>' +
      '<form data-form="staff-login" novalidate class="mt-6" style="display:grid;gap:16px">' +
      field({ label: "Chef email", type: "email", path: "staff.email", ac: "username" }) +
      field({ label: "Password", type: "password", path: "staff.pass", err: st.err, ac: "current-password" }) +
      btn(S.auth.busy ? "Signing in…" : "Enter kitchen", { type: "submit", block: true, size: "lg", disabled: S.auth.busy }) + "</form>" +
      '<div class="mt-6">' + authProviderButtons("staff") + '</div><p class="xs mt-4"><a href="#" data-act="staff-reset" class="gold-deep-text" style="text-decoration:underline">Forgot your password?</a></p>' +
      '<p class="auth-switch">New chef? <a href="#/team-access">Request an account</a></p><p class="xs mt-6 text-center"><a href="#/staff">Staff sign in</a> · <a href="#/">Guest website</a></p></div></section>';
  }
  function pendingTeamApproval() {
    var r = S.auth.request || {};
    return '<section class="s-login"><div class="s-login-card"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">APPLICATION RECEIVED</p><h1>Awaiting approval.</h1><p class="small muted mt-3" style="line-height:1.75">Your team account has been created, but it cannot open the resort workspace until an administrator or owner reviews your request.</p><div class="auth-request-summary"><span>Account</span><b>' + esc(S.auth.user && S.auth.user.email || r.email || '') + '</b><span>Requested access</span><b>' + esc(ROLE_LABEL[r.requestedRole] || r.requestedRole || 'Team member') + '</b><span>Application status</span><b class="auth-status-pending">Pending review</b></div><p class="small muted mt-5">You can sign out and return later. Once approved, sign in again with the same account.</p><div class="mt-6">' + btn("Sign out", { v: "outline", act: "staff-logout" }) + ' <a class="btn btn-gold" href="#/">Guest website</a></div></div></section>';
  }
  var RULES_TEXT = "rules_version = '2';\nservice cloud.firestore {\n  match /databases/{database}/documents {\n    function signedIn() {\n      return request.auth != null;\n    }\n\n    function userPath(uid) {\n      return /databases/$(database)/documents/users/$(uid);\n    }\n\n    function hasProfile() {\n      return signedIn() && exists(userPath(request.auth.uid));\n    }\n\n    function profile() {\n      return get(userPath(request.auth.uid)).data;\n    }\n\n    function active() {\n      return hasProfile() && profile().active == true;\n    }\n\n    function role() {\n      return active() ? profile().role : '';\n    }\n\n    function isStaff() {\n      return active() && role() in ['staff', 'admin', 'owner'];\n    }\n\n    function isKitchen() {\n      return active() && role() in ['chef', 'staff', 'admin', 'owner'];\n    }\n\n    function isAdmin() {\n      return active() && role() in ['admin', 'owner'];\n    }\n\n    function isOwner() {\n      return active() && role() == 'owner';\n    }\n\n    function validTeamRole(value) {\n      return value in ['staff', 'chef', 'admin', 'owner'];\n    }\n\n    match /guestProfiles/{uid} {\n      // Guest profile data is private to that guest, even from resort management.\n      allow read, create, update, delete: if signedIn() && request.auth.uid == uid;\n    }\n\n    match /teamRequests/{uid} {\n      // An applicant can request access only for their own authenticated account.\n      allow create: if signedIn()\n                    && request.auth.uid == uid\n                    && request.resource.data.uid == uid\n                    && request.resource.data.status == 'pending'\n                    && validTeamRole(request.resource.data.requestedRole)\n                    && request.resource.data.email is string\n                    && request.resource.data.email.size() > 3\n                    && request.resource.data.email.size() < 255\n                    && request.resource.data.name is string\n                    && request.resource.data.name.size() > 0\n                    && request.resource.data.name.size() < 120;\n\n      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());\n\n      // An applicant may resubmit only after a previous request was rejected.\n      allow update: if (\n                      signedIn()\n                      && request.auth.uid == uid\n                      && resource.data.status == 'rejected'\n                      && request.resource.data.status == 'pending'\n                      && validTeamRole(request.resource.data.requestedRole)\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['uid', 'name', 'email', 'requestedRole', 'provider', 'status', 'createdAt', 'updatedAt'])\n                    )\n                    || (\n                      isOwner()\n                      && request.resource.data.status in ['approved', 'rejected']\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'approvedRole', 'approvedAt', 'approvedBy', 'reviewedAt', 'reviewedBy', 'updatedAt'])\n                      && (request.resource.data.status != 'approved'\n                          || request.resource.data.approvedRole == resource.data.requestedRole)\n                    )\n                    || (\n                      isAdmin()\n                      && resource.data.requestedRole in ['staff', 'chef']\n                      && request.resource.data.status in ['approved', 'rejected']\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'approvedRole', 'approvedAt', 'approvedBy', 'reviewedAt', 'reviewedBy', 'updatedAt'])\n                      && (request.resource.data.status != 'approved'\n                          || request.resource.data.approvedRole == resource.data.requestedRole)\n                    );\n\n      allow delete: if isOwner();\n    }\n\n    match /users/{uid} {\n      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());\n\n      // The owner may bootstrap or assign any role. Admin-created accounts are\n      // provisioned by the callable Cloud Function; request approvals are atomic.\n      allow create: if isOwner()\n                    || (\n                      isAdmin()\n                      && request.resource.data.role in ['staff', 'chef']\n                      && getAfter(/databases/$(database)/documents/teamRequests/$(uid)).data.status == 'approved'\n                      && getAfter(/databases/$(database)/documents/teamRequests/$(uid)).data.approvedRole == request.resource.data.role\n                      && getAfter(/databases/$(database)/documents/teamRequests/$(uid)).data.approvedBy == request.auth.uid\n                    );\n\n      allow update: if isOwner()\n                    || (\n                      isAdmin()\n                      && resource.data.role in ['staff', 'chef']\n                      && request.resource.data.role == resource.data.role\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['active', 'name'])\n                    );\n\n      allow delete: if isOwner();\n    }\n\n    match /bookings/{id} {\n      // Public guests may submit a pending request; it is not a confirmed booking.\n      allow create: if request.resource.data.status == 'pending'\n                    && request.resource.data.reference == id\n                    && request.resource.data.guest.fullName is string\n                    && request.resource.data.guest.fullName.size() < 120;\n\n      allow get: if isStaff() || (signedIn() && resource.data.uid == request.auth.uid);\n      allow list: if isStaff();\n\n      // Staff can process operational fields. Financial and pricing changes are\n      // restricted to administrators and the owner.\n      allow update: if isAdmin()\n                    || (\n                      isStaff()\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'notes', 'updatedAt'])\n                    );\n\n      allow delete: if isAdmin();\n    }\n\n    match /stays/{ref} {\n      // Public, no personal data: lets guests track a request and lets the site\n      // show which residences are occupied. Only staff can change the status.\n      allow read: if true;\n      allow create: if request.resource.data.status == 'pending'\n                    && request.resource.data.reference == ref\n                    && request.resource.data.keys().hasOnly(['reference', 'accommodationId', 'checkIn', 'checkOut', 'rooms', 'status', 'uid', 'createdAt', 'updatedAt']);\n      allow update: if isStaff()\n                    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['status', 'updatedAt']);\n      allow delete: if isAdmin();\n    }\n\n    match /orders/{id} {\n      allow create: if signedIn()\n                    && request.resource.data.uid == request.auth.uid\n                    && request.resource.data.id == id\n                    && request.resource.data.status == 'new'\n                    && request.resource.data.items is list\n                    && request.resource.data.items.size() > 0\n                    && request.resource.data.items.size() <= 40\n                    && request.resource.data.total is number;\n\n      allow read: if isKitchen() || (signedIn() && resource.data.uid == request.auth.uid);\n\n      allow update: if (\n                      isKitchen()\n                      && request.resource.data.status in ['new', 'preparing', 'ready', 'delivered', 'cancelled']\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'updatedAt', 'statusHistory', 'handledBy'])\n                    )\n                    || (\n                      signedIn()\n                      && resource.data.uid == request.auth.uid\n                      && resource.data.status == 'new'\n                      && request.resource.data.status == 'cancelled'\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'updatedAt', 'statusHistory'])\n                    );\n\n      allow delete: if isAdmin();\n    }\n\n    match /enquiries/{id} {\n      allow create: if request.resource.data.status == 'new'\n                    && request.resource.data.message is string\n                    && request.resource.data.message.size() < 2000;\n\n      allow read: if isStaff();\n\n      allow update: if isAdmin()\n                    || (\n                      isStaff()\n                      && request.resource.data.diff(resource.data).affectedKeys()\n                           .hasOnly(['status', 'updatedAt'])\n                    );\n\n      allow delete: if isAdmin();\n    }\n\n    match /activity/{id} {\n      allow create: if isStaff();\n      allow read: if isAdmin();\n    }\n\n    match /settings/{doc} {\n      allow read: if true;\n      allow write: if isAdmin();\n    }\n  }\n}\n";
  function noAccess() {
    var u = S.auth.user || {}, req = S.auth.request || null;
    if (req && req.status === "pending") return pendingTeamApproval();
    var rejected = req && req.status === "rejected";
    return '<section class="s-login"><div class="s-login-card" style="max-width:640px"><div class="s-login-logo">' + logo("dark") + '</div><p class="eyebrow">SECURE TEAM ACCESS</p><h1>' + (rejected ? 'Request needs review.' : 'Team access not approved.') + '</h1>' +
      '<p class="small mt-3" style="line-height:1.7">You are signed in as <b>' + esc(u.email || '') + '</b>, but this account does not currently have an active resort role. A Google or Apple sign-in alone never grants staff, admin or owner access.</p>' +
      (S.auth.err ? '<p class="xs muted mt-2">' + esc(S.auth.err) + '</p>' : '') +
      '<div class="mt-6">' + notice(rejected ? 'Your previous request was declined. You may submit a new request for management review.' : 'Submit a team access request. An administrator can approve staff access; administrator and owner roles require owner approval.') + '</div>' +
      '<div class="flex flex-wrap gap-3 mt-6"><a class="btn btn-gold" href="#/team-access">' + (rejected ? 'Submit another request' : 'Request team access') + '</a>' + btn("Sign out", { v: "outline", act: "staff-logout" }) + '</div>' +
      '<details class="mt-5"><summary class="small" style="cursor:pointer;font-weight:600">Initial owner setup</summary><p class="xs muted mt-3">For the first deployment only, the project owner must create the first authorised owner profile directly in Firebase Console (Firestore collection <b>users</b>, document ID equal to the owner Firebase Auth UID, role <b>owner</b>, active <b>true</b>). Normal team registrations use the approval queue.</p></details>' +
      '</div></section>';
  }

  /* ---- lists ---- */
  function staffFiltered() {
    var st = S.staff, q = (st.q || "").trim().toLowerCase();
    if (st.tab === "reservations") {
      return Data.listBookings().filter(function (b) {
        if (st.filter !== "all" && b.status !== st.filter) return false;
        if (!q) return true;
        var a = findAcc(b.accommodationId);
        return [b.reference, b.guest.fullName, b.guest.email, b.guest.phone, a && a.name].join(" ").toLowerCase().indexOf(q) > -1;
      });
    }
    return Data.listEnquiries().filter(function (x) {
      if (st.filter !== "all" && x.status !== st.filter) return false;
      return !q || [x.name, x.email, x.phone, x.message, x.type].join(" ").toLowerCase().indexOf(q) > -1;
    });
  }
  function staffListHtml() {
    var list = staffFiltered();
    if (S.staff.tab === "reservations") {
      if (!list.length) return '<div class="s-empty">' + icon("calendar") + "<p><b>No reservation requests" + (S.staff.filter !== "all" || S.staff.q ? " match" : " yet") + '.</b></p><p class="small muted">New requests from the guest website appear here instantly.</p></div>';
      var managementView = staffRank() >= 2;
      return '<div class="s-table"><div class="s-row s-head"><span>Reference</span><span>Guest</span><span>Accommodation</span><span>Stay</span><span>' + (managementView ? 'Total / paid' : 'Guest contact') + '</span><span>Status</span><span></span></div>' +
        list.map(function (b) {
          var a = findAcc(b.accommodationId), n = nightsBetween(b.checkIn, b.checkOut), paid = paidOf(b);
          var fifth = managementView ? '<span data-l="Total / paid">' + kes(b.estimatedTotal) + "<small>" + (paid ? "Paid " + kes(paid) : "No payment yet") + "</small></span>" : '<span data-l="Guest contact">' + esc(b.guest.phone || "Not supplied") + "<small>" + esc(b.guest.email || "") + "</small></span>";
          return '<div class="s-row' + (b.status === "pending" ? " is-new" : "") + '"><span data-l="Reference"><b>' + esc(b.reference) + '</b><small>' + fmtStamp(b.createdAt) + '</small></span>' +
            '<span data-l="Guest"><b>' + esc(b.guest.fullName) + "</b><small>" + esc(b.guest.phone) + "</small></span>" +
            '<span data-l="Accommodation">' + esc(a ? a.name : b.accommodationId) + "<small>" + b.rooms + " room" + (b.rooms > 1 ? "s" : "") + " · " + b.adults + "A " + b.children + "C</small></span>" +
            '<span data-l="Stay">' + formatDate(b.checkIn) + " → " + formatDate(b.checkOut) + "<small>" + n + " night" + (n > 1 ? "s" : "") + "</small></span>" +
            fifth + '<span data-l="Status">' + badge(b.status, STATUS[b.status]) + "</span>" +
            '<span class="s-act">' + btn("Open", { v: "dark", size: "sm", act: "staff-open", attrs: ' data-id="' + esc(b.reference) + '"' }) + "</span></div>";
        }).join("") + "</div>";
    }
    if (!list.length) return '<div class="s-empty">' + icon("message-square") + "<p><b>No enquiries" + (S.staff.filter !== "all" || S.staff.q ? " match" : " yet") + '.</b></p><p class="small muted">Contact-form and corporate enquiries from the guest website appear here.</p></div>';
    return '<div class="s-enq">' + list.map(function (x) {
      var wa = x.phone ? waTo(x.phone, "Hello " + x.name + ", this is Jumeirah Palms & Resort replying to your enquiry.") : "";
      return '<article class="s-card' + (x.status === "new" ? " is-new" : "") + '"><div class="flex items-center justify-between gap-3 flex-wrap"><div><b>' + esc(x.name) + '</b> <span class="xs muted">· ' + esc(String(x.type).replace("-", " ")) + " · " + fmtStamp(x.createdAt) + "</span></div>" + badge(x.status, ENQ_STATUS[x.status]) + "</div>" +
        '<p class="small mt-3" style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(x.message) + '</p><p class="xs muted mt-2">' + esc(x.email) + (x.phone ? " · " + esc(x.phone) : "") + "</p>" +
        '<div class="flex flex-wrap gap-2 mt-4">' + btn("Reply by email", { v: "outline", size: "sm", href: "mailto:" + x.email + "?subject=" + encodeURIComponent("Your enquiry to Jumeirah Palms & Resort") }) + (wa ? btn("WhatsApp", { v: "outline", size: "sm", href: wa, ext: true }) : "") +
        (x.status !== "replied" ? btn("Mark replied", { size: "sm", act: "enq-status", attrs: ' data-id="' + esc(x.id) + '" data-v="replied"' }) : "") +
        (x.status !== "closed" ? btn("Close", { v: "dark", size: "sm", act: "enq-status", attrs: ' data-id="' + esc(x.id) + '" data-v="closed"' }) : btn("Reopen", { v: "dark", size: "sm", act: "enq-status", attrs: ' data-id="' + esc(x.id) + '" data-v="new"' })) + "</div></article>";
    }).join("") + "</div>";
  }
  function listTools(filters) {
    var st = S.staff;
    return '<div class="s-tools"><div class="field s-search"><label class="sr-only" for="s-q">Search</label><input id="s-q" type="search" placeholder="Search name, reference, email, phone…" data-bind="staff.q" data-live value="' + esc(st.q) + '"></div><div class="pills sm">' +
      filters.map(function (f) { return '<button type="button" class="pill" aria-selected="' + (st.filter === f[0]) + '" data-act="staff-filter" data-id="' + f[0] + '">' + f[1] + "</button>"; }).join("") + '</div></div><div id="staff-list">' + staffListHtml() + "</div>";
  }

  /* ---- dashboard ---- */
  function miniList(items, empty) {
    if (!items.length) return '<p class="small muted" style="padding:14px 0">' + empty + "</p>";
    return '<ul class="s-mini">' + items.slice(0, 6).map(function (b) {
      var a = findAcc(b.accommodationId);
      return '<li><button type="button" data-act="staff-open" data-id="' + esc(b.reference) + '"><span><b>' + esc(b.guest.fullName) + "</b><small>" + esc(a ? a.name : "") + " · " + formatDate(b.checkIn, { day: "numeric", month: "short" }) + " → " + formatDate(b.checkOut, { day: "numeric", month: "short" }) + "</small></span>" + badge(b.status, STATUS[b.status]) + "</button></li>";
    }).join("") + "</ul>";
  }
  function operationsDashboardHtml() {
    var bs = Data.listBookings(), es = Data.listEnquiries(), today = todayISO();
    var pending = bs.filter(function (b) { return b.status === "pending"; });
    var arrivals = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn === today; });
    var departures = bs.filter(function (b) { return (b.status === "confirmed" || b.status === "completed") && b.checkOut === today; });
    var inhouse = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn <= today && b.checkOut > today; });
    var newEnquiries = es.filter(function (x) { return x.status === "new"; });
    var stats = [["Awaiting confirmation", pending.length, "calendar-clock"], ["Arrivals today", arrivals.length, "log-in"], ["Departures today", departures.length, "log-out"], ["Guests in house", inhouse.length, "bed-double"], ["New guest messages", newEnquiries.length, "message-circle"]];
    return '<div class="ops-summary-grid">' + stats.map(function (x) { return '<article class="ops-stat"><span class="ops-stat-icon">' + icon(x[2]) + '</span><p>' + x[0] + '</p><b>' + x[1] + '</b></article>'; }).join("") + '</div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">NEEDS ATTENTION</p><h3>Reservations to review</h3></div><button type="button" class="ops-text-link" data-act="staff-tab" data-id="reservations">Open reservations →</button></div>' + miniList(pending.slice().reverse(), "No reservation requests are waiting for confirmation.") + '</section>' +
      '<section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">GUEST COMMUNICATION</p><h3>New enquiries</h3></div><button type="button" class="ops-text-link" data-act="staff-tab" data-id="enquiries">Open inbox →</button></div>' +
      (newEnquiries.length ? '<ul class="ops-enquiry-list">' + newEnquiries.slice(0, 5).map(function (x) { return '<li><span><b>' + esc(x.name) + '</b><small>' + esc(x.type || "General enquiry") + ' · ' + fmtStamp(x.createdAt) + '</small></span><button type="button" data-act="staff-tab" data-id="enquiries">Review</button></li>'; }).join("") + '</ul>' : '<p class="small muted">No new guest messages.</p>') + '</section></div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">CHECK-IN DESK</p><h3>Arrivals today</h3></div></div>' + miniList(arrivals, "No confirmed arrivals today.") + '</section>' +
      '<section class="s-panel ops-panel"><div class="ops-panel-heading"><div><p class="eyebrow">CHECK-OUT DESK</p><h3>Departures today</h3></div></div>' + miniList(departures, "No departures scheduled today.") + '</section></div>' +
      '<div class="ops-shift-note"><span>' + icon("clipboard-check") + '</span><div><b>Front desk reminder</b><p>Review guest details, confirm availability before changing a request to confirmed, and keep reservation notes up to date for the next shift.</p></div></div>';
  }
  function managementDashboardHtml() {
    var bs = Data.listBookings(), es = Data.listEnquiries(), today = todayISO();
    var active = bs.filter(function (b) { return b.status !== "cancelled"; });
    var pending = bs.filter(function (b) { return b.status === "pending"; });
    var arrivals = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn === today; });
    var departures = bs.filter(function (b) { return (b.status === "confirmed" || b.status === "completed") && b.checkOut === today; });
    var inhouse = bs.filter(function (b) { return b.status === "confirmed" && b.checkIn <= today && b.checkOut > today; });
    var newEnquiries = es.filter(function (x) { return x.status === "new"; }).length;
    var stats = [["Active reservations", active.length], ["Awaiting review", pending.length], ["Arrivals today", arrivals.length], ["Departures today", departures.length], ["In-house stays", inhouse.length], ["New enquiries", newEnquiries]];
    return '<div class="s-stats s-stats-6 management-stats">' + stats.map(function (x) { return '<div class="s-stat"><p class="eyebrow">' + x[0] + '</p><p class="n">' + x[1] + '</p></div>'; }).join("") + '</div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel"><p class="eyebrow">RESERVATIONS</p><h3>Awaiting confirmation</h3>' + miniList(pending.slice().reverse(), "Nothing waiting for review.") + '</section>' +
      '<section class="s-panel"><p class="eyebrow">DAILY OPERATIONS</p><h3>Arrivals & departures</h3>' + miniList(arrivals.concat(departures).slice(0, 6), "No arrivals or departures scheduled today.") + '</section></div>' +
      '<div class="management-shortcuts mt-6"><button type="button" data-act="staff-tab" data-id="team"><span>' + icon("users") + '</span><b>Team access</b><small>Manage staff accounts and permissions</small></button><button type="button" data-act="staff-tab" data-id="rates"><span>' + icon("sliders-horizontal") + '</span><b>Rates & availability</b><small>Review accommodation pricing</small></button><button type="button" data-act="staff-tab" data-id="activity"><span>' + icon("clipboard-list") + '</span><b>Activity log</b><small>Review operational changes</small></button><button type="button" data-act="staff-tab" data-id="kitchen"><span>' + icon("utensils") + '</span><b>Kitchen orders</b><small>Follow food orders live</small></button></div>';
  }
  function ownerBoardHtml() {
    var bs = Data.listBookings(), es = Data.listEnquiries(), today = todayISO();
    var valid = bs.filter(function (b) { return b.status === "confirmed" || b.status === "completed"; });
    var confirmedValue = valid.reduce(function (sum, b) { return sum + (Number(b.estimatedTotal) || 0); }, 0);
    var collected = valid.reduce(function (sum, b) { return sum + paidOf(b); }, 0);
    var balance = valid.reduce(function (sum, b) { return sum + balanceOf(b); }, 0);
    var pending = bs.filter(function (b) { return b.status === "pending"; });
    var inhouse = valid.filter(function (b) { return b.status === "confirmed" && b.checkIn <= today && b.checkOut > today; });
    var arrivals = valid.filter(function (b) { return b.status === "confirmed" && b.checkIn === today; });
    var newEnquiries = es.filter(function (x) { return x.status === "new"; }).length;
    var stats = [["Confirmed booking value · est.", kes(confirmedValue), "wallet"], ["Payments recorded", kes(collected), "landmark"], ["Estimated balance", kes(balance), "scale"], ["Active stays today", String(inhouse.length), "bed-double"], ["Awaiting confirmation", String(pending.length), "calendar-clock"], ["New enquiries", String(newEnquiries), "messages-square"]];
    return '<section class="owner-executive-banner"><div><p class="owner-kicker">JUMEIRAH PALMS · EXECUTIVE OFFICE</p><h2>Business at a glance.</h2><p>Property performance, reservation health and operating priorities in one place.</p></div><div class="owner-banner-date"><span>REPORTING DATE</span><b>' + formatDate(today, { day: "numeric", month: "long", year: "numeric" }) + '</b><small>' + (Data.live() ? 'Live database connected' : 'Database connection unavailable') + '</small></div></section>' +
      '<div class="owner-kpi-grid">' + stats.map(function (x) { return '<article class="owner-kpi"><span>' + icon(x[2]) + '</span><p>' + x[0] + '</p><b>' + x[1] + '</b></article>'; }).join("") + '</div>' +
      '<div class="owner-board-grid mt-6"><section class="s-panel owner-panel"><div class="owner-panel-head"><div><p class="eyebrow">REVENUE & COLLECTIONS</p><h3>Financial position</h3></div><button type="button" class="owner-link" data-act="staff-tab" data-id="insights">Full analytics →</button></div><div class="owner-finance-lines"><div><span>Confirmed booking value (estimate)</span><b>' + kes(confirmedValue) + '</b></div><div><span>Payments recorded by the team</span><b>' + kes(collected) + '</b></div><div><span>Estimated remaining balance</span><b>' + kes(balance) + '</b></div></div><p class="owner-footnote">Booking values are website estimates, not audited accounting revenue. Reconcile payments against the resort’s financial records.</p></section>' +
      '<section class="s-panel owner-panel"><div class="owner-panel-head"><div><p class="eyebrow">MANAGEMENT PRIORITIES</p><h3>Reservations needing attention</h3></div><button type="button" class="owner-link" data-act="staff-tab" data-id="reservations">Review queue →</button></div>' + miniList(pending.slice().reverse(), "No pending requests at the moment.") + '</section></div>' +
      '<div class="s-grid-2 mt-6"><section class="s-panel owner-panel"><p class="eyebrow">PROPERTY OPERATIONS</p><h3>Arrivals today</h3>' + miniList(arrivals, "No confirmed arrivals today.") + '</section>' +
      '<section class="s-panel owner-panel"><p class="eyebrow">OWNER CONTROLS</p><h3>Business administration</h3><div class="owner-control-list"><button data-act="staff-tab" data-id="team"><span>' + icon("users") + '</span>People & access <i>→</i></button><button data-act="staff-tab" data-id="rates"><span>' + icon("sliders-horizontal") + '</span>Pricing & inventory <i>→</i></button><button data-act="staff-tab" data-id="activity"><span>' + icon("clipboard-list") + '</span>Audit trail <i>→</i></button><button data-act="staff-tab" data-id="kitchen"><span>' + icon("utensils") + '</span>Kitchen orders <i>→</i></button></div></section></div>';
  }

  /* ---- calendar ---- */
  function calendarHtml() {
    var st = S.staff, now = new Date();
    if (st.calY == null) { st.calY = now.getFullYear(); st.calM = now.getMonth(); }
    var y = st.calY, m = st.calM, days = new Date(y, m + 1, 0).getDate(), bs = Data.listBookings().filter(function (b) { return b.status !== "cancelled"; });
    var title = new Date(y, m, 1).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
    var head = '<div class="cal-row cal-head"><span class="cal-unit"></span>';
    for (var d = 1; d <= days; d++) head += "<span>" + d + "</span>";
    head += "</div>";
    var rows = visibleAcc().map(function (a) {
      var r = '<div class="cal-row"><span class="cal-unit" title="' + esc(a.name) + '">' + esc(a.name) + "</span>";
      for (var d = 1; d <= days; d++) {
        var iso = y + "-" + pad(m + 1) + "-" + pad(d);
        var hit = bs.filter(function (b) { return b.accommodationId === a.id && b.checkIn <= iso && iso < b.checkOut; })[0];
        r += hit ? '<button type="button" class="cal-cell c-' + hit.status + '" data-act="staff-open" data-id="' + esc(hit.reference) + '" title="' + esc(hit.guest.fullName + " · " + hit.reference) + '" aria-label="' + esc(hit.guest.fullName + ", " + STATUS[hit.status]) + '"></button>' : '<span class="cal-cell"></span>';
      }
      return r + "</div>";
    }).join("");
    return '<div class="flex items-center justify-between gap-3 flex-wrap"><div class="flex items-center gap-2">' + btn(icon("chevron-left"), { v: "outline", size: "sm", act: "cal-nav", attrs: ' data-d="-1" aria-label="Previous month"' }) + '<h3 class="serif" style="font-size:1.6rem;min-width:190px;text-align:center">' + title + "</h3>" + btn(icon("chevron-right"), { v: "outline", size: "sm", act: "cal-nav", attrs: ' data-d="1" aria-label="Next month"' }) + "</div>" +
      '<div class="cal-legend"><span class="c-pending"></span>Pending <span class="c-confirmed"></span>Confirmed <span class="c-completed"></span>Completed</div></div>' +
      '<div class="cal-wrap mt-5"><div class="cal" style="--days:' + days + '">' + head + rows + '</div></div><p class="xs muted mt-4">Each coloured cell is a booked night (check-out day is free). Select a cell to open the booking. Unit counts are not tracked, so overlapping bookings of the same unit simply show on top of each other.</p>';
  }

  /* ---- owner insights (charts) ---- */
  function barChart(data) {
    var W = 620, H = 230, pl = 40, pb = 30, max = Math.max.apply(null, data.map(function (d) { return d.value; }).concat([1])), bw = (W - pl) / data.length;
    var out = '<svg viewBox="0 0 ' + W + " " + H + '" class="chart" role="img" aria-label="Monthly confirmed revenue">';
    [0, 0.5, 1].forEach(function (f) { var y = H - pb - (H - pb - 16) * f; out += '<line x1="' + pl + '" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="rgba(22,22,22,.1)"/><text x="' + (pl - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="10" fill="#777">' + kesShort(max * f) + "</text>"; });
    data.forEach(function (d, i) {
      var h = (H - pb - 16) * (d.value / max), x = pl + i * bw + bw * 0.18, w = bw * 0.64;
      out += '<rect x="' + x + '" y="' + (H - pb - h) + '" width="' + w + '" height="' + Math.max(h, d.value ? 2 : 0) + '" rx="5" fill="#c5b37e"><title>' + esc(d.label + ": " + kes(d.value)) + "</title></rect>" +
        (d.value ? '<text x="' + (x + w / 2) + '" y="' + (H - pb - h - 6) + '" text-anchor="middle" font-size="10" fill="#161616" font-weight="600">' + kesShort(d.value) + "</text>" : "") +
        '<text x="' + (x + w / 2) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="#555">' + esc(d.label) + "</text>";
    });
    return out + "</svg>";
  }
  function donut(segs) {
    var total = segs.reduce(function (s, x) { return s + x.value; }, 0), R = 52, C = 2 * Math.PI * R, off = 0;
    if (!total) return '<p class="small muted">No bookings in this period.</p>';
    var arcs = segs.filter(function (x) { return x.value; }).map(function (x) {
      var len = C * x.value / total, el = '<circle r="' + R + '" cx="70" cy="70" fill="none" stroke="' + x.color + '" stroke-width="22" stroke-dasharray="' + len + " " + (C - len) + '" stroke-dashoffset="' + (-off) + '" transform="rotate(-90 70 70)"><title>' + esc(x.label + ": " + x.value) + "</title></circle>"; off += len; return el;
    }).join("");
    return '<div class="donut-wrap"><svg viewBox="0 0 140 140" class="donut" role="img" aria-label="Bookings by status">' + arcs + '<text x="70" y="68" text-anchor="middle" font-size="22" font-family="Cormorant Garamond, serif" fill="#161616">' + total + '</text><text x="70" y="84" text-anchor="middle" font-size="9" fill="#777">BOOKINGS</text></svg><ul class="legend">' +
      segs.map(function (x) { return '<li><i style="background:' + x.color + '"></i>' + esc(x.label) + " <b>" + x.value + "</b></li>"; }).join("") + "</ul></div>";
  }
  function hbars(rows, fmtv) {
    var max = Math.max.apply(null, rows.map(function (r) { return r.value; }).concat([1]));
    return '<ul class="hbars">' + rows.map(function (r) { return "<li><span>" + esc(r.label) + '</span><div class="track"><div style="width:' + (r.value / max * 100) + '%"></div></div><b>' + fmtv(r.value) + "</b></li>"; }).join("") + "</ul>";
  }
  function insightsHtml() {
    var period = S.staff.period || "90", all = Data.listBookings(), now = new Date(), cutoff = "";
    if (period !== "all") { var c = new Date(now.getTime() - Number(period) * 86400000); cutoff = c.toISOString(); }
    var bs = all.filter(function (b) { return !cutoff || (b.createdAt || "") >= cutoff; });
    var valid = bs.filter(function (b) { return b.status === "confirmed" || b.status === "completed"; });
    var revenue = valid.reduce(function (s, b) { return s + (b.estimatedTotal || 0); }, 0), collected = valid.reduce(function (s, b) { return s + paidOf(b); }, 0);
    var outstanding = valid.reduce(function (s, b) { return s + balanceOf(b); }, 0);
    var nights = valid.reduce(function (s, b) { return s + nightsBetween(b.checkIn, b.checkOut); }, 0);
    var rate = bs.length ? Math.round(valid.length / bs.length * 100) : 0;
    var months = []; for (var i = 5; i >= 0; i--) { var d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ key: d.getFullYear() + "-" + pad(d.getMonth() + 1), label: d.toLocaleDateString("en-GB", { month: "short" }), value: 0 }); }
    all.filter(function (b) { return b.status === "confirmed" || b.status === "completed"; }).forEach(function (b) { var k = (b.checkIn || "").slice(0, 7); months.forEach(function (m) { if (m.key === k) m.value += b.estimatedTotal || 0; }); });
    var segs = [["pending", "Pending", "#d9a441"], ["confirmed", "Confirmed", "#3f9b6a"], ["completed", "Completed", "#1e6b7b"], ["cancelled", "Cancelled", "#b8b8b8"]].map(function (x) { return { label: x[1], color: x[2], value: bs.filter(function (b) { return b.status === x[0]; }).length }; });
    var byUnit = visibleAcc().map(function (a) { return { label: a.name, value: valid.filter(function (b) { return b.accommodationId === a.id; }).reduce(function (s, b) { return s + (b.estimatedTotal || 0); }, 0) }; }).sort(function (a, b) { return b.value - a.value; });
    var start = todayISO(), end = addDays(start, 30);
    var booked = visibleAcc().map(function (a) {
      var n = 0; all.forEach(function (b) { if (b.accommodationId === a.id && (b.status === "confirmed" || b.status === "completed")) { eachNight(b.checkIn, b.checkOut).forEach(function (night) { if (night >= start && night < end) n += (b.rooms || 1) ? 1 : 0; }); } });
      return { label: a.name, value: n };
    });
    var kpis = [["Confirmed booking value · est.", kes(revenue)], ["Payments recorded", kes(collected)], ["Estimated balance", kes(outstanding)], ["Avg. booking value", valid.length ? kes(revenue / valid.length) : "—"], ["Avg. stay", valid.length ? (nights / valid.length).toFixed(1) + " nights" : "—"], ["Request → confirmed", rate + "%"]];
    return '<div class="flex items-center justify-between gap-3 flex-wrap"><div><h3 class="serif" style="font-size:1.8rem">Executive performance</h3><p class="xs muted">Booking values are estimates and payments are staff-entered records. These figures are operational indicators, not audited accounts.</p></div><div class="pills sm">' +
      [["30", "30 days"], ["90", "90 days"], ["365", "12 months"], ["all", "All time"]].map(function (p) { return '<button type="button" class="pill" aria-selected="' + (period === p[0]) + '" data-act="period" data-id="' + p[0] + '">' + p[1] + "</button>"; }).join("") + "</div></div>" +
      '<div class="s-stats s-stats-6 mt-5">' + kpis.map(function (k) { return '<div class="s-stat"><p class="eyebrow">' + k[0] + '</p><p class="n" style="font-size:1.55rem;padding-top:8px">' + k[1] + "</p></div>"; }).join("") + "</div>" +
      '<div class="s-grid-2 mt-6"><section class="s-panel"><h3>Booking value by check-in month</h3>' + barChart(months) + "</section><section class=\"s-panel\"><h3>Booking status</h3>" + donut(segs) + "</section></div>" +
      '<div class="s-grid-2 mt-6"><section class="s-panel"><h3>Booking value by accommodation</h3>' + (revenue ? hbars(byUnit, kes) : '<p class="small muted">No confirmed revenue in this period yet.</p>') + "</section><section class=\"s-panel\"><h3>Booked nights, next 30 days</h3>" + hbars(booked, function (v) { return v + " night" + (v === 1 ? "" : "s"); }) + "</section></div>";
  }

  /* ---- approval queue: no team account is active before this explicit review ---- */
  function approvalsHtml() {
    var requests = Data.listTeamRequests().filter(function (r) { return r.status === "pending"; });
    var isOwner = staffRole() === "owner";
    if (!Data.live()) return '<div class="s-empty"><p><b>Access approvals need the live database.</b></p><p class="small muted">Reconnect Firebase to review team applications.</p></div>';
    var rows = requests.length ? requests.map(function (r) {
      var role = r.requestedRole || "staff", canApprove = isOwner || (staffRole() === "admin" && role === "staff");
      var actions = canApprove
        ? '<div class="approval-actions">' + btn('Approve ' + (isOwner ? (ROLE_LABEL[role] || 'role') : 'staff'), { size: 'sm', act: 'approve-team', attrs: ' data-id="' + esc(r.uid) + '"' }) + btn('Reject', { v: 'outline', size: 'sm', act: 'reject-team', attrs: ' data-id="' + esc(r.uid) + '"' }) + '</div>'
        : '<span class="auth-owner-only">Owner approval required</span>';
      return '<article class="approval-row"><div class="approval-person"><span class="team-avatar">' + esc((r.name || r.email || '?').trim().charAt(0).toUpperCase()) + '</span><div><b>' + esc(r.name || 'Name not supplied') + '</b><small>' + esc(r.email || '') + '</small><small>Applied ' + fmtStamp(r.createdAt) + '</small></div></div><div class="approval-role"><span>Requested access</span><b>' + esc(ROLE_LABEL[role] || role) + '</b></div>' + actions + '</article>';
    }).join('') : '<div class="s-empty"><p><b>No applications waiting.</b></p><p class="small muted">New team access requests will appear here for review.</p></div>';
    return '<section class="approval-page"><header class="team-page-head"><div><p class="eyebrow">PEOPLE & ACCESS · REVIEW QUEUE</p><h3 class="serif">Team access requests</h3><p class="small muted">Verify each applicant before activating their resort account. Approval creates their role profile and unlocks the relevant workspace.</p></div><span class="team-count">' + requests.length + ' pending</span></header><div class="approval-list">' + rows + '</div><p class="auth-privacy">Managers may approve Staff / worker applications. Only the owner may approve Manager or Owner access.</p></section>';
  }

  /* ---- team / rates / activity ---- */
  function teamHtml() {
    var users = Data.listUsers(), role = staffRole(), isOwner = role === "owner", canManage = role === "admin" || isOwner, nu = S.staff.nu, cloud = Data.live();
    var roles = isOwner ? [["staff", "Staff / worker"], ["chef", "Chef / kitchen"], ["admin", "Manager"], ["owner", "Owner"]] : [["staff", "Staff / worker"], ["chef", "Chef / kitchen"]];
    if (!canManage) return '<div class="s-empty">' + icon("lock") + '<p><b>Team management is restricted.</b></p><p class="small muted">Only administrators and owners can add or manage accounts.</p></div>';
    if (!cloud) return '<div class="s-empty">' + icon("users") + '<p><b>Team management needs the live database.</b></p><p class="small muted">Connect to Firebase and deploy the account-management Cloud Function to create accounts securely.</p></div>';
    var activeCount = users.filter(function (u) { return u.active !== false; }).length;
    var staffCount = users.filter(function (u) { return u.role === "staff"; }).length;
    var adminCount = users.filter(function (u) { return u.role === "admin"; }).length;
    var ownerCount = users.filter(function (u) { return u.role === "owner"; }).length;
    var userRows = users.length ? users.map(function (u) {
      var me = S.auth.user && S.auth.user.uid === u.uid;
      var canEdit = !me && (isOwner || u.role === "staff");
      var accountStatus = u.active === false ? '<span class="team-state is-off">Disabled</span>' : '<span class="team-state is-on">Active</span>';
      var roleControl = isOwner && canEdit
        ? '<select class="s-sel" data-act-change="user-role" data-uid="' + esc(u.uid) + '" aria-label="Change role for ' + esc(u.name || u.email) + '">' + roles.map(function (r) { return '<option value="' + r[0] + '"' + (u.role === r[0] ? " selected" : "") + ">" + r[1] + "</option>"; }).join("") + "</select>"
        : '<span class="team-role">' + esc(ROLE_LABEL[u.role] || u.role) + "</span>";
      return '<li class="team-user-row"><div class="team-user-id"><span class="team-avatar">' + esc((u.name || u.email || "?").trim().charAt(0).toUpperCase()) + '</span><span><b>' + esc(u.name || u.email) + (me ? ' <em class="team-you">You</em>' : "") + '</b><small>' + esc(u.email || "") + '</small></span></div><div class="team-user-actions">' + roleControl + accountStatus + (canEdit ? btn(u.active === false ? "Enable access" : "Disable", { v: u.active === false ? "gold" : "outline", size: "sm", act: "user-toggle", attrs: ' data-uid="' + esc(u.uid) + '" data-active="' + (u.active === false ? "1" : "0") + '"' }) : "") + '</div></li>';
    }).join("") : '<li class="team-no-users">No team accounts have been created yet.</li>';
    var formDescription = isOwner
      ? "Create staff, administrator and owner accounts. Higher-privilege roles are available only to the owner."
      : "Create staff and worker accounts for day-to-day resort operations. Manager and owner access cannot be assigned from an admin account.";
    return '<div class="team-page">' +
      '<header class="team-page-head"><div><p class="eyebrow">PEOPLE & ACCESS</p><h3 class="serif">Team management</h3><p class="small muted">Create accounts, assign permissions and control access without opening the Firebase console.</p></div><span class="team-access-pill">' + esc(ROLE_LABEL[role] || role) + ' access</span></header>' +
      '<div class="team-overview"><div><span>Total accounts</span><b>' + users.length + '</b></div><div><span>Active</span><b>' + activeCount + '</b></div><div><span>Staff / workers</span><b>' + staffCount + '</b></div>' + (isOwner ? '<div><span>Managers</span><b>' + adminCount + '</b></div><div><span>Owners</span><b>' + ownerCount + '</b></div>' : "") + '</div>' +
      '<div class="team-management-grid"><section class="team-create"><p class="eyebrow">01 / NEW ACCOUNT</p><h4>Add a team member</h4><p class="small muted">' + esc(formDescription) + '</p>' +
      '<form data-form="staff-user" novalidate class="team-form">' +
      field({ label: "Full name", req: true, path: "staff.nu.name", err: nu.e.name, ac: "name" }) +
      field({ label: "Work email address", req: true, type: "email", path: "staff.nu.email", err: nu.e.email, ac: "email" }) +
      field({ label: "Access role", tag: "select", path: "staff.nu.role", opts: roles }) +
      field({ label: "Temporary password", req: true, type: "password", path: "staff.nu.password", err: nu.e.password, ac: "new-password", hint: "Use at least 8 characters. Share it securely; the team member can use Forgot password to set a new one." }) +
      (nu.err ? '<p class="err-text" role="alert">' + esc(nu.err) + '</p>' : '') +
      '<div class="team-submit-row">' + btn(S.auth.busy ? "Creating account…" : "Create account", { type: "submit", disabled: S.auth.busy }) + '<span class="xs muted">Account creation is verified by Firebase on the server.</span></div></form>' +
      '<p class="team-permission-note"><b>Permission rule:</b> Managers can add and manage staff / workers. Owners can also create administrators and other owners.</p>' +
      '</section><section class="team-directory"><div class="team-directory-head"><div><p class="eyebrow">02 / ACCOUNT DIRECTORY</p><h4>People with access</h4></div><span class="team-count">' + users.length + ' total</span></div><ul class="team-users">' + userRows + '</ul></section></div></div>';
  }
  function clientChatContacts() {
    var enquiries = Data.listEnquiries().map(function (x) {
      return { key: "enquiry:" + x.id, source: "Enquiry", name: x.name || "Website guest", email: x.email || "", phone: x.phone || "", message: x.message || "No message was included.", status: x.status || "new", at: x.createdAt || "", reference: x.id, type: x.type || "general" };
    });
    var bookings = Data.listBookings().map(function (b) {
      var g = b.guest || {}, a = findAcc(b.accommodationId);
      var detail = "Reservation " + b.reference + " for " + (a ? a.name : (b.accommodationId || "accommodation")) + ", " + formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + ".";
      if (g.specialRequests) detail += " Guest note: " + g.specialRequests;
      return { key: "booking:" + b.reference, source: "Reservation", name: g.fullName || "Booking guest", email: g.email || "", phone: g.whatsapp || g.phone || "", message: detail, status: b.status || "pending", at: b.createdAt || "", reference: b.reference, type: "booking" };
    });
    return enquiries.concat(bookings).sort(function (a, b) { return new Date(b.at || 0) - new Date(a.at || 0); });
  }
  function clientChatHtml() {
    var contacts = clientChatContacts(), selected = contacts.filter(function (c) { return c.key === S.staff.chatSelected; })[0];
    if (!selected && contacts.length) { selected = contacts[0]; S.staff.chatSelected = selected.key; }
    if (!contacts.length) return '<section class="s-chat-empty"><div class="s-chat-empty-mark">' + icon("messages-square") + '</div><p class="eyebrow">GUEST COMMUNICATIONS</p><h3 class="serif">Client chat</h3><p class="small muted">New website enquiries and reservations will appear here when Firebase is connected. Select a guest to prepare a WhatsApp reply.</p><button type="button" class="s-chat-refresh" data-act="staff-tab" data-id="chat">Refresh inbox ' + icon("refresh-cw") + '</button></section>';
    var inbox = '<div class="s-chat-inbox-head"><p class="eyebrow">INBOX</p><b>' + contacts.length + ' conversations</b></div>' + contacts.map(function (c) {
      var active = selected && selected.key === c.key;
      var initials = (c.name || "G").trim().split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join("");
      return '<button type="button" class="s-chat-contact' + (active ? ' is-active' : '') + '" data-act="chat-select" data-id="' + esc(c.key) + '"><span class="s-chat-avatar">' + esc(initials) + '</span><span class="s-chat-contact-copy"><b>' + esc(c.name) + '</b><small>' + esc(c.source) + ' · ' + esc(c.message.slice(0, 66)) + (c.message.length > 66 ? '…' : '') + '</small></span><span class="s-chat-contact-time">' + esc(fmtStamp(c.at)) + '</span></button>';
    }).join("");
    var defaultReply = "Hello " + selected.name + ", this is Jumeirah Palms & Resort. Thank you for contacting us. How can we assist you further?";
    var phone = selected.phone || "";
    var message = S.staff.chatMessage || defaultReply;
    var action = phone
      ? '<a id="jp-chat-send" class="s-chat-send" data-phone="' + esc(phone) + '" data-default="' + esc(defaultReply) + '" href="' + esc(waTo(phone, message)) + '" target="_blank" rel="noopener noreferrer">' + icon("send") + ' Continue in WhatsApp</a>'
      : '<span class="s-chat-no-phone">No phone or WhatsApp number was supplied for this guest.</span>';
    return '<section class="s-chat-page"><header class="s-chat-page-head"><div><p class="eyebrow">GUEST COMMUNICATIONS</p><h3 class="serif">Client chat</h3><p class="small muted">Choose a reservation or enquiry, then continue the conversation with the guest through WhatsApp.</p></div><span class="s-chat-count">' + contacts.length + ' contacts</span></header>' +
      '<div class="s-chat-layout"><aside class="s-chat-inbox" aria-label="Guest conversations">' + inbox + '</aside>' +
      '<section class="s-chat-thread" aria-label="Selected guest conversation"><header class="s-chat-thread-head"><span class="s-chat-avatar large">' + esc((selected.name || "G").trim().charAt(0).toUpperCase()) + '</span><div><b>' + esc(selected.name) + '</b><small>' + esc(selected.source) + ' · ' + esc(selected.email || selected.phone || "Contact details not supplied") + '</small></div><span class="s-chat-status">' + esc(selected.status) + '</span></header>' +
      '<div class="s-chat-history"><span class="s-chat-date">' + esc(fmtStamp(selected.at) || "Website message") + '</span><div class="s-chat-bubble"><small>' + esc(selected.source === "Reservation" ? "RESERVATION DETAILS" : "GUEST MESSAGE") + '</small><p>' + esc(selected.message) + '</p></div><p class="s-chat-hint">This inbox shows website enquiries and reservations. Replies are opened in WhatsApp; the WhatsApp conversation history is not stored in this dashboard.</p></div>' +
      '<div class="s-chat-composer"><label for="jp-chat-message">Prepare a reply</label><textarea id="jp-chat-message" rows="3" data-bind="staff.chatMessage" placeholder="Write a message to the guest…">' + esc(S.staff.chatMessage) + '</textarea><div class="s-chat-composer-foot"><span>' + esc(phone ? phone : "Guest contact missing") + '</span>' + action + '</div></div></section></div></section>';
  }

  function ratesHtml() {
    var rows = visibleAcc().map(function (a) {
      return "<tr><th scope=\"row\">" + esc(a.name) + "</th>" + ["low", "mid", "easter", "festive"].map(function (s) { return '<td><input type="number" min="0" step="100" inputmode="numeric" data-rate="' + a.id + ":" + s + '" value="' + a.rates[s] + '" aria-label="' + esc(a.name + " " + SEASON_LABELS[s]) + '"></td>'; }).join("") + "</tr>";
    }).join("");
    return '<h3 class="serif" style="font-size:1.8rem">Nightly rates (KES)</h3><p class="small muted mt-2">Changes apply to the guest website for everyone as soon as you save' + ".</p>" +
      '<div class="rate-edit mt-5"><table><thead><tr><th>Accommodation</th><th>Low</th><th>Mid</th><th>Easter</th><th>Festive</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<h3 class="serif mt-10" style="font-size:1.5rem">Add-on prices (KES)</h3><div class="rate-edit mt-4"><table><thead><tr><th>Add-on</th><th>Price</th><th>Charged</th></tr></thead><tbody>' +
      Object.keys(ADD_ONS).map(function (k) { var o = ADD_ONS[k]; return '<tr><th scope="row">' + esc(o.label) + '</th><td><input type="number" min="0" step="100" inputmode="numeric" data-addon="' + k + '" value="' + o.price + '" aria-label="' + esc(o.label) + ' price"></td><td class="xs muted">' + (o.perNight ? "Per room, per night" : "Per booking") + '</td></tr>'; }).join("") +
      '</tbody></table></div>' +
      '<div class="flex flex-wrap gap-3 mt-5">' + btn("Save prices", { act: "rates-save" }) + btn("Reset to defaults", { v: "outline", act: "rates-reset" }) + "</div>";
  }
  function activityHtml() {
    var list = Data.listActivity();
    if (!list.length) return '<div class="s-empty">' + icon("activity") + "<p><b>No activity yet.</b></p><p class=\"small muted\">Confirmations, payments and notes are logged here.</p></div>";
    return '<ul class="s-log">' + list.slice(0, 120).map(function (a) { return "<li><span class=\"xs muted\">" + fmtStamp(a.at) + "</span><span><b>" + esc(a.by) + "</b> <span class=\"s-badge s-role\">" + esc(ROLE_LABEL[a.role] || a.role) + "</span> " + esc(a.action) + (a.ref ? " <b>" + esc(a.ref) + "</b>" : "") + (a.detail ? " · " + esc(a.detail) : "") + "</span></li>"; }).join("") + "</ul>";
  }

  /* ---- role-specific portal shells ---- */
  function portalIntro(role, tab) {
    if (tab === "kitchen") return '<section class="portal-intro"><div><p class="portal-intro-kicker">KITCHEN</p><h1>Kitchen orders</h1><p>Live guest food orders. Move each ticket from new to delivered.</p></div></section>';
    var copy = {
      staff: {
        dashboard: ["TODAY AT THE RESORT", "Your operations desk", "Reservations, arrivals and guest requests that need the team’s attention."],
        reservations: ["FRONT DESK", "Reservations", "Review requests, confirm availability and keep each guest journey moving."],
        calendar: ["ROOM COORDINATION", "Occupancy calendar", "See confirmed stays across the resort’s accommodation units."],
        enquiries: ["GUEST SERVICES", "Guest enquiries", "Respond to customer questions and keep the inbox clear."],
        chat: ["GUEST COMMUNICATION", "Client conversations", "Prepare replies and continue guest conversations through WhatsApp."]
      },
      admin: {
        dashboard: ["MANAGEMENT CONSOLE", "Operations overview", "Supervise the daily running of the resort, team activity and reservation flow."],
        reservations: ["RESERVATION CONTROL", "All reservations", "Review guest requests, confirmation status, payment records and booking details."],
        calendar: ["INVENTORY CONTROL", "Occupancy calendar", "Monitor booked dates across the accommodation catalogue."],
        enquiries: ["GUEST RELATIONS", "Enquiry management", "Monitor guest requests and service responses."],
        chat: ["GUEST COMMUNICATION", "Client conversations", "Coordinate customer replies and follow-ups."],
        team: ["PEOPLE & ACCESS", "Team management", "Manage staff accounts and day-to-day access."],
        approvals: ["PEOPLE & ACCESS", "Access approvals", "Review new team applications before granting access."],
        rates: ["COMMERCIAL SETTINGS", "Rates & pricing", "Maintain the public accommodation rates, seasonal pricing and add-on prices."],
        photos: ["WEBSITE CONTENT", "Gallery", "Manage the gallery photos and their captions."],
        activity: ["OPERATIONAL OVERSIGHT", "Activity log", "Review recent changes made by the resort team."]
      },
      owner: {
        dashboard: ["OWNER’S OFFICE", "Executive business board", "A consolidated view of commercial performance, guest activity and management priorities."],
        reservations: ["REVENUE OPERATIONS", "Reservation portfolio", "Review all guest requests, booking values, recorded payments and balances."],
        calendar: ["ASSET PERFORMANCE", "Occupancy calendar", "Review confirmed demand and booked nights across the property."],
        enquiries: ["GUEST EXPERIENCE", "Guest relations", "Monitor demand signals and customer communication."],
        chat: ["GUEST COMMUNICATION", "Client conversations", "Review and coordinate customer conversations."],
        insights: ["BUSINESS INTELLIGENCE", "Executive analytics", "Performance indicators built from reservation estimates and payment records."],
        team: ["ORGANISATION", "People & access", "Control team structure, account status and privileged roles."],
        approvals: ["GOVERNANCE", "Access approvals", "Review and authorise new account requests across the organisation."],
        rates: ["COMMERCIAL STRATEGY", "Pricing & inventory", "Control seasonal pricing, add-on prices and accommodation settings."],
        photos: ["BRAND & CONTENT", "Gallery", "Manage the gallery photos and their captions."],
        activity: ["GOVERNANCE", "Audit trail", "Review the record of management and operational changes."]
      }
    };
    var entry = (copy[role] && copy[role][tab]) || copy[role].dashboard;
    var date = new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    return '<section class="portal-intro"><div><p class="portal-intro-kicker">' + entry[0] + '</p><h1>' + entry[1] + '</h1><p>' + entry[2] + '</p></div><div class="portal-date"><span>' + (role === "owner" ? "BUSINESS DATE" : "TODAY") + '</span><b>' + date + '</b></div></section>';
  }
  function portalNavLabel(tab, role) {
    var labels = {
      owner: { insights: "Executive analytics", team: "People & access", approvals: "Access approvals", rates: "Pricing strategy", activity: "Audit trail" },
      admin: { team: "Team & permissions", approvals: "Access approvals", rates: "Rates & availability", activity: "Activity log" },
      staff: { dashboard: "My shift", reservations: "Reservations", calendar: "Room calendar", enquiries: "Guest enquiries", chat: "Client chat" }
    };
    var original = STAFF_TABS.filter(function (x) { return x[0] === tab; })[0];
    return labels[role] && labels[role][tab] || (original ? original[1] : tab);
  }
  function pStaff() {
    var mode = staffMode();
    if (mode === "wait") return connecting();
    if (mode === "unavailable") return staffUnavailable();
    if (S.auth.status === "loading") return connecting();
    if (!S.auth.user) return route.parts[0] === "chef" ? chefLogin() : staffLogin();
    if (S.auth.status === "pending") return pendingTeamApproval();
    if (S.auth.status === "noaccess") return noAccess();

    var st = S.staff, role = staffRole(), rank = staffRank(), bs = Data.listBookings(), es = Data.listEnquiries();
    if (!ROLE_RANK[role]) return noAccess();
    var onChef = route.parts[0] === "chef";
    if (role === "chef") { if (!onChef) { location.replace("#/chef"); return connecting(); } return chefPortal(); }
    if (onChef) { if (rank >= 2) return chefPortal(); location.replace("#/staff"); return connecting(); }
    seen.sig = JSON.stringify([bs, es]); seen.b = bs.length; seen.e = es.length;
    var tabs = STAFF_TABS.filter(function (t) { return rank >= t[3] && !(role === "staff" && t[0] === "kitchen"); });
    if (!tabs.some(function (t) { return t[0] === st.tab; })) st.tab = "dashboard";
    var pending = bs.filter(function (b) { return b.status === "pending"; }).length;
    var newEnq = es.filter(function (x) { return x.status === "new"; }).length;
    var counts = { kitchen: Data.listOrders().filter(function (o) { return o.status === "new"; }).length, reservations: pending, enquiries: newEnq, team: Data.listTeamRequests().filter(function (r) { return r.status === "pending"; }).length };
    var body = "";
    if (st.tab === "dashboard") body = role === "owner" ? ownerBoardHtml() : (role === "admin" ? managementDashboardHtml() : operationsDashboardHtml());
    else if (st.tab === "reservations") body = listTools([["all", "All"], ["pending", "Pending"], ["confirmed", "Confirmed"], ["completed", "Completed"], ["cancelled", "Cancelled"]]);
    else if (st.tab === "enquiries") body = listTools([["all", "All"], ["new", "New"], ["replied", "Replied"], ["closed", "Closed"]]);
    else if (st.tab === "chat") body = clientChatHtml();
    else if (st.tab === "kitchen") body = kitchenBoardHtml();
    else if (st.tab === "calendar") body = calendarHtml();
    else if (st.tab === "insights" && role === "owner") body = insightsHtml();
    else if (st.tab === "team" && rank >= 2) body = approvalsHtml() + '<div class="mt-6">' + teamHtml() + "</div>";
    else if (st.tab === "approvals" && rank >= 2) body = approvalsHtml();
    else if (st.tab === "rates" && rank >= 2) body = ratesHtml();
    else if (st.tab === "photos" && rank >= 2) body = photosHtml();
    else if (st.tab === "activity" && rank >= 2) body = activityHtml();
    else body = role === "owner" ? ownerBoardHtml() : (role === "admin" ? managementDashboardHtml() : operationsDashboardHtml());

    if (rank >= 2 && (st.tab === "dashboard" || !st.tab)) body += mealRecordsHtml(true);

    document.title = (pending + newEnq ? "(" + (pending + newEnq) + ") " : "") + (role === "owner" ? "Owner Board" : role === "admin" ? "Manager Portal" : "Operations Desk") + " | " + SITE.name;
    var notif = "Notification" in window && Notification.permission === "default";
    var portalLabel = role === "owner" ? "Executive board" : role === "admin" ? "Manager portal" : "Operations desk";
    var portalClass = role === "owner" ? "staff-portal--executive" : role === "admin" ? "staff-portal--management" : "staff-portal--operations";
    var nav = '<button type="button" class="portal-nav-toggle" data-act="portal-nav-toggle" aria-label="' + (st.navExpanded ? 'Collapse navigation' : 'Expand navigation') + '" title="' + (st.navExpanded ? 'Collapse navigation' : 'Expand navigation') + '" aria-expanded="' + !!st.navExpanded + '">' + icon(st.navExpanded ? "chevron-left" : "chevron-right") + '</button>' +
      tabs.filter(function (t) { return !t[4]; }).map(function (t) {
        var label = portalNavLabel(t[0], role);
        return '<button type="button" data-act="staff-tab" data-id="' + t[0] + '" aria-label="' + esc(label) + '" title="' + esc(label) + '"' + (st.tab === t[0] ? ' aria-current="page"' : "") + '>' + icon(t[2]) + '<span class="portal-nav-label">' + esc(label) + '</span>' + (counts[t[0]] ? '<em aria-label="' + counts[t[0]] + ' pending">' + counts[t[0]] + '</em>' : '') + '</button>';
      }).join("") + (rank >= 2 ? '<hr><button type="button" data-act="staff-export" aria-label="Export bookings" title="Export bookings">' + icon("receipt") + '<span class="portal-nav-label">Export bookings</span></button>' : '');
    return '<div class="staff staff-portal ' + portalClass + (st.navExpanded ? ' portal-nav-expanded' : '') + '"><header class="s-top on-dark"><div class="s-top-in">' + logo("light") + '<span class="s-tag">' + portalLabel + '</span><span class="s-live" title="Firebase live database connection"><i></i>' + (Data.live() ? "Live" : "Connecting") + '</span><span class="portal-top-spacer"></span>' +
      '<span class="s-who"><b>' + esc(staffName()) + '</b><span class="s-badge s-role s-role-' + esc(role) + '">' + esc(ROLE_LABEL[role] || "") + '</span></span>' +
      NC.bell("staff") + tutBtn(TUT.kind(role)) + (notif ? btn(icon("bell"), { v: "outline-light", size: "sm", act: "staff-notify", attrs: ' aria-label="Alerts" title="Alerts"' }) : "") +
      btn(icon("external"), { v: "outline-light", size: "sm", href: "#/", attrs: ' aria-label="Guest site" title="Guest site"' }) + btn(icon("log-out"), { v: "gold", size: "sm", act: "staff-logout", attrs: ' aria-label="Sign out" title="Sign out"' }) + '</div></header>' +
      '<div class="s-shell"><nav class="s-side" aria-label="' + portalLabel + ' navigation">' + nav + '</nav><main class="s-main" id="staff-main">' + portalIntro(role, st.tab) + '<div class="portal-content">' + body + '</div></main></div></div>';
  }

  /* ---- booking modal, payments, receipts ---- */
  function receiptNo(b) { return "RC-" + String(b.reference).replace(/^(DEMO|JPR)-/, "") + "-" + Math.max(1, (b.payments || []).length); }
  function receiptHtml(b) {
    var a = findAcc(b.accommodationId), g = b.guest, n = nightsBetween(b.checkIn, b.checkOut), pr = bookingLines(b), paid = paidOf(b), bal = balanceOf(b);
    var last = (b.payments || []).slice(-1)[0];
    return '<div class="rcpt"><div class="rcpt-head"><div>' + logo("dark") + '<p class="xs mt-3" style="line-height:1.6">' + esc(SITE.address) + "<br>" + SITE.phone + " · " + SITE.email + '</p></div><div class="rcpt-title"><p class="eyebrow">Payment receipt</p><p class="serif" style="font-size:1.6rem">' + receiptNo(b) + '</p><p class="xs muted">' + (last ? formatDate(last.at.slice(0, 10)) : formatDate(todayISO())) + "</p></div></div>" +
      '<div class="rcpt-grid"><div><p class="eyebrow">Guest</p><p><b>' + esc(g.fullName) + "</b></p><p class=\"xs\">" + esc(g.email) + "<br>" + esc(g.phone) + "</p></div><div><p class=\"eyebrow\">Reservation</p><p><b>" + esc(b.reference) + "</b></p><p class=\"xs\">" + esc(a ? a.name : "") + "<br>" + formatDate(b.checkIn) + " → " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")<br>" + b.adults + " adult" + (b.adults > 1 ? "s" : "") + ", " + b.children + " child" + (b.children === 1 ? "" : "ren") + " · " + b.rooms + " room" + (b.rooms > 1 ? "s" : "") + "</p></div></div>" +
      '<table class="rcpt-table"><thead><tr><th>Charges</th><th class="r">Amount</th></tr></thead><tbody>' + pr.lines.map(function (l) { return "<tr><td>" + esc(l.label) + '</td><td class="r">' + (l.amount < 0 ? "−" : "") + kes(Math.abs(l.amount)) + "</td></tr>"; }).join("") + '<tr class="tot"><td>Total</td><td class="r">' + kes(b.estimatedTotal) + "</td></tr></tbody></table>" +
      '<table class="rcpt-table"><thead><tr><th>Payments received</th><th class="r">Amount</th></tr></thead><tbody>' + ((b.payments || []).length ? (b.payments || []).map(function (p) { return "<tr><td>" + formatDate(p.at.slice(0, 10)) + " · " + esc(p.method) + (p.ref ? " · " + esc(p.ref) : "") + '</td><td class="r">' + kes(p.amount) + "</td></tr>"; }).join("") : '<tr><td class="muted">No payments recorded</td><td class="r">—</td></tr>') +
      '<tr class="tot"><td>Total paid</td><td class="r">' + kes(paid) + '</td></tr><tr class="tot due"><td>Balance due</td><td class="r">' + kes(bal) + "</td></tr></tbody></table>" +
      '<p class="xs muted" style="margin-top:18px;line-height:1.6">Reservation status: <b>' + esc(STATUS[b.status] || b.status) + "</b>. This receipt acknowledges payments recorded by Jumeirah Palms &amp; Resort staff. Amounts are in Kenya shillings. Thank you for choosing us.</p></div>";
  }
  function receiptWhatsapp(b) {
    var a = findAcc(b.accommodationId), n = nightsBetween(b.checkIn, b.checkOut);
    var l = ["*Jumeirah Palms & Resort — Payment Receipt*", "Receipt: " + receiptNo(b), "Guest: " + b.guest.fullName, "Booking: " + b.reference + (a ? " · " + a.name : ""), "Stay: " + formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")", "",
      "Total: " + kes(b.estimatedTotal)];
    (b.payments || []).forEach(function (p) { l.push("• " + formatDate(p.at.slice(0, 10)) + " — " + kes(p.amount) + " (" + p.method + (p.ref ? ", ref " + p.ref : "") + ")"); });
    l.push("Paid: " + kes(paidOf(b)), "Balance due: " + kes(balanceOf(b)), "", "Thank you for choosing Jumeirah Palms & Resort. Questions? " + SITE.phone);
    return l.join("\n");
  }
  function confirmationWhatsapp(b) {
    var a = findAcc(b.accommodationId), n = nightsBetween(b.checkIn, b.checkOut);
    var lines = ["Hello " + b.guest.fullName + ", this is Jumeirah Palms & Resort.", "Your reservation " + b.reference + " is *" + (STATUS[b.status] || b.status).toUpperCase() + "*.", (a ? a.name : "") + ", " + formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")."];
    if (staffRank() >= 2) lines.push("Total: " + kes(b.estimatedTotal) + (paidOf(b) ? " · Paid: " + kes(paidOf(b)) + " · Balance: " + kes(balanceOf(b)) : ""));
    else lines.push("Our reservations team will share the payment instructions and any final details with you separately.");
    lines.push("Check-in from 12:00 PM. We look forward to hosting you!");
    return lines.join("\n");
  }
  function printReceipt(ref) {
    var b = Data.listBookings().filter(function (x) { return x.reference === ref; })[0]; if (!b) return;
    var old = $("#receipt-print"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "receipt-print"; d.innerHTML = receiptHtml(b); document.body.appendChild(d);
    document.body.classList.add("printing-receipt");
    var done = function () { document.body.classList.remove("printing-receipt"); var x = $("#receipt-print"); if (x) x.remove(); window.removeEventListener("afterprint", done); };
    window.addEventListener("afterprint", done); setTimeout(function () { try { window.print(); } catch (e) { done(); } }, 60);
  }

  function staffBookingModal(m) {
    var b = Data.listBookings().filter(function (x) { return x.reference === m.ref; })[0];
    if (!b) return modalShell("Request not found", "", "<p>This request no longer exists.</p>");
    var a = findAcc(b.accommodationId), g = b.guest, n = nightsBetween(b.checkIn, b.checkOut), paid = paidOf(b), bal = balanceOf(b);
    var addons = Object.keys(b.addOns || {}).filter(function (k) { return b.addOns[k]; }).map(function (k) { return ADD_ONS[k] ? ADD_ONS[k].label : k; });
    var rows = [["Accommodation", a ? a.name : b.accommodationId], ["Stay", formatDate(b.checkIn) + " to " + formatDate(b.checkOut) + " (" + n + " night" + (n > 1 ? "s" : "") + ")"],
      ["Guests", b.adults + " adult" + (b.adults > 1 ? "s" : "") + ", " + b.children + " child" + (b.children === 1 ? "" : "ren") + " · " + b.rooms + " room" + (b.rooms > 1 ? "s" : "")],
      ["Guest", g.fullName], ["Email", g.email], ["Phone", g.phone], ["WhatsApp", g.whatsapp || "Same as phone"], ["Country", g.country], ["Add-ons", addons.length ? addons.join(", ") : "None"], ["Received", fmtStamp(b.createdAt)]];
    var next = { pending: [["confirmed", "Accept request", "gold"], ["cancelled", "Cancel", "outline"]], confirmed: [["completed", "Mark stay complete · release room", "gold"], ["cancelled", "Cancel", "outline"]], completed: [["pending", "Reopen", "outline"]], cancelled: [["pending", "Reopen", "outline"]] }[b.status] || [];
    var pay = m.pay || (m.pay = { amount: "", method: "M-Pesa", ref: "" });
    var contactPhone = g.whatsapp || g.phone;
    return modalShell("Request " + b.reference, "", '<div class="flex items-center gap-3 flex-wrap">' + badge(b.status, STATUS[b.status]) + (staffRank() >= 2 ? '<span class="xs muted">Estimate (not a confirmed price): <b>' + kes(b.estimatedTotal) + "</b></span>" : '<span class="xs muted">Guest reservation · operational review</span>') + "</div>" +
      '<dl class="kv mt-5">' + rows.map(function (r) { return '<div><dt class="eyebrow">' + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>"; }).join("") + "</dl>" +
      (g.specialRequests ? '<p class="small mt-4" style="border:1px solid rgba(22,22,22,.1);border-radius:16px;padding:14px"><span class="eyebrow" style="display:block">Special requests</span>' + esc(g.specialRequests) + "</p>" : "") +
      '<div class="flex flex-wrap gap-2 mt-6">' + next.map(function (x) { return btn(x[1], { v: x[2], act: "staff-status", attrs: ' data-id="' + esc(b.reference) + '" data-v="' + x[0] + '"' }); }).join("") +
      btn("WhatsApp guest", { v: "teal", href: waTo(contactPhone, confirmationWhatsapp(b)), ext: true }) + btn("Email guest", { v: "outline", href: "mailto:" + g.email + "?subject=" + encodeURIComponent("Your reservation " + b.reference + " – Jumeirah Palms & Resort") }) + "</div>" +
      (staffRank() >= 2 ? '<section class="s-pay mt-8"><h3 class="serif" style="font-size:1.5rem">Payments &amp; receipt</h3><div class="s-pay-sum"><div><span class="eyebrow">Total</span><b>' + kes(b.estimatedTotal) + "</b></div><div><span class=\"eyebrow\">Paid</span><b>" + kes(paid) + "</b></div><div><span class=\"eyebrow\">Balance</span><b" + (bal ? ' style="color:var(--red)"' : "") + ">" + kes(bal) + "</b></div></div>" +
      ((b.payments || []).length ? '<ul class="s-paylist">' + b.payments.map(function (p) { return "<li><span>" + fmtStamp(p.at) + " · " + esc(p.method) + (p.ref ? " · " + esc(p.ref) : "") + ' <small class="muted">by ' + esc(p.by || "staff") + "</small></span><b>" + kes(p.amount) + "</b></li>"; }).join("") + "</ul>" : '<p class="xs muted mt-3">No payments recorded yet.</p>') +
      '<div class="s-payform"><div class="field"><label for="pay-a">Amount (KES)</label><input id="pay-a" type="number" min="1" step="1" inputmode="numeric" data-bind="modal.pay.amount" value="' + esc(pay.amount) + '" placeholder="e.g. 10000"></div>' +
      field({ label: "Method", tag: "select", path: "modal.pay.method", opts: PAY_METHODS.map(function (x) { return [x, x]; }) }) + field({ label: "Reference (optional)", path: "modal.pay.ref", ph: "M-Pesa code, receipt no…" }) + btn("Record payment", { act: "staff-pay", attrs: ' data-id="' + esc(b.reference) + '"' }) + "</div>" +
      '<p class="xs muted mt-2">Recording a payment only logs money you have already received. No card or M-Pesa charge is made here.</p>' +
      '<div class="flex flex-wrap gap-2 mt-4">' + btn(icon("printer") + " Print receipt", { v: "dark", size: "sm", act: "staff-print", attrs: ' data-id="' + esc(b.reference) + '"' + ((b.payments || []).length ? "" : " disabled") }) +
      btn(icon("message-circle") + " Send receipt on WhatsApp", { v: "teal", size: "sm", href: (b.payments || []).length ? waTo(contactPhone, receiptWhatsapp(b)) : "#", ext: true, attrs: (b.payments || []).length ? "" : ' aria-disabled="true" tabindex="-1" style="opacity:.5;pointer-events:none"' }) +
      btn("Email receipt", { v: "outline", size: "sm", href: "mailto:" + g.email + "?subject=" + encodeURIComponent("Receipt " + receiptNo(b) + " – Jumeirah Palms & Resort") + "&body=" + encodeURIComponent(receiptWhatsapp(b).replace(/\*/g, "")) }) + "</div></section>" : '') +
      '<div class="mt-6">' + field({ label: "Internal staff note", tag: "textarea", path: "modal.notes", ph: "Visible to staff only…" }) + '<div class="mt-2">' + btn("Save note", { v: "outline", size: "sm", act: "staff-save-note" }) + "</div></div>", true);
  }

  function csvCell(v) { v = String(v == null ? "" : v); return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function exportCsv() {
    var head = ["Reference", "Status", "Received", "Guest", "Email", "Phone", "Country", "Accommodation", "Check-in", "Check-out", "Nights", "Adults", "Children", "Rooms", "Estimated total (KES)", "Paid (KES)", "Balance (KES)", "Notes"];
    var rows = Data.listBookings().map(function (b) {
      var a = findAcc(b.accommodationId);
      return [b.reference, b.status, b.createdAt, b.guest.fullName, b.guest.email, b.guest.phone, b.guest.country, a ? a.name : b.accommodationId, b.checkIn, b.checkOut, nightsBetween(b.checkIn, b.checkOut), b.adults, b.children, b.rooms, b.estimatedTotal, paidOf(b), balanceOf(b), b.notes || ""];
    });
    var csv = [head].concat(rows).map(function (r) { return r.map(csvCell).join(","); }).join("\n");
    var url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    var a = document.createElement("a"); a.href = url; a.download = "reservations-" + todayISO() + ".csv"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  /* ---- actions ---- */
  function friendlyAuthError(e) {
    var c = e && e.code || "";
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return "Incorrect email or password.";
    if (/too-many/.test(c)) return "Too many attempts. Please wait a few minutes and try again.";
    if (/network/.test(c)) return "Network error. Check your connection.";
    if (/user-disabled/.test(c)) return "This account has been disabled.";
    return "Could not sign in" + (c ? " (" + c + ")" : "") + ".";
  }
  function friendlyAuthError(e) {
    var c = e && e.code || "";
    if (/email-already-in-use/.test(c)) return "This email already has an account. Sign in instead.";
    if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return "Incorrect email or password.";
    if (/weak-password/.test(c)) return "Choose a password with at least 8 characters.";
    if (/popup-closed-by-user/.test(c)) return "The sign-in window was closed before completing sign-in.";
    if (/account-exists-with-different-credential/.test(c)) return "This email already uses another sign-in method. Sign in with that method first.";
    if (/operation-not-allowed/.test(c)) return "This sign-in provider is not enabled in Firebase Authentication yet.";
    if (/unauthorized-domain/.test(c)) return "This website domain is not authorised in Firebase Authentication.";
    if (/too-many/.test(c)) return "Too many attempts. Please wait a few minutes and try again.";
    if (/network/.test(c)) return "Network error. Check your connection.";
    if (/user-disabled/.test(c)) return "This account has been disabled.";
    return "Could not complete sign-in" + (c ? " (" + c + ")" : "") + ".";
  }
  function currentAuthName(result) { var u = result && result.user ? result.user : result; return u || S.auth.user || {}; }
  function submitGuestIdentity(u, details) {
    var uid = u && u.uid; if (!uid) return Promise.reject(new Error("No authenticated user was returned."));
    var seed = { name: details.name || u.displayName || "", email: details.email || u.email || "", phone: details.phone || "", whatsapp: details.whatsapp || "", country: details.country || "Kenya", provider: (u.providerData && u.providerData[0] && u.providerData[0].providerId) || "password" };
    return window.JPFB.getProfile(uid).then(function (teamProfile) {
      if (teamProfile && teamProfile.active !== false && ROLE_RANK[teamProfile.role]) { S.auth.profile = teamProfile; S.auth.status = "in"; Data.startCloud(ROLE_RANK[teamProfile.role]); return null; }
      return window.JPFB.getGuestProfile(uid).then(function (existing) {
        var merged = Object.assign({}, existing || {}, Object.keys(seed).reduce(function (out, k) { if (seed[k] && (!existing || !existing[k])) out[k] = seed[k]; return out; }, {}));
        return window.JPFB.saveGuestProfile(uid, merged).then(function () { applyGuestProfile(merged); S.auth.status = "guest"; return merged; });
      });
    });
  }
  function submitTeamRequest(u, details) {
    var uid = u && u.uid; if (!uid) return Promise.reject(new Error("Sign in before submitting an access request."));
    var role = ["staff", "admin", "owner"].includes(details.role) ? details.role : "staff";
    var data = { name: (details.name || u.displayName || "").trim(), email: (u.email || details.email || "").trim().toLowerCase(), requestedRole: role, provider: (u.providerData && u.providerData[0] && u.providerData[0].providerId) || u.providerId || "password" };
    if (!data.name || !data.email) return Promise.reject(new Error("Enter your name and use an account with a valid email address."));
    return window.JPFB.createTeamRequest(uid, data).then(function (req) { S.auth.request = req; S.auth.status = "pending"; S.auth.profile = null; return req; });
  }
  function handleProviderAuth(provider, context) {
    if (!fbReady()) { toast("Secure sign-in is not available. Please reload when Firebase is connected."); return; }
    S.guest.err = null; S.guest.busy = true; S.staff.apply.err = null; S.staff.apply.busy = true; render();
    window.JPFB.signInProvider(provider).then(function (result) {
      var u = currentAuthName(result);
      if (context === "guest") return submitGuestIdentity(u, { name: u.displayName, email: u.email }).then(function () {
        S.guest.busy = false;
        if (S.auth.profile && ROLE_RANK[S.auth.profile.role]) { location.hash = "#/staff"; toast("Team account recognised."); }
        else { toast("Guest account signed in."); if (route.next) location.hash = "#" + route.next; else { location.hash = "#/account"; render(); } }
      });
      if (context === "team") {
        // Social sign-in establishes identity only. The applicant must still
        // review their details, choose a role and explicitly submit the request.
        S.auth.user = { uid: u.uid, email: u.email || "", displayName: u.displayName || "", photoURL: u.photoURL || "" };
        S.staff.apply.email = u.email || S.staff.apply.email || "";
        S.staff.apply.name = S.staff.apply.name || u.displayName || "";
        S.staff.apply.busy = false; S.guest.busy = false; render();
        return;
      }
      // Staff login only authenticates identity; it never assigns a staff role.
      S.staff.apply.busy = false; S.guest.busy = false; location.hash = "#/staff";
    }).catch(function (er) {
      var msg = friendlyAuthError(er); S.guest.err = msg; S.staff.err = msg; S.staff.apply.err = msg;
      S.guest.busy = false; S.staff.apply.busy = false; render();
    });
  }
  function staffAction(act, t, e) {
    var id = t.getAttribute("data-id");
    switch (act) {
      case "guest-mode": S.guest.mode = t.getAttribute("data-mode") === "signup" ? "signup" : "login"; S.guest.err = null; render(); return true;
      case "guest-open-signup": S.guest.mode = "signup"; S.guest.err = null; render(); return true;
      case "guest-logout": window.JPFB.signOut().then(function () { S.guest.profile = null; S.guest.password = ""; location.hash = "#/account"; }).catch(function () { toast("Could not sign out. Try again."); }); return true;
      case "portal-nav-toggle": S.staff.navExpanded = !S.staff.navExpanded; render(); return true;
      case "staff-tab":
        var allowedTabs = STAFF_TABS.filter(function (x) { return staffRank() >= x[3]; }).map(function (x) { return x[0]; });
        if (!allowedTabs.includes(id)) { toast("Your account does not have access to that workspace."); return true; }
        S.staff.tab = id; S.staff.filter = "all"; S.staff.q = ""; render(); return true;
      case "staff-filter": S.staff.filter = id; render(); return true;
      case "chat-select": S.staff.chatSelected = id; S.staff.chatMessage = ""; render(); return true;
      case "period": if (staffRole() !== "owner") { toast("Executive analytics are owner-only."); return true; } S.staff.period = id; render(); return true;
      case "cal-nav": var mm = S.staff.calM + Number(t.getAttribute("data-d")), yy = S.staff.calY; if (mm < 0) { mm = 11; yy--; } if (mm > 11) { mm = 0; yy++; } S.staff.calM = mm; S.staff.calY = yy; render(); return true;
      case "staff-logout": Data.stopCloud(); if (staffMode() === "cloud") window.JPFB.signOut(); S.staff.pass = ""; S.staff.tab = "dashboard"; S.auth.profile = null; S.auth.status = "out"; render(); return true;
      case "staff-retry": window.location.reload(); return true;
      case "staff-reset":
        e.preventDefault(); if (!S.staff.email) { S.staff.err = "Enter your email above, then select “Forgot your password?”."; render(); return true; }
        window.JPFB.resetPassword(S.staff.email).then(function () { toast("Password reset email sent (if the account exists)."); }).catch(function () { toast("Could not send reset email."); }); return true;
      case "staff-notify": try { Notification.requestPermission().then(function () { render(); }); } catch (x) { /* ignore */ } return true;
      case "staff-open": var bk0 = Data.listBookings().filter(function (x) { return x.reference === id; })[0]; if (bk0) openModal({ type: "staffBooking", ref: id, notes: bk0.notes || "" }); return true;
      case "staff-status":
        var cur = Data.listBookings().filter(function (x) { return x.reference === id; })[0], nv = t.getAttribute("data-v");
        if (cur && nv === "confirmed") {
          var clash = Data.listBookings().filter(function (o) { return o.reference !== id && o.status === "confirmed" && o.accommodationId === cur.accommodationId && o.checkIn < cur.checkOut && cur.checkIn < o.checkOut; })[0];
          if (clash && !window.confirm("This overlaps confirmed booking " + clash.reference + " (" + formatDate(clash.checkIn) + " to " + formatDate(clash.checkOut) + ") for the same accommodation. Confirm anyway?")) return true;
        }
        Data.updateBooking(id, { status: nv, updatedAt: new Date().toISOString() }); logAct("set status to " + nv, id); toast(nv === "completed" ? "Stay complete. The room is available again." : nv === "confirmed" ? "Request accepted. The guest can see this now." : "Marked " + nv); return true;
      case "staff-save-note": Data.updateBooking(S.modal.ref, { notes: S.modal.notes, updatedAt: new Date().toISOString() }); logAct("added a note", S.modal.ref); toast("Note saved"); return true;
      case "staff-pay":
        if (staffRank() < 2) { toast("Payment records are available to administrators and the owner only."); return true; }
        var p = S.modal.pay, amt = Math.round(Number(p.amount));
        if (!(amt > 0)) { toast("Enter a payment amount greater than 0."); return true; }
        var bk = Data.listBookings().filter(function (x) { return x.reference === id; })[0]; if (!bk) return true;
        if (amt > balanceOf(bk) && !window.confirm("This is more than the balance due (" + kes(balanceOf(bk)) + "). Record it anyway?")) return true;
        Data.updateBooking(id, { payments: (bk.payments || []).concat([{ id: "p" + Date.now(), at: new Date().toISOString(), amount: amt, method: p.method, ref: p.ref || "", by: staffName() }]), updatedAt: new Date().toISOString() });
        logAct("recorded payment " + kes(amt) + " (" + p.method + ")", id); S.modal.pay = { amount: "", method: "M-Pesa", ref: "" }; toast("Payment recorded"); return true;
      case "staff-print": if (staffRank() < 2) return true; printReceipt(id); return true;
      case "enq-status": Data.updateEnquiry(id, { status: t.getAttribute("data-v"), updatedAt: new Date().toISOString() }); logAct("marked enquiry " + t.getAttribute("data-v"), "", id); return true;
      case "staff-export": if (staffRank() < 2) { toast("Export access is restricted."); return true; } exportCsv(); return true;
      case "user-toggle": if (staffRank() < 2) { toast("Team management is restricted."); return true; } window.JPFB.updateUser(t.getAttribute("data-uid"), { active: t.getAttribute("data-active") === "1" }).then(function () { logAct("changed account access", ""); toast("Updated"); }).catch(function () { toast("Not allowed or failed."); }); return true;
      case "approve-team": {
        if (staffRank() < 2) { toast("Only management can approve team accounts."); return true; }
        var request = Data.listTeamRequests().filter(function (x) { return x.uid === id; })[0];
        if (!request) { toast("That application is no longer in the queue."); return true; }
        if (staffRole() === "admin" && request.requestedRole !== "staff") { toast("Only the owner can approve administrator or owner access."); return true; }
        if (!window.confirm("Approve " + (request.name || request.email) + " as " + (ROLE_LABEL[request.requestedRole] || request.requestedRole) + "?")) return true;
        window.JPFB.approveTeamRequest(id, request, { uid: S.auth.user.uid }).then(function () { logAct("approved team access as " + request.requestedRole, id, request.email || ""); toast("Team account approved."); S.staff.tab = "approvals"; render(); }).catch(function (err) { toast("Approval failed. Check Firestore rules (" + ((err && err.code) || "error") + ")."); });
        return true;
      }
      case "reject-team": {
        if (staffRank() < 2) { toast("Only management can review team applications."); return true; }
        var requestToReject = Data.listTeamRequests().filter(function (x) { return x.uid === id; })[0];
        if (!requestToReject) return true;
        if (staffRole() === "admin" && requestToReject.requestedRole !== "staff") { toast("Only the owner can reject privileged-role applications."); return true; }
        if (!window.confirm("Reject this team access request?")) return true;
        window.JPFB.rejectTeamRequest(id, { uid: S.auth.user.uid }).then(function () { logAct("rejected team access request", id, requestToReject.email || ""); toast("Request rejected."); render(); }).catch(function (err) { toast("Could not reject request (" + ((err && err.code) || "error") + ")."); });
        return true;
      }
      case "rates-save": {
        if (staffRank() < 2) { toast("Pricing controls are restricted."); return true; }
        var out = {}; $$("[data-rate]").forEach(function (i) { var k = i.getAttribute("data-rate").split(":"); (out[k[0]] = out[k[0]] || {})[k[1]] = Math.max(0, Math.round(Number(i.value) || 0)); });
        out._addons = {}; $$("[data-addon]").forEach(function (i) { out._addons[i.getAttribute("data-addon")] = Math.max(0, Math.round(Number(i.value) || 0)); });
        var done = function () { applyRates(out); logAct("updated prices", ""); toast("Prices saved"); render(); };
        if (Data.live()) window.JPFB.saveRates(out).then(done).catch(function () { toast("Could not save rates (check permissions)."); }); else { writeLocal("rates", out); done(); }
        return true;
      }
      case "photo-link": case "photo-reset": case "acc-photo-del": case "acc-photo-move": case "acc-photo-link": case "acc-photo-reset": case "gal-toggle": case "gal-del": case "gal-link":
        if (staffRank() < 2) { toast("Photo controls are restricted to management."); return true; }
        photoAction(act, t); return true;
      case "rates-reset": if (staffRank() < 2) { toast("Pricing controls are restricted."); return true; } if (window.confirm("Reset all rates to the built-in defaults?")) { if (Data.live()) window.JPFB.saveRates(null).catch(function () { /* ignore */ }); writeLocal("rates", null); location.reload(); } return true;
    }
    return false;
  }
  function applyRates(r) {
    if (!r) return;
    ACCOMMODATIONS.forEach(function (a) { if (r[a.id]) a.rates = Object.assign({}, a.rates, r[a.id]); });
    if (r._addons) Object.keys(r._addons).forEach(function (k) { if (ADD_ONS[k]) ADD_ONS[k].price = Number(r._addons[k]) || 0; });
  }

  /* ---------------------------------------------------------
     PHOTO MANAGER — admins and the owner replace site photos,
     accommodation photos and the client gallery.
     Stored in Firestore: settings/photos (layout) and
     settings/img-* (uploaded, resized images). Public read,
     admin/owner write (covered by the existing settings rule).
     --------------------------------------------------------- */
  var PH = { slots: {}, acc: {}, hidden: [], cats: {}, extra: [], over: {}, caps: {} };
  var IMG = {};
  function phNormalize(p) {
    p = p || {};
    return { slots: p.slots || {}, acc: p.acc || {}, hidden: p.hidden || [], cats: p.cats || {}, extra: p.extra || [], over: p.over || {}, caps: p.caps || {} };
  }
  function phResolve(ref) {
    if (!ref) return "";
    if (ref.indexOf("slot:") === 0) return photoSrc(ref.slice(5));
    if (ref.indexOf("fs:") === 0) return IMG[ref.slice(3)] || "";
    return ref;
  }
  function phFsIds(p) {
    var ids = [], json = JSON.stringify(p || PH), re = /"fs:([A-Za-z0-9_-]+)"/g, m;
    while ((m = re.exec(json))) if (ids.indexOf(m[1]) < 0) ids.push(m[1]);
    return ids;
  }
  function allGallery() {
    var extra = PH.extra.map(function (e) { return { id: e.id, ref: e.ref, category: e.category || "Residences", alt: e.alt || "Jumeirah Palms Resort", aspect: "landscape", builtIn: false }; });
    var used = {};
    return extra.concat(GALLERY_DEFAULTS).map(function (g) {
      var cap = PH.caps[g.id];
      if (!cap) { cap = g.alt; for (var n = 2; used[cap.toLowerCase()]; n++) cap = g.alt + " " + n; }
      used[cap.toLowerCase()] = 1;
      return Object.assign({}, g, { alt: cap, category: PH.cats[g.id] || g.category, src: phResolve(g.ref), hidden: PH.hidden.indexOf(g.id) >= 0 });
    }).filter(function (g) { return !!g.src; });
  }
  function rebuildGallery() { GALLERY = allGallery().filter(function (g) { return !g.hidden; }); }
  function accDefaultImages(a) {
    if (!a._defaultImages) a._defaultImages = a.images.map(function (x) { return { ref: x.ref || x.src, alt: x.alt }; });
    return a._defaultImages;
  }
  function accImageRefs(a) { return (PH.acc[a.id] || accDefaultImages(a)).map(function (x) { return { ref: x.ref, alt: x.alt || a.name }; }); }
  function applyPhotos() {
    PHOTO_SLOTS.forEach(function (p) { PHOTOS[p[0]].file = (PH.slots[p[0]] && phResolve(PH.slots[p[0]])) || PHOTO_DEFAULTS[p[0]]; });
    ACCOMMODATIONS.forEach(function (a) {
      accDefaultImages(a);
      var list = accImageRefs(a).map(function (x) { return { ref: x.ref, src: phResolve(x.ref), alt: x.alt }; }).filter(function (x) { return !!x.src; });
      a.images = list.length ? list : accDefaultImages(a).map(function (x) { return { ref: x.ref, src: phResolve(x.ref), alt: x.alt }; });
    });
    rebuildGallery();
    if (typeof PhotoOver !== "undefined" && PhotoOver) PhotoOver.scan();
  }
  function phCanCloud() { return fbReady() && S.auth && S.auth.status === "in" && staffRank() >= 2; }
  var Photos = {
    loadLocal: function () {
      PH = phNormalize(readLocal("photos", null));
      phFsIds().forEach(function (id) { var v = readLocal("img:" + id, ""); if (v) IMG[id] = v; });
      applyPhotos();
    },
    loadCloud: function () {
      var f = window.JPFB; if (!f || !f.getPhotos) return;
      f.getPhotos().then(function (p) {
        if (!p) return;
        var next = phNormalize(p);
        return Promise.all(phFsIds(next).filter(function (id) { return !IMG[id]; }).map(function (id) {
          return f.getImage(id).then(function (src) { if (src) IMG[id] = src; }).catch(function () { /* skip missing */ });
        })).then(function () {
          PH = next; applyPhotos();
          writeLocal("photos", PH);
          var ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName);
          if (!typing && !S.modal) render();
        });
      }).catch(function () { /* keep defaults */ });
    },
    save: function () {
      writeLocal("photos", PH);
      if (phCanCloud()) return window.JPFB.savePhotos(PH);
      return Promise.resolve();
    },
    storeImage: function (dataUrl) {
      var id = "img-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      IMG[id] = dataUrl;
      if (phCanCloud()) return window.JPFB.saveImage(id, dataUrl).then(function () { return "fs:" + id; });
      try { localStorage.setItem(PREFIX + "img:" + id, JSON.stringify(dataUrl)); } catch (e) { return Promise.reject(new Error("This browser is out of space for photos.")); }
      return Promise.resolve("fs:" + id);
    },
    cleanup: function (before) {
      var still = phFsIds();
      before.filter(function (id) { return still.indexOf(id) < 0; }).forEach(function (id) {
        delete IMG[id];
        try { localStorage.removeItem(PREFIX + "img:" + id); } catch (e) { /* ignore */ }
        if (phCanCloud() && window.JPFB.deleteImage) window.JPFB.deleteImage(id).catch(function () { /* ignore */ });
      });
    }
  };
  var PhotoOver = null;
  Photos.loadLocal();

  function compressImage(file) {
    return new Promise(function (res, rej) {
      if (!file || !/^image\//.test(file.type)) { rej(new Error("Please choose an image file.")); return; }
      var reader = new FileReader();
      reader.onerror = function () { rej(new Error("Could not read that file.")); };
      reader.onload = function () {
        var img = new Image();
        img.onerror = function () { rej(new Error("That image could not be opened.")); };
        img.onload = function () {
          var max = 1600, w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, max / Math.max(w, h));
          var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
          var ctx = c.getContext("2d"); ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
          var q = 0.84, out = c.toDataURL("image/jpeg", q);
          while (out.length > 850000 && q > 0.4) { q -= 0.08; out = c.toDataURL("image/jpeg", q); }
          if (out.length > 850000) { c.width = Math.round(c.width * 0.7); c.height = Math.round(c.height * 0.7); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); out = c.toDataURL("image/jpeg", 0.7); }
          res(out);
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }
  function phCommit(msg) {
    var before = phFsIds(JSON.parse(JSON.stringify(PH._before || {})));
    delete PH._before;
    applyPhotos();
    return Photos.save().then(function () { Photos.cleanup(before); logAct(msg, ""); toast("Saved. Guests see the change now."); render(); })
      .catch(function (err) { toast("Could not save photos (" + ((err && (err.code || err.message)) || "error") + ")."); render(); });
  }
  function phMark() { PH._before = JSON.parse(JSON.stringify(PH)); }
  function askImageLink() {
    var url = window.prompt("Paste the photo link (it must start with https://)");
    if (!url) return "";
    url = url.trim();
    if (!/^https:\/\/\S+$/i.test(url)) { toast("That link does not look like an https:// photo link."); return ""; }
    return url;
  }
  function slotLabel(slot) { var p = PHOTO_SLOTS.filter(function (x) { return x[0] === slot; })[0]; return p ? p[1] : slot; }

  function photosHtml() {
    var gal = allGallery(), drafts = S.staff.capDraft || {};
    var cards = gal.map(function (g) {
      var id = esc(g.id), changed = !!PH.over[PhotoOver.keyOf(g.src)];
      return '<div class="ph-gcard gal-edit' + (g.hidden ? ' is-hidden' : '') + '"><img src="' + esc(g.src) + '" alt="' + esc(g.alt) + '" loading="lazy">' +
        '<div class="gal-edit-body"><label><span>Caption</span><input type="text" maxlength="140" data-cap-input="' + id + '" value="' + esc(drafts[g.id] != null ? drafts[g.id] : g.alt) + '"></label>' +
        '<div class="gal-edit-row"><button type="button" class="ph-btn ph-btn-main" data-gal-cap-save="' + id + '">Save caption</button>' +
        '<button type="button" class="ph-btn" data-gal-replace="' + id + '">Change photo</button>' +
        '<button type="button" class="ph-btn" data-gal-replace-link="' + id + '">Use link</button>' +
        (changed ? '<button type="button" class="ph-btn" data-gal-restore="' + id + '">Restore photo</button>' : '') + '</div>' +
        '<div class="ph-gtools"><select data-gal-cat="' + id + '" aria-label="Category">' + GALLERY_CATS.map(function (c) { return '<option' + (c === g.category ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join("") + '</select>' +
        '<button type="button" data-act="gal-toggle" data-id="' + id + '" title="' + (g.hidden ? "Show in gallery" : "Hide from gallery") + '" aria-label="' + (g.hidden ? "Show in gallery" : "Hide from gallery") + '">' + icon(g.hidden ? "eye-off" : "eye") + '</button>' +
        (!g.builtIn ? '<button type="button" data-act="gal-del" data-id="' + id + '" title="Delete photo" aria-label="Delete photo">' + icon("trash") + '</button>' : '') + '</div></div></div>';
    }).join("");
    var shown = gal.filter(function (g) { return !g.hidden; }).length;
    return '<div class="ph-admin">' +
      (S.staff.photoBusy ? '<p class="ph-busy" role="status">' + esc(S.staff.photoBusy) + '</p>' : '') +
      '<section class="ph-sec"><div class="ph-sec-head"><h3 class="serif">Gallery</h3><p class="small muted">' + shown + ' of ' + gal.length + ' photos are visible to guests. Any other photo is changed on the website itself: the owner long-presses it on a phone or right-clicks it on a computer.</p></div>' +
      '<div class="ph-gal-bar"><label class="ph-field"><span>Add to</span><select id="ph-gal-cat">' + GALLERY_CATS.map(function (c) { return '<option>' + esc(c) + '</option>'; }).join("") + '</select></label>' +
      '<label class="ph-btn ph-btn-main">' + icon("upload") + '<span>Upload photos</span><input type="file" accept="image/*" multiple data-gal-upload="1" class="sr-only"></label>' +
      '<button type="button" class="ph-btn" data-act="gal-link">' + icon("link") + '<span>Add by link</span></button></div>' +
      '<div class="ph-ggrid gal-edit-grid">' + cards + '</div></section></div>';
  }
  function photoAction(act, t) {
    var id = t.getAttribute("data-id"), accId = t.getAttribute("data-acc"), a = accId ? findAcc(accId) : null, url, list;
    phMark();
    switch (act) {
      case "photo-link": url = askImageLink(); if (!url) return; PH.slots[id] = url; phCommit("replaced the " + slotLabel(id) + " photo"); return;
      case "photo-reset": delete PH.slots[id]; phCommit("restored the original " + slotLabel(id) + " photo"); return;
      case "acc-photo-link": url = askImageLink(); if (!url || !a) return; PH.acc[a.id] = accImageRefs(a).concat([{ ref: url, alt: a.name }]); phCommit("added a photo to " + a.name); return;
      case "acc-photo-reset": if (!a) return; delete PH.acc[a.id]; phCommit("restored the original photos for " + a.name); return;
      case "acc-photo-del": {
        if (!a || !window.confirm("Remove this photo from " + a.name + "?")) return;
        list = accImageRefs(a); list.splice(Number(t.getAttribute("data-i")), 1); PH.acc[a.id] = list; phCommit("removed a photo from " + a.name); return;
      }
      case "acc-photo-move": {
        if (!a) return;
        list = accImageRefs(a); var i = Number(t.getAttribute("data-i")), j = i + Number(t.getAttribute("data-d"));
        if (j < 0 || j >= list.length) return;
        var tmp = list[i]; list[i] = list[j]; list[j] = tmp; PH.acc[a.id] = list; phCommit("reordered photos for " + a.name); return;
      }
      case "gal-toggle": {
        var k = PH.hidden.indexOf(id);
        if (k >= 0) PH.hidden.splice(k, 1); else PH.hidden.push(id);
        phCommit((k >= 0 ? "showed" : "hid") + " a gallery photo"); return;
      }
      case "gal-del": {
        if (!window.confirm("Delete this photo from the gallery?")) return;
        PH.extra = PH.extra.filter(function (e) { return e.id !== id; }); delete PH.cats[id];
        phCommit("deleted a gallery photo"); return;
      }
      case "gal-link": {
        url = askImageLink(); if (!url) return;
        var sel = $("#ph-gal-cat");
        PH.extra.unshift({ id: "x-" + Date.now().toString(36), ref: url, category: sel ? sel.value : GALLERY_CATS[0], alt: "Jumeirah Palms Resort" });
        phCommit("added a gallery photo"); return;
      }
    }
  }

  function uploadFiles(files, onEach, done) {
    files = Array.prototype.slice.call(files || []);
    if (!files.length) return;
    var n = 0, refs = [];
    S.staff.photoBusy = "Uploading " + files.length + " photo" + (files.length > 1 ? "s" : "") + "…"; render();
    files.reduce(function (p, file) {
      return p.then(function () {
        return compressImage(file).then(Photos.storeImage).then(function (ref) { refs.push(ref); onEach(ref, file); n++; S.staff.photoBusy = "Uploaded " + n + " of " + files.length + "…"; });
      });
    }, Promise.resolve()).then(function () { S.staff.photoBusy = ""; done(refs); })
      .catch(function (err) { S.staff.photoBusy = ""; toast((err && err.message) || "Upload failed."); if (refs.length) done(refs); else render(); });
  }
  document.addEventListener("change", function (e) {
    var el = e.target; if (!el || !el.getAttribute) return;
    var slot = el.getAttribute("data-photo-slot"), accUp = el.getAttribute("data-acc-upload"), galUp = el.getAttribute("data-gal-upload"), galCat = el.getAttribute("data-gal-cat");
    if (!slot && !accUp && !galUp && !galCat) return;
    e.stopImmediatePropagation();
    if (staffRank() < 2) { toast("Photo controls are restricted to management."); return; }
    if (galCat) { phMark(); PH.cats[galCat] = el.value; phCommit("moved a gallery photo to " + el.value); return; }
    if (slot) {
      phMark();
      uploadFiles(el.files ? [el.files[0]] : [], function (ref) { PH.slots[slot] = ref; }, function () { phCommit("uploaded a new " + slotLabel(slot) + " photo"); });
      return;
    }
    if (accUp) {
      var a = findAcc(accUp); if (!a) return;
      phMark(); var base = accImageRefs(a);
      uploadFiles(el.files, function (ref) { base.push({ ref: ref, alt: a.name }); }, function (refs) { PH.acc[a.id] = base; phCommit("added " + refs.length + " photo" + (refs.length > 1 ? "s" : "") + " to " + a.name); });
      return;
    }
    if (galUp) {
      var sel = $("#ph-gal-cat"), cat = sel ? sel.value : GALLERY_CATS[0];
      phMark();
      uploadFiles(el.files, function (ref, file) {
        PH.extra.unshift({ id: "x-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ref: ref, category: cat, alt: (file && file.name ? file.name.replace(/\.[a-z0-9]+$/i, "").replace(/[-_]+/g, " ") : "Jumeirah Palms Resort") });
      }, function (refs) { phCommit("added " + refs.length + " gallery photo" + (refs.length > 1 ? "s" : "")); });
    }
  }, true);

  function loadProfile(u) {
    window.JPFB.getProfile(u.uid).then(function (p) {
      if (p && p.active !== false && ROLE_RANK[p.role]) {
        S.auth.profile = p; S.auth.request = null; S.auth.status = "in"; S.auth.err = null; Data.startCloud(ROLE_RANK[p.role], p.role); Guest.stop();
        if (!isStaffRoute() && p.role) { /* Team members may browse the guest site without receiving guest-profile access. */ }
      } else if (isStaffRoute()) {
        return window.JPFB.getTeamRequest(u.uid).then(function (req) {
          S.auth.request = req; S.auth.status = req && req.status === "pending" ? "pending" : "noaccess";
          S.auth.err = p && p.active === false ? "account disabled" : (req && req.status === "rejected" ? "request rejected" : "account awaiting approval or access request");
          render();
        });
      } else {
        return window.JPFB.getGuestProfile(u.uid).then(function (gp) {
          if (!gp) return window.JPFB.saveGuestProfile(u.uid, { name: u.displayName || "", email: u.email || "", phone: "", whatsapp: "", country: "Kenya", provider: u.providerId || "password" }).then(function () { return window.JPFB.getGuestProfile(u.uid); });
          return gp;
        }).then(function (gp) { applyGuestProfile(gp || {}); S.auth.status = "guest"; Guest.start(u.uid); if (route.path === "/account" || route.path === "/booking" || route.path === "/dining") render(); });
      }
      if (isStaffRoute() || route.path === "/account" || route.path === "/team-access") render();
    }).catch(function (err) {
      if (isStaffRoute()) { S.auth.status = "noaccess"; S.auth.err = (err && err.code) || "could not read profile"; render(); }
      else { S.auth.status = "guest"; S.guest.err = "Could not load your saved details. Please try again."; if (route.path === "/account") render(); }
    });
  }
  function initCloud() {
    var f = window.JPFB; if (!f || !f.ready || cloudInit) return; cloudInit = true;
    f.getRates().then(function (r) { if (r) { applyRates(r); if (!isStaffRoute()) render(); } }).catch(function () { /* optional */ });
    Photos.loadCloud(); loadOccupied(true);
    f.onAuth(function (u) {
      S.auth.user = u; S.auth.profile = null; S.auth.request = null;
      if (!u) { Data.stopCloud(); Guest.stop(); S.auth.status = "out"; S.guest.profile = null; if (isStaffRoute() || route.path === "/account" || route.path === "/team-access" || route.path === "/dining" || route.path === "/track" || route.path === "/booking/summary") render(); return; }
      S.auth.status = "loading"; if (isStaffRoute() || route.path === "/account" || route.path === "/team-access") render(); loadProfile(u); loadOccupied(true);
    });
    if (!isStaffRoute()) render();
  }
  window.addEventListener("jpfb-ready", initCloud);
  if (window.JPFB && window.JPFB.ready) setTimeout(initCloud, 0);
  window.addEventListener("jpfb-failed", function () { if (isStaffRoute()) render(); });
  setTimeout(function () { if (!window.JPFB && !window.JPFB_FAILED) { window.JPFB_FAILED = true; if (isStaffRoute()) render(); } }, 9000);

  /* live updates: new customer orders pop up on the staff screen */
  function staffSync() {
    if (!isStaffRoute() || staffMode() !== "cloud" || S.auth.status !== "in") return;
    var b = Data.listBookings(), e = Data.listEnquiries(), sig = JSON.stringify([b, e]);
    if (seen.sig === null) { seen.sig = sig; seen.b = b.length; seen.e = e.length; if (Data.live()) render(); return; }
    if (sig === seen.sig) return;
    var nb = b.length - seen.b, ne = e.length - seen.e;
    if (nb > 0) { NC.add({ key: "nb:" + b[0].reference, title: "New reservation request", body: b[0].guest.fullName + " · " + b[0].reference, href: "#/staff" }); beep(); desktopNotify("New reservation request", b[0].guest.fullName + " · " + b[0].reference); }
    if (ne > 0) { NC.add({ key: "ne:" + e[0].id, title: "New enquiry", body: e[0].name, href: "#/staff" }); beep(); desktopNotify("New enquiry", e[0].name); }
    seen.sig = sig; seen.b = b.length; seen.e = e.length;
    var ae = document.activeElement, typing = ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName) && !ae.hasAttribute("data-live");
    if (S.modal && S.modal.type === "staffBooking") { if (!typing) renderModal(true); }
    if (!S.modal && !typing) render();
  }
  Data.subscribe(staffSync);
  setInterval(function () { if (!Data.live()) staffSync(); }, 4000);

  /* ---------------------------------------------------------
     8. SHELL: navigation, footer, modals
     --------------------------------------------------------- */
  var NAV_LINKS = [["/accommodations", "Accommodations"], ["/amenities", "Amenities & Dining"], ["/offers", "Offers & Long-Stay"], ["/location", "Location"], ["/contact", "Contact"]];
  var MORE_LINKS = [["/contact", "Enquire"], ["/account", "Guest login"], ["/dining", "Order food"], ["/receipts", "My receipts"], ["/track", "Track a request"], ["/about", "About"], ["/gallery", "Gallery"], ["/faq", "FAQ"]];
  var RADIAL_LINKS = [
    ["/accommodations", "Accommodations", "bed"],
    ["/amenities", "Amenities & Dining", "utensils"],
    ["/dining", "Order Food", "utensils"],
    ["/offers", "Offers & Long-Stay", "percent"],
    ["/location", "Location", "map-pin"],
    ["/contact", "Contact", "phone"],
    ["/about", "About", "info"],
    ["/gallery", "Gallery", "image"],
    ["/faq", "Questions", "help"],
    ["tutorial", "Tutorial", "help"]
  ];
  var route = { path: "/", parts: [] };
  function isActive(p) { return route.path === p || route.path.indexOf(p + "/") === 0; }
  function currencySwitch() {
    return '<div class="currency" role="group" aria-label="Display currency" title="Approximate rate: 1 USD = ' + USD_TO_KES + ' KES">' +
      ["KES", "USD"].map(function (c) { return '<button type="button" data-act="cur" data-v="' + c + '" aria-pressed="' + (S.currency === c) + '">' + c + "</button>"; }).join("") + "</div>";
  }
  function renderRadialMenu() {
    var n = RADIAL_LINKS.length;
    var links = RADIAL_LINKS.map(function (l, i) {
      var ang = (-90 + i * 360 / n) * Math.PI / 180;
      if (l[0] === "tutorial") return '<button type="button" class="orb-item" style="--x:' + Math.cos(ang).toFixed(4) + ';--y:' + Math.sin(ang).toFixed(4) + ';--d:' + (i * 28) + 'ms" data-tut="guest" aria-label="Tutorial" title="Tutorial">' + icon("help") + '</button>';
      return '<a class="orb-item" style="--x:' + Math.cos(ang).toFixed(4) + ';--y:' + Math.sin(ang).toFixed(4) + ';--d:' + (i * 28) + 'ms" href="#' + l[0] + '" data-act="radial-link" aria-label="' + esc(l[1]) + '" title="' + esc(l[1]) + '"' +
        (isActive(l[0]) ? ' aria-current="page"' : '') + '>' + icon(l[2]) + '</a>';
    }).join("");
    return '<section id="radial-navigation" class="orb-menu' + (S.menu ? ' open' : '') + '" aria-label="Resort navigation" aria-hidden="' + (!S.menu) + '">' +
      '<button type="button" class="orb-scrim" data-act="menu" aria-label="Close menu" tabindex="-1"></button>' +
      '<div class="orb-wheel">' + links + '<a class="orb-hub" href="#/" data-act="radial-link" aria-label="Jumeirah Palms home">' + logoMark() + '</a></div></section>';
  }
  function renderNav() {
    if (isStaffRoute()) { navRoot.innerHTML = ""; return; }
    var solid = window.scrollY > 40 || S.menu;
    navRoot.innerHTML = '<header class="header' + (solid ? " solid" : "") + '" id="site-header"><a href="#main" class="skip-link" data-act="skip">Skip to content</a>' +
      '<nav aria-label="Primary" class="nav"><a href="#/" aria-label="Jumeirah Palms & Resort home" style="flex-shrink:0">' + logo("") + "</a>" +
      '<ul class="nav-links">' + NAV_LINKS.map(function (l) { return '<li><a href="#' + l[0] + '"' + (isActive(l[0]) ? ' aria-current="page"' : "") + ">" + l[1] + "</a></li>"; }).join("") + "</ul>" +
      '<div class="nav-actions">' + currencySwitch() + btn("Book Now", { size: "sm", act: "book" }) + "</div>" +
      '<span class="nav-tools">' + NC.bell("top") + installBtn() + '<a class="jp-tool" href="#/dining" aria-label="Order food" title="Order food">' + icon("utensils") + '</a><a class="jp-tool" href="' + esc(waUrl(DEFAULT_WA)) + '" target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">' + icon("whatsapp") + '</a><a class="jp-tool" href="#/account" aria-label="Guest login">' + icon("users") + '</a></span><button type="button" class="menu-btn" aria-label="' + (S.menu ? "Close menu" : "Open menu") + '" aria-expanded="' + S.menu + '" aria-controls="mobile-drawer radial-navigation" data-act="menu">' + icon(S.menu ? "x" : "menu", "") + "</button></nav></header>" +
      '<div id="mobile-drawer" class="drawer' + (S.menu ? " open" : "") + '"><div class="drawer-inner"><ul>' + NAV_LINKS.concat(MORE_LINKS).map(function (l) { return '<li><a href="#' + l[0] + '"' + (isActive(l[0]) ? ' aria-current="page"' : "") + ">" + l[1] + "</a></li>"; }).join("") + "</ul>" +
      '<div class="flex" style="flex-direction:column;gap:20px;margin-top:32px"><div class="flex items-center justify-between"><span class="eyebrow">Currency</span>' + currencySwitch() + "</div>" + btn("Book Now", { size: "lg", block: true, act: "book" }) + tutBtn("guest", "Tutorial") + "</div></div></div>" +
      renderRadialMenu();
    var header = $("#site-header");
    if (header) { var m = $(".menu-btn", header); if (m) m.querySelector("svg").style.cssText = "width:26px;height:26px"; }
  }
  function renderFooter() {
    if (isStaffRoute()) { footRoot.innerHTML = ""; return; }
    var cols = [
      ["Stay", [["/accommodations", "Accommodations"], ["/offers", "Offers & Long-Stay"], ["/booking", "Reserve your stay"], ["/track", "Track a request"], ["/receipts", "My receipts"], ["/dining", "Order food"], ["/gallery", "Gallery"]]],
      ["Discover", [["/about", "About us"], ["/amenities", "Amenities & Dining"], ["/location", "Location"], ["/faq", "FAQ"]]],
      ["Information", [["/contact", "Contact"], ["/privacy", "Privacy policy"], ["/terms", "Terms & conditions"]]]
    ];
    footRoot.innerHTML = '<div class="page-pad"><footer class="footer on-dark"><div class="footer-top"><div>' + logo("light") +
      '<p class="about">Serviced residences on the Kenyan coast, where the Indian Ocean meets effortless luxury.</p><ul class="info-list" style="margin-top:24px"><li>' + icon("map-pin") + esc(SITE.address) + '</li><li style="align-items:center">' + icon("phone") + '<a href="' + SITE.phoneHref + '">' + SITE.phone + '</a></li><li style="align-items:center">' + icon("mail") + '<a href="mailto:' + SITE.email + '" class="break">' + SITE.email + '</a></li></ul>' +
      '<a class="wa" href="' + waUrl() + '" target="_blank" rel="noopener noreferrer">Chat on WhatsApp →</a></div>' +
      '<div class="footer-cols">' + cols.map(function (c) { return '<nav aria-label="' + c[0] + '"><h2>' + c[0] + "</h2><ul>" + c[1].map(function (l) { return '<li><a href="#' + l[0] + '">' + l[1] + "</a></li>"; }).join("") + "</ul></nav>"; }).join("") + "</div></div>" +
      '<div class="footer-bottom"><div><p>Rates are per room per night and are confirmed by the reservations team at booking.</p><p>&copy; ' + new Date().getFullYear() + " Jumeirah Palms &amp; Resort, Nyali, Mombasa. " + SITE.domain + "</p></div></div></footer></div>";
  }
  function waFabHref() {
    var d = S.draft, a = findAcc(d.accommodationId);
    if (!a && !d.checkIn) return waUrl(DEFAULT_WA);
    return waUrl(bookingWaMessage({ accName: a && a.name, checkIn: d.checkIn, checkOut: d.checkOut, adults: d.adults, children: d.children }));
  }

  /* ---- modals ---- */
  var lastFocus = null;
  function modalShell(title, desc, body, wide) {
    return '<div class="modal-root" role="presentation"><div class="modal-backdrop" data-act="modal-close" aria-hidden="true"></div><div class="modal' + (wide ? " w-2xl" : "") + '" role="dialog" aria-modal="true" aria-label="' + esc(title) + '"><button type="button" class="modal-close" data-act="modal-close" aria-label="Close dialog">' + icon("x") + "</button><h2>" + esc(title) + "</h2>" + (desc ? '<p class="modal-desc">' + esc(desc) + "</p>" : "") + '<div class="modal-body">' + body + "</div></div></div>";
  }
  function renderModal(keepFocus) {
    var m = S.modal, html = "";
    if (m && m.type === "rates") {
      var a = findAcc(m.id);
      html = modalShell("Rates: " + a.name, "Nightly rates by season, per room.",
        '<ul class="rate-list">' + SEASON_CAL.map(function (s) { return '<li><div><b>' + s.label + '</b><p class="xs muted">' + s.period + '</p></div><p class="amt">' + fmt(a.rates[s.season]) + "</p></li>"; }).join("") + "</ul>" +
        (a.customQuotation ? '<div class="mt-5">' + notice("This suite is priced by quotation. The amounts above are the starting price per night.") + "</div>" : "") +
        '<div class="mt-3">' + notice("Rates are per room per night." + (S.currency === "USD" ? " USD values are approximate (1 USD = " + USD_TO_KES + " KES)." : "")) + "</div>" +
        '<div class="flex flex-wrap gap-3 mt-6">' + btn("Book Now", { act: "book", attrs: ' data-acc="' + a.id + '"' }) + btn("View Details", { v: "outline", href: "#/accommodations/" + a.id, act: "modal-close" }) + "</div>");
    } else if (m && m.type === "amenity") {
      var c = AMENITIES.filter(function (x) { return x.id === m.id; })[0];
      html = modalShell(c.title, "", '<img src="' + esc(photoSrc(c.image)) + '" alt="' + esc(c.title) + '" style="aspect-ratio:16/9;width:100%;border-radius:16px;object-fit:cover;margin-bottom:20px"><p class="small" style="line-height:1.7;color:rgba(22,22,22,.75)">' + esc(c.description) + '</p><ul class="dot-list">' + c.items.map(function (i) { return "<li>" + esc(i) + "</li>"; }).join("") + "</ul>" +
        '<div class="mt-6">' + btn("Reserve your stay", { act: "book" }) + "</div>", true);
    } else if (m && m.type === "enquiry") {
      if (m.done) {
        html = modalShell("Corporate & long-stay enquiry", "", '<div class="text-center">' + icon("check-circle").replace('class="icon ', 'style="margin:0 auto;width:44px;height:44px;color:var(--gold-deep)" class="icon ') + '<p class="serif mt-4" style="font-size:1.875rem">' + (m.sent ? "Enquiry sent" : "Enquiry not delivered") + '</p><p class="small mt-3" style="max-width:448px;margin-left:auto;margin-right:auto;line-height:1.6;color:rgba(22,22,22,.7)">' + (m.sent ? "Thank you. Our team has received your enquiry and will respond with a tailored quotation." : "We could not deliver it online, so it was kept in this browser only and <strong>has not been sent</strong>. Please reach the team by WhatsApp or email.") + '</p><div class="flex flex-wrap gap-3 mt-6" style="justify-content:center">' +
          btn("Send via WhatsApp", { href: waUrl("Hello Jumeirah Palms & Resort. " + m.v.name + " here. I would like to enquire about " + m.etype.replace("-", " ") + " accommodation.\n" + m.v.message), ext: true }) + btn("Close", { v: "outline", act: "modal-close" }) + "</div></div>");
      } else {
        html = modalShell("Corporate & long-stay enquiry", "Tell us about your stay and we will respond with a tailored quotation.",
          '<form data-form="enquiry" novalidate class="stack-5" style="gap:16px">' + field({ label: "Enquiry type", tag: "select", path: "modal.etype", opts: [["corporate", "Corporate & relocation"], ["long-stay", "Long stay"], ["general", "General"]] }) +
          field({ label: "Full name", req: true, path: "modal.v.name", err: m.e.name, ac: "name" }) + '<div class="form-grid cols-2">' + field({ label: "Email", req: true, type: "email", path: "modal.v.email", err: m.e.email, ac: "email" }) + field({ label: "Phone", type: "tel", path: "modal.v.phone", err: m.e.phone, ac: "tel" }) + "</div>" +
          field({ label: "Your requirements", req: true, tag: "textarea", path: "modal.v.message", err: m.e.message, ph: "Dates, number of guests, length of stay…" }) + notice(fbReady() ? "Your enquiry goes straight to our reservations team." : "You appear to be offline. Please reach us on WhatsApp or email.") + btn("Submit enquiry", { type: "submit", block: true, size: "lg" }) + "</form>");
      }
    }
    if (m && m.type === "staffBooking") html = staffBookingModal(m);
    if (m && m.type === "stat") html = statModal(m);
    var wasOpen = !!modalRoot.firstChild;
    modalRoot.innerHTML = html;
    document.body.style.overflow = (html || S.lb !== null || S.menu) ? "hidden" : "";
    if (html && !keepFocus) {
      if (!wasOpen) lastFocus = document.activeElement;
      var f = $(".modal button, .modal input, .modal select, .modal textarea, .modal a", modalRoot); if (f) f.focus();
    }
    if (!html && wasOpen && lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) { /* ignore */ } }
  }
  function openModal(m) { S.modal = m; renderModal(); }
  function statKind(label) {
    var t = String(label || "").toLowerCase();
    var map = [["payments recorded", "payments"], ["booking value", "value"], ["balance", "balance"], ["awaiting", "pending"], ["arrivals today", "arrivals"], ["departures today", "departures"], ["active stays today", "inhouse"], ["guests in house", "inhouse"], ["in-house", "inhouse"], ["new enquiries", "enquiries"], ["new guest messages", "enquiries"], ["active reservations", "active"]];
    for (var i = 0; i < map.length; i++) if (t.indexOf(map[i][0]) > -1) return map[i][1];
    return "";
  }
  function statModal(m) {
    var bs = Data.listBookings(), today = todayISO(), rows = [], k = m.kind;
    var ok = function (b) { return b.status === "confirmed" || b.status === "completed"; };
    var row = function (title, lines, right, ref) {
      return '<li class="stat-row"><div><b>' + esc(title) + "</b>" + lines.filter(Boolean).map(function (l) { return "<small>" + esc(l) + "</small>"; }).join("") + '</div><div class="stat-row-r">' + (right ? "<span>" + esc(right) + "</span>" : "") + (ref ? '<button type="button" data-act="staff-open" data-id="' + esc(ref) + '">Open</button>' : "") + "</div></li>";
    };
    if (k === "payments") {
      var ps = [];
      bs.forEach(function (b) { (b.payments || []).forEach(function (p) { ps.push({ b: b, p: p }); }); });
      ps.sort(function (x, y) { return String(y.p.at).localeCompare(String(x.p.at)); });
      rows = ps.map(function (x) { return row((x.b.guest && x.b.guest.fullName) || "Guest", ["Booking " + x.b.reference, fmtStamp(x.p.at) + " \u00b7 " + (x.p.method || "Payment") + (x.p.ref ? " \u00b7 " + x.p.ref : ""), "Recorded by " + (x.p.by || "unknown")], kes(x.p.amount), x.b.reference); });
    } else if (k === "enquiries") {
      rows = Data.listEnquiries().filter(function (x) { return x.status === "new"; }).map(function (x) { return row(x.name || "Guest", [x.type || "General enquiry", x.email, x.phone, x.message, fmtStamp(x.createdAt)], "", ""); });
    } else {
      var f = {
        value: ok, balance: function (b) { return ok(b) && balanceOf(b) > 0; },
        pending: function (b) { return b.status === "pending"; },
        active: function (b) { return b.status !== "cancelled"; },
        arrivals: function (b) { return b.status === "confirmed" && b.checkIn === today; },
        departures: function (b) { return ok(b) && b.checkOut === today; },
        inhouse: function (b) { return b.status === "confirmed" && b.checkIn <= today && b.checkOut > today; }
      }[k];
      rows = bs.filter(f).map(function (b) {
        var a = findAcc(b.accommodationId), g = b.guest || {};
        return row(g.fullName || "Guest", [b.reference + (a ? " \u00b7 " + a.name : ""), formatDate(b.checkIn) + " \u2192 " + formatDate(b.checkOut), g.phone, "Paid " + kes(paidOf(b)) + " \u00b7 " + (STATUS[b.status] || b.status)], k === "balance" ? kes(balanceOf(b)) : kes(b.estimatedTotal || 0), b.reference);
      });
    }
    return '<div class="modal-wrap stat-wrap" data-stat-close><div class="modal stat-modal" role="dialog" aria-modal="true" aria-label="' + esc(m.title) + '"><header><h3>' + esc(m.title) + '</h3><button type="button" data-stat-close aria-label="Close">' + icon("x") + "</button></header>" +
      (rows.length ? "<ul>" + rows.join("") + "</ul>" : '<p class="stat-empty">Nothing here yet.</p>') + "</div></div>";
  }
  var STAT_SEL = ".owner-kpi, .ops-stat, .management-stats .s-stat, .owner-finance-lines > div";
  function statOpen(e) {
    if (!isStaffRoute() || !e.target.closest) return;
    if (S.modal && S.modal.type === "stat" && e.target.hasAttribute && (e.target.hasAttribute("data-stat-close") || e.target.closest("button[data-stat-close]"))) { closeModal(); return; }
    var c = e.target.closest(STAT_SEL); if (!c) return;
    var l = $("p, span:not(.ops-stat-icon)", c);
    if (c.matches(".owner-kpi, .ops-stat")) l = $("p", c);
    var kind = statKind(l && l.textContent); if (!kind) return;
    openModal({ type: "stat", kind: kind, title: l.textContent });
  }
  document.addEventListener("click", statOpen);
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(STAT_SEL)) { e.preventDefault(); e.target.click(); }
  });
  new MutationObserver(function () {
    if (isStaffRoute()) $$(STAT_SEL).forEach(function (c) { if (!c.hasAttribute("role")) { c.setAttribute("role", "button"); c.setAttribute("tabindex", "0"); } });
  }).observe(document.body, { childList: true, subtree: true });
  function closeModal() { S.modal = null; renderModal(); }

  function renderLightbox() {
    var root = $("#lb-root");
    root.innerHTML = S.lb !== null ? lightboxHtml() : "";
    document.body.style.overflow = (S.lb !== null || S.modal || S.menu) ? "hidden" : "";
    if (S.lb === null) { if (document.fullscreenElement && document.fullscreenElement === $("#lb-root")) { try { document.exitFullscreen(); } catch (e) {} } return; }
    var c = $(".lb2-close", root); if (c) c.focus({ preventScroll: true });
    var rail = $(".lb2-rail", root), on = $(".lb2-thumb.on", root);
    if (rail && on) {
      if (getComputedStyle(rail).flexDirection === "column") rail.scrollTop = on.offsetTop - (rail.clientHeight - on.offsetHeight) / 2;
      else rail.scrollLeft = on.offsetLeft - (rail.clientWidth - on.offsetWidth) / 2;
    }
    var list = galleryList(), n = list.length;
    [1, -1].forEach(function (d) { var x = list[(S.lb + d + n) % n]; if (x) { var im = new Image(); im.src = x.src; } });
  }

  /* ---------------------------------------------------------
     9. ROUTER + RENDER
     --------------------------------------------------------- */
  var TITLES = {
    "/": SITE.defaultTitle, "/about": "About", "/accommodations": "Accommodations", "/amenities": "Amenities & Dining", "/offers": "Offers & Long-Stay", "/gallery": "Gallery",
    "/location": "Location & Directions", "/contact": "Contact", "/faq": "Frequently Asked Questions", "/booking": "Reserve Your Stay", "/booking/summary": "Booking Request Summary", "/receipts": "My Receipts", "/dining": "Dining & Orders", "/track": "Track Your Request", "/account": "Guest Account", "/team-access": "Request Team Access", "/staff": "Staff Portal", "/privacy": "Privacy Policy", "/terms": "Terms & Conditions"
  };
  function parseRoute() {
    var h = (location.hash || "").replace(/^#/, "");
    if (!h || h.charAt(0) !== "/") return { path: "/", parts: [] };
    var split = h.split("?"), path = split[0].replace(/\/+$/, "") || "/", query = new URLSearchParams(split[1] || "");
    return { path: path, parts: path.split("/").filter(Boolean), next: query.get("next") || "" };
  }
  function pageHtml() {
    var p = route.path, parts = route.parts;
    if (p === "/") return pHome();
    if (parts[0] === "receipt" && parts[1]) return pReceipt(parts[1]);
    if (p === "/account") return guestAccountPage();
    if (p === "/team-access") return teamAccessPage();
    if (parts[0] === "staff" || parts[0] === "chef") return pStaff();
    if (parts[0] === "accommodations" && parts[1]) return pDetail(parts[1]);
    var map = { "/dining": pDining, "/receipts": pReceipts, "/track": pTrack, "/about": pAbout, "/accommodations": pAccommodations, "/amenities": pAmenities, "/offers": pOffers, "/gallery": pGallery, "/location": pLocation, "/contact": pContact, "/faq": pFaq, "/booking": pBooking, "/booking/summary": pSummary, "/privacy": pPrivacy, "/terms": pTerms };
    if (map[p]) return map[p]();
    return pageHeader({ title: "Page not found" }) + '<div class="container text-center section"><p class="muted">We could not find that page.</p><div class="mt-6">' + btn("Back home", { href: "#/" }) + "</div></div>";
  }
  function setMeta() {
    var t = TITLES[route.path];
    if (route.parts[0] === "accommodations" && route.parts[1]) { var a = findAcc(route.parts[1]); t = a ? a.name : "Accommodation"; }
    document.title = !t ? SITE.name : (route.path === "/" ? t : t + " | " + SITE.name);
    var d = $('meta[name="description"]'); if (d) d.setAttribute("content", SITE.defaultDescription);
    var rb = $('meta[name="robots"]'); if (!rb) { rb = document.createElement("meta"); rb.name = "robots"; document.head.appendChild(rb); }
    rb.setAttribute("content", isStaffRoute() ? "noindex,nofollow" : "index,follow");
  }

  var touching = false, lastScroll = 0, lastTap = 0, renderWait = 0;
  document.addEventListener("touchstart", function () { touching = true; }, { capture: true, passive: true });
  ["touchend", "touchcancel"].forEach(function (k) { document.addEventListener(k, function (e) { touching = e.touches.length > 0; }, { capture: true, passive: true }); });
  window.addEventListener("scroll", function () { lastScroll = Date.now(); }, { passive: true });
  document.addEventListener("click", function () { lastTap = Date.now(); }, true);
  function render(opts) {
    opts = opts || {};
    if (!app) return;
    clearTimeout(renderWait);
    if (!opts.top && Date.now() - lastTap > 1500 && (touching || Date.now() - lastScroll < 200)) { renderWait = setTimeout(render, 250); return; }
    var y = window.scrollY;
    app.innerHTML = pageHtml();
    renderNav(); renderFooter();
    afterRender();
    if (!opts.top) window.scrollTo({ top: y, behavior: "instant" });
  }
  function onRoute() {
    route = parseRoute();
    S.menu = false; S.lb = null; S.modal = null; seen.sig = null; S.staff.err = null;
    if (S.dine) S.dine.sheet = false;
    document.body.classList.remove("jd-sheet-open");
    document.body.style.overflow = "";
    document.body.classList.toggle("staff-mode", isStaffRoute());
    if (route.path === "/booking") { S.step = 0; S.stayError = null; S.guestErrors = {}; }
    if (route.path !== "/accommodations") S.filter = S.filter;
    setMeta();
    render({ top: true });
    window.scrollTo({ top: 0, behavior: "instant" });
    renderModal(true); renderLightbox();
  }

  /* reveal on scroll */
  var io = null;
  function observeReveals() {
    var els = $$(".reveal:not(.in)", app);
    if (!("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    if (!io) io = new IntersectionObserver(function (entries) { entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } }); }, { rootMargin: "0px 0px -60px 0px" });
    els.forEach(function (e) { var r = e.getBoundingClientRect(); if (r.top < window.innerHeight) e.classList.add("in"); else io.observe(e); });
  }
  function afterRender() {
    observeReveals(); initMaps();
    if (route.path === "/dining" || route.path === "/") loadFoodImgs();
    if (route.path === "/booking/summary") { var lb = readLocal("last-booking-request", null); if (lb && lb.reference) ensureTrack(lb.reference); }
    else if (route.path === "/track") { var qr = new URLSearchParams((location.hash.split("?")[1] || "")).get("ref"); if (qr) { S.track.input = qr; ensureTrack(qr); paint("track-card", trackInner()); refreshReceipt(); } }
    if (route.path === "/" || route.path === "/accommodations") loadOccupied(false);
    if (route.parts[0] === "receipt" && route.parts[1]) {
      ensureTrack(route.parts[1]); loadReceiptBooking(route.parts[1]); refreshReceipt();
      if (S.rcpt.speak === route.parts[1].toUpperCase() && S.rcpt.booking && (rcptStatus() === "confirmed" || rcptStatus() === "completed")) { S.rcpt.speak = ""; speakNote(thankYouText(S.rcpt.booking)); }
    } else if (S.rcpt.speaking) { stopNote(); }
    var mb = document.getElementById("made-by");
    if (!mb) { mb = document.createElement("a"); mb.id = "made-by"; mb.className = "made-by"; mb.href = "mailto:sammy.001.10000@gmail.com"; mb.setAttribute("aria-label", "Powered by Cyborg. Email the developer"); mb.innerHTML = 'Powered by <b class="made-by-name">ℂɎβ⌬ЯᎶ</b>'; document.body.appendChild(mb); }
    document.body.classList.toggle("on-chef", !!$(".chef"));
  }

  /* hero slideshow */
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  setInterval(function () {
    if (reduceMotion) return;
    var slides = $$(".hero-slide"); if (slides.length < 2) return;
    var cur = slides.findIndex(function (s) { return s.classList.contains("on"); });
    slides[cur].classList.remove("on"); slides[cur].setAttribute("aria-hidden", "true");
    var n = (cur + 1) % slides.length; slides[n].classList.add("on");
  }, 7000);

  /* ---------------------------------------------------------
     10. GOOGLE MAPS (optional — needs MAPS.apiKey)
     --------------------------------------------------------- */
  var mapsLoader = null, geoCache = {};
  function loadGoogleMaps() {
    if (window.google && window.google.maps) return Promise.resolve();
    if (mapsLoader) return mapsLoader;
    mapsLoader = new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = "https://maps.googleapis.com/maps/api/js?key=" + encodeURIComponent(MAPS.apiKey) + "&v=weekly";
      s.async = true; s.onload = res; s.onerror = function () { mapsLoader = null; rej(new Error("Maps failed")); };
      document.head.appendChild(s);
    });
    return mapsLoader;
  }
  var GOLD_PIN = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="48" height="60" viewBox="0 0 48 60"><path d="M24 2C12.4 2 3 11.2 3 22.6 3 38 24 58 24 58s21-20 21-35.4C45 11.2 35.6 2 24 2z" fill="#C5B37E" stroke="#161616" stroke-width="2"/><g fill="none" stroke="#161616" stroke-width="2" stroke-linecap="round"><path d="M13 31V23a11 11 0 0 1 22 0v8"/><path d="M24 31c.3-3 1-5.5 2-8"/></g></svg>');
  var TEAL_DOT = "data:image/svg+xml;charset=UTF-8," + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 22 22"><circle cx="11" cy="11" r="8" fill="#1E6B7B" stroke="#fff" stroke-width="3"/></svg>');

  function mapFallback(reason) {
    return '<div class="map-fallback">' + icon("compass") + '<p class="t">' + (reason === "no-key" ? "Interactive satellite map" : "The map could not be loaded") + '</p><p class="d">' +
      (reason === "no-key" ? "Add your Google Maps API key to MAPS.apiKey in script.js to enable the satellite, hybrid and tilted aerial view." : "Please check the API key, its restrictions and that the Maps JavaScript and Geocoding APIs are enabled. You can still open the location in Google Maps.") +
      '</p><div class="row"><a class="pill-link gold" href="' + exploreUrl() + '" target="_blank" rel="noopener noreferrer">Explore on Google Maps ' + icon("external") + '</a><a class="pill-link ghost" href="' + directionsUrl() + '" target="_blank" rel="noopener noreferrer">Directions ' + icon("navigation") + "</a></div></div>";
  }
  function initMaps() {
    initMapsEmbed(); return;
    $$("[data-map]", app).forEach(function (el) {
      if (!MAPS.apiKey) { el.innerHTML = mapFallback("no-key"); return; }
      el.innerHTML = '<div class="gmap" role="application" aria-label="Interactive satellite map of Jumeirah Palms & Resort"></div><div class="map-loading" role="status">Loading map…</div>';
      var variant = el.getAttribute("data-map"), cancelled = false;
      var observer = new MutationObserver(function () { if (!document.body.contains(el)) { cancelled = true; observer.disconnect(); } });
      observer.observe(app, { childList: true });
      window.gm_authFailure = function () { if (document.body.contains(el)) el.innerHTML = mapFallback("error"); };
      loadGoogleMaps().then(function () {
        var geocoder = new google.maps.Geocoder();
        function geocode(q) {
          if (geoCache[q]) return Promise.resolve(geoCache[q]);
          return new Promise(function (res) {
            geocoder.geocode({ address: q, region: "KE" }, function (r, st) {
              if (st === "OK" && r && r[0]) { var l = r[0].geometry.location; geoCache[q] = { lat: l.lat(), lng: l.lng() }; res(geoCache[q]); } else res(null);
            });
          });
        }
        var resolvedNote = false;
        return Promise.resolve(MAPS.verifiedCoordinates || geocode(MAPS.propertyQuery).then(function (c) { if (c) resolvedNote = true; return c; })).then(function (center) {
          if (cancelled) return;
          if (!center) { el.innerHTML = mapFallback("error"); return; }
          var map = new google.maps.Map($(".gmap", el), { center: center, zoom: MAPS.defaultZoom, mapTypeId: "satellite", tilt: 45, disableDefaultUI: true, gestureHandling: "cooperative", clickableIcons: false });
          var prop = new google.maps.Marker({ map: map, position: center, title: SITE.name, icon: { url: GOLD_PIN, scaledSize: new google.maps.Size(40, 50), anchor: new google.maps.Point(20, 50) }, zIndex: 10 });
          var box = document.createElement("div");
          box.style.cssText = "font-family:system-ui,sans-serif;max-width:230px;color:#161616;padding:2px";
          box.innerHTML = '<strong style="display:block;letter-spacing:.08em;font-size:12px;margin-bottom:4px">JUMEIRAH PALMS &amp; RESORT</strong><div style="font-size:12px">Nyali, Mombasa, Kenya.</div><div style="font-size:12px;margin:2px 0 10px">Telephone: ' + SITE.phone + '.</div>';
          var bb = document.createElement("button"); bb.type = "button"; bb.textContent = "BOOK YOUR STAY";
          bb.style.cssText = "background:#C5B37E;color:#161616;border:0;border-radius:999px;padding:9px 16px;font-weight:700;font-size:11px;letter-spacing:.14em;cursor:pointer";
          bb.addEventListener("click", function () { go("book"); }); box.appendChild(bb);
          var info = new google.maps.InfoWindow({ content: box });
          prop.addListener("click", function () { info.open({ map: map, anchor: prop }); });
          if (variant === "full") info.open({ map: map, anchor: prop });

          var lms = {};
          var ctl = { map: map, home: center, type: "satellite", focus: function (id) { var l = lms[id]; if (!l) return; map.panTo(l.marker.getPosition()); map.setZoom(15); l.info.open({ map: map, anchor: l.marker }); } };
          el._ctl = ctl;
          var done = Promise.resolve();
          if (variant === "full") {
            done = Promise.all(MAPS.landmarks.map(function (l) {
              return geocode(l.query).then(function (pos) {
                if (!pos || cancelled) return;
                var marker = new google.maps.Marker({ map: map, position: pos, title: l.name, icon: { url: TEAL_DOT, scaledSize: new google.maps.Size(22, 22), anchor: new google.maps.Point(11, 11) } });
                var li = new google.maps.InfoWindow({ content: '<strong style="font:600 12px system-ui;color:#161616">' + esc(l.name) + "</strong>" });
                marker.addListener("click", function () { li.open({ map: map, anchor: marker }); });
                lms[l.id] = { marker: marker, info: li };
                var row = $('[data-lm="' + l.id + '"]'); if (row) { $("[data-lm-link]", row).hidden = true; $("button", row).hidden = false; }
              });
            }));
          }
          return done.then(function () {
            if (cancelled) return;
            var load = $(".map-loading", el); if (load) load.remove();
            el.insertAdjacentHTML("beforeend",
              '<div class="map-ui map-types" role="group" aria-label="Map type">' + [["satellite", "Satellite"], ["roadmap", "Map"], ["hybrid", "Hybrid"]].map(function (t) { return '<button type="button" data-mact="type" data-v="' + t[0] + '" aria-pressed="' + (t[0] === "satellite") + '">' + t[1] + "</button>"; }).join("") + "</div>" +
              '<div class="map-ui map-ctrl"><button type="button" data-mact="zin" aria-label="Zoom in">' + icon("plus") + '</button><button type="button" data-mact="zout" aria-label="Zoom out">' + icon("minus") + '</button><button type="button" data-mact="reset" aria-label="Reset location">' + icon("reset") + '</button><button type="button" data-mact="expand" aria-label="Expand map" aria-pressed="false">' + icon("expand") + '</button><button type="button" data-mact="full" aria-label="Fullscreen"><span>FULL</span></button></div>' +
              '<div class="map-ui map-links"><a class="pill-link dark" href="' + directionsUrl() + '" target="_blank" rel="noopener noreferrer">' + icon("navigation") + ' Directions</a><a class="pill-link gold" href="' + exploreUrl() + '" target="_blank" rel="noopener noreferrer">Explore on Google Maps ' + icon("external") + "</a></div>" +
              (resolvedNote ? '<div class="map-ui map-note"><p>Pin placed by Google from the supplied address. Management must verify the exact property pin before launch.</p></div>' : ""));
          });
        });
      }).catch(function () { if (document.body.contains(el)) el.innerHTML = mapFallback("error"); });
    });
  }

  /* ---- Google Maps iframe (no API key needed) ---- */
  function mapEmbedSrc(q, z, t) {
    if (t === "sv") { var c = MAPS.verifiedCoordinates; return "https://maps.google.com/maps?q=&layer=c&panoid=XuOu6v8m59Dbn25A6vPFYQ&cbll=-4.0296417,39.7191204&cbp=11,114.77,0,0,-10&hl=en&output=svembed"; }
    return "https://maps.google.com/maps?q=" + encodeURIComponent(q) + "&t=" + (t || "m") + "&z=" + z + "&hl=en&output=embed";
  }
  function initMapsEmbed() {
    var c = MAPS.verifiedCoordinates, home = c.lat + "," + c.lng;
    $$("[data-map]", app).forEach(function (el) {
      var variant = el.getAttribute("data-map"), st = { q: home, z: 17, t: "m" };
      el.innerHTML = '<iframe class="gmap-embed" title="Google Map of Jumeirah Palms &amp; Resort, Nyali, Mombasa" loading="lazy" referrerpolicy="no-referrer-when-downgrade" allow="fullscreen; accelerometer; gyroscope" allowfullscreen src="' + esc(mapEmbedSrc(home, 17, "m")) + '"></iframe>' +
        '<div class="map-ui map-side"><div class="map-menu" hidden>' + [["m", "Map"], ["k", "Satellite"], ["p", "Terrain"], ["sv", "Street View 360°"]].map(function (o) { return '<button type="button" data-mact="layer" data-v="' + o[0] + '" aria-pressed="' + (o[0] === "m") + '">' + o[1] + "</button>"; }).join("") + "</div>" +
        '<button type="button" class="map-btn" data-mact="layers" aria-label="Map layers" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 2 10 5-10 5L2 7Z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/></svg></button>' +
        '<button type="button" class="map-btn" data-mact="efull" aria-label="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></svg></button></div>' +
        '<div class="map-ui map-links"><a class="pill-link dark" href="' + directionsUrl() + '" target="_blank" rel="noopener noreferrer">' + icon("navigation") + ' Directions</a><a class="pill-link gold" href="' + exploreUrl() + '" target="_blank" rel="noopener noreferrer">Open in Google Maps ' + icon("external") + "</a></div>";
      var frame = $(".gmap-embed", el);
      function load() {
        frame.src = mapEmbedSrc(st.q, st.z, st.t);
        $$('[data-mact="layer"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === st.t)); });
      }
      el._ctl = { embed: true,
        layer: function (t) { st.t = t; if (t === "sv") { st.q = home; st.z = 17; } load(); },
        focus: function (id) { var l = MAPS.landmarks.filter(function (x) { return x.id === id; })[0]; if (l) { st.q = l.query; st.z = 15; if (st.t === "sv") st.t = "m"; load(); } } };
      if (variant === "full") MAPS.landmarks.forEach(function (l) { var row = $('[data-lm="' + l.id + '"]'); if (row) { var lk = $("[data-lm-link]", row), bt = $("button", row); if (lk) lk.hidden = true; if (bt) bt.hidden = false; } });
    });
  }
  function mapAction(btnEl) {
    var el = btnEl.closest("[data-map]"), c = el && el._ctl; if (!c) return;
    if (c.embed) {
      var act = btnEl.getAttribute("data-mact"), menu = $(".map-menu", el), lb = $('[data-mact="layers"]', el);
      if (act === "layers") { menu.hidden = !menu.hidden; lb.setAttribute("aria-expanded", String(!menu.hidden)); }
      else if (act === "layer") { c.layer(btnEl.getAttribute("data-v")); menu.hidden = true; lb.setAttribute("aria-expanded", "false"); }
      else if (act === "efull") {
        var fe = document.fullscreenElement || document.webkitFullscreenElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
        if (el.classList.contains("map-full")) el.classList.remove("map-full");
        else if (fe === el) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else if (rq) { var p = rq.call(el); if (p && p.catch) p.catch(function () { el.classList.add("map-full"); }); }
        else el.classList.add("map-full");
      }
      return;
    }
    var m = c.map, a = btnEl.getAttribute("data-mact");
    function setType(t) {
      c.type = t; m.setMapTypeId(t); m.setTilt(t === "roadmap" ? 0 : 45);
      $$('[data-mact="type"]', el).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === t)); });
      if (t !== "roadmap") setTimeout(function () {
        var note = $(".map-tilt", el);
        if ((m.getTilt() || 0) === 0) { if (!note) el.insertAdjacentHTML("beforeend", '<div class="map-ui map-note map-tilt"><p>45° imagery is not available at this location or zoom level in Google’s coverage.</p></div>'); }
        else if (note) note.remove();
      }, 600);
    }
    if (a === "type") setType(btnEl.getAttribute("data-v"));
    else if (a === "zin") m.setZoom((m.getZoom() || MAPS.defaultZoom) + 1);
    else if (a === "zout") m.setZoom((m.getZoom() || MAPS.defaultZoom) - 1);
    else if (a === "reset") { m.setCenter(c.home); m.setZoom(MAPS.defaultZoom); setType("satellite"); }
    else if (a === "expand") { var on = el.classList.toggle("expanded"); btnEl.setAttribute("aria-pressed", String(on)); btnEl.innerHTML = icon(on ? "shrink" : "expand"); setTimeout(function () { google.maps.event.trigger(m, "resize"); }, 50); }
    else if (a === "full") {
      if (document.fullscreenElement === el) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(function () { el.classList.toggle("expanded"); });
      else el.classList.toggle("expanded");
    }
  }

  /* ---------------------------------------------------------
     11. EVENTS
     --------------------------------------------------------- */
  function go(act, accId, patch) {
    if (act === "book") {
      if (accId) S.draft.accommodationId = accId;
      if (patch) Object.keys(patch).forEach(function (k) { S.draft[k] = patch[k]; });
      if (location.hash === "#/booking") onRoute(); else location.hash = "#/booking";
    }
  }
  function carouselGo(car, to) {
    var imgs = $$("img", car), n = imgs.length;
    var cur = Number(car.getAttribute("data-i")) || 0, dir = to >= cur ? 1 : -1;
    to = (to + n) % n;
    for (var g = 0; g < n && imgs[to].classList.contains("bad"); g++) to = (to + dir + n) % n;
    var cap = $(".car-cap", car); if (cap) cap.textContent = imgs[to].getAttribute("alt") || "";
    imgs.forEach(function (im, i) { im.classList.toggle("on", i === to); im.setAttribute("aria-hidden", String(i !== to)); });
    $$(".dots button", car).forEach(function (d, i) { d.classList.toggle("on", i === to); d.setAttribute("aria-current", String(i === to)); });
    car.setAttribute("data-i", to);
    if (car.getAttribute("data-carousel") === "main") $$(".thumbs button").forEach(function (t, i) { t.setAttribute("aria-pressed", String(i === to)); });
  }


  document.addEventListener("click", function (e) {
    var providerButton = e.target.closest && e.target.closest("[data-auth-provider]");
    if (providerButton) { e.preventDefault(); handleProviderAuth(providerButton.getAttribute("data-auth-provider"), providerButton.getAttribute("data-auth-context") || "guest"); return; }
    var mact = e.target.closest("[data-mact]"); if (mact) { mapAction(mact); return; }
    var t = e.target.closest("[data-act]"); if (!t) return;
    var act = t.getAttribute("data-act"), id = t.getAttribute("data-id");
    if (orderAction(act, t, id)) return;
    switch (act) {
      case "guest-rate": {
        var chosenRating = Number(t.getAttribute("data-v"));
        if (!(chosenRating >= 1 && chosenRating <= 5 && Math.floor(chosenRating) === chosenRating)) return;
        if (!S.auth.user || S.auth.status !== "guest") {
          toast("Sign in to rate your stay.");
          location.hash = "#/account";
          return;
        }
        if (!fbReady() || S.guest.ratingBusy) { toast("Rating is unavailable right now. Try again shortly."); return; }
        S.guest.ratingBusy = true;
        render();
        window.JPFB.saveGuestProfile(S.auth.user.uid, { rating: chosenRating, ratingUpdatedAt: new Date().toISOString() }).then(function () {
          S.guest.rating = chosenRating; S.guest.ratingSaved = true; S.guest.ratingBusy = false;
          S.guest.profile = Object.assign({}, S.guest.profile || {}, { rating: chosenRating });
          toast("Thank you for rating your stay."); render();
        }).catch(function () {
          S.guest.ratingBusy = false; toast("Your rating could not be saved. Please try again."); render();
        });
        return;
      }
      case "menu": S.menu = !S.menu; renderNav(); document.body.style.overflow = S.menu ? "hidden" : ""; break;
      case "radial-link": e.preventDefault(); var radialHref = t.getAttribute("href"); S.menu = false; renderNav(); document.body.style.overflow = ""; if (radialHref && location.hash !== radialHref) location.hash = radialHref; break;
      case "skip": e.preventDefault(); var mn = $("#main"); if (mn) { mn.setAttribute("tabindex", "-1"); mn.focus(); } break;
      case "scroll-search": e.preventDefault(); var se = $("#search"); if (se) se.scrollIntoView({ behavior: "smooth" }); break;
      case "date-open": e.preventDefault(); openCal(t.getAttribute("data-target")); break;
      case "cur": S.currency = t.getAttribute("data-v"); writeLocal("currency", S.currency); render(); renderModal(true); break;
      case "book": e.preventDefault(); S.menu = false; document.body.style.overflow = ""; if (S.modal) { S.modal = null; renderModal(true); } go("book", t.getAttribute("data-acc")); break;
      case "book-est": e.preventDefault(); go("book", t.getAttribute("data-acc"), { checkIn: S.est.checkIn, checkOut: S.est.checkOut, adults: S.est.adults, children: S.est.children }); break;
      case "search-request": go("book", id, { checkIn: S.search.checkIn, checkOut: S.search.checkOut, adults: S.search.adults, children: S.search.children }); break;
      case "ctr": var path = t.getAttribute("data-path"), v = getVal(path) + Number(t.getAttribute("data-d"));
        v = Math.max(Number(t.getAttribute("data-min")), Math.min(Number(t.getAttribute("data-max")), v)); setPath(path, v); refresh(path); break;
      case "car": carouselGo(t.closest("[data-carousel]"), Number(t.closest("[data-carousel]").getAttribute("data-i")) + Number(t.getAttribute("data-d"))); break;
      case "car-go": carouselGo(t.closest("[data-carousel]"), Number(t.getAttribute("data-go"))); break;
      case "thumb": var mc = $('[data-carousel="main"]'); if (mc) carouselGo(mc, Number(t.getAttribute("data-go"))); break;
      case "filter": S.filter = id; render(); break;
      case "galcat": S.galCat = id; render(); break;
      case "lb": S.lb = Number(t.getAttribute("data-i")); lastFocus = t; renderLightbox(); break;
      case "lb-go": S.lb = Number(t.getAttribute("data-i")); renderLightbox(); break;
      case "lb-full": var lr = $("#lb-root");
        if (lr && document.fullscreenElement === lr) { try { localStorage.removeItem("jpFull"); } catch (e1) {} document.exitFullscreen(); }
        else if (lr && lr.requestFullscreen) { lr.requestFullscreen().then(function () { try { localStorage.setItem("jpFull", "1"); } catch (e2) {} }).catch(function () {}); }
        break;
      case "lb-close": S.lb = null; renderLightbox(); if (lastFocus && lastFocus.focus) lastFocus.focus(); break;
      case "lb-nav": var n = galleryList().length; S.lb = (S.lb + Number(t.getAttribute("data-d")) + n) % n; renderLightbox(); break;
      case "faq": S.faqOpen = S.faqOpen === id ? null : id; render(); break;
      case "rates": openModal({ type: "rates", id: id }); break;
      case "amenity": openModal({ type: "amenity", id: id }); break;
      case "enquiry": openModal({ type: "enquiry", etype: "corporate", v: { name: "", email: "", phone: "", message: "" }, e: {}, done: false }); break;
      case "modal-close": if (!(t.tagName === "A")) e.preventDefault(); closeModal(); break;
      case "lm": var full = $('[data-map="full"]'); if (full && full._ctl) full._ctl.focus(id); break;
      case "contact-again": S.contact = { v: { name: "", email: "", phone: "", message: "" }, e: {}, done: false }; render(); break;
      case "step0":
        var a0 = findAcc(S.draft.accommodationId), er = a0 ? validateStay(S.draft.checkIn, S.draft.checkOut) : "Please choose an accommodation.";
        S.stayError = er; if (!er) S.step = 1; render({ top: true }); window.scrollTo({ top: 0 }); break;
      case "step1":
        var g = S.draft.guest; S.guestErrors = validateGuest({ fullName: g.fullName, email: g.email, phone: g.phone, whatsapp: g.whatsapp || "", country: g.country, specialRequests: g.specialRequests || "" });
        if (!hasKeys(S.guestErrors)) S.step = 2; render(); break;
      case "step-back": S.step = Number(t.getAttribute("data-to")); render(); break;
      case "submit-booking": submitBooking(); break;
      case "reset-draft": S.draft = emptyDraft(); break;
      case "print": window.print(); break;
      default: staffAction(act, t, e);
    }
  });

  function refresh(path) {
    // re-render the section affected by a state change
    if (path.indexOf("est.") === 0) { var a = findAcc(S.est.accId), est = $("#estimator"); if (a && est) { est.innerHTML = estimatorHtml(a); return; } }
    if (path.indexOf("modal.") === 0) { renderModal(true); return; }
    render();
  }

  document.addEventListener("input", function (e) {
    var el = e.target; if (!el.getAttribute || !el.getAttribute("data-bind")) return;
    if (el.hasAttribute("data-rr")) return; // handled on change
    var p = el.getAttribute("data-bind"); setPath(p, el.value);
    if (p === "staff.chatMessage") {
      var chatSend = $("#jp-chat-send");
      if (chatSend) chatSend.href = waTo(chatSend.getAttribute("data-phone"), el.value || chatSend.getAttribute("data-default") || "");
    }
    if (el.hasAttribute("data-live")) { var lst = $("#staff-list"); if (lst) lst.innerHTML = staffListHtml(); return; }
    if (p.indexOf("draft.") === 0) { var fab = $("#wa-fab"); if (fab) fab.href = waFabHref(); }
  });
  document.addEventListener("change", function (e) {
    var el = e.target;
    if (el.getAttribute && el.getAttribute("data-act-change") === "user-role") {
      if (staffRole() !== "owner") { toast("Only the owner can change privileged roles."); render(); return; }
      window.JPFB.updateUser(el.getAttribute("data-uid"), { role: el.value }).then(function () { logAct("changed a role to " + el.value, ""); toast("Role updated"); }).catch(function () { toast("Not allowed or failed."); });
      return;
    }
    if (!el.getAttribute || !el.getAttribute("data-bind")) return;
    var p = el.getAttribute("data-bind");
    setPath(p, el.type === "checkbox" ? el.checked : el.value);
    if (el.hasAttribute("data-rr")) refresh(p);
    if (p.indexOf("draft.") === 0) { var fab = $("#wa-fab"); if (fab) fab.href = waFabHref(); }
  });

  document.addEventListener("submit", function (e) {
    var f = e.target.getAttribute && e.target.getAttribute("data-form"); if (!f) return;
    e.preventDefault();
    if (f === "track") { var inp = $("#trk-ref"); S.track.input = inp ? inp.value : ""; S.track.ref = ""; ensureTrack(S.track.input); paint("track-card", trackInner()); refreshReceipt(); return; }
    if (f === "guest-login") {
      var g = S.guest; g.err = null;
      if (!fbReady()) { g.err = "Secure sign-in is unavailable. Reload when Firebase is connected."; render(); return; }
      if (!EMAIL_RE.test(g.email.trim()) || !g.password) { g.err = "Enter a valid email address and password."; render(); return; }
      g.busy = true; render();
      window.JPFB.signIn(g.email.trim(), g.password).then(function (cred) { return submitGuestIdentity(currentAuthName(cred), {}); }).then(function () { g.busy = false; g.password = ""; if (S.auth.profile && ROLE_RANK[S.auth.profile.role]) { location.hash = "#/staff"; toast("Team account recognised."); } else { toast("Welcome back. Your saved details are ready."); if (route.next) location.hash = "#" + route.next; else { location.hash = "#/account"; render(); } } }).catch(function (er) { g.busy = false; g.err = friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "guest-signup") {
      var gs = S.guest; gs.err = null;
      if (!fbReady()) { gs.err = "Account creation needs a secure connection. Please reload when Firebase is available."; render(); return; }
      if (!gs.name.trim()) gs.err = "Enter your full name.";
      else if (!EMAIL_RE.test(gs.email.trim())) gs.err = "Enter a valid email address.";
      else if (gs.password.length < 8) gs.err = "Use a password with at least 8 characters.";
      if (gs.err) { render(); return; }
      gs.busy = true; render();
      window.JPFB.createAccount(gs.email.trim().toLowerCase(), gs.password).then(function (cred) { return submitGuestIdentity(currentAuthName(cred), gs); }).then(function () { gs.busy = false; gs.password = ""; toast("Your guest account is ready. Booking details will autofill."); if (route.next) location.hash = "#" + route.next; else { location.hash = "#/account"; render(); } }).catch(function (er) { gs.busy = false; gs.err = friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "guest-profile") {
      var gp = S.guest; gp.err = null;
      if (!S.auth.user || S.auth.status !== "guest") { gp.err = "Sign in again to update your guest profile."; render(); return; }
      if (!gp.name.trim()) { gp.err = "Enter your full name."; render(); return; }
      gp.busy = true; render();
      window.JPFB.saveGuestProfile(S.auth.user.uid, { name: gp.name.trim(), email: gp.email.trim(), phone: gp.phone.trim(), whatsapp: gp.whatsapp.trim(), country: gp.country.trim() }).then(function () { gp.busy = false; applyGuestProfile({ name: gp.name.trim(), email: gp.email.trim(), phone: gp.phone.trim(), whatsapp: gp.whatsapp.trim(), country: gp.country.trim() }); toast("Guest details saved."); render(); }).catch(function (er) { gp.busy = false; gp.err = "Could not save your details. Check your connection and try again."; render(); });
      return;
    }
    else if (f === "team-register") {
      var ap = S.staff.apply; ap.err = null;
      if (!fbReady()) { ap.err = "Team registration needs Firebase Authentication."; render(); return; }
      if (!ap.name.trim()) ap.err = "Enter your full name.";
      else if (!S.auth.user && !EMAIL_RE.test(ap.email.trim())) ap.err = "Enter a valid work email address.";
      else if (!S.auth.user && ap.password.length < 8) ap.err = "Use a password with at least 8 characters.";
      if (ap.err) { render(); return; }
      ap.busy = true; render();
      var createTeamIdentity = S.auth.user ? Promise.resolve({ user: S.auth.user }) : window.JPFB.createAccount(ap.email.trim().toLowerCase(), ap.password);
      createTeamIdentity.then(function (cred) { return submitTeamRequest(currentAuthName(cred), ap); }).then(function () { ap.busy = false; ap.password = ""; toast("Application submitted. Access is locked until approval."); location.hash = "#/staff"; render(); }).catch(function (er) { ap.busy = false; ap.err = er && er.message && !er.code ? er.message : friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "staff-login") {
      var st = S.staff; st.err = null;
      if (staffMode() !== "cloud") { st.err = "Secure sign-in is unavailable. Reload after Firebase reconnects."; render(); return; }
      if (!st.email || !st.pass) { st.err = "Enter your email and password."; render(); return; }
      S.auth.busy = true; render();
      window.JPFB.signIn(st.email.trim(), st.pass).then(function () { S.auth.busy = false; st.pass = ""; }).catch(function (er) { S.auth.busy = false; st.err = friendlyAuthError(er); render(); });
      return;
    }
    else if (f === "staff-user") {
      var nu = S.staff.nu, currentRole = staffRole(), allowedRole = currentRole === "owner" ? ["staff", "admin", "owner"] : (currentRole === "admin" ? ["staff"] : []);
      nu.e = {}; nu.err = null;
      if (!allowedRole.length) { nu.err = "Only an administrator or owner can create team accounts."; render(); return; }
      if (!allowedRole.includes(nu.role)) { nu.err = "Your role is not permitted to create that account type."; render(); return; }
      if (!nu.name.trim()) nu.e.name = "Enter a name.";
      if (!EMAIL_RE.test(nu.email.trim())) nu.e.email = "Enter a valid email.";
      if (nu.password.length < 8) nu.e.password = "At least 8 characters.";
      if (hasKeys(nu.e)) { render(); return; }
      S.auth.busy = true; render();
      window.JPFB.createStaffUser({ name: nu.name.trim(), email: nu.email.trim().toLowerCase(), role: nu.role, password: nu.password }).then(function () {
        toast("Account created for " + nu.email);
        S.staff.nu = { name: "", email: "", role: "staff", password: "", e: {}, err: null }; S.auth.busy = false; render();
      }).catch(function (er) {
        S.auth.busy = false;
        var code = String((er && er.code) || "").replace(/^functions\//, "");
        nu.err = code === "already-exists" || code === "email-already-exists" ? "That email already has an account." :
          code === "invalid-argument" ? "Check the name, email, role and password, then try again." :
          code === "permission-denied" || code === "unauthenticated" ? "Your account does not have permission to create this role." :
          code === "failed-precondition" ? "Your account is inactive or its team profile is missing." :
          code === "internal" || code === "unavailable" ? "The secure account service is unavailable. Confirm the Cloud Function has been deployed." :
          "Could not create the account (" + (code || "error") + ").";
        render();
      });
    }
    else if (f === "search") { runSearch(); render(); }
    else if (f === "contact") {
      var c = S.contact; c.e = validateContact(c.v);
      if (!hasKeys(c.e)) { saveEnquiry(c.v, "general", function (r) { c.done = true; c.sent = r.sent; render(); }); return; }
      render();
    } else if (f === "enquiry") {
      var m = S.modal; m.e = validateContact(m.v);
      if (!hasKeys(m.e)) { saveEnquiry(m.v, m.etype, function (r) { m.done = true; m.sent = r.sent; if (S.modal === m) renderModal(); }); return; }
      renderModal();
    }
  });

  function saveEnquiry(v, type, cb) {
    Data.addEnquiry({ id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: v.name, email: v.email, phone: v.phone, type: type, message: v.message, createdAt: new Date().toISOString(), status: "new" }).then(cb);
  }
  function submitBooking() {
    var d = S.draft, a = findAcc(d.accommodationId), b = bookingBreakdown(); if (!a || !b) return;
    if (S.busy) return; S.busy = true; render();
    var cloud = fbReady();
    var ref = "JPR-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);
    var lines = groupNights(b.nightly).map(function (g) { return { label: g.nights + " night" + (g.nights > 1 ? "s" : "") + " · " + SEASON_LABELS[g.season] + " @ " + kes(g.rate) + (d.rooms > 1 ? " x " + d.rooms + " rooms" : ""), amount: g.nights * g.rate * d.rooms }; })
      .concat(b.addOnLines.map(function (l) { return { label: l.label, amount: l.amount }; }));
    if (b.discount > 0) lines.push({ label: b.discountLabel, amount: -b.discount });
    var booking = { reference: ref, uid: (S.auth.user && S.auth.status === "guest") ? S.auth.user.uid : "", accommodationId: a.id, checkIn: d.checkIn, checkOut: d.checkOut, adults: d.adults, children: d.children, rooms: d.rooms, guest: JSON.parse(JSON.stringify(d.guest)), addOns: JSON.parse(JSON.stringify(d.addOns)), estimatedTotal: b.total, pricing: { lines: lines, total: b.total }, status: "pending", createdAt: new Date().toISOString(), isDemo: !cloud, notes: "", payments: [] };
    Data.addBooking(booking).then(function (res) {
      writeLocal("last-booking-request", Object.assign({}, booking, { sent: res.sent, mode: res.mode })); rememberBooking(booking);
      S.busy = false; location.hash = "#/booking/summary";
    });
  }

  /* =========================================================
     STAY TRACKING · AVAILABILITY · DINING · KITCHEN
     Sample menu and prices below are placeholders. Edit MENU
     to match the real kitchen before going live.
     ========================================================= */
  var ORDER_STATUS = { "new": "Order received", preparing: "Being prepared", ready: "Ready", delivered: "Delivered", cancelled: "Cancelled" };
  var ORDER_STEPS = ["new", "preparing", "ready", "delivered"];
  var MENU_CATS = [
    ["breakfast", "Breakfast", "Slow mornings, coastal flavours."],
    ["light", "Light bites", "Starters, salads and snacks."],
    ["mains", "Mains", "Swahili classics and resort favourites."],
    ["grill", "Grill & seafood", "From the charcoal grill and the Indian Ocean."],
    ["sweet", "Desserts", "A sweet finish."],
    ["drinks", "Drinks", "Fresh juices, coffee and tea."]
  ];
  var MENU = [
    ["b1", "breakfast", "Swahili Breakfast Platter", "Mandazi, coconut beans (maharagwe), grilled plantain, fresh fruit and spiced chai.", 1450, ["Chef's pick"]],
    ["b2", "breakfast", "Continental Breakfast", "Pastries, preserves, sliced cheese, seasonal fruit, juice and coffee.", 1300, ["Vegetarian"]],
    ["b3", "breakfast", "Coastal Full English", "Eggs your way, sausage, bacon, grilled tomato, hash browns and toast.", 1650, []],
    ["b4", "breakfast", "Tropical Fruit & Yoghurt Bowl", "Mango, papaya and passion fruit over yoghurt with toasted granola.", 950, ["Vegetarian"]],
    ["b5", "breakfast", "Masala Omelette", "Three-egg omelette with green chilli, tomato and coriander, served with chapati.", 1100, ["Vegetarian", "Spicy"]],
    ["l1", "light", "Mombasa Beef Samosas", "Crisp pastry parcels of spiced beef with tamarind chutney.", 850, ["Spicy"]],
    ["l2", "light", "Vegetable Samosas", "Crisp pastry parcels of spiced vegetables with mint chutney.", 750, ["Vegetarian"]],
    ["l3", "light", "Kachumbari & Avocado Salad", "Tomato, red onion, coriander, lime and ripe avocado.", 850, ["Vegan"]],
    ["l4", "light", "Crispy Calamari", "Lightly dusted calamari with lemon aioli and chilli sauce.", 1350, []],
    ["l5", "light", "Club Sandwich", "Grilled chicken, egg, bacon, tomato and lettuce on toasted bread, with fries.", 1400, []],
    ["m1", "mains", "Samaki wa Nazi", "Fresh fish simmered in a coconut and tamarind curry, with steamed rice.", 2100, ["Chef's pick"]],
    ["m2", "mains", "Biryani ya Mombasa", "Fragrant spiced rice with slow-cooked chicken, fried onions and raita.", 1900, ["Spicy"]],
    ["m3", "mains", "Chicken Tikka Masala", "Charred chicken in a creamy tomato masala, with naan or rice.", 1900, ["Spicy"]],
    ["m4", "mains", "Coconut Vegetable Curry", "Seasonal vegetables in coconut sauce, with steamed rice and chapati.", 1600, ["Vegan"]],
    ["m5", "mains", "Margherita Pizza", "Tomato, mozzarella and fresh basil on a thin base.", 1500, ["Vegetarian"]],
    ["g1", "grill", "Grilled Kingfish", "Lemon-butter glaze with buttered vegetables and herb potatoes.", 2450, []],
    ["g2", "grill", "Garlic Prawns", "Pan-seared prawns in garlic, chilli and parsley butter, with rice.", 2900, ["Spicy"]],
    ["g3", "grill", "Nyama Choma Platter", "Charcoal-grilled beef with ugali and kachumbari.", 2600, ["Chef's pick"]],
    ["g4", "grill", "Beach Burger", "Beef patty, cheddar, tomato, pickles and house sauce, with fries.", 1650, []],
    ["s1", "sweet", "Coconut Panna Cotta", "Silky coconut cream with passion fruit coulis.", 800, ["Vegetarian"]],
    ["s2", "sweet", "Mango Sorbet", "Three scoops of ripe Kenyan mango.", 650, ["Vegan"]],
    ["s3", "sweet", "Warm Chocolate Fondant", "Molten centre, vanilla ice cream and berry compote.", 950, ["Vegetarian"]],
    ["d1", "drinks", "Fresh Passion Juice", "Pressed to order.", 450, ["Vegan"]],
    ["d2", "drinks", "Fresh Mango Juice", "Pressed to order.", 450, ["Vegan"]],
    ["d3", "drinks", "Fresh Watermelon Juice", "Pressed to order.", 450, ["Vegan"]],
    ["d4", "drinks", "Fresh Coconut (Dafu)", "Straight from the shell.", 400, ["Vegan"]],
    ["d5", "drinks", "Kenyan Coffee", "Freshly brewed.", 400, []],
    ["d6", "drinks", "Spiced Chai", "Black tea simmered with ginger, cardamom and milk.", 350, ["Vegetarian"]],
    ["d7", "drinks", "Dawa Cooler (alcohol-free)", "Lime, honey, ginger and crushed ice.", 600, ["Vegetarian"]],
    ["d8", "drinks", "Still or Sparkling Water", "500 ml bottle.", 250, []]
  ].map(function (m) { return { id: m[0], cat: m[1], name: m[2], desc: m[3], price: m[4], tags: m[5] }; });
  var MENU_BY_ID = {}; MENU.forEach(function (m) { MENU_BY_ID[m.id] = m; });

  S.cart = (function () { var c = readLocal("cart", {}), o = {}; if (c && typeof c === "object") Object.keys(c).forEach(function (k) { if (MENU_BY_ID[k] && c[k] > 0) o[k] = Math.min(20, Math.floor(c[k])); }); return o; })();
  S.dine = { loc: "", when: "asap", time: "", note: "", pay: "delivery", busy: false, err: null, placed: "", sheet: false };
  S.myStays = []; S.myOrders = []; S.occupied = []; S.occLoaded = 0;
  S.track = { ref: "", input: "", stay: null, state: "idle", unsub: null };

  function paint(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function typingNow() { var ae = document.activeElement; return !!(ae && /^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)); }
  function sortDesc(list, key) { return (list || []).slice().sort(function (a, b) { return String(b[key] || "").localeCompare(String(a[key] || "")); }); }
  function shortId(id) { return String(id || "").replace(/^ORD-/, ""); }
  function mins(iso) { var t = new Date(iso).getTime(); return isNaN(t) ? 0 : Math.max(0, Math.floor((Date.now() - t) / 60000)); }
  function ageText(iso) { var m = mins(iso); return m < 1 ? "just now" : m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min"; }
  function ageClass(iso) { var m = mins(iso); return m >= 20 ? "late" : m >= 10 ? "warn" : "ok"; }

  /* ---- availability (public site reads the no-PII `stays` collection) ---- */
  function occupiedList() {
    if (Data.live()) return Data.listBookings().filter(function (b) { return b.status === "confirmed"; });
    if (fbReady()) return S.occupied;
    return Data.listBookings().filter(function (b) { return b.status === "confirmed"; });
  }
  function availInfo(a) {
    var today = todayISO(), hits = occupiedList().filter(function (o) { return o.accommodationId === a.id && o.checkIn <= today && today < o.checkOut; });
    var used = hits.reduce(function (s, o) { return s + (Number(o.rooms) || 1); }, 0);
    if (used >= (a.units || 1)) return { free: false, until: hits.map(function (o) { return o.checkOut; }).sort().pop() };
    return { free: true };
  }
  function availChip(a) {
    var v = availInfo(a);
    return '<p class="avail ' + (v.free ? "is-free" : "is-busy") + '" data-avail="' + esc(a.id) + '"><i></i>' + (v.free ? "Available now" : "Occupied until " + esc(formatDate(v.until))) + "</p>";
  }
  function paintAvail() { $$("[data-avail]").forEach(function (el) { var a = findAcc(el.getAttribute("data-avail")); if (a) el.outerHTML = availChip(a); }); }
  function loadOccupied(force) {
    if (!fbReady() || !window.JPFB.getOccupiedStays) return;
    if (!force && Date.now() - S.occLoaded < 60000) return;
    S.occLoaded = Date.now();
    window.JPFB.getOccupiedStays().then(function (l) { S.occupied = l || []; paintAvail(); }).catch(function () { /* optional */ });
  }

  /* ---- live subscriptions for the signed-in guest ---- */
  var Guest = {
    uid: "", unsubs: [], stayMap: null, orderMap: null,
    start: function (uid) {
      var f = window.JPFB; if (!f || !f.subscribeMyStays || this.uid === uid) return;
      this.stop(); this.uid = uid;
      this.unsubs.push(f.subscribeMyStays(uid, function (l) {
        var prev = Guest.stayMap, next = {};
        S.myStays = sortDesc(l, "createdAt");
        S.myStays.forEach(function (s) { next[s.reference] = s.status; if (prev && prev[s.reference] && prev[s.reference] !== s.status) NC.stay(s); });
        Guest.stayMap = next; paintGuestViews();
      }, function () { /* rules may not be published yet */ }));
      this.unsubs.push(f.subscribeMyOrders(uid, function (l) {
        var prev = Guest.orderMap, next = {};
        S.myOrders = sortDesc(l, "createdAt");
        S.myOrders.forEach(function (o) { next[o.id] = o.status; if (prev && prev[o.id] && prev[o.id] !== o.status) NC.add({ key: "ord:" + o.id + ":" + o.status, title: "Order update", body: "Order " + shortId(o.id) + ": " + ORDER_STATUS[o.status].toLowerCase() + ".", href: "#/dining" }); });
        Guest.orderMap = next; paintGuestViews();
      }, function () { /* rules may not be published yet */ }));
    },
    stop: function () { this.unsubs.forEach(function (u) { try { u(); } catch (e) { /* ignore */ } }); this.unsubs = []; this.uid = ""; this.stayMap = null; this.orderMap = null; S.myStays = []; S.myOrders = []; }
  };
  function stayToast(s) {
    return s.status === "confirmed" ? "Good news: your request " + s.reference + " has been accepted." : s.status === "completed" ? "Your stay " + s.reference + " is complete. Thank you for staying with us." : s.status === "cancelled" ? "Your request " + s.reference + " was cancelled. Please contact us if this is unexpected." : "Your request " + s.reference + " was updated.";
  }
  function paintGuestViews() {
    if (route.path === "/account") paint("my-stays", myStaysInner());
    if (route.path === "/dining") { paint("my-orders", myOrdersInner()); paint("dine-cart", cartInner()); paint("cart-fab", fabInner()); }
    if (route.path === "/track" || route.path === "/booking/summary") paint("track-card", trackInner()); refreshReceipt();
  }

  /* ---- live booking notifications ---- */
  var BookWatch = {
    subs: {},
    watch: function (ref) {
      var f = window.JPFB; if (!ref || this.subs[ref] || !f || !f.subscribeStay) return;
      var me = this;
      me.subs[ref] = f.subscribeStay(ref, function (s) {
        if (!s) return;
        me.pill(s);
        if (s.status !== "confirmed" && s.status !== "cancelled") return;
        var seen = readLocal("booking-notified", {}) || {};
        if (seen[ref] === s.status) return;
        var local = (readLocal("my-bookings", {}) || {})[ref];
        var get = local ? Promise.resolve(local) : (f.getBooking ? f.getBooking(ref).catch(function () { return null; }) : Promise.resolve(null));
        get.then(function (b) {
          seen = readLocal("booking-notified", {}) || {};
          if (seen[ref] === s.status) return;
          if (b && !local) { var all = readLocal("my-bookings", {}) || {}; all[ref] = b; writeLocal("my-bookings", all); }
          seen[ref] = s.status; writeLocal("booking-notified", seen);
          me.show(s, b);
        });
      }, function () { delete me.subs[ref]; });
    },
    scan: function () {
      if (!fbReady()) return;
      var me = this;
      var last = readLocal("last-booking-request", null);
      Object.keys(readLocal("my-bookings", {}) || {}).concat(readLocal("my-refs", []) || [], last && last.reference ? [last.reference] : []).forEach(function (r) { me.watch(r); Push.register(r); });
      (S.myStays || []).forEach(function (x) { me.watch(x.reference); });
    },
    last: {},
    pill: function (s) { this.last[s.reference] = s; this.paintPill(); },
    paintPill: function () {
      var old = $("#book-pill"); if (old) old.remove(); return;
      var p = $("#book-pill"), all = this.last, refs = Object.keys(all).filter(function (r) { return all[r].status !== "completed" && !(all[r].checkOut < todayISO()); });
      if (!refs.length || isStaffRoute() || /^(track|receipt)$/.test(route.parts[0] || "")) { if (p) p.remove(); return; }
      refs.sort(function (a, b) { return String(all[b].updatedAt || "").localeCompare(String(all[a].updatedAt || "")); });
      var s = all[refs[0]], txt = { pending: "Request pending", confirmed: "Request confirmed", cancelled: "Request cancelled" }[s.status];
      if (!txt) return;
      if (!p) { p = document.createElement("a"); p.id = "book-pill"; document.body.appendChild(p); }
      p.className = s.status; p.textContent = txt + " \u00b7 " + s.reference;
      p.href = s.status === "confirmed" ? "#/receipt/" + encodeURIComponent(s.reference) : "#/track?ref=" + encodeURIComponent(s.reference);
    },
    show: function (s, b) {
      var name = (b && b.guest && b.guest.fullName) || "for choosing us", ok = s.status === "confirmed";
      var dates = formatDate(s.checkIn) + " to " + formatDate(s.checkOut);
      var msg = ok ? "Thank you " + name + " for booking a stay at Jumeirah Palms and Resort for " + dates + "."
                   : "Your booking " + s.reference + " at Jumeirah Palms and Resort for " + dates + " was cancelled. Please contact us if this is unexpected.";
      NC.add({ key: "stay:" + s.reference + ":" + s.status, title: ok ? "Booking confirmed" : "Booking cancelled", body: msg, href: ok ? "#/receipt/" + encodeURIComponent(s.reference) : "#/track?ref=" + encodeURIComponent(s.reference) });
      try {
        if ("Notification" in window && Notification.permission === "granted") {
          var title = ok ? "Booking confirmed" : "Booking cancelled", o = { body: msg, tag: s.reference + s.status, icon: "logo-192.png" };
          if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(function (r) { if (r && r.active) r.showNotification(title, o); else new Notification(title, o); }).catch(function () { /* ignore */ });
          else new Notification(title, o);
        }
      } catch (e) { /* ignore */ }
    }
  };
  var Push = {
    done: {},
    register: function (ref) {
      var f = window.JPFB, me = this;
      if (!ref || me.done[ref] || !f || !f.savePushToken || !("Notification" in window) || Notification.permission !== "granted") return;
      me.done[ref] = true;
      var b = (readLocal("my-bookings", {}) || {})[ref];
      f.savePushToken(ref, (b && b.guest && b.guest.fullName) || "").catch(function (e) { console.warn("Push registration failed", e); setTimeout(function () { delete me.done[ref]; }, 60000); });
    }
  };
  setInterval(function () { BookWatch.paintPill(); }, 1000);
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register("sw.js").catch(function () { /* ignore */ });
  window.addEventListener("jpfb-ready", function () {
    BookWatch.scan();
    if (route.path === "/booking/summary" || route.path === "/track" || route.parts[0] === "receipt") { if (!S.track.unsub) S.track.ref = ""; afterRender(); }
  });
  setInterval(function () { BookWatch.scan(); }, 4000);
  document.addEventListener("click", function () {
    try { if ("Notification" in window && Notification.permission === "default" && Object.keys(readLocal("my-bookings", {}) || {}).length) Notification.requestPermission(); } catch (e) { /* ignore */ }
  });

  /* ---- tracking a single request by reference ---- */
  function ensureTrack(ref) {
    var t = S.track; ref = String(ref || "").trim().toUpperCase();
    if (!ref || (t.ref === ref && !(t.state === "missing" && fbReady() && !t.unsub))) return;
    if (t.unsub) { try { t.unsub(); } catch (e) { /* ignore */ } t.unsub = null; }
    t.ref = ref; t.stay = null; t.state = "loading";
    if (fbReady() && window.JPFB.subscribeStay) {
      t.unsub = window.JPFB.subscribeStay(ref, function (s) {
        if (S.track.ref !== ref) return;
        var before = S.track.stay && S.track.stay.status;
        S.track.stay = s; S.track.state = s ? "ok" : "missing";
        if (s && before && before !== s.status) NC.stay(s);
        paint("track-card", trackInner()); refreshReceipt();
        var ss = $("#sum-status"); if (ss && s && route.path === "/booking/summary") ss.textContent = STATUS[s.status] || s.status;
      }, function () { if (S.track.ref === ref) { S.track.state = "missing"; paint("track-card", trackInner()); refreshReceipt(); } });
    } else {
      var b = Data.listBookings().filter(function (x) { return x.reference === ref; })[0];
      t.stay = b || null; t.state = b ? "ok" : "missing";
    }
  }
  function trackSteps(st) {
    var steps = [["pending", "Request received"], ["confirmed", "Accepted"], ["completed", "Stay complete"]], idx = { pending: 0, confirmed: 1, completed: 2 }[st];
    return '<ol class="trk-steps">' + steps.map(function (s, i) { return '<li class="' + (i < idx ? "done" : i === idx ? "now" : "") + '"><span>' + (i < idx || (i === idx && idx === 2) ? icon("check") : i + 1) + "</span><b>" + s[1] + "</b></li>"; }).join("") + "</ol>";
  }
  function trackInner() {
    var t = S.track, s = t.stay;
    if (t.state === "loading") return '<p class="trk-msg" role="status">Checking the latest status…</p>';
    if (t.state === "missing" || !s) return t.ref ? '<p class="trk-msg">We could not find a request with reference <b>' + esc(t.ref) + '</b>. Check the reference in your confirmation, or contact the reservations team.</p>' : "";
    var a = findAcc(s.accommodationId), copy = {
      pending: ["Request received", "Thank you. The reservations team is reviewing your request and will confirm shortly. This page updates by itself."],
      confirmed: ["Your request is accepted", "Your residence is reserved. Our team will share arrival and payment details with you directly."],
      completed: ["Stay complete", "Thank you for staying with Jumeirah Palms & Resort. We hope to welcome you again."],
      cancelled: ["Request cancelled", "This request was cancelled. If this is unexpected, please contact the reservations team."]
    }[s.status] || ["Status updated", ""];
    return '<div class="trk-head"><div><p class="eyebrow">Request ' + esc(s.reference) + '</p><h3>' + copy[0] + '</h3></div><span class="s-badge s-' + esc(s.status) + '">' + esc(STATUS[s.status] || s.status) + "</span></div>" +
      (s.status === "cancelled" ? "" : trackSteps(s.status)) +
      '<p class="trk-copy">' + copy[1] + "</p>" +
      '<p class="trk-meta">' + (a ? esc(a.name) + " · " : "") + esc(formatDate(s.checkIn)) + " → " + esc(formatDate(s.checkOut)) + "</p>" +
      ((s.status === "confirmed" || s.status === "completed") ? '<div class="trk-actions">' + btn("View your receipt", { act: "receipt-open", attrs: ' data-id="' + esc(s.reference) + '"' }) + (s.status === "confirmed" ? " " + btn("Order food", { href: "#/dining", v: "ghost" }) : "") + "</div>" : "");
  }
  function pTrack() {
    var t = S.track;
    return pageHeader({ eyebrow: "Your stay", title: "Track your request.", desc: "Enter the reference from your confirmation to see whether your request has been accepted." }) +
      '<section class="section"><div class="container narrow-4"><form data-form="track" class="trk-form" novalidate><div class="field"><label for="trk-ref">Request reference</label><input id="trk-ref" name="ref" autocomplete="off" placeholder="e.g. JPR-AB12CDE" value="' + esc(t.input || t.ref) + '"></div>' + btn("Check status", { type: "submit" }) + '</form><section id="track-card" class="trk" aria-live="polite">' + trackInner() + "</section></div></section>";
  }
  var pSummaryBase = pSummary;
  pSummary = function () {
    var html = pSummaryBase();
    return html.replace('<div class="container narrow-4">', '<div class="container narrow-4"><section id="track-card" class="trk" aria-live="polite">' + trackInner() + "</section>");
  };

  /* ---- guest account: stays and orders ---- */
  function stayCardHtml(s) {
    var a = findAcc(s.accommodationId);
    return '<article class="stay-card"><div class="stay-top"><div><b>' + esc(a ? a.name : s.accommodationId) + "</b><small>" + esc(formatDate(s.checkIn)) + " → " + esc(formatDate(s.checkOut)) + " · " + esc(s.reference) + '</small></div><span class="s-badge s-' + esc(s.status) + '">' + esc(STATUS[s.status] || s.status) + "</span></div>" +
      (s.status === "cancelled" ? "" : trackSteps(s.status)) +
      ((s.status === "confirmed" || s.status === "completed") ? '<div class="stay-act">' + btn("View receipt", { size: "sm", act: "receipt-open", attrs: ' data-id="' + esc(s.reference) + '"' }) + (s.status === "confirmed" ? " " + btn("Order food", { size: "sm", href: "#/dining", v: "ghost" }) : "") + "</div>" : "") + "</article>";
  }
  function myStaysInner() {
    var stays = S.myStays, orders = S.myOrders.slice(0, 3);
    return '<h2 class="serif">Your stays</h2>' + (stays.length ? stays.map(stayCardHtml).join("") : '<p class="small muted mt-3">Reservation requests you send while signed in appear here, with live status. ' + '<a href="#/booking">Start a request</a> or <a href="#/track">track one by reference</a>.</p>') +
      '<h2 class="serif mt-8">Recent food orders</h2>' + (orders.length ? orders.map(orderCardHtml).join("") + '<p class="mt-3"><a href="#/dining">Order more from the menu →</a></p>' : '<p class="small muted mt-3">No orders yet. <a href="#/dining">Browse the dining menu</a>.</p>');
  }
  var guestAccountPageBase = guestAccountPage;
  guestAccountPage = function () {
    var h = guestAccountPageBase();
    if (S.auth.user && S.auth.status === "guest" && !(S.auth.profile && ROLE_RANK[S.auth.profile.role])) h += '<section class="my-stays-wrap"><div id="my-stays" class="my-stays">' + myStaysInner() + "</div></section>";
    return h;
  };

  /* ---- dining ---- */
  function cartLines() { return Object.keys(S.cart).map(function (k) { return { item: MENU_BY_ID[k], qty: S.cart[k] }; }).filter(function (l) { return l.item && l.qty > 0; }); }
  function cartCount() { return cartLines().reduce(function (n, l) { return n + l.qty; }, 0); }
  function cartTotal() { return cartLines().reduce(function (n, l) { return n + l.qty * l.item.price; }, 0); }
  function saveCart() { writeLocal("cart", S.cart); }
  function eligibleStays() { var t = todayISO(); return S.myStays.filter(function (s) { return s.status === "confirmed" && s.checkOut >= t; }); }
  function diningLocations() {
    var out = eligibleStays().map(function (s) { var a = findAcc(s.accommodationId); return { v: "room:" + s.reference, type: "room", label: "Your residence · " + (a ? a.name : "Jumeirah Palms"), stayRef: s.reference, acc: a ? a.name : "" }; });
    return out.concat([{ v: "pool", type: "pool", label: "Pool deck" }, { v: "beach", type: "beach", label: "Beachfront" }, { v: "restaurant", type: "restaurant", label: "Restaurant table" }]);
  }
  function currentLoc() { var l = diningLocations(); return l.filter(function (x) { return x.v === S.dine.loc; })[0] || l[0]; }
  function menuCtl(m) {
    var q = S.cart[m.id] || 0;
    return q ? '<div class="jd-step" role="group" aria-label="Quantity of ' + esc(m.name) + '"><button type="button" data-act="cart-dec" data-id="' + m.id + '" aria-label="Remove one ' + esc(m.name) + '">' + icon("minus") + "</button><b>" + q + '</b><button type="button" data-act="cart-add" data-id="' + m.id + '" aria-label="Add one more ' + esc(m.name) + '">' + icon("plus") + "</button></div>"
      : '<button type="button" class="jd-add" data-act="cart-add" data-id="' + m.id + '">' + icon("plus") + " Add</button>";
  }
  function menuItemHtml(m) {
    return '<article class="jd-item" data-mi="' + m.id + '"><span class="jd-img" data-food="' + m.id + '"' + foodStyle(m.id) + '>' + icon("utensils") + '</span><div class="jd-item-body"><h3>' + esc(m.name) + "</h3><p>" + esc(m.desc) + '</p><div class="jd-tags">' + m.tags.map(function (t) { return '<span class="jd-tag' + (t === "Chef's pick" ? " pick" : "") + '">' + esc(t) + "</span>"; }).join("") + '</div></div><div class="jd-item-side"><b class="jd-price">' + kes(m.price) + '</b><span class="jd-ctl">' + menuCtl(m) + "</span></div></article>";
  }
  var FOOD_WIKI = { b1: "Mandazi", b2: "Croissant", b3: "Full breakfast", b4: "Fruit salad", b5: "Omelette", l1: "Samosa", l2: "Samosa", l3: "Kachumbari", l4: "Squid as food", l5: "Club sandwich", m1: "Fish curry", m2: "Biryani", m3: "Chicken tikka masala", m4: "Curry", m5: "Pizza Margherita", g1: "Fish as food", g2: "Shrimp and prawn as food", g3: "Nyama choma", g4: "Hamburger", s1: "Panna cotta", s2: "Sorbet", s3: "Molten chocolate cake", d1: "Passionfruit", d2: "Mango", d3: "Watermelon", d4: "Coconut water", d5: "Coffee", d6: "Masala chai", d7: "Lemonade", d8: "Bottled water" };
  var foodImgs = readLocal("food-img-v1", {}) || {}, foodLoading = false;
  function foodStyle(id) { var u = foodImgs[id]; return u ? ' style="background-image:url(&quot;' + esc(u) + '&quot;)"' : ""; }
  function loadFoodImgs() {
    if (foodLoading || Object.keys(foodImgs).length >= 25) return;
    foodLoading = true;
    var titles = []; Object.keys(FOOD_WIKI).forEach(function (k) { if (titles.indexOf(FOOD_WIKI[k]) < 0) titles.push(FOOD_WIKI[k]); });
    fetch("https://en.wikipedia.org/w/api.php?action=query&origin=*&format=json&prop=pageimages&piprop=thumbnail&pilicense=free&pithumbsize=500&pilimit=50&redirects=1&titles=" + encodeURIComponent(titles.join("|"))).then(function (r) { return r.json(); }).then(function (j) {
      var q = j.query || {}, alias = {}, by = {};
      (q.normalized || []).concat(q.redirects || []).forEach(function (x) { alias[x.from] = x.to; });
      Object.keys(q.pages || {}).forEach(function (p) { var x = q.pages[p]; if (x.thumbnail) by[x.title] = x.thumbnail.source; });
      Object.keys(FOOD_WIKI).forEach(function (k) { var t = FOOD_WIKI[k]; for (var i = 0; i < 3 && alias[t]; i++) t = alias[t]; if (by[t]) foodImgs[k] = by[t]; });
      writeLocal("food-img-v1", foodImgs);
      $$("[data-food]").forEach(function (e) { var u = foodImgs[e.getAttribute("data-food")]; if (u) e.style.backgroundImage = 'url("' + u + '")'; });
    }).catch(function () { setTimeout(function () { foodLoading = false; }, 30000); });
  }
  function cartInner() {
    var lines = cartLines(), d = S.dine, locs = diningLocations(), loc = currentLoc(), signed = !!S.auth.user && S.auth.status === "guest";
    var h = '<div class="jd-cart-head"><h2 class="serif">Your order</h2><button type="button" class="jd-cart-close" data-act="sheet" aria-label="Close order">' + icon("x") + "</button></div>";
    if (!lines.length) return h + '<div class="jd-empty">' + icon("utensils") + "<p><b>Your order is empty.</b></p><p class=\"small muted\">Add dishes from the menu and they appear here.</p></div>";
    h += '<ul class="jd-lines">' + lines.map(function (l) { return "<li><span><b>" + l.qty + "×</b> " + esc(l.item.name) + "</span><span>" + kes(l.qty * l.item.price) + "</span></li>"; }).join("") + '</ul><p class="jd-total"><span>Total</span><b>' + kes(cartTotal()) + "</b></p>";
    if (!signed) return h + '<div class="jd-gate"><p>Sign in with your guest account so the kitchen knows where to bring your order and you can follow it live.</p>' + btn("Sign in to order", { href: "#/account?next=%2Fdining", block: true }) + "</div>";
    return h + '<div class="field"><label for="d-loc">Deliver to</label><select id="d-loc" data-bind="dine.loc" data-rr>' + locs.map(function (x) { return '<option value="' + esc(x.v) + '"' + (loc && loc.v === x.v ? " selected" : "") + ">" + esc(x.label) + "</option>"; }).join("") + "</select></div>" +
      (eligibleStays().length ? "" : '<p class="xs muted jd-hint">Residence delivery appears here once your reservation has been accepted.</p>') +
      '<div class="field"><label for="d-when">When</label><select id="d-when" data-bind="dine.when" data-rr><option value="asap"' + (d.when === "asap" ? " selected" : "") + '>As soon as possible</option><option value="time"' + (d.when === "time" ? " selected" : "") + ">At a set time</option></select></div>" +
      (d.when === "time" ? '<div class="field"><label for="d-time">Time</label><input id="d-time" type="time" data-bind="dine.time" value="' + esc(d.time) + '"></div>' : "") +
      '<div class="field"><label for="d-note">Allergies or notes for the chef</label><textarea id="d-note" rows="3" maxlength="400" data-bind="dine.note" placeholder="e.g. no nuts, extra spicy, deliver to the balcony">' + esc(d.note) + "</textarea></div>" +
      '<div class="field"><label for="d-pay">Payment</label><select id="d-pay" data-bind="dine.pay" data-rr><option value="delivery"' + (d.pay === "delivery" ? " selected" : "") + '>Pay on delivery (cash, M-Pesa or card)</option><option value="bill"' + (d.pay === "bill" ? " selected" : "") + ">Add to my stay bill</option></select></div>" +
      (d.err ? '<p class="err-text" role="alert">' + esc(d.err) + "</p>" : "") +
      btn(d.busy ? "Sending to the kitchen…" : "Place order · " + kes(cartTotal()), { act: "order-place", block: true, size: "lg", disabled: d.busy }) +
      '<button type="button" class="jd-clear" data-act="cart-clear">Clear order</button>';
  }
  function fabInner() { var n = cartCount(); return n ? '<button type="button" data-act="sheet">' + icon("utensils") + "<span>View order · " + n + " item" + (n > 1 ? "s" : "") + "</span><b>" + kes(cartTotal()) + "</b></button>" : ""; }
  function orderTimeline(o) {
    if (o.status === "cancelled") return '<p class="ord-cancel">' + icon("x") + " This order was cancelled.</p>";
    var idx = ORDER_STEPS.indexOf(o.status);
    return '<ol class="ord-steps">' + ORDER_STEPS.map(function (s, i) { return '<li class="' + (i < idx ? "done" : i === idx ? "now" : "") + '"><span>' + (i < idx || (i === idx && idx === 3) ? icon("check") : i + 1) + "</span><b>" + (s === "new" ? "Received" : s === "preparing" ? "Preparing" : s === "ready" ? "Ready" : "Delivered") + "</b></li>"; }).join("") + "</ol>";
  }
  function orderCardHtml(o) {
    return '<article class="ord-card"><div class="stay-top"><div><b>Order ' + esc(shortId(o.id)) + "</b><small>" + esc(fmtStamp(o.createdAt)) + " · " + esc(o.location ? o.location.label : "") + '</small></div><span class="s-badge ord-' + esc(o.status) + '">' + esc(ORDER_STATUS[o.status] || o.status) + "</span></div>" +
      orderTimeline(o) + '<ul class="ord-items">' + (o.items || []).map(function (i) { return "<li>" + i.qty + "× " + esc(i.name) + "</li>"; }).join("") + '</ul><p class="ord-total">' + kes(o.total) + (o.status === "new" ? ' <button type="button" class="ord-cancel-btn" data-act="order-cancel" data-id="' + esc(o.id) + '">Cancel order</button>' : "") + '</p><button type="button" class="rc-print" data-print-food="' + esc(o.id) + '">Print receipt</button></article>';
  }
  function myOrdersInner() {
    var signed = !!S.auth.user && S.auth.status === "guest";
    if (!signed) return "";
    return '<h2 class="serif">Your orders</h2>' + (S.myOrders.length ? S.myOrders.slice(0, 8).map(orderCardHtml).join("") : '<p class="small muted mt-3">Orders you place appear here and update live as the kitchen works on them.</p>');
  }
  function pDining() {
    var cats = MENU_CATS.map(function (c) {
      return '<section class="jd-cat" id="cat-' + c[0] + '" aria-labelledby="h-' + c[0] + '"><div class="jd-cat-head"><h2 id="h-' + c[0] + '" class="serif">' + esc(c[1]) + "</h2><p>" + esc(c[2]) + '</p></div><div class="jd-grid">' + MENU.filter(function (m) { return m.cat === c[0]; }).map(menuItemHtml).join("") + "</div></section>";
    }).join("");
    return pageHeader({ eyebrow: "Dining", title: "Dining, delivered.", desc: "Order breakfast, lunch or dinner to your residence, the pool deck or the beachfront and follow it live from the kitchen.", image: photoSrc("nyali-beach-palms") }) +
      '<section class="jd-wrap"><div class="container wide">' + MenuX.banner() + '<nav class="jd-chips hide-scrollbar" aria-label="Menu categories">' + MENU_CATS.map(function (c) { return '<a href="#/dining" data-act="jump" data-id="cat-' + c[0] + '">' + esc(c[1]) + "</a>"; }).join("") + "</nav>" +
      '<div class="jd-layout"><div class="jd-menu">' + cats + '<p class="xs muted jd-fine">Please tell us about allergies in the notes. Prices are in Kenya shillings.</p><div id="my-orders" class="jd-orders">' + myOrdersInner() + '</div></div>' +
      '<aside id="dine-cart" class="jd-cart' + (S.dine.sheet ? " open" : "") + '" aria-label="Your order">' + cartInner() + "</aside></div></div></section>" +
      '<div id="cart-fab" class="jd-fab">' + fabInner() + "</div>";
  }
  function refreshDine(id) {
    if (id) { var m = MENU_BY_ID[id], el = document.querySelector('[data-mi="' + id + '"] .jd-ctl'); if (m && el) el.innerHTML = menuCtl(m); }
    paint("dine-cart", cartInner()); paint("cart-fab", fabInner());
  }
  function placeOrder() {
    var d = S.dine, lines = cartLines(), loc = currentLoc();
    if (!lines.length || d.busy) return;
    if (!fbReady() || !S.auth.user || S.auth.status !== "guest") { toast("Please sign in with your guest account to place an order."); location.hash = "#/account?next=%2Fdining"; return; }
    if (d.when === "time" && !/^\d{2}:\d{2}$/.test(d.time)) { d.err = "Choose the time you would like it delivered."; refreshDine(); return; }
    d.err = null; d.busy = true; refreshDine();
    var now = new Date().toISOString(), id = "ORD-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 4);
    var order = {
      id: id, uid: S.auth.user.uid, guest: { name: S.guest.name || "", email: S.guest.email || "", phone: S.guest.phone || S.guest.whatsapp || "" },
      location: { type: loc.type, label: loc.label, stayRef: loc.stayRef || "", accommodation: loc.acc || "" },
      items: lines.map(function (l) { return { id: l.item.id, name: l.item.name, qty: l.qty, price: l.item.price }; }),
      total: cartTotal(), when: d.when === "time" ? d.time : "asap", note: String(d.note || "").slice(0, 400), pay: d.pay,
      status: "new", createdAt: now, updatedAt: now, statusHistory: [{ s: "new", at: now }]
    };
    Data.addOrder(order).then(function (res) {
      d.busy = false;
      if (!res.ok) { d.err = /permission-denied/.test(res.code) ? "The server refused this order (permission-denied). The resort needs to publish the latest firestore.rules in Firebase." : res.code === "timeout" ? "The server is taking too long to answer. Check My orders before trying again." : "We could not send your order (" + res.code + "). Please try again."; refreshDine(); return; }
      rememberOrder(order);
      S.cart = {}; saveCart(); d.note = ""; d.sheet = false; toast("Order " + shortId(id) + " sent to the kitchen.");
      render(); window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---- kitchen ---- */
  function kitchenCounts(os) { var c = { "new": 0, preparing: 0, ready: 0 }; os.forEach(function (o) { if (c[o.status] !== undefined) c[o.status]++; }); return c; }
  function ticketHtml(o) {
    var live = o.status === "new" || o.status === "preparing", loc = o.location || {};
    var acts = o.status === "new" ? btn("Start preparing", { act: "ord-status", attrs: ' data-id="' + esc(o.id) + '" data-v="preparing"' }) + '<button type="button" class="kt-decline" data-act="ord-status" data-id="' + esc(o.id) + '" data-v="cancelled">Decline</button>'
      : o.status === "preparing" ? btn("Mark ready", { act: "ord-status", attrs: ' data-id="' + esc(o.id) + '" data-v="ready"' })
      : o.status === "ready" ? btn("Mark delivered", { act: "ord-status", attrs: ' data-id="' + esc(o.id) + '" data-v="delivered"' }) : "";
    return '<article class="kt kt-' + esc(o.status) + '"><header><b>#' + esc(shortId(o.id)) + '</b><span class="kt-age ' + (live ? ageClass(o.createdAt) : "") + '" data-since="' + esc(o.createdAt) + '"' + (live ? "" : ' data-static="1"') + ">" + (live ? ageText(o.createdAt) : esc(fmtStamp(o.updatedAt || o.createdAt))) + "</span></header>" +
      '<p class="kt-loc">' + icon("map-pin") + "<span>" + esc(loc.label || "") + (loc.accommodation ? "" : "") + "</span></p>" +
      '<ul class="kt-items">' + (o.items || []).map(function (i) { return "<li><b>" + i.qty + "×</b> " + esc(i.name) + "</li>"; }).join("") + "</ul>" +
      (o.note ? '<p class="kt-note"><b>Note</b> ' + esc(o.note) + "</p>" : "") +
      '<p class="kt-meta">' + esc((o.guest && o.guest.name) || "Guest") + (o.guest && o.guest.phone ? ' · <a href="tel:' + esc(o.guest.phone) + '">' + esc(o.guest.phone) + "</a>" : "") + "<br>" + (o.when && o.when !== "asap" ? "For " + esc(o.when) : "As soon as possible") + " · " + (o.pay === "bill" ? "Stay bill" : "Pay on delivery") + " · " + kes(o.total) + "</p>" +
      (acts ? '<div class="kt-acts">' + acts + "</div>" : "") + "</article>";
  }
  function dayKey(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function weekStart(iso) { var d = new Date(iso); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }
  function deliveredAt(o) { var h = (o.statusHistory || []).filter(function (x) { return x.s === "delivered"; }).pop(); return (h && h.at) || o.updatedAt || o.createdAt; }
  function mealRecordsHtml(past) {
    var now = dayKey(weekStart(new Date().toISOString())), weeks = {};
    Data.listOrders().forEach(function (o) {
      if (o.status !== "delivered") return;
      var k = dayKey(weekStart(deliveredAt(o)));
      if (past ? k < now : k === now) (weeks[k] = weeks[k] || []).push(o);
    });
    var html = Object.keys(weeks).sort().reverse().map(function (k) {
      var list = weeks[k].sort(function (a, b) { return String(deliveredAt(b)).localeCompare(String(deliveredAt(a))); }), meals = 0, total = 0;
      var rows = list.map(function (o) {
        total += Number(o.total) || 0;
        var items = (o.items || []).map(function (i) { meals += Number(i.qty) || 0; return i.qty + "× " + esc(i.name); }).join(", ");
        return "<tr><td>" + esc(fmtStamp(deliveredAt(o))) + "</td><td>#" + esc(shortId(o.id)) + "</td><td>" + esc((o.location && o.location.label) || "") + "</td><td>" + items + "</td><td>" + kes(o.total) + "</td></tr>";
      }).join("");
      return "<details" + (past ? "" : " open") + "><summary>Week of " + esc(formatDate(k)) + " · " + meals + " meals · " + kes(total) + '</summary><div class="mr-scroll"><table><thead><tr><th>Delivered</th><th>Order</th><th>Location</th><th>Meals</th><th>Total</th></tr></thead><tbody>' + rows + "</tbody></table></div></details>";
    }).join("");
    return '<section class="meal-records"><h3>' + (past ? "Weekly meal archive" : "Meals delivered this week") + "</h3>" + (html || "<p>No records yet.</p>") + "</section>";
  }
  function kitchenBoardHtml() {
    var os = Data.listOrders(), cols = [["new", "New"], ["preparing", "Preparing"], ["ready", "Ready to serve"]], today = todayISO();
    var done = os.filter(function (o) { return (o.status === "delivered" || o.status === "cancelled") && String(o.updatedAt || o.createdAt).slice(0, 10) === today; }).slice(0, 12);
    var oldestFirst = function (a, b) { return String(a.createdAt).localeCompare(String(b.createdAt)); };
    return '<div class="kb">' + cols.map(function (c) {
      var list = os.filter(function (o) { return o.status === c[0]; }).sort(oldestFirst);
      return '<section class="kb-col kb-' + c[0] + '" aria-label="' + c[1] + '"><h3><span>' + c[1] + "</span><b>" + list.length + "</b></h3>" + (list.length ? list.map(ticketHtml).join("") : '<p class="kb-empty">' + (c[0] === "new" ? "No new orders. The pass is quiet." : "Nothing here.") + "</p>") + "</section>";
    }).join("") + '<section class="kb-col kb-done" aria-label="Completed today"><h3><span>Completed today</span><b>' + done.length + "</b></h3>" + (done.length ? done.map(ticketHtml).join("") : '<p class="kb-empty">Delivered and declined orders appear here.</p>') + "</section></div>" + mealRecordsHtml(false);
  }
  function chefPortal() {
    var os = Data.listOrders(), c = kitchenCounts(os), snd = S.staff.chefSound !== false;
    document.title = (c["new"] ? "(" + c["new"] + ") " : "") + "Kitchen | " + SITE.name;
    return '<div class="chef"><header class="chef-top"><div class="chef-brand">' + logo("light") + '<span class="chef-tag">' + icon("utensils") + ' Kitchen</span></div><div class="chef-stats"><span class="cs-new"><b>' + c["new"] + "</b> new</span><span><b>" + c.preparing + "</b> preparing</span><span><b>" + c.ready + "</b> ready</span></div>" +
      '<div class="chef-who"><span>' + esc(staffName()) + '</span>' + NC.bell("chef") + tutBtn("kitchen") + '<button type="button" data-mx="view">' + icon("utensils") + (S.staff.chefView === "menu" ? " Orders" : " Menu") + '</button><a class="chef-site" href="#/">' + icon("external") + ' Guest site</a><button type="button" data-act="chef-sound" aria-pressed="' + snd + '" title="New order sound">' + icon("bell") + (snd ? " Sound on" : " Sound off") + '</button><button type="button" data-act="staff-logout" aria-label="Sign out">' + icon("log-out") + " Sign out</button></div></header>" +
      '<main class="chef-main" id="staff-main">' + (S.staff.chefView === "menu" ? MenuX.manager() : kitchenBoardHtml()) + "</main></div>";
  }
  var kSeen = { sig: null, ids: {} };
  function kitchenSync() {
    if (!isStaffRoute() || staffMode() !== "cloud" || S.auth.status !== "in") return;
    var os = Data.listOrders(), sig = JSON.stringify(os.map(function (o) { return [o.id, o.status]; })), role = staffRole(), onKitchen = role === "chef" || S.staff.tab === "kitchen";
    var fresh = os.filter(function (o) { return o.status === "new" && !kSeen.ids[o.id]; });
    os.forEach(function (o) { kSeen.ids[o.id] = true; });
    if (kSeen.sig === null) { kSeen.sig = sig; if (onKitchen && Data.live()) render(); return; }
    if (sig === kSeen.sig) return; kSeen.sig = sig;
    if (fresh.length) { NC.add({ key: "no:" + fresh[0].id, title: "New kitchen order", body: shortId(fresh[0].id) + " · " + ((fresh[0].location && fresh[0].location.label) || ""), href: "#/chef" }); if (S.staff.chefSound !== false) beep(); desktopNotify("New kitchen order", shortId(fresh[0].id)); }
    if (!S.modal && !typingNow()) render();
  }
  Data.subscribe(kitchenSync);
  setInterval(function () {
    $$("[data-since]").forEach(function (el) { if (el.getAttribute("data-static")) return; el.textContent = ageText(el.getAttribute("data-since")); el.className = "kt-age " + ageClass(el.getAttribute("data-since")); });
  }, 20000);

  function orderAction(act, t, id) {
    switch (act) {
      case "receipt-open": S.rcpt.speak = id; location.hash = "#/receipt/" + encodeURIComponent(id); return true;
      case "receipt-print": window.print(); return true;
      case "receipt-voice": if (S.rcpt.speaking) stopNote(); else if (S.rcpt.booking) speakNote(thankYouText(S.rcpt.booking)); return true;
      case "cart-add": if (MENU_BY_ID[id]) { S.cart[id] = Math.min(20, (S.cart[id] || 0) + 1); saveCart(); refreshDine(id); } return true;
      case "cart-dec": if (S.cart[id]) { S.cart[id]--; if (S.cart[id] <= 0) delete S.cart[id]; saveCart(); refreshDine(id); } return true;
      case "cart-clear": S.cart = {}; saveCart(); render(); return true;
      case "sheet": S.dine.sheet = !S.dine.sheet; var cartEl = $("#dine-cart"); if (cartEl) cartEl.classList.toggle("open", S.dine.sheet); document.body.classList.toggle("jd-sheet-open", S.dine.sheet); return true;
      case "jump": var target = document.getElementById(id); if (target) target.scrollIntoView({ behavior: "smooth", block: "start" }); return true;
      case "order-place": placeOrder(); return true;
      case "order-cancel":
        var mine = S.myOrders.filter(function (o) { return o.id === id; })[0];
        if (!mine || mine.status !== "new") { toast("This order is already being prepared and can no longer be cancelled here. Please call us."); return true; }
        if (!window.confirm("Cancel order " + shortId(id) + "?")) return true;
        Data.updateOrder(id, { status: "cancelled", updatedAt: new Date().toISOString(), statusHistory: (mine.statusHistory || []).concat([{ s: "cancelled", at: new Date().toISOString(), by: "guest" }]) }); return true;
      case "ord-status":
        var cur = Data.listOrders().filter(function (o) { return o.id === id; })[0], nv = t.getAttribute("data-v");
        if (!cur) return true;
        if (nv === "cancelled" && !window.confirm("Decline order " + shortId(id) + "? The guest will see it as cancelled.")) return true;
        var at = new Date().toISOString();
        Data.updateOrder(id, { status: nv, updatedAt: at, handledBy: staffName(), statusHistory: (cur.statusHistory || []).concat([{ s: nv, at: at, by: staffName() }]) }); return true;
      case "chef-sound": S.staff.chefSound = S.staff.chefSound === false; render(); return true;
    }
    return false;
  }


  /* =========================================================
     BOOKING RECEIPT + SPOKEN THANK-YOU NOTE
     ========================================================= */
  S.rcpt = { ref: "", booking: null, speak: "", speaking: false };
  function rememberBooking(b) {
    var all = readLocal("my-bookings", {}); if (!all || typeof all !== "object") all = {};
    all[b.reference] = b; var keys = Object.keys(all); if (keys.length > 60) delete all[keys[0]];
    writeLocal("my-bookings", all);
  }
  function loadReceiptBooking(ref) {
    ref = String(ref || "").toUpperCase();
    if (S.rcpt.ref === ref && S.rcpt.booking) return;
    S.rcpt.ref = ref;
    var local = (readLocal("my-bookings", {}) || {})[ref] || (function () { var l = readLocal("last-booking-request", null); return l && l.reference === ref ? l : null; })();
    S.rcpt.booking = local || null;
    if (!local && fbReady() && window.JPFB.getBooking && S.auth.user) {
      window.JPFB.getBooking(ref).then(function (b) { if (b && S.rcpt.ref === ref) { S.rcpt.booking = b; refreshReceipt(); } }).catch(function () { /* not the owner */ });
    }
  }
  function rcptStatus() { var t = S.track.stay, b = S.rcpt.booking; return (t && t.reference === S.rcpt.ref && t.status) || (b && b.status) || ""; }
  function thankYouText(b) {
    var a = findAcc(b.accommodationId), first = String((b.guest && b.guest.fullName) || "Guest").trim().split(/\s+/)[0], n = nightsBetween(b.checkIn, b.checkOut);
    return "Dear " + first + ". Thank you for booking your stay at Jumeirah Palms and Resort. " +
      "Your reservation " + b.reference.split("").join(" ").replace(/ - /g, " dash ") + " is confirmed. " +
      "You have booked " + (a ? a.name : "your residence") + ", for " + n + " night" + (n === 1 ? "" : "s") + ", from " + formatDate(b.checkIn) + " to " + formatDate(b.checkOut) +
      ", for " + b.adults + " adult" + (b.adults === 1 ? "" : "s") + (b.children ? " and " + b.children + " child" + (b.children === 1 ? "" : "ren") : "") + ". " +
      "We are delighted to welcome you to Nyali, Mombasa, and we will take care of every detail. Karibu sana.";
  }
  function speakNote(text) {
    if (!("speechSynthesis" in window)) { toast("Voice is not available on this device."); return; }
    var synth = window.speechSynthesis; synth.cancel();
    var u = new SpeechSynthesisUtterance(text), vs = synth.getVoices() || [];
    var v = vs.filter(function (x) { return /^en[-_]GB/i.test(x.lang) && /female|susan|serena|kate|google uk english female/i.test(x.name); })[0] || vs.filter(function (x) { return /^en/i.test(x.lang); })[0];
    if (v) u.voice = v; u.lang = (v && v.lang) || "en-GB"; u.rate = 0.95; u.pitch = 1;
    u.onend = u.onerror = function () { S.rcpt.speaking = false; refreshReceipt(true); };
    S.rcpt.speaking = true; synth.speak(u); refreshReceipt(true);
  }
  function stopNote() { if ("speechSynthesis" in window) window.speechSynthesis.cancel(); S.rcpt.speaking = false; refreshReceipt(true); }
  function receiptInner() {
    var b = S.rcpt.booking, st = rcptStatus();
    if (!b) return '<div class="rcpt-msg"><h2 class="serif">Receipt not found on this device</h2><p>Sign in with the guest account you booked with, or contact the reservations team with your reference <b>' + esc(S.rcpt.ref) + '</b>.</p>' + btn("Track this request", { href: "#/track?ref=" + encodeURIComponent(S.rcpt.ref) }) + "</div>";
    if (st !== "confirmed" && st !== "completed") return '<div class="rcpt-msg"><h2 class="serif">Your receipt is not ready yet</h2><p>Your receipt and thank-you note are issued once the reservations team accepts your request (' + esc(STATUS[st] || "pending") + "). This page updates by itself.</p>" + btn("Track this request", { href: "#/track?ref=" + encodeURIComponent(b.reference) }) + "</div>";
    var a = findAcc(b.accommodationId), n = nightsBetween(b.checkIn, b.checkOut), g = b.guest || {}, lines = (b.pricing && b.pricing.lines) || [];
    var rows = function (pairs) { return pairs.filter(function (p) { return p[1]; }).map(function (p) { return "<div><dt>" + p[0] + "</dt><dd>" + esc(p[1]) + "</dd></div>"; }).join(""); };
    return '<div class="rcpt-actions no-print"><a class="btn btn-ghost btn-sm" href="#/account">← My account</a><button type="button" class="btn btn-gold btn-sm" data-act="receipt-print">Print / save as PDF</button><button type="button" class="btn btn-dark btn-sm" data-act="receipt-voice">' + (S.rcpt.speaking ? "Stop voice" : "Listen to your thank-you note") + "</button></div>" +
      '<article class="rcpt" id="receipt-doc"><header class="rcpt-head"><div>' + logo("dark") + '<p class="rcpt-title">BOOKING RECEIPT</p></div><div class="rcpt-stamp">' + icon("check-circle") + "<b>Booking confirmed</b><span>" + esc(b.reference) + "</span></div></header>" +
      '<div class="rcpt-grid"><section><h3>Guest details</h3><dl>' + rows([["Name", g.fullName], ["Email", g.email], ["Phone", g.phone || g.whatsapp], ["Country", g.country]]) + "</dl></section>" +
      '<section><h3>Your stay</h3><dl>' + rows([["Residence", a ? a.name : b.accommodationId], ["Check-in", formatDate(b.checkIn)], ["Check-out", formatDate(b.checkOut)], ["Nights", String(n)], ["Guests", b.adults + " adult" + (b.adults === 1 ? "" : "s") + (b.children ? ", " + b.children + " child" + (b.children === 1 ? "" : "ren") : "")], ["Rooms", String(b.rooms || 1)]]) + "</dl></section></div>" +
      '<table class="rcpt-table"><thead><tr><th>Description</th><th>Amount</th></tr></thead><tbody>' + lines.map(function (l) { return "<tr><td>" + esc(l.label) + "</td><td>" + kes(l.amount) + "</td></tr>"; }).join("") + "</tbody><tfoot><tr><td>Total</td><td>" + kes(b.estimatedTotal || (b.pricing && b.pricing.total) || 0) + "</td></tr></tfoot></table>" +
      '<p class="rcpt-fine">This receipt confirms that your reservation has been accepted by Jumeirah Palms &amp; Resort. Payment is arranged directly with the reservations team.</p>' +
      '<section class="rcpt-thanks"><h3>A note of thanks</h3><p>' + esc(thankYouText(b)) + '</p><p class="rcpt-sign">With warm regards,<br><b>The Jumeirah Palms &amp; Resort team</b><br>' + esc(SITE.address) + " · " + esc(SITE.phone) + "</p></section></article>";
  }
  function refreshReceipt() { if (route.parts[0] === "receipt") paint("receipt-root", receiptInner()); }
  function pReceipt(ref) {
    loadReceiptBooking(ref);
    return '<section class="rcpt-wrap"><div class="container narrow-4"><div id="receipt-root" aria-live="polite">' + receiptInner() + "</div></div></section>";
  }

  /* secret entrance: tap the top bar 4 times for the team & owner sign-in */
  (function () {
    var taps = 0, last = 0;
    document.addEventListener("click", function (e) {
      if (!(e.target.closest && e.target.closest("#site-header"))) return;
      var now = Date.now(); taps = (now - last < 1500) ? taps + 1 : 1; last = now;
      if (taps >= 4) { taps = 0; S.menu = false; location.hash = "#/staff"; }
    });
  })();

  /* carousel swipe */
  (function () {
    var x0 = null, y0 = 0, car0 = null;
    document.addEventListener("touchstart", function (e) { car0 = e.target.closest && e.target.closest("[data-carousel]"); if (!car0 || e.touches.length !== 1) { car0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    document.addEventListener("touchend", function (e) {
      if (!car0) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0, c = car0; car0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) carouselGo(c, (Number(c.getAttribute("data-i")) || 0) + (dx < 0 ? 1 : -1));
    }, { passive: true });
  })();

  /* lightbox swipe */
  (function () {
    var x0 = null, y0 = 0, lbr = document.getElementById("lb-root");
    if (!lbr) return;
    lbr.addEventListener("touchstart", function (e) { if (e.target.closest(".lb2-rail") || e.touches.length !== 1) { x0 = null; return; } x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    lbr.addEventListener("touchend", function (e) {
      if (x0 === null || S.lb === null) return;
      var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) { var n = galleryList().length; S.lb = (S.lb + (dx < 0 ? 1 : -1) + n) % n; renderLightbox(); }
    }, { passive: true });
  })();

  /* keyboard: modal focus trap + Escape, lightbox arrows */
  document.addEventListener("keydown", function (e) {
    if (S.lb !== null) {
      if (e.key === "Escape") { S.lb = null; renderLightbox(); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
      else if (e.key === "ArrowRight" || e.key === "ArrowLeft") { var n = galleryList().length; S.lb = (S.lb + (e.key === "ArrowRight" ? 1 : -1) + n) % n; renderLightbox(); }
      return;
    }
    if (S.modal) {
      if (e.key === "Escape") { closeModal(); return; }
      if (e.key === "Tab") {
        var items = $$("a[href], button:not([disabled]), textarea, input, select", $(".modal", modalRoot)).filter(function (x) { return !x.hidden; });
        if (!items.length) return;
        var first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      return;
    }
    if (S.menu && e.key === "Escape") { S.menu = false; renderNav(); document.body.style.overflow = ""; }
  });

  window.addEventListener("scroll", function () {
    var h = $("#site-header"); if (h) h.classList.toggle("solid", window.scrollY > 40 || S.menu);
  }, { passive: true });
  document.addEventListener("fullscreenchange", function () {
    $$("[data-map]").forEach(function (m) { if (m._ctl) { if (m._ctl.mt) m._ctl.map.resize(); else if (window.google) google.maps.event.trigger(m._ctl.map, "resize"); } });
  });
  window.addEventListener("hashchange", function (e) {
    // in-page anchor like "#search" or "#main" is not a route
    var h = location.hash;
    if (h && h.charAt(1) !== "/" && h !== "") { return; }
    onRoute();
  });

  /* ---------------------------------------------------------
     Branded image loading state — shimmer + Jumeirah emblem.
     Applies to all real photo URLs, including route/modal content.
     --------------------------------------------------------- */
  function jpMarkImage(img) {
    if (!img || img.tagName !== "IMG" || img.dataset.jpSkeleton === "1") return;
    var src = img.getAttribute("src") || "";
    if (!src || src.indexOf("data:image/svg+xml") === 0) return;
    img.dataset.jpSkeleton = "1";
    img.classList.add("jp-image-loading");
    if (img.complete) {
      if (img.naturalWidth > 0) {
        img.classList.remove("jp-image-loading", "jp-image-error");
        img.classList.add("jp-image-ready");
      } else {
        img.classList.remove("jp-image-loading", "jp-image-ready");
        img.classList.add("jp-image-error");
      }
    }
  }
  function jpScanImages(root) {
    if (!root) return;
    if (root.nodeType === 1 && root.tagName === "IMG") jpMarkImage(root);
    if (root.querySelectorAll) root.querySelectorAll("img").forEach(jpMarkImage);
  }
  document.addEventListener("load", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.dataset.jpSkeleton === "1") {
      img.classList.remove("jp-image-loading", "jp-image-error");
      img.classList.add("jp-image-ready");
    }
  }, true);
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.dataset.jpSkeleton === "1") {
      img.classList.remove("jp-image-loading", "jp-image-ready");
      img.classList.add("jp-image-error");
    }
  }, true);

  document.addEventListener("click", function (e) {
    var pickedRole = e.target.closest && e.target.closest(".jp-login-option");
    if (pickedRole) {
      var roleMenu = pickedRole.closest(".jp-login-menu");
      if (roleMenu) roleMenu.removeAttribute("open");
    }
    $$(".jp-login-menu[open]").forEach(function (menu) {
      if (!menu.contains(e.target)) menu.removeAttribute("open");
    });
  });
  window.addEventListener("hashchange", function () {
    $$(".jp-login-menu[open]").forEach(function (menu) { menu.removeAttribute("open"); });
  });


  /* ---------------------------------------------------------
     OWNER: change any photo from the website itself
     --------------------------------------------------------- */
  var PhotoOver = (function () {
    var cache = {};
    function canon(u) { return /^data:/.test(u) ? u : String(u).split(/[?#]/)[0].replace(/\/max\d+(x\d+)?\//, "/max/"); }
    function keyOf(u) {
      if (cache[u]) return cache[u];
      var t = canon(u), h = 5381, i = t.length;
      while (i) h = (h * 33) ^ t.charCodeAt(--i);
      return (cache[u] = "k" + (h >>> 0).toString(36) + "_" + t.length.toString(36));
    }
    function one(el) {
      if (el.hasAttribute("data-noph")) return;
      var ref, u;
      if (el.hasAttribute("data-food")) {
        ref = PH.over["food_" + el.getAttribute("data-food")]; u = ref && phResolve(ref);
        if (u) {
          if (el.__phCss && el.style.backgroundImage === el.__phCss && el.__phApplied === u) return;
          if (el.style.backgroundImage !== el.__phCss) el.__phBg = el.style.backgroundImage;
          el.style.backgroundImage = 'url("' + u.replace(/"/g, "%22") + '")';
          el.__phCss = el.style.backgroundImage; el.__phApplied = u; el.classList.add("ph-has");
        } else if (el.__phApplied) {
          el.__phApplied = null; el.__phCss = null; el.style.backgroundImage = el.__phBg || ""; el.classList.remove("ph-has");
        }
        return;
      }
      var src = el.getAttribute("src"); if (!src || /^data:image\/svg/.test(src)) return;
      var orig = (el.__phApplied && src === el.__phApplied) ? el.__phOrig : src;
      ref = PH.over[keyOf(orig)]; u = ref && phResolve(ref);
      if (u) {
        el.__phOrig = orig; el.__phApplied = u;
        if (src !== u) el.setAttribute("src", u);
      } else if (el.__phApplied && src === el.__phApplied) {
        el.__phApplied = null; el.setAttribute("src", orig);
      }
    }
    function scan(root) {
      root = root || document;
      if (root.nodeType === 1 && root.matches("img, [data-food]")) one(root);
      if (root.querySelectorAll) root.querySelectorAll("img, [data-food]").forEach(one);
    }
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        if (r.type === "attributes") { if (r.target.matches("img, [data-food]")) one(r.target); }
        else r.addedNodes.forEach(function (n) { if (n.nodeType === 1) scan(n); });
      });
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["src", "style"] });

    function save(mutate, msg) {
      if (!phCanCloud()) { toast("Sign in as the owner while online to change photos."); return Promise.resolve(); }
      var f = window.JPFB;
      return f.getPhotos().then(function (p) {
        var next = phNormalize(p || PH);
        return Promise.all(phFsIds(next).filter(function (id) { return !IMG[id]; }).map(function (id) {
          return f.getImage(id).then(function (src) { if (src) IMG[id] = src; }).catch(function () { /* missing */ });
        })).then(function () { PH = next; phMark(); mutate(); return phCommit(msg); });
      }).catch(function (err) { toast("Could not save the photo (" + ((err && (err.code || err.message)) || "error") + ")."); });
    }
    function upload(key) {
      var inp = document.createElement("input");
      inp.type = "file"; inp.accept = "image/*"; inp.className = "own-file"; inp.style.display = "none";
      inp.addEventListener("change", function () {
        var file = inp.files && inp.files[0]; inp.remove();
        if (!file) return;
        if (!phCanCloud()) { toast("Sign in as the owner while online to change photos."); return; }
        toast("Uploading photo…");
        compressImage(file).then(Photos.storeImage).then(function (ref) {
          return save(function () { PH.over[key] = ref; }, "changed a website photo");
        }).catch(function (err) { toast("Could not upload the photo (" + ((err && (err.code || err.message)) || "error") + ")."); });
      });
      $$(".own-file").forEach(function (x) { x.remove(); });
      document.body.appendChild(inp); inp.click();
    }
    function link(key) { var url = askImageLink(); if (url) save(function () { PH.over[key] = url; }, "changed a website photo"); }
    function restore(key) { save(function () { delete PH.over[key]; }, "restored a website photo"); }

    function ownerOn() { return !!S.auth && S.auth.status === "in" && staffRank() >= 2 && !isStaffRoute(); }
    function visible(el) {
      var o = 1;
      for (var n = el; n && n.nodeType === 1; n = n.parentElement) {
        var cs = getComputedStyle(n);
        if (cs.display === "none") return false;
        o *= parseFloat(cs.opacity);
      }
      return o > 0.05 && getComputedStyle(el).visibility !== "hidden";
    }
    function find(x, y, target) {
      if (!target || !target.closest || target.closest("input, textarea, select, .bottom-nav, .header, .drawer, .own-sheet, #toasts, #book-notes, #made-by, #rcpt-fab, .nc-scrim, .tut-scrim, .dl-btn, .ia-scrim")) return null;
      var b = target.closest("button, .btn");
      if (b && !b.querySelector("img")) return null;
      var scope = target.closest("#lb-root, #modal-root");
      var st = document.createElement("style"); st.textContent = "*{pointer-events:auto !important}";
      document.head.appendChild(st);
      var els = document.elementsFromPoint(x, y); st.remove();
      for (var i = 0; i < els.length; i++) {
        var el = els[i];
        if (scope && !scope.contains(el)) continue;
        if (el.hasAttribute("data-food") && visible(el)) return el;
        if (el.tagName !== "IMG" || el.closest(".logo")) continue;
        var src = el.getAttribute("src") || "", r = el.getBoundingClientRect();
        if (!src || /^data:image\/svg/.test(src) || r.width < 40 || r.height < 40 || !visible(el)) continue;
        return el;
      }
      return null;
    }
    var sheet = null, openedAt = 0;
    function close() { if (sheet) { sheet.remove(); sheet = null; } }
    function open(el) {
      close();
      var food = el.hasAttribute("data-food"), key, preview;
      if (food) { key = "food_" + el.getAttribute("data-food"); var m = /url\("(.+)"\)/.exec(el.style.backgroundImage); preview = m ? m[1] : ""; }
      else { var src = el.getAttribute("src"); key = keyOf(el.__phApplied === src ? el.__phOrig : src); preview = src; }
      openedAt = Date.now();
      sheet = document.createElement("div"); sheet.className = "own-sheet";
      sheet.innerHTML = '<div class="own-card" role="dialog" aria-modal="true" aria-label="Change photo">' + (preview ? '<img data-noph alt="">' : "") + "<h3>Change this photo</h3>" +
        '<button type="button" class="main" data-own="upload">Choose from this device</button><button type="button" data-own="link">Use a photo link</button>' +
        (PH.over[key] ? '<button type="button" data-own="restore">Restore the original</button>' : "") + '<button type="button" data-own="cancel">Cancel</button></div>';
      if (preview) $("img", sheet).src = preview;
      sheet.addEventListener("click", function (e) {
        e.stopPropagation();
        if (Date.now() - openedAt < 450) { e.preventDefault(); return; }
        if (e.target === sheet) { close(); return; }
        var t = e.target.closest("[data-own]"); if (!t) return;
        var a = t.getAttribute("data-own"); close();
        if (a === "upload") upload(key); else if (a === "link") link(key); else if (a === "restore") restore(key);
      });
      document.body.appendChild(sheet);
    }
    document.addEventListener("contextmenu", function (e) {
      if (!ownerOn()) return;
      if (sheet) { e.preventDefault(); return; }
      var el = find(e.clientX, e.clientY, e.target); if (!el) return;
      e.preventDefault(); e.stopPropagation();
      if (touch) { clearTimeout(touch.timer); touch.fired = true; }
      open(el);
    }, true);
    var touch = null;
    document.addEventListener("touchstart", function (e) {
      if (touch) { clearTimeout(touch.timer); touch = null; }
      if (sheet || !ownerOn() || e.touches.length !== 1) return;
      var p = e.touches[0], t = e.target, cur = { x: p.clientX, y: p.clientY, fired: false };
      cur.timer = setTimeout(function () {
        var el = find(cur.x, cur.y, t); if (!el) return;
        cur.fired = true; if (navigator.vibrate) { try { navigator.vibrate(25); } catch (er) { /* ignore */ } }
        open(el);
      }, 550);
      touch = cur;
    }, { capture: true, passive: true });
    document.addEventListener("touchmove", function (e) {
      if (!touch || touch.fired) return;
      var p = e.touches[0];
      if (Math.abs(p.clientX - touch.x) > 12 || Math.abs(p.clientY - touch.y) > 12) { clearTimeout(touch.timer); touch = null; }
    }, { capture: true, passive: true });
    document.addEventListener("touchend", function (e) {
      if (!touch) return;
      clearTimeout(touch.timer);
      if (touch.fired) { if (e.cancelable) e.preventDefault(); e.stopPropagation(); openedAt = Date.now() - 200; }
      touch = null;
    }, { capture: true, passive: false });
    document.addEventListener("touchcancel", function () { if (touch) { clearTimeout(touch.timer); touch = null; } }, true);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    window.addEventListener("hashchange", close);
    var hinted = false;
    setInterval(function () {
      var on = ownerOn();
      document.body.classList.toggle("owner-edit", on);
      if (!on) close();
    }, 700);

    function galSrc(id) { var g = allGallery().filter(function (x) { return x.id === id; })[0]; return g ? g.src : ""; }
    document.addEventListener("input", function (e) {
      var id = e.target.getAttribute && e.target.getAttribute("data-cap-input");
      if (id) { (S.staff.capDraft = S.staff.capDraft || {})[id] = e.target.value; }
    });
    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-gal-cap-save], [data-gal-replace], [data-gal-replace-link], [data-gal-restore]");
      if (!t || !isStaffRoute()) return;
      if (staffRank() < 2) { toast("Photo controls are restricted to management."); return; }
      var id;
      if ((id = t.getAttribute("data-gal-cap-save"))) {
        var inp = $$("[data-cap-input]").filter(function (x) { return x.getAttribute("data-cap-input") === id; })[0], v = inp ? inp.value.trim() : "";
        save(function () { if (v) PH.caps[id] = v; else delete PH.caps[id]; }, "changed a gallery caption").then(function () { if (S.staff.capDraft) delete S.staff.capDraft[id]; render(); });
      } else if ((id = t.getAttribute("data-gal-replace"))) upload(keyOf(galSrc(id)));
      else if ((id = t.getAttribute("data-gal-replace-link"))) link(keyOf(galSrc(id)));
      else if ((id = t.getAttribute("data-gal-restore"))) restore(keyOf(galSrc(id)));
    });
    scan();
    return { scan: scan, keyOf: keyOf };
  })();

  /* ---------------------------------------------------------
     MY RECEIPTS: rooms and food, printable any time later
     --------------------------------------------------------- */
  function rememberOrder(o) {
    var all = readLocal("my-orders", {}) || {};
    all[o.id] = o; writeLocal("my-orders", all);
  }
  function receiptRooms() {
    var map = {}, local = readLocal("my-bookings", {}) || {}, last = readLocal("last-booking-request", null);
    Object.keys(local).forEach(function (r) { map[r] = Object.assign({}, local[r]); });
    if (last && last.reference && last.sent && !map[last.reference]) map[last.reference] = Object.assign({}, last);
    (S.myStays || []).forEach(function (s) { map[s.reference] = Object.assign({}, s, map[s.reference] || {}, { status: s.status }); });
    Object.keys(map).forEach(function (r) { var live = BookWatch.last[r]; if (live) map[r].status = live.status; });
    return Object.keys(map).map(function (r) { return map[r]; }).sort(function (x, y) { return String(y.createdAt || "").localeCompare(String(x.createdAt || "")); });
  }
  function receiptOrders() {
    var map = {}, local = readLocal("my-orders", {}) || {}, uid = S.auth.user && S.auth.user.uid;
    Object.keys(local).forEach(function (id) { if (!uid || local[id].uid === uid) map[id] = local[id]; });
    (S.myOrders || []).forEach(function (o) { map[o.id] = o; });
    return Object.keys(map).map(function (id) { return map[id]; }).sort(function (x, y) { return String(y.createdAt || "").localeCompare(String(x.createdAt || "")); });
  }
  function receiptsInner() {
    var rooms = receiptRooms(), orders = receiptOrders();
    function card(title, lines, status, attr) {
      return '<article class="rc-card"><div class="rc-info"><b>' + esc(title) + "</b>" + lines.filter(Boolean).map(function (l) { return "<small>" + esc(l) + "</small>"; }).join("") + '<span class="rc-status">' + esc(status) + '</span></div><button type="button" class="rc-print" ' + attr + ">Print receipt</button></article>";
    }
    return '<h2 class="serif">Room bookings</h2>' + (rooms.length ? rooms.map(function (b) {
        var a = findAcc(b.accommodationId);
        return card(a ? a.name : "Room booking", [b.reference, formatDate(b.checkIn) + " → " + formatDate(b.checkOut)], STATUS[b.status] || b.status || "Pending", 'data-print-room="' + esc(b.reference) + '"');
      }).join("") : '<p class="small muted">Your room bookings will appear here.</p>') +
      '<h2 class="serif">Food orders</h2>' + (orders.length ? orders.map(function (o) {
        return card("Order " + shortId(o.id), [fmtStamp(o.createdAt), (o.items || []).map(function (i) { return i.qty + "× " + i.name; }).join(", "), kes(o.total)], ORDER_STATUS[o.status] || o.status, 'data-print-food="' + esc(o.id) + '"');
      }).join("") : '<p class="small muted">Your food orders will appear here.</p>') +
      (S.auth.user ? "" : '<p class="small muted rc-signin">Ordered from another device? <a href="#/account">Sign in</a> to see those receipts.</p>');
  }
  function pReceipts() {
    return pageHeader({ eyebrow: "Receipts", title: "My receipts.", desc: "Print the receipt for any room you booked or food you ordered, whenever you need it." }) +
      '<section class="section rc-wrap"><div class="container narrow-4"><div id="rc-list">' + receiptsInner() + "</div></div></section>";
  }
  function printSheet(title, rows, items, totalLabel, total, note) {
    var old = document.getElementById("print-root"); if (old) old.remove();
    var d = document.createElement("div"); d.id = "print-root";
    d.innerHTML = '<div class="pr-doc"><header><h1>Jumeirah Palms &amp; Resort</h1><p>' + esc(SITE.address) + "</p><p>" + esc(SITE.phone) + " · " + esc(SITE.email) + "</p></header><h2>" + esc(title) + "</h2><table>" +
      rows.filter(function (r) { return r[1]; }).map(function (r) { return "<tr><th>" + esc(r[0]) + "</th><td>" + esc(r[1]) + "</td></tr>"; }).join("") + "</table>" +
      (items.length ? '<table class="pr-items"><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>' + items.map(function (i) { return "<tr><td>" + esc(i.name) + "</td><td>" + esc(i.qty) + "</td><td>" + kes(i.price) + "</td><td>" + kes(i.qty * i.price) + "</td></tr>"; }).join("") + "</tbody></table>" : "") +
      (total ? '<p class="pr-total"><span>' + esc(totalLabel) + "</span><b>" + esc(total) + "</b></p>" : "") + '<p class="pr-note">' + esc(note) + "</p></div>";
    document.body.appendChild(d);
    document.body.classList.add("jp-printing");
    window.print();
  }
  window.addEventListener("afterprint", function () {
    document.body.classList.remove("jp-printing");
    var d = document.getElementById("print-root"); if (d) d.remove();
  });
  function printRoom(ref) {
    var b = receiptRooms().filter(function (x) { return x.reference === ref; })[0]; if (!b) return;
    var a = findAcc(b.accommodationId), g = b.guest || {}, st = b.status || "pending";
    var title = st === "confirmed" || st === "completed" ? "Booking receipt" : st === "cancelled" ? "Cancelled booking" : "Booking request receipt";
    printSheet(title, [["Reference", b.reference], ["Status", STATUS[st] || st], ["Guest", g.fullName], ["Email", g.email], ["Phone", g.phone], ["Accommodation", a ? a.name : b.accommodationId], ["Check-in", formatDate(b.checkIn)], ["Check-out", formatDate(b.checkOut)], ["Nights", String(nightsBetween(b.checkIn, b.checkOut))], ["Rooms", b.rooms ? String(b.rooms) : ""]],
      [], "Estimated total", b.estimatedTotal ? kes(b.estimatedTotal) : "",
      st === "pending" ? "This booking is awaiting confirmation by the resort. This document is not proof of payment." : st === "cancelled" ? "This booking was cancelled." : "Thank you for staying with us. Payments are confirmed separately by the reservations team.");
  }
  function printFood(id) {
    var o = receiptOrders().filter(function (x) { return x.id === id; })[0]; if (!o) return;
    printSheet(o.status === "cancelled" ? "Cancelled food order" : "Food order receipt", [["Order", o.id], ["Date", fmtStamp(o.createdAt)], ["Status", ORDER_STATUS[o.status] || o.status], ["Guest", o.guest && o.guest.name], ["Delivered to", o.location && o.location.label], ["Note", o.note]],
      o.items || [], "Total", kes(o.total), "Thank you for dining with Jumeirah Palms & Resort.");
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-print-room], [data-print-food]"); if (!t) return;
    e.preventDefault();
    if (t.hasAttribute("data-print-room")) printRoom(t.getAttribute("data-print-room")); else printFood(t.getAttribute("data-print-food"));
  });
  var rcSig = "", rcFetched = {};
  setInterval(function () {
    if (!app) return;
    var rooms = receiptRooms(), orders = receiptOrders();
    (S.myOrders || []).forEach(function (o) { var l = (readLocal("my-orders", {}) || {})[o.id]; if (!l || l.status !== o.status) rememberOrder(o); });
    var f = window.JPFB;
    if (S.auth.user && fbReady() && f.getBooking) rooms.forEach(function (b) {
      if (b.guest || rcFetched[b.reference]) return;
      rcFetched[b.reference] = 1;
      f.getBooking(b.reference).then(function (full) { if (full) rememberBooking(full); }).catch(function () { /* not theirs */ });
    });
    var fab = document.getElementById("rcpt-fab"), show = (rooms.length || orders.length) && !isStaffRoute() && !/^(receipts|receipt|dining|staff|chef)$/.test(route.parts[0] || "");
    if (fab) fab.remove();
    if (route.path === "/receipts") {
      var html = receiptsInner(), el = document.getElementById("rc-list");
      if (el && html !== rcSig) { rcSig = html; el.innerHTML = html; }
    }
  }, 1200);

  /* ---------------------------------------------------------
     12. BOOT
     --------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    document.documentElement.classList.remove("no-js");
    navRoot = $("#nav-root"); app = $("#main"); footRoot = $("#foot-root"); modalRoot = $("#modal-root");
    if (!location.hash || location.hash.charAt(1) !== "/") { if (location.hash) history.replaceState(null, "", location.pathname + location.search + "#/"); }
    MenuX.start();
    onRoute();
    jpScanImages(document);
    if (window.MutationObserver) {
      var jpImageObserver = new MutationObserver(function (records) {
        records.forEach(function (record) {
          record.addedNodes.forEach(function (node) {
            if (node.nodeType === 1) jpScanImages(node);
          });
        });
      });
      jpImageObserver.observe(document.body, { childList: true, subtree: true });
    }
  });
})();

/* Fullscreen on tap (phones/tablets) and app install button */
(function () {
  var done = false;
  function goFull(e) {
    try { if (done || localStorage.getItem("jpFull") !== "1") return; } catch (x) { return; }
    if (e.target.closest("[data-act='lb-full']")) return;
    if (e.target.closest("input,textarea,select,label,a[href^='tel:'],a[href^='mailto:'],a[target='_blank'],[data-map],[data-jp],[data-ia],[data-auth-provider]")) return;
    var el = document.documentElement, rq = el.requestFullscreen || el.webkitRequestFullscreen;
    if (!rq || document.fullscreenElement || document.webkitFullscreenElement || matchMedia("(display-mode: fullscreen)").matches) return;
    done = true;
    try { var p = rq.call(el, { navigationUI: "hide" }); if (p && p.catch) p.catch(function () {}); } catch (er) { /* unsupported */ }
  }
  document.addEventListener("click", goFull, true);
  if (matchMedia("(pointer: coarse)").matches) {
    document.addEventListener("click", function (e) {
      var m = e.target.closest && e.target.closest("[data-map]");
      document.querySelectorAll(".map-live").forEach(function (x) { if (x !== m) x.classList.remove("map-live"); });
      if (m) m.classList.add("map-live");
    }, true);
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); window.__jpInstallEvt = e; window.dispatchEvent(new Event("jp-install-ready")); });
  window.addEventListener("appinstalled", function () { window.__jpInstallEvt = null; window.dispatchEvent(new Event("jp-install-ready")); });
})();

/* Install prompt dialog and desktop email (Gmail) fallback */
(function () {
  document.addEventListener("click", function (e) {
    var o = e.target.closest && e.target.closest("[data-jp='install']");
    if (o) {
      e.preventDefault(); e.stopPropagation();
      if (document.getElementById("install-ask")) return;
      var d = document.createElement("div"); d.id = "install-ask"; d.className = "ia-scrim";
      d.innerHTML = '<div class="ia-card" role="dialog" aria-modal="true" aria-label="Install app"><img src="logo-192.png" alt="" width="56" height="56"><h3>Install Jumeirah Palms?</h3><p>Add the app to your device for faster access.</p><div class="ia-row"><button type="button" class="ia-no" data-ia="no">No</button><button type="button" class="ia-yes" data-ia="yes">Yes, install</button></div></div>';
      document.body.appendChild(d); return;
    }
    var a = e.target.closest && e.target.closest("[data-ia]");
    if (a) {
      e.preventDefault(); e.stopPropagation();
      var box = document.getElementById("install-ask"), ev = window.__jpInstallEvt;
      if (a.getAttribute("data-ia") === "yes") {
        if (ev) { ev.prompt(); if (ev.userChoice) ev.userChoice.then(function () { window.__jpInstallEvt = null; window.dispatchEvent(new Event("jp-install-ready")); }); }
        else { box.querySelector("p").textContent = "Tap the Share button, then Add to Home Screen."; box.querySelector(".ia-row").innerHTML = '<button type="button" class="ia-yes" data-ia="no">OK</button>'; return; }
      }
      if (box) box.remove(); return;
    }
    if (e.target.classList && e.target.classList.contains("ia-scrim")) e.target.remove();
  }, true);
  if (/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)) return;
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest('a[href^="mailto:"]'); if (!a) return;
    e.preventDefault(); e.stopPropagation();
    var u = a.getAttribute("href").slice(7), q = u.indexOf("?"), to = decodeURIComponent(q < 0 ? u : u.slice(0, q)), p = new URLSearchParams(q < 0 ? "" : u.slice(q + 1));
    var url = "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(to) + (p.get("subject") ? "&su=" + encodeURIComponent(p.get("subject")) : "") + (p.get("body") ? "&body=" + encodeURIComponent(p.get("body")) : "");
    window.open(url, "_blank", "noopener");
  }, true);
})();
