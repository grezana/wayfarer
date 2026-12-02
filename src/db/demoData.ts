import { db } from './index';

const DEMO_SEEDED_KEY = 'wayfarer_demo_seeded_v1';

function offsetDateISO(daysFromToday: number): string {
  const date = new Date();
  date.setDate(date.getDate() + daysFromToday);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export async function seedSampleTrips(): Promise<number> {
  const now = Date.now();
  const penangStart = offsetDateISO(3);
  const penangDay2 = offsetDateISO(4);
  const penangEnd = offsetDateISO(5);

  const japanStart = offsetDateISO(18);
  const japanDay2 = offsetDateISO(19);
  const japanDay3 = offsetDateISO(20);
  const japanEnd = offsetDateISO(22);

  return db.transaction(
    'rw',
    [db.trips, db.places, db.expenses, db.checklistItems],
    async () => {
      // Trip 1: Penang & KL (tests 1 SGD = 3.182 MYR)
      const penangTripId = (await db.trips.add({
        name: 'Penang & KL Escape',
        destination: 'Penang & Kuala Lumpur, Malaysia',
        startDate: penangStart,
        endDate: penangEnd,
        currency: 'SGD',
        budget: 1200,
        exchangeRates: {
          MYR: 3.182,
        },
        cover: 'teal-lagoon',
        notes:
          'Bring Touch ’n Go card for ETS train & tolls.\nMust-try: Penang Assam Laksa at Air Itam, Char Kway Teow on Siam Road.',
        documents: [
          {
            id: 'doc-sq-118',
            title: 'Singapore Airlines SQ 118',
            type: 'flight',
            reference: '7K9M2Q',
            details: 'Changi Terminal 2 · Economy Flex · 30kg baggage',
          },
          {
            id: 'doc-eo-hotel',
            title: 'Eastern & Oriental Hotel',
            type: 'hotel',
            reference: 'EO-88412',
            details: 'Heritage Wing Sea View Suite · Breakfast included',
          },
        ],
        createdAt: now,
        updatedAt: now,
      })) as number;

      const p1FlightOut = (await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 0,
        name: 'Singapore Airlines SQ 118 (SIN → PEN)',
        lat: 0,
        lng: 0,
        time: '09:15',
        category: 'flights',
        notes: 'Check-in counter Row 4, Changi T2',
        flightDetails: {
          airline: 'Singapore Airlines',
          flightNumber: 'SQ 118',
          from: 'SIN',
          to: 'PEN',
          departureTime: '09:15',
          arrivalTime: '10:40',
          direction: 'departure',
          pnr: '7K9M2Q',
          bookingCode: 'Economy Flex',
          terminal: 'T2',
          gate: 'E4',
        },
      })) as number;

      const p1TransitAirport = (await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 1,
        name: 'Penang Airport → George Town',
        lat: 0,
        lng: 0,
        time: '11:15',
        category: 'transit',
        notes: 'Grab 6-seater from Arrival Hall Gate 2',
        transitDetails: {
          from: 'Penang International Airport',
          to: 'George Town Heritage Zone',
          mode: 'Grab Car',
        },
      })) as number;

      const p1Hotel = (await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 2,
        name: 'Eastern & Oriental Hotel',
        lat: 5.4235,
        lng: 100.3361,
        time: '14:00',
        category: 'lodging',
        notes: '10 Lebuh Farquhar, George Town, Penang',
        lodgingDetails: {
          hotelName: 'Eastern & Oriental Hotel',
          checkInDate: penangStart,
          checkInTime: '14:00',
          checkOutDate: penangDay2,
          checkOutTime: '11:00',
        },
      })) as number;

      const p1StreetArt = (await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 3,
        name: 'Armenian Street & Heritage Walk',
        lat: 5.4148,
        lng: 100.3381,
        time: '16:00',
        category: 'sightseeing',
        notes: 'Murals, clan jetties, and heritage shophouses',
      })) as number;

      const p1Gurney = (await db.places.add({
        tripId: penangTripId,
        day: 1,
        order: 4,
        name: 'Gurney Drive Hawker Centre',
        lat: 5.44,
        lng: 100.3095,
        time: '19:30',
        category: 'food',
        notes: 'Char Kway Teow, Rojak, and Penang Laksa',
      })) as number;

      const p1Train = (await db.places.add({
        tripId: penangTripId,
        day: 2,
        order: 0,
        name: 'Butterworth → KL Sentral',
        lat: 0,
        lng: 0,
        time: '10:30',
        category: 'transit',
        notes: 'ETS Gold Coach C · Seat 14A',
        transitDetails: {
          from: 'Butterworth Station',
          to: 'KL Sentral',
          mode: 'ETS Express Train',
        },
      })) as number;

      const p1Klcc = (await db.places.add({
        tripId: penangTripId,
        day: 2,
        order: 1,
        name: 'Petronas Twin Towers & KLCC Park',
        lat: 3.1579,
        lng: 101.7116,
        time: '17:00',
        category: 'sightseeing',
        notes: 'Evening fountain show at 20:00',
      })) as number;

      const p1FlightBack = (await db.places.add({
        tripId: penangTripId,
        day: 3,
        order: 0,
        name: 'AirAsia AK 703 (KUL → SIN)',
        lat: 0,
        lng: 0,
        time: '19:45',
        category: 'flights',
        notes: 'KLIA Terminal 2 · Arrive 2h early for security',
        flightDetails: {
          airline: 'AirAsia',
          flightNumber: 'AK 703',
          from: 'KUL',
          to: 'SIN',
          departureTime: '19:45',
          arrivalTime: '20:55',
          direction: 'arrival',
          pnr: 'AK892L',
          bookingCode: 'Value Pack',
          terminal: 'KLIA2',
          gate: 'J12',
        },
      })) as number;

      await db.expenses.bulkAdd([
        {
          tripId: penangTripId,
          amount: 185,
          currency: 'SGD',
          category: 'flights',
          date: penangStart,
          note: 'Singapore Airlines SQ 118 (SIN → PEN)',
          placeId: p1FlightOut,
        },
        {
          tripId: penangTripId,
          amount: 38,
          currency: 'MYR',
          category: 'transit',
          date: penangStart,
          note: 'Penang Airport → George Town',
          placeId: p1TransitAirport,
        },
        {
          tripId: penangTripId,
          amount: 950,
          currency: 'MYR',
          category: 'lodging',
          date: penangStart,
          note: 'Eastern & Oriental Hotel',
          placeId: p1Hotel,
        },
        {
          tripId: penangTripId,
          amount: 64,
          currency: 'MYR',
          category: 'food',
          date: penangStart,
          note: 'Gurney Drive Hawker Centre',
          placeId: p1Gurney,
        },
        {
          tripId: penangTripId,
          amount: 79,
          currency: 'MYR',
          category: 'transit',
          date: penangDay2,
          note: 'Butterworth → KL Sentral',
          placeId: p1Train,
        },
        {
          tripId: penangTripId,
          amount: 95,
          currency: 'MYR',
          category: 'activities',
          date: penangDay2,
          note: 'Petronas Twin Towers & KLCC Park',
          placeId: p1Klcc,
        },
        {
          tripId: penangTripId,
          amount: 268,
          currency: 'MYR',
          category: 'flights',
          date: penangEnd,
          note: 'AirAsia AK 703 (KUL → SIN)',
          placeId: p1FlightBack,
        },
        {
          tripId: penangTripId,
          amount: 120,
          currency: 'MYR',
          category: 'shopping',
          date: penangEnd,
          note: 'Nutmeg balm & local white coffee gifts',
        },
        {
          tripId: penangTripId,
          amount: 18,
          currency: 'MYR',
          category: 'activities',
          date: penangStart,
          note: 'Armenian Street Trishaw & Ice Ball',
          placeId: p1StreetArt,
        },
      ]);

      await db.checklistItems.bulkAdd([
        { tripId: penangTripId, text: 'Passport & digital boarding pass', category: 'Documents', completed: true, order: 0 },
        { tripId: penangTripId, text: 'Touch ’n Go card & MYR cash', category: 'Essentials', completed: true, order: 1 },
        { tripId: penangTripId, text: 'Type-G UK travel adapter', category: 'Tech', completed: false, order: 2 },
        { tripId: penangTripId, text: 'Lightweight linen shirts & umbrella', category: 'Clothing', completed: false, order: 3 },
      ]);

      // Trip 2: Tokyo & Kyoto Autumn
      const japanTripId = (await db.trips.add({
        name: 'Tokyo & Kyoto Autumn',
        destination: 'Tokyo & Kyoto, Japan',
        startDate: japanStart,
        endDate: japanEnd,
        currency: 'SGD',
        budget: 3200,
        exchangeRates: {
          JPY: 113.5,
          USD: 0.745,
        },
        cover: 'sunset-coral',
        notes: 'Suica loaded in Apple Wallet.\nReserve Shinkansen oversized luggage seats if carrying >160cm bags.',
        documents: [
          {
            id: 'doc-nh-842',
            title: 'ANA Flight NH 842',
            type: 'flight',
            reference: 'ANA402',
            details: 'Changi T2 → Haneda Terminal 3',
          },
        ],
        createdAt: now - 1000,
        updatedAt: now - 1000,
      })) as number;

      const jFlightOut = (await db.places.add({
        tripId: japanTripId,
        day: 1,
        order: 0,
        name: 'ANA NH 842 (SIN → HND)',
        lat: 0,
        lng: 0,
        time: '11:20',
        category: 'flights',
        notes: 'Window seat 24A · 2x 23kg checked bags included',
        flightDetails: {
          airline: 'ANA',
          flightNumber: 'NH 842',
          from: 'SIN',
          to: 'HND',
          departureTime: '11:20',
          arrivalTime: '19:10',
          direction: 'departure',
          pnr: 'ANA402',
          bookingCode: 'Economy Standard',
          terminal: 'T2',
          gate: 'F31',
        },
      })) as number;

      const jHotel = (await db.places.add({
        tripId: japanTripId,
        day: 2,
        order: 0,
        name: 'Hotel Kanra Kyoto',
        lat: 34.9923,
        lng: 135.7591,
        time: '15:00',
        category: 'lodging',
        notes: 'Gojo-dori, Shimogyo Ward, Kyoto',
        lodgingDetails: {
          hotelName: 'Hotel Kanra Kyoto',
          checkInDate: japanDay2,
          checkInTime: '15:00',
          checkOutDate: japanEnd,
          checkOutTime: '11:00',
        },
      })) as number;

      const jShinkansen = (await db.places.add({
        tripId: japanTripId,
        day: 2,
        order: 1,
        name: 'Tokyo Station → Kyoto Station',
        lat: 0,
        lng: 0,
        time: '09:30',
        category: 'transit',
        notes: 'Mount Fuji view on right side (Seat E)',
        transitDetails: {
          from: 'Tokyo Station',
          to: 'Kyoto Station',
          mode: 'Shinkansen Nozomi',
        },
      })) as number;

      const jFushimi = (await db.places.add({
        tripId: japanTripId,
        day: 3,
        order: 0,
        name: 'Fushimi Inari Taisha',
        lat: 34.9671,
        lng: 135.7727,
        time: '07:30',
        category: 'sightseeing',
        notes: 'Arrive early before tour buses for quiet torii gates',
      })) as number;

      await db.expenses.bulkAdd([
        {
          tripId: japanTripId,
          amount: 740,
          currency: 'SGD',
          category: 'flights',
          date: japanStart,
          note: 'ANA NH 842 (SIN → HND)',
          placeId: jFlightOut,
        },
        {
          tripId: japanTripId,
          amount: 68100,
          currency: 'JPY',
          category: 'lodging',
          date: japanDay2,
          note: 'Hotel Kanra Kyoto',
          placeId: jHotel,
        },
        {
          tripId: japanTripId,
          amount: 14170,
          currency: 'JPY',
          category: 'transit',
          date: japanDay2,
          note: 'Tokyo Station → Kyoto Station',
          placeId: jShinkansen,
        },
        {
          tripId: japanTripId,
          amount: 4200,
          currency: 'JPY',
          category: 'food',
          date: japanDay3,
          note: 'Matcha parfait & udon near Fushimi Inari',
          placeId: jFushimi,
        },
      ]);

      await db.checklistItems.bulkAdd([
        { tripId: japanTripId, text: 'Visit Japan Web QR code', category: 'Documents', completed: true, order: 0 },
        { tripId: japanTripId, text: 'Suica card & Japan eSIM', category: 'Tech', completed: false, order: 1 },
      ]);

      try {
        localStorage.setItem(DEMO_SEEDED_KEY, '1');
      } catch {
        // ignore
      }

      return 2;
    }
  );
}

