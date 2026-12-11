'use client'

import { useState } from 'react'
import { ArrowUpRight, Check, FileText, Stethoscope } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { PatientTable } from '@/components/medtrack/patient-table'
import { initials, type MedTrackStore } from '@/components/medtrack/shared'
import { displayDate, FEVER_THRESHOLD, type Patient } from '@/lib/medtrack/model'

type DoctorRoundsProps = {
  data: MedTrackStore
  visitNote: string
  setVisitNote: (value: string) => void
  onSelect: (patient: Patient) => void
}

export function DoctorRounds({ data, visitNote, setVisitNote, onSelect }: DoctorRoundsProps) {
  const [patientId, setPatientId] = useState('')
  const current = data.active.find((patient) => patient.id === patientId)
  const history = current
    ? [...current.temperatures]
        .filter((entry) => entry.date <= data.selectedDate)
        .sort((a, b) => a.date.localeCompare(b.date))
    : []

  return (
    <section className="workflow-grid">
      <div className="panel workflow-main">
        <div className="panel-heading">
          <div>
            <h2>Patients for examination</h2>
            <p>
              {data.isToday
                ? 'Today’s clinical review queue'
                : `Clinical review queue · ${displayDate(data.selectedDate)}`}
            </p>
          </div>
          <span className="count-badge">{data.awaitingVisit.length} waiting</span>
        </div>

        <PatientTable
          patients={data.awaitingVisit}
          empty="All patients were reviewed on this date."
          onSelect={(patient) => {
            setPatientId(patient.id)
            onSelect(patient)
          }}
          compact
          selectedDate={data.selectedDate}
        />

        <div className="log-form doctor-form">
          <div className="form-heading">
            <div className="metric-icon blue">
              <Stethoscope size={18} />
            </div>
            <div>
              <b>Document a doctor visit</b>
              <small>
                {data.isToday
                  ? 'Review vitals and add the treatment plan'
                  : 'Read-only on historical dates'}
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
            <div className="clinical-summary">
              <div>
                <span>Diagnosis</span>
                <b>{current.diagnosis}</b>
              </div>
              <div>
                <span>Latest temperature</span>
                <b>{history[history.length - 1]?.celsius.toFixed(1) ?? '—'}°C</b>
              </div>
              <div>
                <span>Fever-free days needed</span>
                <b>{data.freeDays} days</b>
              </div>
            </div>
          )}

          <div className="temperature-history">
            <b>Temperature history</b>
            {history.length ? (
              <div className="history-bars">
                {history.slice(-7).map((entry) => (
                  <div
                    key={entry.id}
                    title={`${displayDate(entry.date)} · ${entry.celsius.toFixed(1)}°C`}
                  >
                    <span
                      className={entry.celsius >= FEVER_THRESHOLD ? 'bar-fever' : ''}
                      style={{
                        height: `${Math.max(12, Math.min(100, (entry.celsius - 35) * 55))}%`,
                      }}
                    />
                    <small>
                      {new Intl.DateTimeFormat('en', { weekday: 'short' }).format(
                        new Date(`${entry.date}T12:00:00`),
                      )}
                    </small>
                  </div>
                ))}
              </div>
            ) : (
              <p className="muted">No temperature readings recorded yet.</p>
            )}
          </div>

          <label>
            Treatment note
            <textarea
              disabled={!data.isToday}
              rows={3}
              placeholder="Assessment, plan, or follow-up instructions..."
              value={visitNote}
              onChange={(event) => setVisitNote(event.target.value)}
            />
          </label>

          <AppButton
            variant="primary"
            className="wide-button"
            disabled={!data.isToday || !patientId || !visitNote.trim()}
            onClick={() => {
              data.recordVisit(patientId, visitNote.trim())
              setVisitNote('')
            }}
          >
            <FileText size={16} /> Save visit note
          </AppButton>
        </div>
      </div>

      <aside className="panel side-panel">
        <h2>Discharge readiness</h2>
        <p className="side-description">Patients meeting the fever-free criteria</p>
        {data.ready.length ? (
          data.ready.map((patient) => (
            <div className="ready-patient" key={patient.id}>
              <span className="avatar avatar-patient">{initials(patient.name)}</span>
              <span>
                <b>{patient.name}</b>
                <small>
                  {patient.room} · {patient.diagnosis}
                </small>
              </span>
              <button
                type="button"
                disabled={!data.isToday}
                aria-label={`Recommend discharge for ${patient.name}`}
                title={data.isToday ? 'Recommend discharge' : 'Switch to today to recommend'}
                onClick={() => data.recommendDischarge(patient.id)}
              >
                <ArrowUpRight size={17} />
              </button>
            </div>
          ))
        ) : (
          <div className="empty-mini">
            <Check size={19} />
            <p>No one meets the current criteria yet.</p>
          </div>
        )}
        <div className="side-note side-note-green">
          <Check size={16} />
          <p>
            Criteria: {data.freeDays} fever-free day{data.freeDays === 1 ? '' : 's'}, set by the
            Administrator.
          </p>
        </div>
      </aside>
    </section>
  )
}
