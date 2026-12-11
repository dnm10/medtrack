'use client'

import { useState, type CSSProperties } from 'react'
import { AlertCircle, Check, Thermometer } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { StatusBadge } from '@/components/common/status-badge'
import { PatientTable } from '@/components/medtrack/patient-table'
import { initials, type MedTrackStore } from '@/components/medtrack/shared'
import { displayDate, type Patient } from '@/lib/medtrack/model'
import { statusOnDate } from '@/lib/medtrack/use-medtrack'

type NurseLogProps = {
  data: MedTrackStore
  temperature: string
  setTemperature: (value: string) => void
  onSelect: (patient: Patient) => void
}

export function NurseLog({ data, temperature, setTemperature, onSelect }: NurseLogProps) {
  const [patientId, setPatientId] = useState('')
  const current = data.active.find((patient) => patient.id === patientId)
  const alreadyRecorded = Boolean(
    current?.temperatures.some((entry) => entry.date === data.selectedDate),
  )
  const recordedCount = data.active.length - data.awaitingTemperature.length
  const progress = data.active.length ? (recordedCount / data.active.length) * 100 : 0

  return (
    <section className="workflow-grid">
      <div className="panel workflow-main">
        <div className="panel-heading">
          <div>
            <h2>Temperature rounds</h2>
            <p>Measurements due · {displayDate(data.selectedDate)}</p>
          </div>
          <span className="count-badge">{data.awaitingTemperature.length} due</span>
        </div>

        <PatientTable
          patients={data.active}
          empty="No admitted patients."
          onSelect={(patient) => {
            setPatientId(patient.id)
            onSelect(patient)
          }}
          compact
          selectedDate={data.selectedDate}
        />

        <div className="log-form">
          <div className="form-heading">
            <div className="metric-icon coral">
              <Thermometer size={18} />
            </div>
            <div>
              <b>Record a measurement</b>
              <small>
                {data.isToday ? 'One reading per patient per day' : 'Read-only on historical dates'}
              </small>
            </div>
          </div>

          <label>
            Patient
            <select
              disabled={!data.isToday}
              value={patientId}
              onChange={(event) => setPatientId(event.target.value)}
            >
              <option value="">Choose a patient</option>
              {data.active.map((patient) => (
                <option key={patient.id} value={patient.id}>
                  {patient.name} · {patient.room}
                </option>
              ))}
            </select>
          </label>

          {current && (
            <div className="patient-selected">
              <span className="avatar avatar-patient">{initials(current.name)}</span>
              <span>
                <b>{current.name}</b>
                <small>
                  {current.id} · {current.diagnosis}
                </small>
              </span>
              <StatusBadge status={statusOnDate(current, data.selectedDate)} />
            </div>
          )}

          <label>
            Temperature (°C)
            <div className="temperature-input">
              <input
                disabled={!data.isToday}
                type="number"
                min="30"
                max="45"
                step="0.1"
                placeholder="36.8"
                value={temperature}
                onChange={(event) => setTemperature(event.target.value)}
              />
              <span>°C</span>
            </div>
          </label>

          {alreadyRecorded && (
            <p className="inline-warning">
              <Check size={15} /> Temperature is already recorded for this patient on{' '}
              {displayDate(data.selectedDate)}.
            </p>
          )}

          <AppButton
            variant="primary"
            className="wide-button"
            disabled={!data.isToday || !patientId || !temperature || alreadyRecorded}
            onClick={() => {
              data.recordTemperature(patientId, Number(temperature))
              setTemperature('')
            }}
          >
            <Check size={16} /> Save measurement
          </AppButton>
        </div>
      </div>

      <aside className="panel side-panel">
        <h2>Round progress</h2>
        <p className="side-description">Daily measurements across admitted patients</p>
        <div className="round-progress">
          <div className="round-progress-ring" style={{ '--progress': `${progress}%` } as CSSProperties}>
            <strong>{recordedCount}</strong>
            <span>of {data.active.length}</span>
          </div>
        </div>
        <div className="legend-row">
          <span>
            <i className="legend-occupied" /> Recorded
          </span>
          <b>{recordedCount}</b>
        </div>
        <div className="legend-row">
          <span>
            <i className="legend-coral" /> Pending
          </span>
          <b>{data.awaitingTemperature.length}</b>
        </div>
        <div className="side-note">
          <AlertCircle size={16} />
          <p>
            Only one temperature can be saved per patient each day. Records are kept with their
            date and staff attribution.
          </p>
        </div>
      </aside>
    </section>
  )
}
