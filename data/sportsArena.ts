export type SportDayKey = 'senin' | 'selasa' | 'rabu' | 'kamis' | 'jumat' | 'sabtu' | 'minggu'

export type BookingTypeKey = 'court_only' | 'court_coach' | 'group_class'

export type SessionIntervalMinutes = 60 | 120

export interface BookingTypeOption {
  key: BookingTypeKey
  label: string
  editLabel: string
  color: 'info' | 'warning' | 'success'
}

export interface DaySchedule {
  dayKey: SportDayKey
  dayLabel: string
  startTime: string // HH:mm
  endTime: string // HH:mm
  price1Hour: number
  price2Hour: number
  priceMember: number
}

export interface SportArena {
  id: string
  name: string
  arenaName: string
  phoneCode: string
  phoneNumber: string
  email: string
  address: string
  latitude: string
  longitude: string
  bookingTypes: Record<BookingTypeKey, boolean>
  hideArenaInfoInApp: boolean
  bannerImage: string
  floorPlanImage: string
  mapPreviewImage: string
  updatedAt: string
  bookingAdvanceDays: number
  activeIntervals: SessionIntervalMinutes[]
  schedule: DaySchedule[]
}

export interface TimeSlotItem {
  index: number
  startTime: string
  endTime: string
}

export const BOOKING_TYPE_OPTIONS: BookingTypeOption[] = [
  { key: 'court_only', label: 'Court Only', editLabel: 'Court Only', color: 'info' },
  { key: 'court_coach', label: 'Court + Coach', editLabel: 'Court & Coach', color: 'warning' },
  { key: 'group_class', label: 'Event / Group Class', editLabel: 'Group Classes', color: 'success' },
]

export const SPORT_DAYS: Array<{ key: SportDayKey; label: string }> = [
  { key: 'senin', label: 'Senin' },
  { key: 'selasa', label: 'Selasa' },
  { key: 'rabu', label: 'Rabu' },
  { key: 'kamis', label: 'Kamis' },
  { key: 'jumat', label: 'Jumat' },
  { key: 'sabtu', label: 'Sabtu' },
  { key: 'minggu', label: 'Minggu' },
]

const pad2 = (value: number) => String(value).padStart(2, '0')

export const timeToMinutes = (time: string): number => {
  const [hours, minutes] = time.split(':').map(Number)
  return (hours || 0) * 60 + (minutes || 0)
}

export const minutesToTime = (totalMinutes: number): string => {
  const hours = Math.floor(totalMinutes / 60)
  const minutes = totalMinutes % 60
  return `${pad2(hours)}:${pad2(minutes)}`
}

export const generateTimeSlots = (
  startTime: string,
  endTime: string,
  intervalMinutes: SessionIntervalMinutes,
): TimeSlotItem[] => {
  const start = timeToMinutes(startTime)
  const end = timeToMinutes(endTime)
  if (end <= start || intervalMinutes <= 0)
    return []

  const slots: TimeSlotItem[] = []
  let cursor = start
  let index = 1

  while (cursor + intervalMinutes <= end) {
    slots.push({
      index,
      startTime: minutesToTime(cursor),
      endTime: minutesToTime(cursor + intervalMinutes),
    })
    cursor += intervalMinutes
    index += 1
  }

  return slots
}

export const formatRupiah = (amount: number): string => {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0
  return `Rp${new Intl.NumberFormat('id-ID').format(safe)}`
}

export const formatUpdatedTimestamp = (date = new Date()): string => {
  const datePart = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)

  return `${datePart}, ${pad2(date.getHours())}:${pad2(date.getMinutes())}`
}

const createDefaultSchedule = (
  base1h: number,
  base2h: number,
  baseMember: number,
  fridayEnd = '22:00',
): DaySchedule[] =>
  SPORT_DAYS.map(day => ({
    dayKey: day.key,
    dayLabel: day.label,
    startTime: '08:00',
    endTime: day.key === 'jumat' ? fridayEnd : '18:00',
    price1Hour: base1h,
    price2Hour: base2h,
    priceMember: baseMember,
  }))

