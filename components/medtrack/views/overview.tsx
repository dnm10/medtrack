'use client'

import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  BedDouble,
  ClipboardList,
  Stethoscope,
  Thermometer,
} from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { PatientTable } from '@/components/medtrack/patient-table'
import type { MedTrackStore, View } from '@/components/medtrack/shared'
import { displayDate, type Patient, type Role } from '@/lib/medtrack/model'

type OverviewProps = {
  data: MedTrackStore
  role: Role
  onNavigate: (view: View) => void
  onSelect: (patient: Patient) => void
}

export function Overview({ data, role, onNavigate, onSelect }: OverviewProps) {
  const cards = [
    {
      label: 'Occupied beds',
      value: data.occupied,
      detail: `of ${data.facility.capacity} total beds`,
      icon: BedDouble,
      tone: 'teal',
    },
    {
      label: 'Available beds',
      value: data.available,
      detail: 'Ready for admission',
      icon: Activity,
      tone: 'blue',
    },
    {
      label: 'Ready for discharge',
      value: data.ready.length,
      detail: `${data.recommended.length} awaiting admin review`,
      icon: ArrowDownRight,
      tone: 'amber',
    },
    {
      label: 'Treatment success',
      value: `${data.stats.successRate}%`,
      detail: `${data.stats.cured} patient${data.stats.cured === 1 ? '' : 's'} discharged`,
      icon: ArrowUpRight,
      tone: 'green',
    },
  ]

  const queue =
    role === 'Nurse'
      ? data.awaitingTemperature
      : role === 'Doctor'
        ? data.awaitingVisit
        : data.active
  const queueTitle =
    role === 'Nurse'
      ? 'Temperature checks due'
      : role === 'Doctor'
        ? 'Patients awaiting review'
        : 'Currently admitted'
  const queueAction: View =
    role === 'Nurse' ? 'Temperature log' : role === 'Doctor' ? 'Doctor rounds' : 'Patients'

  return (
    <>
      <section className="metric-grid">
        {cards.map((card) => (
          <article className="metric-card" key={card.label}>
            <div className="metric-top">
              <span>{card.label}</span>
              <div className={`metric-icon ${card.tone}`}>
                <card.icon size={17} />
              </div>
            </div>
            <div className="metric-value">{card.value}</div>
            <div className="metric-detail">{card.detail}</div>
          </article>
        ))}
      </section>

      <section className="dashboard-grid">
        <div className="panel patient-panel">
          <div className="panel-heading">
            <div>
              <h2>{queueTitle}</h2>
              <p>
                {role === 'Administrator'
                  ? 'Sample census across all wards'
                  : data.isToday
                    ? 'Needs attention today'
                    : `Needs attention on ${displayDate(data.selectedDate)}`}
              </p>
            </div>
            <AppButton variant="text" onClick={() => onNavigate(queueAction)}>
              View all <ArrowUpRight size={15} />
            </AppButton>
          </div>
          <PatientTable
            patients={queue.slice(0, 5)}
            empty="Everyone is up to date."
            onSelect={onSelect}
            compact={role === 'Administrator'}
            selectedDate={data.selectedDate}
          />
        </div>

        <aside className="panel occupancy-panel">
          <div className="panel-heading">
            <div>
              <h2>Ward capacity</h2>
              <p>
                {data.facility.shortName} · {data.facility.ward}
              </p>
            </div>
            <span className="live-tag">
              <span className="online-dot" /> DEMO
            </span>
          </div>
          <div className="occupancy-number">
            <strong>{data.occupied}</strong>
            <span>/ {data.facility.capacity} beds</span>
          </div>
          <div className="occupancy-track">
            <span
              style={{ width: `${Math.min(100, (data.occupied / data.facility.capacity) * 100)}%` }}
            />
          </div>
          <div className="occupancy-legend">
            <span>
              <i className="legend-occupied" /> Occupied <b>{data.occupied}</b>
            </span>
            <span>
              <i className="legend-available" /> Available <b>{data.available}</b>
            </span>
          </div>
          <div className="occupancy-foot">
            <div className="mini-stat">
              <span>Mortality rate</span>
              <b>{data.stats.mortalityRate}%</b>
            </div>
            <div className="mini-stat">
              <span>{data.isToday ? 'Patients today' : 'Patients on date'}</span>
              <b>{data.active.length}</b>
            </div>
          </div>
        </aside>
      </section>

      <section className="panel activity-panel">
        <div className="panel-heading">
          <div>
            <h2>{data.isToday ? 'Today’s priorities' : 'Priorities for selected date'}</h2>
            <p>Workflows requiring attention</p>
          </div>
          <span className="today-label">{displayDate(data.selectedDate)}</span>
        </div>
        <div className="priority-list">
          <button
            type="button"
            onClick={() => onNavigate(role === 'Nurse' ? 'Temperature log' : 'Patients')}
          >
            <span className="priority-icon priority-coral">
              <Thermometer size={17} />
            </span>
            <span className="priority-copy">
              <b>Temperature measurements</b>
              <small>
                {data.awaitingTemperature.length} patient
                {data.awaitingTemperature.length === 1 ? '' : 's'} awaiting reading
              </small>
            </span>
            <span className="priority-count">{data.awaitingTemperature.length}</span>
            <ArrowUpRight size={16} />
          </button>

          <button type="button" onClick={() => onNavigate('Doctor rounds')}>
            <span className="priority-icon priority-blue">
              <Stethoscope size={17} />
            </span>
            <span className="priority-copy">
              <b>Doctor examinations</b>
              <small>
                {data.awaitingVisit.length} patient{data.awaitingVisit.length === 1 ? '' : 's'} not
                yet reviewed
              </small>
            </span>
            <span className="priority-count">{data.awaitingVisit.length}</span>
            <ArrowUpRight size={16} />
          </button>

          <button type="button" onClick={() => onNavigate('Discharge queue')}>
            <span className="priority-icon priority-green">
              <ClipboardList size={17} />
            </span>
            <span className="priority-copy">
              <b>Discharge approvals</b>
              <small>
                {data.recommended.length} physician recommendation
                {data.recommended.length === 1 ? '' : 's'} to review
              </small>
            </span>
            <span className="priority-count">{data.recommended.length}</span>
            <ArrowUpRight size={16} />
          </button>
        </div>
      </section>
    </>
  )
}
