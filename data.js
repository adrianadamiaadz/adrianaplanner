(function () {
  const CURRENCIES = {
    USD: { code: 'USD', symbol: '$', rate: 1, label: 'USD ($)' },
    EUR: { code: 'EUR', symbol: '€', rate: 0.92, label: 'EUR (€)' },
    GBP: { code: 'GBP', symbol: '£', rate: 0.79, label: 'GBP (£)' },
    JPY: { code: 'JPY', symbol: '¥', rate: 152, label: 'JPY (¥)' },
    SGD: { code: 'SGD', symbol: 'S$', rate: 1.34, label: 'SGD (S$)' },
    AUD: { code: 'AUD', symbol: 'A$', rate: 1.52, label: 'AUD (A$)' }
  };

  const CATEGORIES = {
    flights: { id: 'flights', label: 'Flights', color: '#3a5d8c', icon: 'plane', badge: 'badge-info' },
    lodging: { id: 'lodging', label: 'Lodging', color: '#7a528a', icon: 'hotel', badge: 'badge-accent' },
    food: { id: 'food', label: 'Food & Dining', color: '#c96a4b', icon: 'utensils', badge: 'badge-warm' },
    transport: { id: 'transport', label: 'Local Transit', color: '#1b5e5a', icon: 'train', badge: 'badge-accent' },
    activities: { id: 'activities', label: 'Activities', color: '#2c7a5f', icon: 'camera', badge: 'badge-success' },
    shopping: { id: 'shopping', label: 'Shopping', color: '#b07318', icon: 'bag', badge: 'badge-warning' },
    other: { id: 'other', label: 'Other', color: '#6e6a63', icon: 'tag', badge: 'badge-muted' }
  };

  const BOOKING_TYPES = {
    flight: { id: 'flight', label: 'Flight', icon: 'plane', color: '#3a5d8c' },
    hotel: { id: 'hotel', label: 'Stay', icon: 'hotel', color: '#7a528a' },
    transport: { id: 'transport', label: 'Transport', icon: 'train', color: '#1b5e5a' },
    activity: { id: 'activity', label: 'Tour / Ticket', icon: 'camera', color: '#2c7a5f' },
    dining: { id: 'dining', label: 'Dining', icon: 'utensils', color: '#c96a4b' }
  };

  const BOOKING_STATUSES = {
    confirmed: { id: 'confirmed', label: 'Confirmed', badge: 'badge-success' },
    pending: { id: 'pending', label: 'Pending', badge: 'badge-warning' },
    action: { id: 'action', label: 'Action Needed', badge: 'badge-danger' },
    cancelled: { id: 'cancelled', label: 'Cancelled', badge: 'badge-muted' }
  };

  const BUDGET_PRESETS = {
    budget: {
      label: 'Mindful Saver',
      perPersonPerDay: { lodging: 55, food: 35, transport: 18, activities: 25, shopping: 12, other: 10 },
      flightsPerPerson: 580
    },
    balanced: {
      label: 'Balanced Comfort',
      perPersonPerDay: { lodging: 135, food: 72, transport: 28, activities: 52, shopping: 30, other: 18 },
      flightsPerPerson: 950
    },
    luxury: {
      label: 'Boutique Luxury',
      perPersonPerDay: { lodging: 340, food: 155, transport: 70, activities: 110, shopping: 90, other: 45 },
      flightsPerPerson: 1850
    }
  };

  function createSeedState() {
    return {
      currency: 'USD',
      theme: 'light',
      activeTripId: 'trip-kyoto',
      trips: [
        {
          id: 'trip-kyoto',
          name: 'Kyoto & Tokyo Spring Escape',
          destination: 'Japan',
          startDate: '2027-04-04',
          endDate: '2027-04-08',
          travelers: 2,
          cover: 'assets/kyoto.jpg',
          notes: 'Cherry blossom season itinerary balancing historic Kyoto ryokan stays with Tokyo cafes, design shops, and great ramen.',
          budgetTargets: {
            flights: 2100,
            lodging: 1400,
            food: 680,
            transport: 280,
            activities: 360,
            shopping: 300,
            other: 130
          },
          days: [
            {
              id: 'day-k1',
              date: '2027-04-04',
              title: 'Arrival & Higashiyama Dusk',
              activities: [
                {
                  id: 'act-k1',
                  time: '13:30',
                  duration: '90m',
                  title: 'Check in at Machiya Garden Inn',
                  location: 'Higashiyama Ward, Kyoto',
                  category: 'lodging',
                  cost: 0,
                  notes: 'Drop luggage, pick up pocket Wi-Fi from front desk, enjoy welcome matcha.'
                },
                {
                  id: 'act-k2',
                  time: '16:00',
                  duration: '2h',
                  title: 'Golden hour stroll: Ninenzaka & Kiyomizu-dera',
                  location: 'Sannenzaka Slope',
                  category: 'activities',
                  cost: 16,
                  notes: 'Arrive just before sunset for softer light and quieter stone lanes.'
                },
                {
                  id: 'act-k3',
                  time: '19:00',
                  duration: '90m',
                  title: 'Kaiseki welcome dinner',
                  location: 'Gion Hanamikoji',
                  category: 'food',
                  cost: 140,
                  notes: 'Counter seating confirmed. Mention no shellfish allergy.'
                }
              ]
            },
            {
              id: 'day-k2',
              date: '2027-04-05',
              title: 'Arashiyama Bamboo & Temples',
              activities: [
                {
                  id: 'act-k4',
                  time: '07:15',
                  duration: '90m',
                  title: 'Early walk through Arashiyama Bamboo Grove',
                  location: 'Saga Tenryuji, Kyoto',
                  category: 'activities',
                  cost: 0,
                  notes: 'Beat the tour buses by arriving before 7:30 AM.'
                },
                {
                  id: 'act-k5',
                  time: '09:30',
                  duration: '45m',
                  title: 'Espresso & pastries by Katsura River',
                  location: '% Arabica Arashiyama',
                  category: 'food',
                  cost: 24,
                  notes: 'Try the Kyoto Latte and grab riverfront bench seats.'
                },
                {
                  id: 'act-k6',
                  time: '11:00',
                  duration: '2h',
                  title: 'Tenryu-ji Temple & Okochi Sanso Gardens',
                  location: 'Arashiyama',
                  category: 'activities',
                  cost: 30,
                  notes: 'Garden ticket includes matcha and seasonal sweet at the tea house.'
                },
                {
                  id: 'act-k7',
                  time: '15:30',
                  duration: '2h',
                  title: 'Nishiki Market grazing & ceramics shopping',
                  location: 'Nakagyo Ward',
                  category: 'shopping',
                  cost: 85,
                  notes: 'Pick up handmade kyusu teapot and yuzu salt souvenirs.'
                }
              ]
            },
            {
              id: 'day-k3',
              date: '2027-04-06',
              title: 'Fushimi Inari & Bullet Train to Tokyo',
              activities: [
                {
                  id: 'act-k8',
                  time: '08:00',
                  duration: '2h',
                  title: 'Fushimi Inari Taisha hike to Yotsutsuji',
                  location: 'Fushimi Ward',
                  category: 'activities',
                  cost: 0,
                  notes: 'Scenic viewpoint halfway up takes about 45 min each way.'
                },
                {
                  id: 'act-k9',
                  time: '12:15',
                  duration: '2h 15m',
                  title: 'Shinkansen Nozomi to Tokyo Station',
                  location: 'Kyoto Station Track 12',
                  category: 'transport',
                  cost: 190,
                  notes: 'Seats E on the left side for Mt. Fuji views past Shizuoka.'
                },
                {
                  id: 'act-k10',
                  time: '18:30',
                  duration: '90m',
                  title: 'Izakaya hopping in Nakameguro',
                  location: 'Meguro River Promenade',
                  category: 'food',
                  cost: 96,
                  notes: 'Lantern-lit cherry trees line the canal all evening.'
                }
              ]
            },
            {
              id: 'day-k4',
              date: '2027-04-07',
              title: 'Design, Museums & Shibuya Sky',
              activities: [
                {
                  id: 'act-k11',
                  time: '10:00',
                  duration: '2h',
                  title: 'teamLab Borderless & Azabudai Hills',
                  location: 'Minato City, Tokyo',
                  category: 'activities',
                  cost: 68,
                  notes: 'Wear light clothing and avoid mirrored skirts.'
                },
                {
                  id: 'act-k12',
                  time: '17:15',
                  duration: '75m',
                  title: 'Shibuya Sky sunset rooftop deck',
                  location: 'Shibuya Scramble Square',
                  category: 'activities',
                  cost: 36,
                  notes: 'Timed entry 17:15–17:35. Bring light jacket for rooftop breeze.'
                }
              ]
            }
          ]
        },
        {
          id: 'trip-amalfi',
          name: 'Amalfi Coast Summer',
          destination: 'Italy',
          startDate: '2027-07-12',
          endDate: '2027-07-16',
          travelers: 2,
          cover: 'assets/amalfi.jpg',
          notes: 'Coastal drives, Positano cliffside aperitivos, ferry to Capri, and lemon grove cooking class in Ravello.',
          budgetTargets: {
            flights: 1650,
            lodging: 1750,
            food: 720,
            transport: 340,
            activities: 420,
            shopping: 260,
            other: 120
          },
          days: [
            {
              id: 'day-a1',
              date: '2027-07-12',
              title: 'Naples Arrival & Positano Sunset',
              activities: [
                {
                  id: 'act-a1',
                  time: '14:00',
                  duration: '90m',
                  title: 'Private coastal transfer to Positano',
                  location: 'Naples Airport → Positano',
                  category: 'transport',
                  cost: 165,
                  notes: 'Driver meets at Arrivals Gate 2 holding sign.'
                },
                {
                  id: 'act-a2',
                  time: '19:30',
                  duration: '2h',
                  title: 'Cliffside aperitivo & seafood dinner',
                  location: 'Franco’s Bar / La Sponda',
                  category: 'food',
                  cost: 155,
                  notes: 'Smart casual dress code. Arrive early for front terrace.'
                }
              ]
            },
            {
              id: 'day-a2',
              date: '2027-07-13',
              title: 'Capri Boat Excursion',
              activities: [
                {
                  id: 'act-a3',
                  time: '09:00',
                  duration: '6h',
                  title: 'Small-group wooden gozzo boat around Capri',
                  location: 'Spiaggia Grande Pier',
                  category: 'activities',
                  cost: 280,
                  notes: 'Pack swimwear, reef-safe sunscreen, and light linen shirt.'
                }
              ]
            }
          ]
        }
      ],
      destinations: [
        {
          id: 'dest-kyoto',
          name: 'Kyoto',
          country: 'Japan',
          region: 'Asia',
          bestSeason: 'Apr – May / Nov',
          estBudget: 160,
          rating: 4.9,
          status: 'Planned',
          favorite: true,
          image: 'assets/kyoto.jpg',
          tags: ['Culture', 'Food', 'Cherry Blossoms'],
          notes: 'Stay in Higashiyama for quiet morning temple walks before crowds arrive.'
        },
        {
          id: 'dest-amalfi',
          name: 'Amalfi Coast',
          country: 'Italy',
          region: 'Europe',
          bestSeason: 'May – Sep',
          estBudget: 240,
          rating: 4.8,
          status: 'Planned',
          favorite: true,
          image: 'assets/amalfi.jpg',
          tags: ['Coastal', 'Slow Travel', 'Wine'],
          notes: 'Use ferries between Positano, Amalfi, and Ravello to skip summer traffic.'
        },
        {
          id: 'dest-lisbon',
          name: 'Lisbon',
          country: 'Portugal',
          region: 'Europe',
          bestSeason: 'Apr – Oct',
          estBudget: 135,
          rating: 4.7,
          status: 'Wishlist',
          favorite: true,
          image: 'assets/lisbon.jpg',
          tags: ['City Break', 'Architecture', 'Cafes'],
          notes: 'Watch sunset from Miradouro de Santa Luzia and grab warm pastel de nata in Alfama.'
        },
        {
          id: 'dest-santorini',
          name: 'Santorini',
          country: 'Greece',
          region: 'Europe',
          bestSeason: 'May – Jun / Sep',
          estBudget: 225,
          rating: 4.8,
          status: 'Wishlist',
          favorite: false,
          image: 'assets/santorini.jpg',
          tags: ['Islands', 'Sunset', 'Boutique'],
          notes: 'Base in Imerovigli for calmer caldera views and hike the trail to Oia.'
        }
      ],
      expenses: [
        { id: 'exp-1', tripId: 'trip-kyoto', date: '2026-12-18', title: 'Round-trip flights (2 travelers)', category: 'flights', amount: 1940, method: 'Chase Sapphire', notes: 'Nonstop SFO → KIX / HND → SFO' },
        { id: 'exp-2', tripId: 'trip-kyoto', date: '2026-12-20', title: 'Higashiyama Machiya Inn (deposit)', category: 'lodging', amount: 520, method: 'Chase Sapphire', notes: '3 nights Kyoto' },
        { id: 'exp-3', tripId: 'trip-kyoto', date: '2026-12-22', title: 'Tokyo boutique hotel deposit', category: 'lodging', amount: 460, method: 'Amex Gold', notes: '2 nights Shibuya / Aoyama' },
        { id: 'exp-4', tripId: 'trip-kyoto', date: '2026-12-27', title: 'teamLab Borderless tickets', category: 'activities', amount: 68, method: 'Visa Debit', notes: 'Timed entry 10:00 AM' },
        { id: 'exp-5', tripId: 'trip-kyoto', date: '2026-12-29', title: 'Shinkansen Nozomi reserved seats', category: 'transport', amount: 190, method: 'Chase Sapphire', notes: 'Kyoto → Tokyo Car 7' },
        { id: 'exp-6', tripId: 'trip-kyoto', date: '2026-12-30', title: 'Gion kaiseki tasting pre-auth', category: 'food', amount: 140, method: 'Amex Gold', notes: 'Counter seats confirmed' },
        { id: 'exp-7', tripId: 'trip-amalfi', date: '2026-12-15', title: 'Naples round-trip flights', category: 'flights', amount: 1580, method: 'Chase Sapphire', notes: 'Economy Plus' },
        { id: 'exp-8', tripId: 'trip-amalfi', date: '2026-12-21', title: 'Positano cliffside suite deposit', category: 'lodging', amount: 650, method: 'Amex Gold', notes: 'Sea-view balcony' }
      ],
      bookings: [
        {
          id: 'bk-1',
          tripId: 'trip-kyoto',
          type: 'flight',
          title: 'ANA NH7 / NH8 — SFO ⇄ Tokyo & Osaka',
          provider: 'All Nippon Airways',
          confirmation: 'ANA9K4L2',
          date: '2027-04-04',
          time: '11:20 → 15:10 (+1)',
          endDate: '2027-04-08',
          location: 'SFO Int’l Terminal → KIX / HND',
          price: 1940,
          status: 'confirmed',
          notes: 'Seats 18A & 18B. 2 checked bags included per passenger.'
        },
        {
          id: 'bk-2',
          tripId: 'trip-kyoto',
          type: 'hotel',
          title: 'Machiya Garden Inn Higashiyama',
          provider: 'Direct Boutique Stay',
          confirmation: 'MGI-78412',
          date: '2027-04-04',
          time: 'Check-in 15:00',
          endDate: '2027-04-06',
          location: '42-8 Kiyomizu, Higashiyama, Kyoto',
          price: 890,
          status: 'confirmed',
          notes: 'Includes daily Japanese breakfast and private cedar bath slot.'
        },
        {
          id: 'bk-3',
          tripId: 'trip-kyoto',
          type: 'transport',
          title: 'Shinkansen Nozomi #226',
          provider: 'SmartEX JR Central',
          confirmation: 'EX551940',
          date: '2027-04-06',
          time: '12:15 → 14:30',
          endDate: '2027-04-06',
          location: 'Kyoto Station → Tokyo Station',
          price: 190,
          status: 'confirmed',
          notes: 'Car 7, Seats 11D & 11E (Mt. Fuji side).'
        },
        {
          id: 'bk-4',
          tripId: 'trip-kyoto',
          type: 'dining',
          title: 'Gion Sasaki Kaiseki Counter',
          provider: 'TableCheck',
          confirmation: 'TC-30922',
          date: '2027-04-04',
          time: '19:00',
          endDate: '2027-04-04',
          location: '566-27 Komatsucho, Higashiyama',
          price: 140,
          status: 'confirmed',
          notes: 'Arrive 10 min early. Dietary note recorded.'
        },
        {
          id: 'bk-5',
          tripId: 'trip-kyoto',
          type: 'activity',
          title: 'Shibuya Sky Sunset Deck',
          provider: 'Official Shibuya Sky',
          confirmation: 'PENDING-SKY',
          date: '2027-04-07',
          time: '17:15',
          endDate: '2027-04-07',
          location: '2-24-12 Shibuya, Tokyo',
          price: 36,
          status: 'pending',
          notes: 'Tickets release 4 weeks prior — set reminder to finalize QR pass.'
        },
        {
          id: 'bk-6',
          tripId: 'trip-amalfi',
          type: 'hotel',
          title: 'Villa Limone Terrace',
          provider: 'Booking.com',
          confirmation: 'VL-662019',
          date: '2027-07-12',
          time: 'Check-in 14:00',
          endDate: '2027-07-16',
          location: 'Via Cristoforo Colombo, Positano',
          price: 1620,
          status: 'confirmed',
          notes: 'Free cancellation until June 28, 2027.'
        },
        {
          id: 'bk-7',
          tripId: 'trip-amalfi',
          type: 'activity',
          title: 'Capri Wooden Gozzo Boat Tour',
          provider: 'Positano Sea Co.',
          confirmation: 'PSC-4410',
          date: '2027-07-13',
          time: '09:00',
          endDate: '2027-07-13',
          location: 'Spiaggia Grande Pier #3',
          price: 280,
          status: 'action',
          notes: 'Confirm hotel pickup and lunch preference 48h prior.'
        }
      ]
    };
  }

  window.AdrianaData = {
    CURRENCIES: CURRENCIES,
    CATEGORIES: CATEGORIES,
    BOOKING_TYPES: BOOKING_TYPES,
    BOOKING_STATUSES: BOOKING_STATUSES,
    BUDGET_PRESETS: BUDGET_PRESETS,
    createSeedState: createSeedState
  };
})();