export const createInitialSportArenas = (): SportArena[] => [
  {
    id: 'badminton',
    name: 'Badminton',
    arenaName: 'TM Badminton',
    phoneCode: '+62',
    phoneNumber: '891829323',
    email: 'badmintoninfo@tmsquare.com',
    address: 'Jl. Raja H. Fisabilillah No.08, Tlk. Tering, Kec. Batam Kota, Kota Batam, Kepulauan Riau 29444',
    latitude: '1.130475',
    longitude: '104.053060',
    bookingTypes: {
      court_only: true,
      court_coach: true,
      group_class: true,
    },
    hideArenaInfoInApp: false,
    bannerImage: '/images/sports/badminton.png',
    floorPlanImage: '/images/sports/denah-badminton.png',
    mapPreviewImage: '/images/sports/map-preview.png',
    updatedAt: '10 Agustus 2024, 20:30',
    bookingAdvanceDays: 30,
    activeIntervals: [60, 120],
    schedule: createDefaultSchedule(200000, 160000, 120000, '22:00'),
  },
  {
    id: 'basket',
    name: 'Basket',
    arenaName: 'TM Basketball Court',
    phoneCode: '+62',
    phoneNumber: '8127001122',
    email: 'basketinfo@tmsquare.com',
    address: 'Jl. Raja H. Fisabilillah No.08, Tlk. Tering, Kec. Batam Kota, Kota Batam, Kepulauan Riau 29444',
    latitude: '1.130512',
    longitude: '104.053180',
    bookingTypes: {
      court_only: true,
      court_coach: true,
      group_class: false,
    },
    hideArenaInfoInApp: false,
    bannerImage: '/images/sports/basket.png',
    floorPlanImage: '/images/sports/denah-badminton.png',
    mapPreviewImage: '/images/sports/map-preview.png',
    updatedAt: '12 Agustus 2024, 15:10',
    bookingAdvanceDays: 30,
    activeIntervals: [60, 120],
    schedule: createDefaultSchedule(350000, 300000, 250000, '21:00'),
  },
  {
    id: 'ping-pong',
    name: 'Ping Pong',
    arenaName: 'TM Table Tennis',
    phoneCode: '+62',
    phoneNumber: '8127002233',
    email: 'pingponginfo@tmsquare.com',
    address: 'Jl. Raja H. Fisabilillah No.08, Tlk. Tering, Kec. Batam Kota, Kota Batam, Kepulauan Riau 29444',
    latitude: '1.130498',
    longitude: '104.053110',
    bookingTypes: {
      court_only: true,
      court_coach: false,
      group_class: true,
    },
    hideArenaInfoInApp: false,
    bannerImage: '/images/sports/ping-pong.png',
    floorPlanImage: '/images/sports/denah-badminton.png',
    mapPreviewImage: '/images/sports/map-preview.png',
    updatedAt: '14 Agustus 2024, 09:45',
    bookingAdvanceDays: 14,
    activeIntervals: [60],
    schedule: createDefaultSchedule(90000, 80000, 65000, '20:00'),
  },
  {
    id: 'pickle-ball',
    name: 'Pickle Ball',
    arenaName: 'TM Pickleball Arena',
    phoneCode: '+62',
    phoneNumber: '8127003344',
    email: 'pickleballinfo@tmsquare.com',
    address: 'Jl. Raja H. Fisabilillah No.08, Tlk. Tering, Kec. Batam Kota, Kota Batam, Kepulauan Riau 29444',
    latitude: '1.130530',
    longitude: '104.053220',
    bookingTypes: {
      court_only: true,
      court_coach: true,
      group_class: true,
    },
    hideArenaInfoInApp: false,
    bannerImage: '/images/sports/pickle-ball.png',
    floorPlanImage: '/images/sports/denah-badminton.png',
    mapPreviewImage: '/images/sports/map-preview.png',
    updatedAt: '16 Agustus 2024, 18:20',
    bookingAdvanceDays: 30,
    activeIntervals: [60, 120],
    schedule: createDefaultSchedule(180000, 150000, 120000, '22:00'),
  },
  {
    id: 'gym',
    name: 'Gym',
    arenaName: 'TM Fitness Studio',
    phoneCode: '+62',
    phoneNumber: '8127004455',
    email: 'gyminfo@tmsquare.com',
    address: 'Jl. Raja H. Fisabilillah No.08, Tlk. Tering, Kec. Batam Kota, Kota Batam, Kepulauan Riau 29444',
    latitude: '1.130460',
    longitude: '104.053040',
    bookingTypes: {
      court_only: true,
      court_coach: true,
      group_class: true,
    },
    hideArenaInfoInApp: false,
    bannerImage: '/images/sports/gym.png',
    floorPlanImage: '/images/sports/denah-badminton.png',
    mapPreviewImage: '/images/sports/map-preview.png',
    updatedAt: '18 Agustus 2024, 11:05',
    bookingAdvanceDays: 30,
    activeIntervals: [60],
    schedule: createDefaultSchedule(120000, 100000, 85000, '22:00'),
  },
]
