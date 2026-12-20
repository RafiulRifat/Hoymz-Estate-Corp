const entries = [
  [
    "Lakeview Residence",
    "Gulshan",
    "Dhaka",
    "Bangladesh",
    23.79,
    90.418,
    "Asia/Dhaka",
    "Apartment",
    "buy",
    178000,
    3,
    3,
    1840,
    [6, 9, 11],
    "A sunlit corner apartment with an open living room, a balcony and space for a home office near Gulshan Lake.",
  ],
  [
    "Azure Palm Villa",
    "Palm Jumeirah",
    "Dubai",
    "United Arab Emirates",
    25.11,
    55.139,
    "Asia/Dubai",
    "Villa",
    "buy",
    1450000,
    5,
    5,
    4620,
    [0, 4, 2],
    "Three levels of glass, stone and warm timber surround a private pool. A shaded terrace connects the kitchen to the garden.",
  ],
  [
    "The Pines",
    "West Vancouver",
    "Vancouver",
    "Canada",
    49.34,
    -123.19,
    "America/Vancouver",
    "House",
    "rent",
    4200,
    4,
    3,
    2870,
    [21, 13, 20],
    "A timber home with sheltered decks and a vaulted living space. The upper floor looks out over mature trees.",
  ],
  [
    "Oak House",
    "West Lake Hills",
    "Austin",
    "United States",
    30.3,
    -97.8,
    "America/Chicago",
    "House",
    "buy",
    875000,
    4,
    3,
    3180,
    [3, 26, 10],
    "Floor-to-ceiling glass opens onto a sheltered lawn. The split-level plan separates the main bedroom from the family spaces.",
  ],
  [
    "Casa Blanca",
    "Nueva Andalucía",
    "Marbella",
    "Spain",
    36.5,
    -4.98,
    "Europe/Madrid",
    "Villa",
    "rent",
    5600,
    4,
    4,
    3320,
    [1, 7, 2],
    "A south-facing pool, broad terrace and open-plan rooms designed around long summer evenings.",
  ],
  [
    "Midori Loft",
    "Meguro",
    "Tokyo",
    "Japan",
    35.64,
    139.7,
    "Asia/Tokyo",
    "Apartment",
    "rent",
    1850,
    1,
    1,
    710,
    [12, 25, 11],
    "A compact apartment with a sunny reading corner and plenty of built-in storage, close to the river.",
  ],
  [
    "Courtyard House",
    "Bashundhara",
    "Dhaka",
    "Bangladesh",
    23.82,
    90.441,
    "Asia/Dhaka",
    "House",
    "buy",
    295000,
    4,
    4,
    2810,
    [14, 26, 6],
    "A shaded courtyard links the living spaces. Upstairs, four bedrooms and a study surround a quiet landing.",
  ],
  [
    "Brooklyn Heights Flat",
    "Brooklyn",
    "New York",
    "United States",
    40.694,
    -73.995,
    "America/New_York",
    "Apartment",
    "rent",
    3400,
    2,
    2,
    980,
    [9, 25, 20],
    "Large windows, a private terrace and a separate guest bedroom give this city apartment room to breathe.",
  ],
  [
    "Cedar Row",
    "Richmond",
    "London",
    "United Kingdom",
    51.46,
    -0.303,
    "Europe/London",
    "Townhouse",
    "buy",
    790000,
    3,
    2,
    1590,
    [17, 13, 11],
    "A quiet residential street, a small back garden and a light-filled kitchen make this an inviting family home.",
  ],
  [
    "Palmera",
    "Coral Gables",
    "Miami",
    "United States",
    25.72,
    -80.27,
    "America/New_York",
    "Villa",
    "rent",
    4800,
    4,
    4,
    3080,
    [19, 2, 4],
    "A landscaped courtyard with palms, a long swimming pool and a terrace for dining outside.",
  ],
  [
    "Garden Pavilion",
    "DHA",
    "Karachi",
    "Pakistan",
    24.8,
    67.06,
    "Asia/Karachi",
    "House",
    "buy",
    265000,
    4,
    3,
    2670,
    [8, 4, 6],
    "A private lawn sits beside an open reception area and a generous family kitchen with courtyard views.",
  ],
  [
    "Skyline Apartment",
    "Bandra",
    "Mumbai",
    "India",
    19.06,
    72.83,
    "Asia/Kolkata",
    "Apartment",
    "rent",
    1950,
    2,
    2,
    1020,
    [13, 25, 20],
    "An airy apartment with an open kitchen and two separate bedrooms in a walkable neighborhood.",
  ],
  [
    "Parkside Studio",
    "Banani",
    "Dhaka",
    "Bangladesh",
    23.793,
    90.404,
    "Asia/Dhaka",
    "Apartment",
    "rent",
    425,
    0,
    1,
    570,
    [25, 11, 12],
    "A single open space with a breakfast bar, built-in wardrobes and a compact kitchen near Banani Lake.",
  ],
  [
    "The Canopy",
    "Toorak",
    "Melbourne",
    "Australia",
    -37.84,
    145.01,
    "Australia/Melbourne",
    "House",
    "buy",
    935000,
    4,
    3,
    2610,
    [27, 18, 4],
    "A modern family home under a canopy of established trees. The upper level includes a study and three bedrooms.",
  ],
  [
    "Hillside Retreat",
    "Cascais",
    "Lisbon",
    "Portugal",
    38.7,
    -9.42,
    "Europe/Lisbon",
    "Villa",
    "buy",
    1100000,
    5,
    4,
    3810,
    [7, 2, 20],
    "A coastal villa with a private pool and a broad patio for outdoor meals, just outside the city.",
  ],
  [
    "Al Barsha Townhouse",
    "Al Barsha",
    "Dubai",
    "United Arab Emirates",
    25.113,
    55.201,
    "Asia/Dubai",
    "Townhouse",
    "rent",
    2700,
    3,
    3,
    1940,
    [23, 11, 13],
    "Tall windows, a double-height entrance and a shaded garden frame a spacious three-bedroom townhouse.",
  ],
];
export const samples = entries.map(
  (
    [
      title,
      address,
      city,
      country,
      lat,
      lng,
      zone,
      kind,
      deal,
      price,
      beds,
      baths,
      area,
      photos,
      description,
    ],
    i,
  ) => ({
    id: "sample-" + (i + 1),
    sample: true,
    active: true,
    title,
    address,
    city,
    country,
    lat,
    lng,
    zone,
    kind,
    deal,
    price,
    beds,
    baths,
    area,
    parking: area > 2000 ? 2 : beds ? 1 : 0,
    images: photos.map((n) => "/homes/" + n + ".webp"),
    description,
  }),
);
export const slides = [samples[3], samples[4], samples[2]];
export const kinds = ["Apartment", "House", "Townhouse", "Villa"];
export const hours = ["09:00", "11:00", "14:00", "16:00", "18:00"];
export const money = (n) => "$" + Number(n).toLocaleString("en-US");
export const price = (h) => money(h.price) + (h.deal === "rent" ? " / mo" : "");
const normalize = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
export function matches(homes, params) {
  const {
    q = "",
    kind,
    deal,
    min,
    max,
    beds,
    baths,
    sort,
  } = Object.fromEntries(params);
  const queries = normalize(q.trim())
    .split(/[\s,]+/)
    .filter(Boolean);
  const found = homes.filter((h) => {
    const text = normalize(
      [
        h.title,
        h.city,
        h.country,
        h.address,
        h.kind,
        h.country === "United Arab Emirates"
          ? "UAE"
          : h.country === "United States"
            ? "USA"
            : h.country === "United Kingdom"
              ? "UK"
              : "",
      ].join(" "),
    );
    return (
      queries.every((t) => text.includes(t)) &&
      (!kind || h.kind === kind) &&
      (!deal || h.deal === deal) &&
      (!min || h.price >= Number(min)) &&
      (!max || h.price <= Number(max)) &&
      (!beds || h.beds >= Number(beds)) &&
      (!baths || h.baths >= Number(baths))
    );
  });
  if (sort === "low") found.sort((a, b) => a.price - b.price);
  if (sort === "high") found.sort((a, b) => b.price - a.price);
  if (sort === "area") found.sort((a, b) => b.area - a.area);
  return found;
}
export function query(data) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(data))
    if (v !== "" && v != null) p.set(k, v);
  return "?" + p.toString();
}
export function localDate(zone, offset = 0) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const val = (k) => Number(parts.find((x) => x.type === k).value);
  return new Date(Date.UTC(val("year"), val("month") - 1, val("day") + offset))
    .toISOString()
    .slice(0, 10);
}
export function startTime(zone, date, time) {
  const wall = Date.parse(date + "T" + time + ":00Z");
  let ts = wall;
  for (let i = 0; i < 2; i++) {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", {
        timeZone: zone,
        hourCycle: "h23",
        hour: "2-digit",
        minute: "2-digit",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })
        .formatToParts(ts)
        .map((x) => [x.type, x.value]),
    );
    ts +=
      wall -
      Date.parse(
        parts.year +
          "-" +
          parts.month +
          "-" +
          parts.day +
          "T" +
          parts.hour +
          ":" +
          parts.minute +
          ":00Z",
      );
  }
  return new Date(ts);
}
