export type BookingType = 'court' | 'coach' | 'event' | 'maintenance'

export type BookingSource = 'tm' | 'ayo'

export interface CourtOption {
  id: string
  name: string
  label: string
}

export interface ArenaOption {
  id: string
  name: string
  sport: string
  venue: string
  courts: CourtOption[]
}

export interface BookingItem {
  id: string
  type: BookingType
  arenaId: string
  courtId: string
  date: string // YYYY-MM-DD
  startTime: string // HH:mm
  endTime: string // HH:mm
  code?: string
  source?: BookingSource
  customerName?: string
  customerPhone?: string
  coachName?: string
  coachLevel?: string
  eventTitle?: string
  eventSubtitle?: string
  quotaJoined?: number
  quotaTotal?: number
  note?: string
}

export const DEFAULT_BOOKING_DATE = '2025-10-28'

export const BOOKING_ARENAS: ArenaOption[] = [
  {
    id: 'tm-badminton',
    name: 'TM Badminton',
    sport: 'Badminton',
    venue: 'GOR Badminton',
    courts: [
      { id: 'badminton-1', name: 'Court 1', label: 'Lapangan A' },
      { id: 'badminton-2', name: 'Court 2', label: 'Lapangan B' },
      { id: 'badminton-3', name: 'Court 3', label: 'Lapangan C' },
      { id: 'badminton-4', name: 'Court 4', label: 'Lapangan D' },
      { id: 'badminton-5', name: 'Court 5', label: 'Lapangan E' },
      { id: 'badminton-6', name: 'Court 6', label: 'Lapangan F' },
      { id: 'badminton-7', name: 'Court 7', label: 'Lapangan G' },
    ],
  },
  {
    id: 'tm-futsal',
    name: 'TM Futsal',
    sport: 'Futsal',
    venue: 'GOR Futsal Indoor',
    courts: [
      { id: 'futsal-1', name: 'Court 1', label: 'Lapangan Vinyl 1' },
      { id: 'futsal-2', name: 'Court 2', label: 'Lapangan Vinyl 2' },
      { id: 'futsal-3', name: 'Court 3', label: 'Lapangan Rumput 1' },
      { id: 'futsal-4', name: 'Court 4', label: 'Lapangan Rumput 2' },
    ],
  },
  {
    id: 'tm-tennis',
    name: 'TM Tennis',
    sport: 'Tennis',
    venue: 'TM Tennis Arena',
    courts: [
      { id: 'tennis-1', name: 'Court 1', label: 'Hard Court 1' },
      { id: 'tennis-2', name: 'Court 2', label: 'Hard Court 2' },
      { id: 'tennis-3', name: 'Court 3', label: 'Hard Court 3' },
      { id: 'tennis-4', name: 'Court 4', label: 'Indoor Court 1' },
      { id: 'tennis-5', name: 'Court 5', label: 'Indoor Court 2' },
    ],
  },
]

export const createInitialBookings = (): BookingItem[] => [
  // TM Badminton — 28 October 2025 (matches Figma reference layout)
  {
    id: 'bk-01',
    type: 'court',
    arenaId: 'tm-badminton',
    courtId: 'badminton-1',
    date: DEFAULT_BOOKING_DATE,
    startTime: '08:00',
    endTime: '10:00',
    code: 'MTM/123232',
    source: 'ayo',
    customerName: 'Arya Sentosa',
    customerPhone: '0819829382983232',
  },
  {
    id: 'mt-01',
    type: 'maintenance',
    arenaId: 'tm-badminton',
    courtId: 'badminton-4',
    date: DEFAULT_BOOKING_DATE,
    startTime: '08:00',
    endTime: '14:00',
    note: 'Ganti net lapangan',
  },
  {
    id: 'ev-01',
    type: 'event',
    arenaId: 'tm-badminton',
    courtId: 'badminton-3',
    date: DEFAULT_BOOKING_DATE,
    startTime: '10:00',
    endTime: '12:00',
    eventTitle: 'Girl Badminton Cup 2024',
    eventSubtitle: 'Single event',
    quotaJoined: 25,
    quotaTotal: 30,
  },
  {
    id: 'bk-02',
    type: 'court',
    arenaId: 'tm-badminton',
    courtId: 'badminton-5',
    date: DEFAULT_BOOKING_DATE,
    startTime: '10:00',
    endTime: '12:00',
    code: 'TM-231232323',
    source: 'tm',
    customerName: 'Arya Sentosa',
    customerPhone: '081234567890',
  },
  {
    id: 'ch-01',
    type: 'coach',
    arenaId: 'tm-badminton',
    courtId: 'badminton-2',
    date: DEFAULT_BOOKING_DATE,
    startTime: '12:00',
    endTime: '14:00',
    code: 'TM-231232323',
    source: 'tm',
    customerName: 'Arya Sentosa',
    customerPhone: '0819829382983232',
    coachName: 'Andre Sentosa',
    coachLevel: 'Senior Coach',
  },

  // TM Futsal — 28 October 2025
  {
    id: 'bk-futsal-01',
    type: 'court',
    arenaId: 'tm-futsal',
    courtId: 'futsal-1',
    date: DEFAULT_BOOKING_DATE,
    startTime: '09:00',
    endTime: '11:00',
    code: 'MTM/442109',
    source: 'ayo',
    customerName: 'Budi Pratama',
    customerPhone: '081355678901',
  },
  {
    id: 'mt-futsal-01',
    type: 'maintenance',
    arenaId: 'tm-futsal',
    courtId: 'futsal-3',
    date: DEFAULT_BOOKING_DATE,
    startTime: '11:00',
    endTime: '13:00',
    note: 'Perbaikan jaring gawang',
  },
  {
    id: 'ev-futsal-01',
    type: 'event',
    arenaId: 'tm-futsal',
    courtId: 'futsal-2',
    date: DEFAULT_BOOKING_DATE,
    startTime: '13:00',
    endTime: '15:00',
    eventTitle: 'TM Community Sparring',
    eventSubtitle: 'Group class',
    quotaJoined: 18,
    quotaTotal: 20,
  },

  // TM Tennis — 28 October 2025
  {
    id: 'ch-tennis-01',
    type: 'coach',
    arenaId: 'tm-tennis',
    courtId: 'tennis-1',
    date: DEFAULT_BOOKING_DATE,
    startTime: '08:00',
    endTime: '10:00',
    code: 'TM-882910',
    source: 'tm',
    customerName: 'Nadia Kusuma',
    customerPhone: '081288990011',
    coachName: 'Raka Mahendra',
    coachLevel: 'Head Coach',
  },
  {
    id: 'bk-tennis-01',
    type: 'court',
    arenaId: 'tm-tennis',
    courtId: 'tennis-4',
    date: DEFAULT_BOOKING_DATE,
    startTime: '10:00',
    endTime: '12:00',
    code: 'TM-882915',
    source: 'tm',
    customerName: 'Dimas Saputra',
    customerPhone: '081799001122',
  },
]
