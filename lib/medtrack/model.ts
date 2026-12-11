export type Role = 'Administrator' | 'Nurse' | 'Doctor'
export type PatientStatus = 'Admitted' | 'Discharged' | 'Deceased'
export type TemperatureEntry = { id: string; date: string; celsius: number; recordedBy: string }
export type DoctorVisit = { id: string; date: string; doctor: string; note: string }
export type Facility = {
  id: string
  name: string
  shortName: string
  ward: string
  capacity: number
}
export type Patient = {
  id: string
  facilityId: string
  name: string
  age: number
  sex: 'Female' | 'Male' | 'Other'
  diagnosis: string
  room: string
  admittedAt: string
  status: PatientStatus
  temperatures: TemperatureEntry[]
  visits: DoctorVisit[]
  dischargeRecommendedAt?: string
  dischargedAt?: string
  deceasedAt?: string
}

export const facilities: Facility[] = [
  { id: 'central-city', name: 'Central City Hospital', shortName: 'Central City', ward: 'General ward', capacity: 74 },
  { id: 'riverside', name: 'Riverside Medical Center', shortName: 'Riverside', ward: 'Isolation ward', capacity: 48 },
  { id: 'northgate', name: 'Northgate Clinic', shortName: 'Northgate', ward: 'Acute care', capacity: 32 },
]

export const FEVER_THRESHOLD = 37.5
export const todayKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

const ago = (days: number) => {
  const date = new Date()
  date.setDate(date.getDate() - days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const seedPatients = (): Patient[] => [
  {
    id: 'MT-2401', facilityId: 'central-city', name: 'Amara Okafor', age: 34, sex: 'Female', diagnosis: 'Malaria', room: 'A-12', admittedAt: ago(5), status: 'Admitted',
    temperatures: [0, 1, 2, 3, 4].map((day, index) => ({ id: `t-2401-${day}`, date: ago(4 - day), celsius: [38.4, 37.9, 37.4, 37.1, 36.9][index], recordedBy: 'Nurse Ada' })),
    visits: [{ id: 'v-2401', date: ago(1), doctor: 'Dr. Mensah', note: 'Responding well to antimalarial therapy. Continue current course.' }],
  },
  {
    id: 'MT-2402', facilityId: 'central-city', name: 'Daniel Mensah', age: 52, sex: 'Male', diagnosis: 'Typhoid fever', room: 'A-08', admittedAt: ago(3), status: 'Admitted',
    temperatures: [0, 1, 2].map((day, index) => ({ id: `t-2402-${day}`, date: ago(2 - day), celsius: [38.1, 37.8, 38.0][index], recordedBy: 'Nurse Ada' })),
    visits: [],
  },
  {
    id: 'MT-2403', facilityId: 'central-city', name: 'Grace Nwosu', age: 27, sex: 'Female', diagnosis: 'Pneumonia', room: 'B-03', admittedAt: ago(6), status: 'Admitted',
    temperatures: [0, 1, 2, 3, 4].map((day, index) => ({ id: `t-2403-${day}`, date: ago(4 - day), celsius: [38.0, 37.4, 37.2, 37.1, 36.8][index], recordedBy: 'Nurse Chika' })),
    visits: [{ id: 'v-2403', date: ago(2), doctor: 'Dr. Mensah', note: 'Breathing improved. Monitor oxygen saturation.' }],
  },
  {
    id: 'MT-2404', facilityId: 'central-city', name: 'Kofi Boateng', age: 41, sex: 'Male', diagnosis: 'Dengue fever', room: 'B-11', admittedAt: ago(1), status: 'Admitted', temperatures: [], visits: [],
  },
  {
    id: 'MT-2405', facilityId: 'central-city', name: 'Laila Hassan', age: 63, sex: 'Female', diagnosis: 'Acute gastroenteritis', room: 'C-02', admittedAt: ago(4), status: 'Admitted',
    temperatures: [0, 1, 2].map((day, index) => ({ id: `t-2405-${day}`, date: ago(2 - day), celsius: [37.6, 37.1, 36.9][index], recordedBy: 'Nurse Chika' })),
    visits: [],
  },
  {
    id: 'MT-2406', facilityId: 'central-city', name: 'Samuel Adeyemi', age: 19, sex: 'Male', diagnosis: 'Malaria', room: 'A-04', admittedAt: ago(8), status: 'Discharged', dischargedAt: ago(1),
    temperatures: [0, 1, 2, 3].map((day, index) => ({ id: `t-2406-${day}`, date: ago(3 - day), celsius: [37.8, 37.2, 36.9, 36.8][index], recordedBy: 'Nurse Ada' })), visits: [],
  },
  {
    id: 'MT-3101', facilityId: 'riverside', name: 'Nadia Patel', age: 45, sex: 'Female', diagnosis: 'Viral pneumonia', room: 'ISO-02', admittedAt: ago(4), status: 'Admitted',
    temperatures: [0, 1, 2, 3].map((day, index) => ({ id: `t-3101-${day}`, date: ago(3 - day), celsius: [38.5, 37.9, 37.3, 37.0][index], recordedBy: 'Nurse Priya' })),
    visits: [{ id: 'v-3101', date: ago(1), doctor: 'Dr. Kapoor', note: 'Fever trending down. Maintain isolation precautions.' }],
  },
  {
    id: 'MT-3102', facilityId: 'riverside', name: 'Tariq Al-Mansoor', age: 58, sex: 'Male', diagnosis: 'Bacterial sepsis', room: 'ISO-05', admittedAt: ago(2), status: 'Admitted',
    temperatures: [0, 1].map((day, index) => ({ id: `t-3102-${day}`, date: ago(1 - day), celsius: [38.9, 38.2][index], recordedBy: 'Nurse Priya' })),
    visits: [],
  },
  {
    id: 'MT-3103', facilityId: 'riverside', name: 'Elena Rostova', age: 31, sex: 'Female', diagnosis: 'Influenza A', room: 'ISO-07', admittedAt: ago(6), status: 'Discharged', dischargedAt: ago(1),
    temperatures: [0, 1, 2, 3].map((day, index) => ({ id: `t-3103-${day}`, date: ago(4 - day), celsius: [38.2, 37.4, 37.0, 36.7][index], recordedBy: 'Nurse Priya' })),
    visits: [{ id: 'v-3103', date: ago(2), doctor: 'Dr. Kapoor', note: 'Cleared for discharge after 3 afebrile days.' }],
  },
  {
    id: 'MT-4201', facilityId: 'northgate', name: 'Marcus Vance', age: 49, sex: 'Male', diagnosis: 'Acute bronchitis', room: 'N-04', admittedAt: ago(3), status: 'Admitted',
    temperatures: [0, 1, 2].map((day, index) => ({ id: `t-4201-${day}`, date: ago(2 - day), celsius: [37.9, 37.3, 36.9][index], recordedBy: 'Nurse Jordan' })),
    visits: [{ id: 'v-4201', date: ago(0), doctor: 'Dr. Lin', note: 'Vitals stable. Continue bronchodilator.' }],
  },
  {
    id: 'MT-4202', facilityId: 'northgate', name: 'Hannah Kim', age: 29, sex: 'Female', diagnosis: 'Dengue fever', room: 'N-09', admittedAt: ago(1), status: 'Admitted',
    temperatures: [{ id: 't-4202-0', date: ago(1), celsius: 38.3, recordedBy: 'Nurse Jordan' }],
    visits: [],
  },
]

export const displayDate = (value: string) => new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(`${value}T12:00:00`))
