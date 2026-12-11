'use client'

import { useState } from 'react'
import { Search } from 'lucide-react'
import { PatientTable } from '@/components/medtrack/patient-table'
import type { MedTrackStore } from '@/components/medtrack/shared'
import type { Patient } from '@/lib/medtrack/model'
import { statusOnDate } from '@/lib/medtrack/use-medtrack'

type PatientsProps = {
  data: MedTrackStore
  onSelect: (patient: Patient) => void
  onEdit: (patient: Patient) => void
}

export function Patients({ data, onSelect, onEdit }: PatientsProps) {
  const [filter, setFilter] = useState('All patients')
  const list = data.filteredPatients.filter(
    (patient) => filter === 'All patients' || statusOnDate(patient, data.selectedDate) === filter,
  )

  return (
    <section className="panel table-panel">
      <div className="table-toolbar">
        <div className="search-box">
          <Search size={17} />
          <input
            aria-label="Search patients"
            placeholder="Search by name, ID, diagnosis..."
            value={data.search}
            onChange={(event) => data.setSearch(event.target.value)}
          />
        </div>
        <select
          className="filter-select"
          aria-label="Filter patient status"
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option>All patients</option>
          <option>Admitted</option>
          <option>Discharged</option>
          <option>Deceased</option>
        </select>
        <span className="result-count">{list.length} records</span>
      </div>

      <PatientTable
        patients={list}
        empty="No matching patients found."
        onSelect={onSelect}
        onEdit={data.isToday ? onEdit : undefined}
        showStatus
        selectedDate={data.selectedDate}
      />
    </section>
  )
}
