import { addDaysToDateString } from "./brand-defaults";
import type {
  ActivityCategory,
  ActivityItem,
  BudgetTier,
  CurrencyCode,
  GenerateItineraryInput,
  ItineraryDay,
} from "./types";

interface DestinationPreset {
  keywords: string[];
  displayTitle: string;
  summary: string;
  basePerPersonInr: number;
  hotels: string[];
  days: Array<{
    title: string;
    overview: string;
    mealPlan: ItineraryDay["mealPlan"];
    activities: Array<{
      timeSlot: string;
      category: ActivityCategory;
      title: string;
      location: string;
      description: string;
    }>;
  }>;
}

const DESTINATION_PRESETS: DestinationPreset[] = [
  {
    keywords: ["darjeeling", "gangtok", "sikkim", "kalimpong", "pelling"],
    displayTitle: "Magical Darjeeling & Gangtok Himalayan Escape",
    summary:
      "Experience misty tea gardens, golden sunrises over Kanchenjunga, serene Himalayan monasteries, and colonial charm across Darjeeling and Gangtok.",
    basePerPersonInr: 24500,
    hotels: [
      "Mayfair Heritage / Udaan Himalayan Suites, Darjeeling",
      "The Elgin Nor-Khill / Ramada by Wyndham, Gangtok",
    ],
    days: [
      {
        title: "Arrival at NJP / Bagdogra & Scenic Drive to Darjeeling",
        overview:
          "Warm welcome upon arrival followed by a picturesque uphill drive through tea estates and pine-covered valleys.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "10:30 AM",
            category: "transfer",
            title: "Meet & Greet + Private Transfer to Darjeeling",
            location: "Bagdogra Airport / NJP Railway Station",
            description:
              "Private AC/hill-capable vehicle pickup with scenic stopover at Kurseong Valley viewpoint.",
          },
          {
            timeSlot: "02:30 PM",
            category: "hotel",
            title: "Hotel Check-in & Welcome Darjeeling Tea",
            location: "Darjeeling Mall Road Area",
            description:
              "Settle into your valley-facing room and refresh after the mountain ascent.",
          },
          {
            timeSlot: "05:30 PM",
            category: "leisure",
            title: "Evening Stroll at Chowrasta & Mall Road",
            location: "Chowrasta, Darjeeling",
            description:
              "Explore boutique craft shops, heritage bakeries, and cool mountain breeze.",
          },
        ],
      },
      {
        title: "Tiger Hill Sunrise & Classic Darjeeling Sightseeing",
        overview:
          "Witness first light over Mt. Kanchenjunga before visiting Darjeeling's iconic monasteries, zoo, and tea gardens.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "04:30 AM",
            category: "sightseeing",
            title: "Tiger Hill Sunrise & Batasia Loop",
            location: "Tiger Hill & Ghoom",
            description:
              "Early morning panorama of the Kanchenjunga range followed by Ghoom Monastery and War Memorial.",
          },
          {
            timeSlot: "10:00 AM",
            category: "sightseeing",
            title: "Himalayan Mountaineering Institute & Tea Estate",
            location: "Jawahar Parbat & Happy Valley",
            description:
              "Guided visit to Padmaja Naidu Zoological Park, HMI Museum, and tea tasting at Happy Valley.",
          },
          {
            timeSlot: "07:30 PM",
            category: "dining",
            title: "Authentic Himalayan Dinner",
            location: "Hotel / Glenary's",
            description: "Enjoy warm local delicacies and freshly brewed regional tea.",
          },
        ],
      },
      {
        title: "Transfer to Gangtok via Teesta River Valley",
        overview:
          "Drive alongside the emerald Teesta River into Sikkim's vibrant capital with an evening walk at MG Marg.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "09:30 AM",
            category: "transfer",
            title: "Scenic Drive from Darjeeling to Gangtok",
            location: "Peshok Viewpoint & Teesta Bridge",
            description:
              "Photo stop at Lovers Meet Viewpoint where the Rangeet meets the Teesta.",
          },
          {
            timeSlot: "02:30 PM",
            category: "hotel",
            title: "Check-in at Gangtok Hotel",
            location: "Gangtok",
            description: "Relax and unwind at your curated hillside property.",
          },
          {
            timeSlot: "06:00 PM",
            category: "leisure",
            title: "Promenade at MG Marg",
            location: "MG Marg, Gangtok",
            description: "Pedestrian-only boulevard lined with cafes, souvenirs, and mountain ambience.",
          },
        ],
      },
      {
        title: "Tsomgo Lake & Baba Mandir Excursion",
        overview:
          "High-altitude alpine lake expedition surrounded by snow-dusted ridges and prayer flags.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "08:00 AM",
            category: "sightseeing",
            title: "Excursion to Tsomgo (Changu) Lake",
            location: "East Sikkim (12,310 ft)",
            description:
              "Admire the glacial lake reflection, optional yak ride, and mountain vistas.",
          },
          {
            timeSlot: "12:00 PM",
            category: "sightseeing",
            title: "Visit Baba Harbhajan Singh Memorial",
            location: "Nathula Road, Sikkim",
            description: "Pay respects at the revered high-altitude shrine.",
          },
          {
            timeSlot: "05:30 PM",
            category: "leisure",
            title: "Return to Gangtok & Evening at Leisure",
            location: "Gangtok",
            description: "Warm dinner at the hotel and free evening for shopping.",
          },
        ],
      },
      {
        title: "Gangtok Monastery Tour & Departure",
        overview:
          "Morning blessings at Enchey Monastery or Ranka Monastery before your smooth transfer back to Bagdogra / NJP.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "08:30 AM",
            category: "sightseeing",
            title: "Enchey Monastery & Flower Exhibition Centre",
            location: "Gangtok",
            description: "Quick cultural tour before check-out.",
          },
          {
            timeSlot: "10:30 AM",
            category: "transfer",
            title: "Departure Transfer to Bagdogra / NJP",
            location: "Bagdogra Airport / NJP Station",
            description:
              "Comfortable drop-off in time for your onward flight or train with memories crafted by Al Goni Tours and Travels.",
          },
        ],
      },
    ],
  },
  {
    keywords: ["rajasthan", "jaipur", "udaipur", "jodhpur", "jaisalmer"],
    displayTitle: "Royal Rajasthan Heritage & Palaces Circuit",
    summary:
      "Immerse yourself in Rajputana grandeur across Jaipur's Pink City forts, Jodhpur's Blue City citadels, and Udaipur's romantic lakes.",
    basePerPersonInr: 32000,
    hotels: [
      "ITC Rajputana / Alsisar Haveli, Jaipur",
      "Indana Palace, Jodhpur",
      "Fateh Prakash / Trident, Udaipur",
    ],
    days: [
      {
        title: "Arrival in Jaipur & Evening Bazaar Walk",
        overview: "Royal welcome in the Pink City followed by evening visits to Birla Temple and local craft markets.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "11:00 AM",
            category: "transfer",
            title: "Airport / Station Pickup & Hotel Check-in",
            location: "Jaipur",
            description: "Chauffeur-driven private AC vehicle transfer to your heritage property.",
          },
          {
            timeSlot: "05:00 PM",
            category: "sightseeing",
            title: "Birla Mandir & Albert Hall Illumination",
            location: "Jaipur",
            description: "Marvel at white marble architecture and illuminated museum facades.",
          },
        ],
      },
      {
        title: "Amber Fort, City Palace & Hawa Mahal",
        overview: "Full-day architectural immersion through Jaipur's UNESCO monuments and royal observatories.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "08:30 AM",
            category: "sightseeing",
            title: "Amber Fort & Jal Mahal Photo Stop",
            location: "Amer, Jaipur",
            description: "Explore Sheesh Mahal and majestic courtyards overlooking Maota Lake.",
          },
          {
            timeSlot: "01:30 PM",
            category: "sightseeing",
            title: "City Palace, Jantar Mantar & Hawa Mahal",
            location: "Old City, Jaipur",
            description: "Discover royal museums, astronomical instruments, and the Palace of Winds.",
          },
          {
            timeSlot: "07:30 PM",
            category: "dining",
            title: "Rajasthani Cultural Dinner Experience",
            location: "Jaipur",
            description: "Traditional folk performances and authentic dal baati churma feast.",
          },
        ],
      },
      {
        title: "Jaipur to Jodhpur — The Blue City",
        overview: "Travel across the Aravalli plains to Jodhpur and stroll beneath the mighty Mehrangarh Fort.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:00 AM",
            category: "transfer",
            title: "Private Highway Transfer to Jodhpur",
            location: "Jaipur to Jodhpur",
            description: "Comfortable highway journey with refreshment breaks en route.",
          },
          {
            timeSlot: "04:30 PM",
            category: "leisure",
            title: "Clock Tower Market & Stepwell Walk",
            location: "Sardar Market & Toorji Ka Jhalra",
            description: "Explore spice stalls, handicrafts, and historic stepwells.",
          },
        ],
      },
      {
        title: "Mehrangarh Fort & Drive to Udaipur",
        overview: "Tour one of India's finest hilltop forts before proceeding to the City of Lakes via Ranakpur.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:00 AM",
            category: "sightseeing",
            title: "Mehrangarh Fort & Jaswant Thada",
            location: "Jodhpur",
            description: "Panoramic Blue City views and exquisite royal cenotaphs.",
          },
          {
            timeSlot: "01:00 PM",
            category: "transfer",
            title: "Drive to Udaipur via Ranakpur Jain Temples",
            location: "Ranakpur & Udaipur",
            description: "Stop to admire 1,444 intricately carved marble pillars.",
          },
        ],
      },
      {
        title: "Udaipur City Palace & Lake Pichola Sunset",
        overview: "A serene day exploring palaces, gardens, and a golden-hour boat cruise on Lake Pichola.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:30 AM",
            category: "sightseeing",
            title: "City Palace, Jagdish Temple & Saheliyon Ki Bari",
            location: "Udaipur",
            description: "Tour Rajasthan's largest palace complex and lush royal gardens.",
          },
          {
            timeSlot: "04:30 PM",
            category: "leisure",
            title: "Sunset Boat Ride on Lake Pichola",
            location: "Lake Pichola, Udaipur",
            description: "Cruise past Jag Mandir and Lake Palace at golden hour.",
          },
        ],
      },
      {
        title: "Morning Leisure & Departure from Udaipur",
        overview: "Relaxed breakfast overlooking the Aravallis before transfer to airport or railway station.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "10:30 AM",
            category: "transfer",
            title: "Departure Transfer to Udaipur Airport / Station",
            location: "Udaipur",
            description: "Seamless drop-off for your return journey.",
          },
        ],
      },
    ],
  },
  {
    keywords: ["kashmir", "srinagar", "gulmarg", "pahalgam", "sonmarg"],
    displayTitle: "Paradise on Earth: Kashmir Valley Retreat",
    summary:
      "Glide across Dal Lake on a shikara, ride the Gulmarg Gondola above snow-clad peaks, and unwind beside Pahalgam's alpine rivers.",
    basePerPersonInr: 28500,
    hotels: [
      "Deluxe Houseboat on Dal Lake / Vivanta Dal View, Srinagar",
      "Pine Spring Resort, Pahalgam",
      "Khyber / Vintage Resort, Gulmarg",
    ],
    days: [
      {
        title: "Arrival in Srinagar & Dal Lake Shikara Ride",
        overview: "Touch down in Srinagar, check into your houseboat/hotel, and enjoy a tranquil sunset shikara cruise.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "12:00 PM",
            category: "transfer",
            title: "Srinagar Airport Pickup & Houseboat Check-in",
            location: "Dal Lake, Srinagar",
            description: "Warm Kahwa welcome on arrival.",
          },
          {
            timeSlot: "04:30 PM",
            category: "leisure",
            title: "Sunset Shikara Cruise on Dal Lake",
            location: "Dal Lake & Char Chinar",
            description: "Gliding past floating gardens and traditional wooden houseboats.",
          },
        ],
      },
      {
        title: "Srinagar Mughal Gardens & Old City Heritage",
        overview: "Visit Nishat Bagh, Shalimar Bagh, Chashme Shahi, and Shankaracharya Temple.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "09:30 AM",
            category: "sightseeing",
            title: "Shankaracharya Hill & Mughal Gardens Tour",
            location: "Srinagar",
            description: "Terraced Persian gardens overlooking Zabarwan mountains and Dal Lake.",
          },
          {
            timeSlot: "04:00 PM",
            category: "leisure",
            title: "Pashmina & Saffron Heritage Shopping",
            location: "Lal Chowk / Residency Road",
            description: "Curated local handicraft and dry fruit exploration.",
          },
        ],
      },
      {
        title: "Day Excursion to Gulmarg Meadows",
        overview: "Ascend into Gulmarg's alpine meadows with optional Gondola cable car rides to Phase I & II.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "08:30 AM",
            category: "sightseeing",
            title: "Gulmarg Gondola & Apharwat Views",
            location: "Gulmarg",
            description: "Scenic mountain drive and cable car ride over pine forests and snow ridges.",
          },
        ],
      },
      {
        title: "Pahalgam Valley & Lidder River Drive",
        overview: "Journey through Pampore saffron fields to the scenic valley of Pahalgam.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "09:00 AM",
            category: "transfer",
            title: "Drive to Pahalgam via Awantipora Ruins",
            location: "Pampore & Pahalgam",
            description: "Scenic riverside relaxation and optional local cab to Betaab & Aru Valleys.",
          },
        ],
      },
      {
        title: "Return to Srinagar Airport for Departure",
        overview: "Morning mountain breakfast and timely drop-off at Srinagar Airport.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:30 AM",
            category: "transfer",
            title: "Transfer to Srinagar Airport",
            location: "Srinagar Airport",
            description: "Hassle-free departure assistance.",
          },
        ],
      },
    ],
  },
  {
    keywords: ["kerala", "munnar", "alleppey", "kochi", "thekkady"],
    displayTitle: "God's Own Country: Munnar, Thekkady & Alleppey",
    summary:
      "Breathe in emerald tea plantations in Munnar, spot wildlife in Thekkady, and drift along tranquil Kerala backwaters in a private houseboat.",
    basePerPersonInr: 26000,
    hotels: [
      "Fragrant Nature / Tea County, Munnar",
      "Spice Village / Cardamom County, Thekkady",
      "Private Premium Houseboat, Alleppey",
    ],
    days: [
      {
        title: "Arrival in Kochi & Drive to Munnar Hills",
        overview: "Scenic drive past Cheeyappara and Valara waterfalls into misty Munnar tea country.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "10:00 AM",
            category: "transfer",
            title: "Kochi Airport Pickup & Mountain Transfer",
            location: "Kochi to Munnar",
            description: "Waterfall photo stops and spice garden visit along the ascent.",
          },
        ],
      },
      {
        title: "Munnar Tea Museum, Mattupetty & Echo Point",
        overview: "Full day exploring Eravikulam National Park views, lakes, and sprawling estates.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:00 AM",
            category: "sightseeing",
            title: "Eravikulam Park, Tea Museum & Mattupetty Dam",
            location: "Munnar",
            description: "Guided sightseeing across Munnar's iconic hill viewpoints.",
          },
        ],
      },
      {
        title: "Thekkady Spice Plantations & Periyar Lake",
        overview: "Travel south to Periyar Wildlife Sanctuary and experience a traditional Kathakali evening.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:00 AM",
            category: "transfer",
            title: "Transfer to Thekkady & Spice Walk",
            location: "Thekkady",
            description: "Walk through cardamom, pepper, and cinnamon estates.",
          },
          {
            timeSlot: "03:30 PM",
            category: "sightseeing",
            title: "Periyar Lake Boat Safari & Kathakali Show",
            location: "Periyar Sanctuary",
            description: "Spot lakeside wildlife followed by classical Kerala performing arts.",
          },
        ],
      },
      {
        title: "Alleppey Backwaters Private Houseboat Cruise",
        overview: "Board your private Kettuvallam houseboat with freshly cooked Kerala meals onboard.",
        mealPlan: "AP",
        activities: [
          {
            timeSlot: "12:00 PM",
            category: "hotel",
            title: "Houseboat Check-in & Backwater Cruise",
            location: "Alleppey Backwaters",
            description: "Sail through palm-fringed canals, paddy fields, and serene lagoons.",
          },
        ],
      },
      {
        title: "Fort Kochi Heritage & Departure",
        overview: "Disembark after breakfast, browse Chinese Fishing Nets at Fort Kochi, and transfer to the airport.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "10:30 AM",
            category: "transfer",
            title: "Fort Kochi Brief Tour & Airport Drop",
            location: "Kochi",
            description: "Timely transfer for your onward flight.",
          },
        ],
      },
    ],
  },
  {
    keywords: ["dubai", "uae", "abu dhabi"],
    displayTitle: "Dazzling Dubai & Abu Dhabi Luxury Experience",
    summary:
      "Soar to the top of Burj Khalifa, enjoy a golden desert safari BBQ, cruise Dubai Marina, and marvel at Abu Dhabi's Grand Mosque.",
    basePerPersonInr: 62000,
    hotels: [
      "4-Star Downtown / Al Barsha Hotel, Dubai",
    ],
    days: [
      {
        title: "Arrival in Dubai & Marina Dhow Cruise",
        overview: "VIP arrival transfer and an illuminated evening dinner cruise through Dubai Marina.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "02:00 PM",
            category: "transfer",
            title: "DXB Airport Welcome & Hotel Check-in",
            location: "Dubai",
            description: "Private transfer to your hotel with check-in assistance.",
          },
          {
            timeSlot: "07:30 PM",
            category: "dining",
            title: "Dubai Marina Dhow Cruise with Dinner",
            location: "Dubai Marina",
            description: "2-hour skyline cruise with international buffet and live entertainment.",
          },
        ],
      },
      {
        title: "Dubai City Tour & Burj Khalifa At The Top",
        overview: "Blend old souks and modern icons before watching the Dubai Fountain show from Burj Khalifa.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:30 AM",
            category: "sightseeing",
            title: "Half-Day Guided Dubai City Tour",
            location: "Jumeirah, Palm Crescent & Al Fahidi",
            description: "Photo stops at Burj Al Arab, Atlantis The Palm, and Dubai Frame.",
          },
          {
            timeSlot: "05:30 PM",
            category: "sightseeing",
            title: "Dubai Mall & Burj Khalifa 124th/125th Floor",
            location: "Downtown Dubai",
            description: "Sunset views over the skyline followed by the Dubai Fountain show.",
          },
        ],
      },
      {
        title: "Red Dunes Desert Safari & BBQ Dinner",
        overview: "Morning leisure followed by thrilling 4x4 dune bashing and Bedouin camp hospitality.",
        mealPlan: "MAP",
        activities: [
          {
            timeSlot: "03:00 PM",
            category: "sightseeing",
            title: "4x4 Desert Safari, Camel Ride & Live Camp Shows",
            location: "Lahbab Red Dunes",
            description: "Dune bashing, sunset photography, Tanoura & fire show with BBQ dinner.",
          },
        ],
      },
      {
        title: "Abu Dhabi Grand Mosque & Yas Island",
        overview: "Full-day capital excursion visiting Sheikh Zayed Grand Mosque and Ferrari World photo stop.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "09:00 AM",
            category: "sightseeing",
            title: "Sheikh Zayed Grand Mosque & Corniche",
            location: "Abu Dhabi",
            description: "Guided tour of the iconic white marble mosque and Emirates Palace drive-by.",
          },
        ],
      },
      {
        title: "Museum of the Future Photo Stop & Departure",
        overview: "Final souvenir shopping before private transfer to Dubai International Airport.",
        mealPlan: "CP",
        activities: [
          {
            timeSlot: "11:00 AM",
            category: "transfer",
            title: "Private Transfer to DXB Airport",
            location: "Dubai International Airport",
            description: "Smooth airport drop-off 3 hours prior to flight departure.",
          },
        ],
      },
    ],
  },
];

