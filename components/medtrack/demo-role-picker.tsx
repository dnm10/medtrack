'use client'

import { Activity, Info } from 'lucide-react'
import { Role } from '@/lib/medtrack/model'

type DemoRoleOption = {
  label: string
  value: Role
}

const demoRoles: DemoRoleOption[] = [
  { label: 'Admin', value: 'Administrator' },
  { label: 'Doctor', value: 'Doctor' },
  { label: 'Nurse', value: 'Nurse' },
]

type DemoRolePickerProps = {
  onSelectRole: (role: Role) => void
}

export function DemoRolePicker({ onSelectRole }: DemoRolePickerProps) {
  return (
    <main className="sign-in-screen">
      <section className="sign-in-panel" aria-labelledby="demo-role-title">
        <div className="sign-in-brand">
          <span className="sign-in-mark" aria-hidden="true"><Activity size={19} /></span>
          <span><strong>MedTrack</strong><small>CARE OPERATIONS</small></span>
        </div>

        <div className="sign-in-heading">
          <p className="sign-in-eyebrow">CENTRAL CITY HOSPITAL · PUBLIC DEMO</p>
          <h1 id="demo-role-title">Choose a demo view</h1>
          <p>Preview the care workspace from a team perspective.</p>
        </div>

        <div className="role-preview-row">
          <span>Preview as</span>
          <div className="role-preview-buttons" role="group" aria-label="Choose a demo role">
            {demoRoles.map(({ label, value }) => (
              <button
                className="role-preview-button"
                key={value}
                type="button"
                aria-label={`Preview as ${label}`}
                onClick={() => onSelectRole(value)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="sign-in-note" id="demo-role-note" role="note">
          <Info size={16} aria-hidden="true" />
          <p>Public demo only. Choosing a role changes the preview; it does not sign you in or restrict access.</p>
        </div>
      </section>
    </main>
  )
}
