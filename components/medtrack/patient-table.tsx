'use client'

import { Thermometer, Users } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { StatusBadge } from '@/components/common/status-badge'
import { initials } from '@/components/medtrack/shared'
import { displayDate, FEVER_THRESHOLD, type Patient } from '@/lib/medtrack/model'
import { statusOnDate } from '@/lib/medtrack/use-medtrack'

type PatientTableProps = {
  patients: Patient[]
  empty: string
  onSelect: (patient: Patient) => void
  onEdit?: (patient: Patient) => void
  compact?: boolean
  showStatus?: boolean
  selectedDate?: string
}

export function PatientTable({
  patients,
  empty,
  onSelect,
  onEdit,
  compact = false,
  showStatus = false,
  selectedDate,
}: PatientTableProps) {
  if (!patients.length) {
    return (
      <div className="empty-state">
        <Users size={22} />
        <p>{empty}</p>
      </div>
    )
  }

  return (
    <div className="table-scroll">
      <table className="patient-table">
        <thead>
          <tr>
            <th>Patient</th>
            <th>{compact ? 'Room' : 'Diagnosis'}</th>
            {!compact && <th>Room</th>}
            <th>Latest temp</th>
            {showStatus && <th>Status</th>}
            {!compact && <th>Admitted</th>}
            <th>
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {patients.map((patient) => {
            const temps = selectedDate
              ? patient.temperatures.filter((entry) => entry.date <= selectedDate)
              : patient.temperatures
            const lastTemp = [...temps].sort((a, b) => b.date.localeCompare(a.date))[0]
            const effectiveStatus = selectedDate
              ? statusOnDate(patient, selectedDate)
              : patient.status
            const recommended =
              effectiveStatus === 'Admitted' &&
              Boolean(
                patient.dischargeRecommendedAt &&
                  (!selectedDate || patient.dischargeRecommendedAt <= selectedDate),
              )

            return (
              <tr key={patient.id}>
                <td>
                  <button type="button" className="patient-name" onClick={() => onSelect(patient)}>
                    <span className="avatar avatar-patient">{initials(patient.name)}</span>
                    <span>
                      <b>{patient.name}</b>
                      <small>
                        {patient.id} · {patient.age} yrs
                      </small>
                    </span>
                  </button>
                </td>
                <td>{compact ? patient.room : patient.diagnosis}</td>
                {!compact && <td>{patient.room}</td>}
                <td>
                  {lastTemp ? (
                    <span
                      className={`temperature-text ${lastTemp.celsius >= FEVER_THRESHOLD ? 'fever' : ''}`}
                    >
                      <Thermometer size={14} />
                      {lastTemp.celsius.toFixed(1)}°C
                    </span>
                  ) : (
                    <span className="muted">—</span>
                  )}
                </td>
                {showStatus && (
                  <td>
                    <StatusBadge status={effectiveStatus} recommended={recommended} />
                  </td>
                )}
                {!compact && <td>{displayDate(patient.admittedAt)}</td>}
                <td>
                  <div className="patient-row-actions">
                    <AppButton
                      variant="subtle"
                      onClick={() => onSelect(patient)}
                      aria-label={`View record for ${patient.name}`}
                    >
                      Record
                    </AppButton>
                    {onEdit && effectiveStatus === 'Admitted' && (
                      <AppButton
                        variant="subtle"
                        onClick={() => onEdit(patient)}
                        aria-label={`Edit ${patient.name}`}
                      >
                        Edit
                      </AppButton>
                    )}
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
