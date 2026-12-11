'use client'

import { HeartPulse, ShieldCheck, X } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { StatusBadge } from '@/components/common/status-badge'
import { initials } from '@/components/medtrack/shared'
import { displayDate, FEVER_THRESHOLD, type Patient, type Role } from '@/lib/medtrack/model'

type PatientDetailsProps = {
  patient: Patient
  role: Role
  isToday: boolean
  onRecordDeath: () => void
  onClose: () => void
}

export function PatientDetails({
  patient,
  role,
  isToday,
  onRecordDeath,
  onClose,
}: PatientDetailsProps) {
  const readings = [...patient.temperatures].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="patient-drawer"
        onClick={(event) => event.stopPropagation()}
        aria-label={`Patient details for ${patient.name}`}
      >
        <div className="drawer-heading">
          <div>
            <span className="eyebrow">PATIENT RECORD</span>
            <AppButton variant="icon" aria-label="Close patient details" onClick={onClose}>
              <X size={19} />
            </AppButton>
          </div>
          <div className="drawer-patient">
            <div className="avatar avatar-large">{initials(patient.name)}</div>
            <div>
              <h2>{patient.name}</h2>
              <span>
                {patient.id} · {patient.age} yrs · {patient.sex}
              </span>
            </div>
          </div>
          <StatusBadge
            status={patient.status}
            recommended={Boolean(patient.dischargeRecommendedAt)}
          />
        </div>

        <div className="drawer-section">
          <h3>Admission details</h3>
          <div className="detail-grid">
            <div>
              <span>Diagnosis</span>
              <b>{patient.diagnosis}</b>
            </div>
            <div>
              <span>Room</span>
              <b>{patient.room}</b>
            </div>
            <div>
              <span>Admitted</span>
              <b>{displayDate(patient.admittedAt)}</b>
            </div>
            <div>
              <span>Current status</span>
              <b>{patient.status}</b>
            </div>
          </div>
        </div>

        <div className="drawer-section">
          <h3>
            Temperature history <small>°C</small>
          </h3>
          {readings.length ? (
            <div className="drawer-history">
              {readings.map((entry) => (
                <div key={entry.id}>
                  <span
                    className={`reading-dot ${entry.celsius >= FEVER_THRESHOLD ? 'is-fever' : ''}`}
                  />
                  <span>
                    {displayDate(entry.date)}
                    <small>{entry.recordedBy}</small>
                  </span>
                  <b className={entry.celsius >= FEVER_THRESHOLD ? 'fever' : ''}>
                    {entry.celsius.toFixed(1)}°C
                  </b>
                </div>
              ))}
            </div>
          ) : (
            <p className="muted">No readings recorded yet.</p>
          )}
        </div>

        <div className="drawer-section">
          <h3>Doctor notes</h3>
          {patient.visits.length ? (
            patient.visits
              .slice()
              .reverse()
              .map((visit) => (
                <article className="doctor-note" key={visit.id}>
                  <div>
                    <b>{visit.doctor}</b>
                    <span>{displayDate(visit.date)}</span>
                  </div>
                  <p>{visit.note}</p>
                </article>
              ))
          ) : (
            <p className="muted">No doctor visits recorded yet.</p>
          )}
        </div>

        {patient.dischargeRecommendedAt && (
          <div className="drawer-callout">
            <ShieldCheck size={16} /> Discharge recommended on{' '}
            {displayDate(patient.dischargeRecommendedAt)}
          </div>
        )}

        {role === 'Doctor' && isToday && patient.status === 'Admitted' && (
          <AppButton
            variant="outline"
            className="death-button"
            onClick={() => {
              if (
                window.confirm(
                  `Record ${patient.name} as deceased? This updates the mortality report and releases the bed.`,
                )
              ) {
                onRecordDeath()
              }
            }}
          >
            <HeartPulse size={15} /> Record patient death
          </AppButton>
        )}
      </aside>
    </div>
  )
}
