'use client'

import { AlertCircle, Settings } from 'lucide-react'
import type { MedTrackStore } from '@/components/medtrack/shared'
import { FEVER_THRESHOLD } from '@/lib/medtrack/model'

export function SettingsPanel({ data }: { data: MedTrackStore }) {
  return (
    <section className="panel settings-panel">
      <div className="settings-title">
        <div className="metric-icon blue">
          <Settings size={19} />
        </div>
        <div>
          <h2>Discharge eligibility</h2>
          <p>
            Set the minimum consecutive fever-free days required before a patient can be recommended
            for discharge.
          </p>
        </div>
      </div>

      <div className="settings-control">
        <label htmlFor="free-days">Fever-free days</label>
        <div>
          <input
            id="free-days"
            aria-label="Fever-free days"
            type="number"
            min="1"
            max="30"
            value={data.freeDays}
            onChange={(event) =>
              data.setFreeDays(Math.max(1, Math.min(30, Number(event.target.value) || 1)))
            }
          />
          <span>consecutive days below {FEVER_THRESHOLD.toFixed(1)}°C</span>
        </div>
      </div>

      <div className="settings-info">
        <AlertCircle size={16} />
        <span>
          Only a Doctor can recommend discharge. An Administrator must approve the recommendation
          before the bed is released.
        </span>
      </div>

      <div className="settings-summary">
        <span>Ward capacity</span>
        <b>{data.facility.capacity} beds</b>
        <span>Temperature unit</span>
        <b>Celsius (°C)</b>
        <span>Fever threshold</span>
        <b>{FEVER_THRESHOLD.toFixed(1)}°C</b>
      </div>
    </section>
  )
}