export async function seedSampleTripsCloud(uid: string): Promise<number> {
  const { writeTripBundleCloud } = await import('../firebase/syncService');
  const { generateEntityId } = await import('../firebase/validators');

  const now = Date.now();
  const penangStart = offsetDateISO(3);
  const penangDay2 = offsetDateISO(4);
  const penangEnd = offsetDateISO(5);

  const japanStart = offsetDateISO(18);
  const japanDay2 = offsetDateISO(19);
  const japanDay3 = offsetDateISO(20);
  const japanEnd = offsetDateISO(22);

  const t1Id = generateEntityId();
  const p1FlightOutId = generateEntityId();
  const p1TransitId = generateEntityId();
  const p1HotelId = generateEntityId();
  const p1StreetId = generateEntityId();
  const p1GurneyId = generateEntityId();
  const p1TrainId = generateEntityId();
  const p1KlccId = generateEntityId();
  const p1FlightBackId = generateEntityId();

  await writeTripBundleCloud(
    uid,
    {
      id: t1Id,
      name: 'Penang & KL Escape',
      destination: 'Penang & Kuala Lumpur, Malaysia',
      startDate: penangStart,
      endDate: penangEnd,
      currency: 'SGD',
      budget: 1200,
      exchangeRates: { MYR: 3.182 },
      cover: 'teal-lagoon',
      notes:
        'Bring Touch ’n Go card for ETS train & tolls.\nMust-try: Penang Assam Laksa at Air Itam, Char Kway Teow on Siam Road.',
      documents: [
        {
          id: 'doc-sq-118',
          title: 'Singapore Airlines SQ 118',
          type: 'flight',
          reference: '7K9M2Q',
          details: 'Changi Terminal 2 · Economy Flex · 30kg baggage',
        },
        {
          id: 'doc-eo-hotel',
          title: 'Eastern & Oriental Hotel',
          type: 'hotel',
          reference: 'EO-88412',
          details: 'Heritage Wing Sea View Suite · Breakfast included',
        },
      ],
      createdAt: now,
      updatedAt: now,
    },
    [
      {
        id: p1FlightOutId,
        tripId: t1Id,
        day: 1,
        order: 0,
        name: 'Singapore Airlines SQ 118 (SIN → PEN)',
        lat: 0,
        lng: 0,
        time: '09:15',
        category: 'flights',
        notes: 'Check-in counter Row 4, Changi T2',
        flightDetails: {
          airline: 'Singapore Airlines',
          flightNumber: 'SQ 118',
          from: 'SIN',
          to: 'PEN',
          departureTime: '09:15',
          arrivalTime: '10:40',
          direction: 'departure',
          pnr: '7K9M2Q',
          bookingCode: 'Economy Flex',
          terminal: 'T2',
          gate: 'E4',
        },
      },
      {
        id: p1TransitId,
        tripId: t1Id,
        day: 1,
        order: 1,
        name: 'Penang Airport → George Town',
        lat: 0,
        lng: 0,
        time: '11:15',
        category: 'transit',
        notes: 'Grab 6-seater from Arrival Hall Gate 2',
        transitDetails: {
          from: 'Penang International Airport',
          to: 'George Town Heritage Zone',
          mode: 'Grab Car',
        },
      },
      {
        id: p1HotelId,
        tripId: t1Id,
        day: 1,
        order: 2,
        name: 'Eastern & Oriental Hotel',
        lat: 5.4235,
        lng: 100.3361,
        time: '14:00',
        category: 'lodging',
        notes: '10 Lebuh Farquhar, George Town, Penang',
        lodgingDetails: {
          hotelName: 'Eastern & Oriental Hotel',
          checkInDate: penangStart,
          checkInTime: '14:00',
          checkOutDate: penangDay2,
          checkOutTime: '11:00',
        },
      },
      {
        id: p1StreetId,
        tripId: t1Id,
        day: 1,
        order: 3,
        name: 'Armenian Street & Heritage Walk',
        lat: 5.4148,
        lng: 100.3381,
        time: '16:00',
        category: 'sightseeing',
        notes: 'Murals, clan jetties, and heritage shophouses',
      },
      {
        id: p1GurneyId,
        tripId: t1Id,
        day: 1,
        order: 4,
        name: 'Gurney Drive Hawker Centre',
        lat: 5.44,
        lng: 100.3095,
        time: '19:30',
        category: 'food',
        notes: 'Char Kway Teow, Rojak, and Penang Laksa',
      },
      {
        id: p1TrainId,
        tripId: t1Id,
        day: 2,
        order: 0,
        name: 'Butterworth → KL Sentral',
        lat: 0,
        lng: 0,
        time: '10:30',
        category: 'transit',
        notes: 'ETS Gold Coach C · Seat 14A',
        transitDetails: {
          from: 'Butterworth Station',
          to: 'KL Sentral',
          mode: 'ETS Express Train',
        },
      },
      {
        id: p1KlccId,
        tripId: t1Id,
        day: 2,
        order: 1,
        name: 'Petronas Twin Towers & KLCC Park',
        lat: 3.1579,
        lng: 101.7116,
        time: '17:00',
        category: 'sightseeing',
        notes: 'Evening fountain show at 20:00',
      },
      {
        id: p1FlightBackId,
        tripId: t1Id,
        day: 3,
        order: 0,
        name: 'AirAsia AK 703 (KUL → SIN)',
        lat: 0,
        lng: 0,
        time: '19:45',
        category: 'flights',
        notes: 'KLIA Terminal 2 · Arrive 2h early for security',
        flightDetails: {
          airline: 'AirAsia',
          flightNumber: 'AK 703',
          from: 'KUL',
          to: 'SIN',
          departureTime: '19:45',
          arrivalTime: '20:55',
          direction: 'arrival',
          pnr: 'AK892L',
          bookingCode: 'Value Pack',
          terminal: 'KLIA2',
          gate: 'J12',
        },
      },
    ],
    [
      { tripId: t1Id, amount: 185, currency: 'SGD', category: 'flights', date: penangStart, note: 'Singapore Airlines SQ 118 (SIN → PEN)', placeId: p1FlightOutId },
      { tripId: t1Id, amount: 38, currency: 'MYR', category: 'transit', date: penangStart, note: 'Penang Airport → George Town', placeId: p1TransitId },
      { tripId: t1Id, amount: 950, currency: 'MYR', category: 'lodging', date: penangStart, note: 'Eastern & Oriental Hotel', placeId: p1HotelId },
      { tripId: t1Id, amount: 64, currency: 'MYR', category: 'food', date: penangStart, note: 'Gurney Drive Hawker Centre', placeId: p1GurneyId },
      { tripId: t1Id, amount: 79, currency: 'MYR', category: 'transit', date: penangDay2, note: 'Butterworth → KL Sentral', placeId: p1TrainId },
      { tripId: t1Id, amount: 95, currency: 'MYR', category: 'activities', date: penangDay2, note: 'Petronas Twin Towers & KLCC Park', placeId: p1KlccId },
      { tripId: t1Id, amount: 268, currency: 'MYR', category: 'flights', date: penangEnd, note: 'AirAsia AK 703 (KUL → SIN)', placeId: p1FlightBackId },
      { tripId: t1Id, amount: 120, currency: 'MYR', category: 'shopping', date: penangEnd, note: 'Nutmeg balm & local white coffee gifts' },
      { tripId: t1Id, amount: 18, currency: 'MYR', category: 'activities', date: penangStart, note: 'Armenian Street Trishaw & Ice Ball', placeId: p1StreetId },
    ],
    [
      { tripId: t1Id, text: 'Passport & digital boarding pass', completed: true, order: 0 },
      { tripId: t1Id, text: 'Touch ’n Go card & MYR cash', completed: true, order: 1 },
      { tripId: t1Id, text: 'Type-G UK travel adapter', completed: false, order: 2 },
      { tripId: t1Id, text: 'Lightweight linen shirts & umbrella', completed: false, order: 3 },
    ],
    true
  );

  const t2Id = generateEntityId();
  const jFlightOutId = generateEntityId();
  const jHotelId = generateEntityId();
  const jShinkansenId = generateEntityId();
  const jFushimiId = generateEntityId();

  await writeTripBundleCloud(
    uid,
    {
      id: t2Id,
      name: 'Tokyo & Kyoto Autumn',
      destination: 'Tokyo & Kyoto, Japan',
      startDate: japanStart,
      endDate: japanEnd,
      currency: 'SGD',
      budget: 3200,
      exchangeRates: { JPY: 113.5, USD: 0.745 },
      cover: 'sunset-coral',
      notes: 'Suica loaded in Apple Wallet.\nReserve Shinkansen oversized luggage seats if carrying >160cm bags.',
      documents: [
        {
          id: 'doc-nh-842',
          title: 'ANA Flight NH 842',
          type: 'flight',
          reference: 'ANA402',
          details: 'Changi T2 → Haneda Terminal 3',
        },
      ],
      createdAt: now - 1000,
      updatedAt: now - 1000,
    },
    [
      {
        id: jFlightOutId,
        tripId: t2Id,
        day: 1,
        order: 0,
        name: 'ANA NH 842 (SIN → HND)',
        lat: 0,
        lng: 0,
        time: '11:20',
        category: 'flights',
        notes: 'Window seat 24A · 2x 23kg checked bags included',
        flightDetails: {
          airline: 'ANA',
          flightNumber: 'NH 842',
          from: 'SIN',
          to: 'HND',
          departureTime: '11:20',
          arrivalTime: '19:10',
          direction: 'departure',
          pnr: 'ANA402',
          bookingCode: 'Economy Standard',
          terminal: 'T2',
          gate: 'F31',
        },
      },
      {
        id: jHotelId,
        tripId: t2Id,
        day: 2,
        order: 0,
        name: 'Hotel Kanra Kyoto',
        lat: 34.9923,
        lng: 135.7591,
        time: '15:00',
        category: 'lodging',
        notes: 'Gojo-dori, Shimogyo Ward, Kyoto',
        lodgingDetails: {
          hotelName: 'Hotel Kanra Kyoto',
          checkInDate: japanDay2,
          checkInTime: '15:00',
          checkOutDate: japanEnd,
          checkOutTime: '11:00',
        },
      },
      {
        id: jShinkansenId,
        tripId: t2Id,
        day: 2,
        order: 1,
        name: 'Tokyo Station → Kyoto Station',
        lat: 0,
        lng: 0,
        time: '09:30',
        category: 'transit',
        notes: 'Mount Fuji view on right side (Seat E)',
        transitDetails: {
          from: 'Tokyo Station',
          to: 'Kyoto Station',
          mode: 'Shinkansen Nozomi',
        },
      },
      {
        id: jFushimiId,
        tripId: t2Id,
        day: 3,
        order: 0,
        name: 'Fushimi Inari Taisha',
        lat: 34.9671,
        lng: 135.7727,
        time: '07:30',
        category: 'sightseeing',
        notes: 'Arrive early before tour buses for quiet torii gates',
      },
    ],
    [
      { tripId: t2Id, amount: 740, currency: 'SGD', category: 'flights', date: japanStart, note: 'ANA NH 842 (SIN → HND)', placeId: jFlightOutId },
      { tripId: t2Id, amount: 68100, currency: 'JPY', category: 'lodging', date: japanDay2, note: 'Hotel Kanra Kyoto', placeId: jHotelId },
      { tripId: t2Id, amount: 14170, currency: 'JPY', category: 'transit', date: japanDay2, note: 'Tokyo Station → Kyoto Station', placeId: jShinkansenId },
      { tripId: t2Id, amount: 4200, currency: 'JPY', category: 'food', date: japanDay3, note: 'Matcha parfait & udon near Fushimi Inari', placeId: jFushimiId },
    ],
    [
      { tripId: t2Id, text: 'Visit Japan Web QR code', completed: true, order: 0 },
      { tripId: t2Id, text: 'Suica card & Japan eSIM', completed: false, order: 1 },
    ],
    true
  );

  return 2;
}

export async function seedSampleTripsIfEmpty(): Promise<boolean> {
  try {
    if (localStorage.getItem(DEMO_SEEDED_KEY) === '1') {
      return false;
    }
  } catch {
    // ignore
  }
  const count = await db.trips.count();
  if (count > 0) return false;
  await seedSampleTrips();
  return true;
}
