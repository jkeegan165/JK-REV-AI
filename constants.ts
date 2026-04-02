
import { Customer, InventoryItem, Campaign } from './types';

const firstNames = ['John', 'Sarah', 'Mike', 'Emily', 'Robert', 'Jessica', 'David', 'Ashley', 'James', 'Linda', 'William', 'Karen', 'Charles', 'Lisa', 'Thomas', 'Nancy', 'Christopher', 'Donna', 'Daniel', 'Margaret'];
const lastNames = ['Shelby', 'Miller', 'Vette', 'Ford', 'Chevrolet', 'Dodge', 'Plymouth', 'Pontiac', 'Oldsmobile', 'Buick', 'Mopar', 'Hemi', 'Torque', 'Speed', 'Gear', 'Piston', 'Crank', 'Valves', 'Chrome', 'Lead'];
const interestPool = ['High Performance Vehicle', 'Cobra', 'Ford Performance', 'Muscle Car', 'Resto-mod', 'Car Shows', 'Vintage Hot Rod', 'Drag Racing', 'Circuit Racing', 'Swap Meets', 'Matching Numbers', 'Supercharged', 'Turbo', 'Barn Find', 'Original Paint', 'Custom Interior'];
const behaviorPool = ['Viewed vehicle #1', 'Attended Goodwood Revival', 'Searched for performance cams', 'Browsed Muscle Car #15', 'Attended SEMAShow', 'Looking for vintage trim', 'Signed up for swap meet', 'Viewed Hot Rod #7', 'Checked race schedules', 'Price alert set for GTO', 'Compared 1969 vs 1970 models', 'Downloaded spec sheet'];
const segments: Array<'Collector' | 'Racer' | 'Restorer' | 'Casual'> = ['Collector', 'Racer', 'Restorer', 'Casual'];

export const MOCK_CUSTOMERS: Customer[] = Array.from({ length: 1000 }, (_, i) => {
  const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
  const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
  const segment = segments[Math.floor(Math.random() * segments.length)];
  const numInterests = 2 + Math.floor(Math.random() * 4);
  const interests = Array.from({ length: numInterests }, () => interestPool[Math.floor(Math.random() * interestPool.length)]);
  const behaviors = Array.from({ length: 3 }, () => behaviorPool[Math.floor(Math.random() * behaviorPool.length)]);

  return {
    id: (i + 1).toString(),
    name: `${firstName} ${lastName}`,
    email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
    interests: [...new Set(interests)],
    lastPurchase: `${2022 + Math.floor(Math.random() * 3)}-${String(1 + Math.floor(Math.random() * 12)).padStart(2, '0')}-${String(1 + Math.floor(Math.random() * 28)).padStart(2, '0')}`,
    totalSpent: Math.floor(Math.random() * 250000),
    segment,
    behavior: [...new Set(behaviors)]
  };
});

/**
 * Centrally managed helper to generate deterministic Unsplash URLs for inventory items.
 * Uses a cinematic studio query to match the AI Creative Suite's aesthetic.
 */
export const getInventoryImage = (label: string, id: string, year: number, width = 1200) => {
  const seed = id.split('-')[1] || id;
  // Using a highly specific cinematic query to match the "AI look"
  const query = `${year} ${label} car cinematic studio lighting professional photography`.toLowerCase().replace(/\s+/g, ',');
  return `https://images.unsplash.com/featured/${width}x${width}?${query}&sig=${seed}`;
};

/**
 * Generates a consistent AI prompt for a vehicle to match the Creative Suite style.
 */
export const getVehicleAiPrompt = (item: InventoryItem) => {
  return `A professional cinematic marketing photo for a vintage car dealership showing a ${item.year} ${item.label}. ${item.specs} Studio lighting, 4k, realistic, highly detailed chrome and paint.`;
};

