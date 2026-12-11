'use client'

import { ArrowUpRight, Check, ClipboardList } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { StatusBadge } from '@/components/common/status-badge'
import { initials, type MedTrackStore } from '@/components/medtrack/shared'
import { displayDate, FEVER_THRESHOLD, type Role } from '@/lib/medtrack/model'
import { statusOnDate } from '@/lib/medtrack/use-medtrack'

type DischargeQueueProps = {
  data: MedTrackStore
  role: Role
}

export function DischargeQueue({ data, role }: DischargeQueueProps) {
  const list =
    role === 'Administrator'
      ? data.recommended
      : data.active.filter(
          (patient) =>
            data.eligible(patient) ||
            Boolean(patient.dischargeRecommendedAt && patient.dischargeRecommendedAt <= data.selectedDate),
        )

  return (
    <section className="panel discharge-panel">
      <div className="panel-heading">
        <div>
          <h2>
            {role === 'Administrator'
              ? 'Awaiting administrator approval'
              : 'Discharge recommendations'}
          </h2>
          <p>
            {role === 'Administrator'
              ? 'Review each doctor recommendation before discharge.'
              : 'Patients meeting criteria can be recommended for discharge.'}
          </p>
        </div>
        <span className="count-badge">
          {list.length} patient{list.length === 1 ? '' : 's'}
        </span>
      </div>

      {list.length ? (
        <div className="discharge-list">
          {list.map((patient) => {
            const normalCount = patient.temperatures.filter(
              (entry) => entry.date <= data.selectedDate && entry.celsius < FEVER_THRESHOLD,
            ).length
            const isRecommended = Boolean(
              patient.dischargeRecommendedAt && patient.dischargeRecommendedAt <= data.selectedDate,
            )

            return (
              <article className="discharge-row" key={patient.id}>
                <div className="avatar avatar-patient">{initials(patient.name)}</div>
                <div className="discharge-info">
                  <b>{patient.name}</b>
                  <span>
                    {patient.id} · Room {patient.room} · {patient.diagnosis}
                  </span>
                  <small>
                    Admitted {displayDate(patient.admittedAt)} · {normalCount} normal reading(s)
                  </small>
                </div>
                <StatusBadge
                  status={statusOnDate(patient, data.selectedDate)}
                  recommended={isRecommended}
                />
                {role === 'Administrator' && patient.dischargeRecommendedAt ? (
                  <AppButton
                    variant="primary"
                    className="approve-button"
                    disabled={!data.isToday}
                    onClick={() => data.approveDischarge(patient.id)}
                  >
                    <Check size={15} /> Approve discharge
                  </AppButton>
                ) : role === 'Doctor' && !patient.dischargeRecommendedAt ? (
                  <AppButton
                    variant="outline"
                    disabled={!data.isToday || !data.eligible(patient)}
                    title={
                      !data.isToday
                        ? 'Switch to today to recommend'
                        : !data.eligible(patient)
                          ? `Requires ${data.freeDays} fever-free days`
                          : undefined
                    }
                    onClick={() => data.recommendDischarge(patient.id)}
                  >
                    <ArrowUpRight size={15} /> Recommend
                  </AppButton>
                ) : (
                  role === 'Doctor' && <span className="queued-text">Sent to admin</span>
                )}
              </article>
            )
          })}
        </div>
      ) : (
        <div className="empty-state">
          <ClipboardList size={23} />
          <p>
            {role === 'Administrator'
              ? 'No discharge recommendations are waiting for approval.'
              : 'No patients are currently eligible for discharge.'}
          </p>
        </div>
      )}
    </section>
  )
}
