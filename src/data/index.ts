import centresJson from './centres.json'
import servicesJson from './services.json'
import slotsJson from './slots.json'

export type Centre = {
  id: string
  name: string
  aliases: string[]
  type: string
  distanceKm: number
  waitMinutes: number
  peopleAhead: number
  area: string
  address: string
}

export type Service = {
  id: string
  name: string
  aliases: string[]
}

export type Slot = {
  id: string
  label: string
  labelHi: string
  labelKn: string
  labelTa: string
}

export const centres: Centre[] = centresJson
export const services: Service[] = servicesJson
export const slots: Slot[] = slotsJson

export function getNearestCentres(count = 3): Centre[] {
  return [...centres].sort((a, b) => a.distanceKm - b.distanceKm).slice(0, count)
}
