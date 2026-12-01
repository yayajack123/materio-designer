import {
  createInitialSportArenas,
  formatUpdatedTimestamp,
  type BookingTypeKey,
  type DaySchedule,
  type SessionIntervalMinutes,
  type SportArena,
  type SportDayKey,
} from '@/data/sportsArena'

export interface SportBasicUpdatePayload {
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
}

export interface OperatingHourPatch {
  dayKey: SportDayKey
  startTime: string
  endTime: string
}

export interface DayPricingPatch {
  dayKey: SportDayKey
  price1Hour: number
  price2Hour: number
  priceMember: number
}

export interface SessionConfigPatch {
  bookingAdvanceDays: number
  activeIntervals: SessionIntervalMinutes[]
}

export function useSportsArenaDemo() {
  const sports = useState<SportArena[]>('demo-sports-arenas', () => createInitialSportArenas())

  const getSportById = (id: string) =>
    computed(() => sports.value.find(item => item.id === id))

  const updateSportBasic = (id: string, payload: SportBasicUpdatePayload) => {
    const index = sports.value.findIndex(item => item.id === id)
    if (index === -1)
      return false

    const current = sports.value[index]
    sports.value[index] = {
      ...current,
      ...payload,
      bookingTypes: { ...payload.bookingTypes },
      updatedAt: formatUpdatedTimestamp(),
    }

    return true
  }

  const updateOperatingHours = (id: string, hours: OperatingHourPatch[]) => {
    const index = sports.value.findIndex(item => item.id === id)
    if (index === -1)
      return false

    const hourMap = new Map(hours.map(item => [item.dayKey, item]))
    const current = sports.value[index]
    const nextSchedule: DaySchedule[] = current.schedule.map((day) => {
      const patch = hourMap.get(day.dayKey)
      if (!patch)
        return day

      return {
        ...day,
        startTime: patch.startTime,
        endTime: patch.endTime,
      }
    })

    sports.value[index] = {
      ...current,
      schedule: nextSchedule,
      updatedAt: formatUpdatedTimestamp(),
    }

    return true
  }

  const updateDayPricing = (id: string, patch: DayPricingPatch) => {
    const index = sports.value.findIndex(item => item.id === id)
    if (index === -1)
      return false

    const current = sports.value[index]
    sports.value[index] = {
      ...current,
      schedule: current.schedule.map(day => (
        day.dayKey === patch.dayKey
          ? {
              ...day,
              price1Hour: patch.price1Hour,
              price2Hour: patch.price2Hour,
              priceMember: patch.priceMember,
            }
          : day
      )),
      updatedAt: formatUpdatedTimestamp(),
    }

    return true
  }

  const updateSessionConfig = (id: string, patch: SessionConfigPatch) => {
    const index = sports.value.findIndex(item => item.id === id)
    if (index === -1)
      return false

    const current = sports.value[index]
    sports.value[index] = {
      ...current,
      bookingAdvanceDays: patch.bookingAdvanceDays,
      activeIntervals: [...patch.activeIntervals],
      updatedAt: formatUpdatedTimestamp(),
    }

    return true
  }

  return {
    sports,
    getSportById,
    updateSportBasic,
    updateOperatingHours,
    updateDayPricing,
    updateSessionConfig,
  }
}