const rawInventoryData = [
  { f: "v-1.png", l: "Shelby Cobra 427" },
  { f: "v-2.png", l: "Ford GT40 Gulf" },
  { f: "v-3.png", l: "Mustang Fastback" },
  { f: "v-4.png", l: "Corvette Stingray" },
  { f: "v-5.png", l: "Le Mans Ferrari" },
  { f: "v-6.png", l: "Dodge Charger RT" },
  { f: "v-7.png", l: "T-Bucket Hot Rod" },
  { f: "v-8.png", l: "Pontiac GTO Judge" },
  { f: "v-9.png", l: "Jaguar E-Type" },
  { f: "v-10.png", l: "32 Ford Deuce Coupe" },
  { f: "v-11.png", l: "Highboy Roadster" },
  { f: "v-12.png", l: "Porsche 911 Carrera" },
  { f: "v-13.png", l: "Ferrari Testarossa" },
  { f: "v-14.png", l: "Lamborghini Countach" },
  { f: "v-15.png", l: "Plymouth Cuda Hemi" },
  { f: "v-16.png", l: "Chevrolet Camaro SS" },
  { f: "v-17.png", l: "Pontiac Firebird" },
  { f: "v-18.png", l: "Flathead Ford Coupe" },
  { f: "v-19.png", l: "Willys Gasser" },
  { f: "v-20.png", l: "Mercury Lead Sled" },
  { f: "v-21.png", l: "Ford Model A" },
  { f: "v-22.png", l: "Classic Pickup" },
  { f: "v-23.png", l: "Chevelle SS 454" },
  { f: "v-24.png", l: "Chevy Nova SS" },
  { f: "v-25.png", l: "Ford Torino GT" },
  { f: "v-26.png", l: "DeTomaso Pantera" },
  { f: "v-27.png", l: "Belly Tank Racer" },
  { f: "v-28.png", l: "Jaguar XK120" },
  { f: "v-29.png", l: "Aston Martin DB5" },
  { f: "v-30.png", l: "Rat Rod Truck" },
  { f: "v-31.png", l: "Alpine A110" },
  { f: "v-32.png", l: "Speedster Roadster" },
  { f: "v-33.png", l: "Lamborghini Miura" },
  { f: "v-34.png", l: "Front Engine Dragster" },
  { f: "v-35.png", l: "Traditional 32 Highboy" },
  { f: "v-36.png", l: "Lancia Stratos" },
  { f: "v-37.png", l: "Plymouth Barracuda" },
  { f: "v-38.png", l: "Dodge Daytona Aero" },
  { f: "v-39.png", l: "Salt Flats Lakester" },
  { f: "v-40.png", l: "Plymouth Road Runner" },
  { f: "v-41.png", l: "Ford Highboy Coupe" },
  { f: "v-42.png", l: "Oldsmobile 442" },
  { f: "v-43.png", l: "Lowboy Custom" },
  { f: "v-44.png", l: "Mustang Boss 429" },
  { f: "v-45.png", l: "Traditional 5 Window" },
  { f: "v-46.png", l: "Ford Woodie Wagon" },
  { f: "v-47.png", l: "Buick Grand National" },
  { f: "v-48.png", l: "Dodge Super Bee" },
  { f: "v-49.png", l: "AMC AMX" },
  { f: "v-50.png", l: "Vintage Dragster" },
];

export const MOCK_INVENTORY: InventoryItem[] = rawInventoryData.map((item, index) => {
  return {
    id: `v-${index + 1}`,
    filename: item.f, // Ensure filename matches v-1.png etc.
    label: item.l, // Specific vehicle name
    year: 1950 + Math.floor(Math.random() * 31),
    price: 25000 + Math.floor(Math.random() * 150000),
    specs: `${item.l} with matching numbers, performance optimized heritage build.`
  };
});

export const MOCK_CAMPAIGNS: Campaign[] = [
  { id: 'c1', name: 'Summer Hotrod Festival', status: 'Active', engagement: 4.2, reach: 12500, conversions: 124 },
  { id: 'c2', name: 'Classic Muscle Giveaway', status: 'Scheduled', engagement: 0, reach: 0, conversions: 0 },
  { id: 'c3', name: 'Barn Find Alert Series', status: 'Draft', engagement: 1.2, reach: 500, conversions: 5 }
];
