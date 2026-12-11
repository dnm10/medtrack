'use client'

import { useMemo, useState } from 'react'
import { facilities, FEVER_THRESHOLD, Patient, PatientStatus, Role, seedPatients, todayKey } from './model'

export function statusOnDate(patient: Patient, date: string): PatientStatus {
  if (patient.deceasedAt && patient.deceasedAt <= date) return 'Deceased'
  if (patient.dischargedAt && patient.dischargedAt <= date) return 'Discharged'
  return 'Admitted'
}

export function useMedTrack() {
  const [patients, setPatients] = useState<Patient[]>(seedPatients)
  const [facilityId, setFacilityId] = useState(facilities[0].id)
  const [role, setRole] = useState<Role>('Administrator')
  const [freeDays, setFreeDays] = useState(3)
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')
  const today = todayKey()
  const [selectedDate, setSelectedDateState] = useState(today)
  const isToday = selectedDate === today
  const setSelectedDate = (date: string) => setSelectedDateState(date > today ? today : date)
  const facility = facilities.find((item) => item.id === facilityId) ?? facilities[0]

  const facilityPatients = useMemo(() => patients.filter((patient) => patient.facilityId === facility.id), [patients, facility.id])
  const patientsOnDate = useMemo(() => facilityPatients.filter((patient) => patient.admittedAt <= selectedDate), [facilityPatients, selectedDate])
  const active = patientsOnDate.filter((patient) => statusOnDate(patient, selectedDate) === 'Admitted')
  const occupied = active.length
  const available = facility.capacity - occupied
  const awaitingTemperature = active.filter((patient) => !patient.temperatures.some((item) => item.date === selectedDate))
  const awaitingVisit = active.filter((patient) => !patient.visits.some((item) => item.date === selectedDate))
  const recommended = active.filter((patient) => Boolean(patient.dischargeRecommendedAt && patient.dischargeRecommendedAt <= selectedDate))
  const eligible = (patient: Patient) => {
    const temps = patient.temperatures.filter((entry) => entry.date <= selectedDate)
    const latestFever = temps.filter((entry) => entry.celsius >= FEVER_THRESHOLD).sort((a, b) => b.date.localeCompare(a.date))[0]
    if (!latestFever) return temps.length > 0 && temps.every((entry) => entry.celsius < FEVER_THRESHOLD) && Math.floor((new Date(`${selectedDate}T00:00:00`).getTime() - new Date(`${patient.admittedAt}T00:00:00`).getTime()) / 86400000) >= freeDays
    const daysWithoutFever = Math.floor((new Date(`${selectedDate}T00:00:00`).getTime() - new Date(`${latestFever.date}T00:00:00`).getTime()) / 86400000)
    return daysWithoutFever >= freeDays && temps.some((entry) => entry.date > latestFever.date && entry.celsius < FEVER_THRESHOLD)
  }
  const ready = active.filter(eligible)
  const cured = patientsOnDate.filter((patient) => statusOnDate(patient, selectedDate) === 'Discharged').length
  const deceased = patientsOnDate.filter((patient) => statusOnDate(patient, selectedDate) === 'Deceased').length
  const outcomes = cured + deceased
  const stats = { occupied, available, ready: ready.length, cured, deceased, total: patientsOnDate.length, successRate: outcomes ? Math.round((cured / outcomes) * 100) : 0, mortalityRate: outcomes ? Math.round((deceased / outcomes) * 100) : 0 }

  const filteredPatients = useMemo(() => patientsOnDate.filter((patient) => `${patient.name} ${patient.id} ${patient.diagnosis} ${patient.room}`.toLowerCase().includes(search.toLowerCase())), [patientsOnDate, search])
  const updatePatient = (id: string, changes: Partial<Patient>) => setPatients((list) => list.map((patient) => patient.id === id ? { ...patient, ...changes } : patient))
  const addPatient = (data: Omit<Patient, 'id' | 'facilityId' | 'status' | 'temperatures' | 'visits'>) => {
    if (!isToday) return
    if (available <= 0) return setNotice(`All ${facility.capacity} beds are occupied. Discharge a patient before admitting another.`)
    if (facilityPatients.some((patient) => patient.status === 'Admitted' && patient.room.toLowerCase() === data.room.toLowerCase())) return setNotice('That room is already assigned to an admitted patient.')
    setPatients((list) => [{ ...data, facilityId: facility.id, id: `MT-${String(2407 + list.length - 6).padStart(4, '0')}`, status: 'Admitted', temperatures: [], visits: [] }, ...list])
    setNotice('Patient admitted and room assigned.')
  }
  const recordTemperature = (id: string, celsius: number) => {
    if (!isToday) return
    if (celsius < 30 || celsius > 45) return setNotice('Enter a temperature between 30.0°C and 45.0°C.')
    const patient = patients.find((item) => item.id === id)
    if (!patient || patient.temperatures.some((entry) => entry.date === todayKey())) return setNotice('A temperature has already been recorded for this patient today.')
    updatePatient(id, { temperatures: [...patient.temperatures, { id: crypto.randomUUID(), date: todayKey(), celsius, recordedBy: role === 'Nurse' ? 'Nurse on duty' : 'Care team' }] })
    setNotice('Temperature recorded successfully.')
  }
  const recordVisit = (id: string, note: string) => {
    if (!isToday) return
    const patient = patients.find((item) => item.id === id)
    if (!patient) return
    updatePatient(id, { visits: [...patient.visits, { id: crypto.randomUUID(), date: todayKey(), doctor: 'Doctor on duty', note }] })
    setNotice('Doctor visit and treatment note saved.')
  }
  const recommendDischarge = (id: string) => {
    if (!isToday) return
    const patient = patients.find((item) => item.id === id)
    if (!patient || !eligible(patient)) return setNotice('Patient has not met the configured fever-free period yet.')
    updatePatient(id, { dischargeRecommendedAt: todayKey() })
    setNotice('Discharge recommendation sent to the Administrator queue.')
  }
  const approveDischarge = (id: string) => {
    if (!isToday) return
    updatePatient(id, { status: 'Discharged', dischargedAt: todayKey(), dischargeRecommendedAt: undefined })
    setNotice('Discharge approved. The bed is now available.')
  }
  const recordDeath = (id: string) => {
    if (!isToday) return
    updatePatient(id, { status: 'Deceased', deceasedAt: todayKey(), dischargeRecommendedAt: undefined })
    setNotice('Patient outcome recorded. Reports have been updated.')
  }
  return { patients, facilityPatients, facility, facilities, facilityId, setFacilityId, role, setRole, freeDays, setFreeDays, search, setSearch, notice, setNotice, selectedDate, setSelectedDate, isToday, today, active, occupied, available, awaitingTemperature, awaitingVisit, recommended, ready, stats, filteredPatients, eligible, addPatient, updatePatient, recordTemperature, recordVisit, recommendDischarge, approveDischarge, recordDeath }
}
