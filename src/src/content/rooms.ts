import standardImage from '../assets/standard.jpg'
import deluxeImage from '../assets/deluxe.jpg'
import suiteImage from '../assets/suite.jpg'

/**
 * Editorial room content, keyed by the backend's room type id.
 * DEMO DATA: photos are generated, and size, view and amenities are placeholders
 * until the hotel's catalogue is agreed (shared plan, phase 1 and 2).
 * Names, occupancy, availability and prices always come from the backend.
 */
export interface RoomContent {
  roomTypeId: string
  name: string
  maxGuests: number
  bed: string
  sizeSqm: number
  view: string
  image: string
  alt: string
  summary: string
  description: string
  amenities: string[]
  accessibility: string
  /** Illustrative nightly price for the catalogue before a search. Demo only. */
  fromRate: number
}

export const rooms: RoomContent[] = [
  {
    roomTypeId: 'standard',
    name: 'Standard',
    maxGuests: 2,
    bed: 'Queen bed',
    sizeSqm: 32,
    view: 'City view',
    image: standardImage,
    alt: 'Queen bed with white linens and two bedside lamps',
    summary: 'A quiet retreat with soft linens and everything you need to settle in.',
    description:
      'Calm, light-filled and practical. The Standard room has a queen bed, a work desk by the window and a rain shower.',
    amenities: ['Queen bed', 'Rain shower', 'Work desk', 'Wi-Fi', 'Tea and coffee'],
    accessibility: 'Accessible rooms with roll-in showers are available on request.',
    fromRate: 125,
  },
  {
    roomTypeId: 'deluxe',
    name: 'Deluxe',
    maxGuests: 3,
    bed: 'King bed',
    sizeSqm: 44,
    view: 'Skyline view',
    image: deluxeImage,
    alt: 'King bed, oak paneling, and floor-to-ceiling curtains',
    summary: 'Extra space to slow down, with a king bed and a spot to read.',
    description:
      'Oak panelling, a king bed and floor-to-ceiling windows on the upper floors. There is room for a third guest on a rollaway bed.',
    amenities: ['King bed', 'Soaking tub', 'Reading chair', 'Wi-Fi', 'Minibar'],
    accessibility: 'Step-free entrance; ask the hotel about accessible Deluxe rooms.',
    fromRate: 165,
  },
  {
    roomTypeId: 'suite',
    name: 'Suite',
    maxGuests: 4,
    bed: 'King bed + sofa bed',
    sizeSqm: 78,
    view: 'Panoramic view',
    image: suiteImage,
    alt: 'Suite lounge with a linen sofa and wide city-facing windows',
    summary: 'A separate lounge and generous space for a longer stay.',
    description:
      'A separate lounge with a sofa bed, a dining table for four and wide windows facing the city. Ideal for families and longer stays.',
    amenities: ['King bed', 'Sofa bed', 'Separate lounge', 'Dining table', 'Wi-Fi', 'Nespresso machine'],
    accessibility: 'Ask the hotel about step-free suites.',
    fromRate: 245,
  },
]

export function findRoom(roomTypeId: string | undefined): RoomContent | undefined {
  return rooms.find((room) => room.roomTypeId === roomTypeId)
}

export function roomIndex(roomTypeId: string): number {
  return rooms.findIndex((room) => room.roomTypeId === roomTypeId)
}