function multiplierForBudget(tier: BudgetTier): number {
  switch (tier) {
    case "Budget":
      return 0.78;
    case "Standard":
      return 1;
    case "Premium":
      return 1.38;
    case "Luxury":
      return 1.95;
  }
}

function currencyFactor(currency: CurrencyCode): number {
  switch (currency) {
    case "INR":
      return 1;
    case "USD":
      return 1 / 84;
    case "EUR":
      return 1 / 91;
    case "AED":
      return 1 / 22.8;
  }
}

function roundPrice(value: number, currency: CurrencyCode): number {
  if (currency === "INR") return Math.round(value / 100) * 100;
  return Math.round(value / 10) * 10;
}

export function buildTemplateItinerary(input: GenerateItineraryInput): {
  title: string;
  summary: string;
  pricePerPerson: number;
  packagePrice: number;
  days: ItineraryDay[];
} {
  const destLower = input.destination.toLowerCase();
  const matched = DESTINATION_PRESETS.find((preset) =>
    preset.keywords.some((kw) => destLower.includes(kw))
  );

  const daysCount = Math.max(1, Math.min(21, Math.round(input.durationDays || 4)));
  const pax = Math.max(1, Math.round(input.travelerCount || 2));
  const baseInrPerDay = matched ? matched.basePerPersonInr / matched.days.length : 5500;
  const perPersonInr = baseInrPerDay * daysCount * multiplierForBudget(input.budgetTier);
  const pricePerPerson = roundPrice(perPersonInr * currencyFactor(input.currency), input.currency);
  const packagePrice = pricePerPerson * pax;

  const destinationLabel = input.destination.trim() || "Custom Getaway";
  const title =
    input.title?.trim() ||
    (matched
      ? `${daysCount}-Day ${matched.displayTitle}`
      : `${daysCount}-Day ${destinationLabel} ${input.travelStyle} Getaway`);

  const summary = matched
    ? `${matched.summary} Customized for a ${input.pace.toLowerCase()}-paced ${input.travelStyle.toLowerCase()} trip${
        input.interests ? ` highlighting ${input.interests}` : ""
      }.`
    : `A thoughtfully curated ${daysCount}-day ${input.travelStyle.toLowerCase()} itinerary in ${destinationLabel} designed at a ${input.pace.toLowerCase()} pace${
        input.interests ? `, tailored around ${input.interests}` : ""
      } with seamless transfers and handpicked stays.`;

  const days: ItineraryDay[] = [];

  for (let i = 0; i < daysCount; i += 1) {
    const dayNumber = i + 1;
    const date = addDaysToDateString(input.startDate, i);
    const isFirst = dayNumber === 1;
    const isLast = dayNumber === daysCount && daysCount > 1;

    if (matched) {
      let templateDay = matched.days[i];
      if (isLast) {
        templateDay = matched.days[matched.days.length - 1];
      } else if (!templateDay) {
        const middlePool = matched.days.slice(1, Math.max(2, matched.days.length - 1));
        templateDay = middlePool[(i - 1) % middlePool.length];
      }

      const hotelName = isLast
        ? "Check-out / Onward Journey"
        : matched.hotels[Math.min(Math.floor(i / 2), matched.hotels.length - 1)];

      const activities: ActivityItem[] = templateDay.activities.map((act) => ({
        id: crypto.randomUUID(),
        timeSlot: act.timeSlot,
        category: act.category,
        title: act.title,
        location: act.location,
        description: act.description,
        notes: "",
      }));

      days.push({
        id: crypto.randomUUID(),
        dayNumber,
        date,
        title:
          i >= matched.days.length - 1 && !isLast
            ? `${destinationLabel} Exploration — Day ${dayNumber}`
            : templateDay.title,
        overview: templateDay.overview,
        hotelName,
        mealPlan: templateDay.mealPlan,
        activities,
      });
      continue;
    }

    // Generic destination builder for any destination worldwide
    const hotelName = isLast
      ? "Check-out / Onward Journey"
      : `${input.budgetTier === "Luxury" ? "5-Star" : input.budgetTier === "Premium" ? "4-Star" : "Handpicked"} Hotel in ${destinationLabel}`;

    const activities: ActivityItem[] = isFirst
      ? [
          {
            id: crypto.randomUUID(),
            timeSlot: "11:00 AM",
            category: "transfer",
            title: `Arrival & Private Transfer in ${destinationLabel}`,
            location: `${destinationLabel} Airport / Station`,
            description: "Warm welcome by our representative and transfer to your hotel.",
            notes: "",
          },
          {
            id: crypto.randomUUID(),
            timeSlot: "02:30 PM",
            category: "hotel",
            title: "Hotel Check-in & Refreshment",
            location: destinationLabel,
            description: "Check into your room and relax after arrival.",
            notes: "",
          },
          {
            id: crypto.randomUUID(),
            timeSlot: "05:30 PM",
            category: "leisure",
            title: `Evening Orientation Walk in ${destinationLabel}`,
            location: `${destinationLabel} Center`,
            description: "Gentle stroll through local markets, cafes, and sunset viewpoints.",
            notes: "",
          },
        ]
      : isLast
        ? [
            {
              id: crypto.randomUUID(),
              timeSlot: "09:00 AM",
              category: "dining",
              title: "Breakfast & Leisurely Morning",
              location: destinationLabel,
              description: "Final souvenir shopping or relaxed morning at the hotel.",
              notes: "",
            },
            {
              id: crypto.randomUUID(),
              timeSlot: "11:30 AM",
              category: "transfer",
              title: `Departure Transfer from ${destinationLabel}`,
              location: `${destinationLabel} Airport / Station`,
              description: "Private transfer for your onward journey with warm wishes from Al Goni Tours and Travels.",
              notes: "",
            },
          ]
        : [
            {
              id: crypto.randomUUID(),
              timeSlot: "09:30 AM",
              category: "sightseeing",
              title: `${destinationLabel} Signature Highlights (Part ${dayNumber - 1})`,
              location: destinationLabel,
              description:
                input.interests
                  ? `Guided sightseeing curated around ${input.interests}.`
                  : `Explore the top cultural landmarks, scenic viewpoints, and local heritage of ${destinationLabel}.`,
              notes: "",
            },
            {
              id: crypto.randomUUID(),
              timeSlot: "01:30 PM",
              category: "dining",
              title: "Regional Culinary Stop",
              location: destinationLabel,
              description: "Recommended lunch stop featuring local specialties.",
              notes: "",
            },
            ...(input.pace === "Relaxed"
              ? []
              : [
                  {
                    id: crypto.randomUUID(),
                    timeSlot: "04:00 PM",
                    category: "leisure" as ActivityCategory,
                    title: "Afternoon Cultural & Sunset Experience",
                    location: destinationLabel,
                    description: "Curated afternoon excursion and golden-hour relaxation.",
                    notes: "",
                  },
                ]),
          ];

    days.push({
      id: crypto.randomUUID(),
      dayNumber,
      date,
      title: isFirst
        ? `Arrival in ${destinationLabel} & Evening Leisure`
        : isLast
          ? `Departure from ${destinationLabel}`
          : `${destinationLabel} Discovery — Day ${dayNumber}`,
      overview: isFirst
        ? `Touch down in ${destinationLabel}, settle into your accommodation, and ease into the destination.`
        : isLast
          ? `Enjoy a relaxed morning before your private departure transfer.`
          : `Full day discovering the essence of ${destinationLabel} at a ${input.pace.toLowerCase()} pace.`,
      hotelName,
      mealPlan: isLast ? "CP" : "MAP",
      activities,
    });
  }

  return {
    title,
    summary,
    pricePerPerson,
    packagePrice,
    days,
  };
}

