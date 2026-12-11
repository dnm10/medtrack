'use client'

import { ArrowDownRight, ArrowUpRight, Check, HeartPulse, Users } from 'lucide-react'
import type { MedTrackStore } from '@/components/medtrack/shared'

export function Reports({ data }: { data: MedTrackStore }) {
  const max = Math.max(1, data.stats.total)
  const completedOutcomes = data.stats.cured + data.stats.deceased

  const metrics = [
    {
      title: 'Total patient entries',
      value: data.stats.total,
      note: 'All admissions recorded',
      icon: Users,
    },
    {
      title: 'Cured & discharged',
      value: data.stats.cured,
      note: 'Completed treatment',
      icon: Check,
    },
    {
      title: 'Deceased patients',
      value: data.stats.deceased,
      note: 'Recorded by doctors',
      icon: HeartPulse,
    },
    {
      title: 'Mortality rate',
      value: `${data.stats.mortalityRate}%`,
      note: 'Of recorded outcomes',
      icon: ArrowDownRight,
    },
  ]

  return (
    <>
      <div className="report-metrics">
        {metrics.map((metric) => (
          <article className="metric-card report-card" key={metric.title}>
            <div className="metric-top">
              <span>{metric.title}</span>
              <div className="metric-icon blue">
                <metric.icon size={17} />
              </div>
            </div>
            <div className="metric-value">{metric.value}</div>
            <div className="metric-detail">{metric.note}</div>
          </article>
        ))}
      </div>

      <div className="report-grid">
        <section className="panel report-panel">
          <div className="panel-heading">
            <div>
              <h2>Patient outcomes</h2>
              <p>Share of all patient records</p>
            </div>
          </div>
          <div className="outcome-bars">
            <OutcomeBar
              label="Currently admitted"
              amount={data.active.length}
              total={max}
              color="teal"
            />
            <OutcomeBar
              label="Discharged / cured"
              amount={data.stats.cured}
              total={max}
              color="green"
            />
            <OutcomeBar
              label="Deceased"
              amount={data.stats.deceased}
              total={max}
              color="coral"
            />
          </div>
        </section>

        <section className="panel report-panel success-panel">
          <div className="metric-icon green">
            <ArrowUpRight size={18} />
          </div>
          <span>TREATMENT SUCCESS RATE</span>
          <strong>{data.stats.successRate}%</strong>
          <p>
            Based on {completedOutcomes} completed patient outcome
            {completedOutcomes === 1 ? '' : 's'}.
          </p>
          <div className="success-track">
            <span style={{ width: `${data.stats.successRate}%` }} />
          </div>
        </section>
      </div>
    </>
  )
}

function OutcomeBar({
  label,
  amount,
  total,
  color,
}: {
  label: string
  amount: number
  total: number
  color: string
}) {
  return (
    <div className="outcome-row">
      <div className="outcome-label">
        <span>{label}</span>
        <b>{amount}</b>
      </div>
      <div className="outcome-track">
        <span className={color} style={{ width: `${(amount / total) * 100}%` }} />
      </div>
    </div>
  )
}
