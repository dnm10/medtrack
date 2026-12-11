'use client'

import { useState, type FormEvent } from 'react'
import { Check, Plus, X } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { todayKey, type Patient } from '@/lib/medtrack/model'

type PatientFormProps = {
  mode: 'admit' | 'edit'
  patient: Patient | null
  onClose: () => void
  onSave: (values: Partial<Patient>) => void
}

export function PatientForm({ mode, patient, onClose, onSave }: PatientFormProps) {
  const [name, setName] = useState(patient?.name ?? '')
  const [age, setAge] = useState(patient ? String(patient.age) : '')
  const [sex, setSex] = useState<Patient['sex']>(patient?.sex ?? 'Female')
  const [diagnosis, setDiagnosis] = useState(patient?.diagnosis ?? '')
  const [room, setRoom] = useState(patient?.room ?? '')
  const [error, setError] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!name.trim() || !diagnosis.trim() || !room.trim() || Number(age) < 1 || Number(age) > 120) {
      setError('Enter a name, valid age, diagnosis, and room.')
      return
    }

    const base = {
      name: name.trim(),
      age: Number(age),
      sex,
      diagnosis: diagnosis.trim(),
      room: room.trim(),
    }
    onSave(mode === 'admit' ? { ...base, admittedAt: todayKey() } : base)
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <form className="patient-modal" onSubmit={submit}>
        <div className="modal-heading">
          <div>
            <span className="eyebrow">PATIENT MANAGEMENT</span>
            <h2>{mode === 'admit' ? 'Admit new patient' : 'Update patient details'}</h2>
          </div>
          <AppButton variant="icon" aria-label="Close form" onClick={onClose}>
            <X size={19} />
          </AppButton>
        </div>

        <label>
          Full name
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Patient name"
          />
        </label>

        <div className="form-two">
          <label>
            Age
            <input
              type="number"
              min="1"
              max="120"
              value={age}
              onChange={(event) => setAge(event.target.value)}
              placeholder="Age"
            />
          </label>
          <label>
            Sex
            <select
              value={sex}
              onChange={(event) => setSex(event.target.value as Patient['sex'])}
            >
              <option>Female</option>
              <option>Male</option>
              <option>Other</option>
            </select>
          </label>
        </div>

        <label>
          Diagnosis
          <input
            value={diagnosis}
            onChange={(event) => setDiagnosis(event.target.value)}
            placeholder="Primary diagnosis"
          />
        </label>

        <label>
          Room assignment
          <input
            value={room}
            onChange={(event) => setRoom(event.target.value)}
            placeholder="e.g. A-14"
          />
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}

        <div className="modal-footer">
          <AppButton variant="outline" onClick={onClose}>
            Cancel
          </AppButton>
          <AppButton variant="primary" type="submit">
            {mode === 'admit' ? (
              <>
                <Plus size={16} /> Admit patient
              </>
            ) : (
              <>
                <Check size={16} /> Save changes
              </>
            )}
          </AppButton>
        </div>
      </form>
    </div>
  )
}
