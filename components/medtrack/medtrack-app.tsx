'use client'

import { useState } from 'react'
import { CalendarDays, Check, Plus, X } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { DemoRolePicker } from '@/components/medtrack/demo-role-picker'
import { PatientDetails } from '@/components/medtrack/patient-details'
import { PatientForm } from '@/components/medtrack/patient-form'
import { roleLabel, roleViews, viewDescription, type View } from '@/components/medtrack/shared'
import { Sidebar } from '@/components/medtrack/sidebar'
import { Topbar } from '@/components/medtrack/topbar'
import { DischargeQueue } from '@/components/medtrack/views/discharge-queue'
import { DoctorRounds } from '@/components/medtrack/views/doctor-rounds'
import { NurseLog } from '@/components/medtrack/views/nurse-log'
import { Overview } from '@/components/medtrack/views/overview'
import { Patients } from '@/components/medtrack/views/patients'
import { Reports } from '@/components/medtrack/views/reports'
import { SettingsPanel } from '@/components/medtrack/views/settings-panel'
import { displayDate, type Patient, type Role } from '@/lib/medtrack/model'
import { useMedTrack } from '@/lib/medtrack/use-medtrack'

export function MedTrackApp() {
  const data = useMedTrack()
  const [view, setView] = useState<View>('Overview')
  const [modal, setModal] = useState<'admit' | 'edit' | null>(null)
  const [selected, setSelected] = useState<Patient | null>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [showCalendar, setShowCalendar] = useState(false)
  const [showRolePicker, setShowRolePicker] = useState(true)
  const [temperature, setTemperature] = useState('')
  const [visitNote, setVisitNote] = useState('')

  const views = roleViews[data.role]
  const go = (next: View) => {
    setView(next)
    setMobileNav(false)
  }

  const greetingName =
    data.role === 'Nurse' ? 'Nursing team' : data.role === 'Doctor' ? 'Doctor' : 'Administrator'
  const title =
    view === 'Overview'
      ? `Good ${new Date().getHours() < 12 ? 'morning' : 'afternoon'}, ${greetingName}`
      : view

  const chooseDemoRole = (role: Role) => {
    data.setRole(role)
    setView('Overview')
    setShowRolePicker(false)
  }

  const signOut = () => {
    setShowNotifications(false)
    setShowCalendar(false)
    setSelected(null)
    setModal(null)
    setMobileNav(false)
    data.setNotice('')
    setShowRolePicker(true)
  }

  if (showRolePicker) return <DemoRolePicker onSelectRole={chooseDemoRole} />

  return (
    <div className="app-shell">
      <Sidebar
        role={data.role}
        facility={data.facility}
        facilities={data.facilities}
        views={views}
        activeView={view}
        recommendedCount={data.recommended.length}
        mobileOpen={mobileNav}
        onSelectFacility={(id) => {
          data.setFacilityId(id)
          setSelected(null)
          setModal(null)
          setMobileNav(false)
        }}
        onNavigate={go}
        onCloseMobile={() => setMobileNav(false)}
      />

      <main className="main-area">
        <Topbar
          view={view}
          data={data}
          showCalendar={showCalendar}
          showNotifications={showNotifications}
          onOpenMobileNav={() => setMobileNav(true)}
          onToggleCalendar={() => {
            setShowCalendar((open) => !open)
            setShowNotifications(false)
          }}
          onCloseCalendar={() => setShowCalendar(false)}
          onToggleNotifications={() => {
            setShowNotifications((open) => !open)
            setShowCalendar(false)
          }}
          onCloseNotifications={() => setShowNotifications(false)}
          onSelectDeceasedPatient={(patient) => {
            setView('Patients')
            setSelected(patient)
            setShowNotifications(false)
          }}
          onSignOut={signOut}
        />

        <div className="content-wrap">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {roleLabel[data.role]} <span className="eyebrow-dot" /> Demo ward overview
              </div>
              <h1>{title}</h1>
              <p>{viewDescription(view, data.role)}</p>
            </div>
            {view === 'Patients' && data.role === 'Administrator' && data.isToday && (
              <AppButton variant="primary" onClick={() => setModal('admit')}>
                <Plus size={17} /> Admit patient
              </AppButton>
            )}
          </div>

          {!data.isToday && (
            <div className="historical-banner" role="status">
              <CalendarDays size={15} />
              <span>
                Viewing historical snapshot for <b>{displayDate(data.selectedDate)}</b>. Editing is
                disabled for past dates.
              </span>
              <AppButton variant="subtle" onClick={() => data.setSelectedDate(data.today)}>
                Back to today
              </AppButton>
            </div>
          )}

          {data.notice && (
            <div className="toast-note" role="status">
              <Check size={16} />
              {data.notice}
              <button type="button" aria-label="Dismiss notice" onClick={() => data.setNotice('')}>
                <X size={15} />
              </button>
            </div>
          )}

          {view === 'Overview' && (
            <Overview data={data} role={data.role} onNavigate={go} onSelect={setSelected} />
          )}
          {view === 'Patients' && (
            <Patients
              data={data}
              onSelect={setSelected}
              onEdit={(patient) => {
                setSelected(patient)
                setModal('edit')
              }}
            />
          )}
          {view === 'Temperature log' && (
            <NurseLog
              data={data}
              temperature={temperature}
              setTemperature={setTemperature}
              onSelect={setSelected}
            />
          )}
          {view === 'Doctor rounds' && (
            <DoctorRounds
              data={data}
              visitNote={visitNote}
              setVisitNote={setVisitNote}
              onSelect={setSelected}
            />
          )}
          {view === 'Discharge queue' && <DischargeQueue data={data} role={data.role} />}
          {view === 'Reports' && <Reports data={data} />}
          {view === 'Settings' && <SettingsPanel data={data} />}
        </div>
      </main>

      {selected && !modal && (
        <PatientDetails
          patient={data.patients.find((patient) => patient.id === selected.id) ?? selected}
          role={data.role}
          isToday={data.isToday}
          onRecordDeath={() => {
            data.recordDeath(selected.id)
            setSelected(null)
          }}
          onClose={() => setSelected(null)}
        />
      )}

      {modal && (
        <PatientForm
          mode={modal}
          patient={selected}
          onClose={() => {
            setModal(null)
            if (modal === 'edit') setSelected(null)
          }}
          onSave={(values) => {
            if (modal === 'admit') {
              data.addPatient(
                values as Omit<Patient, 'id' | 'facilityId' | 'status' | 'temperatures' | 'visits'>,
              )
            } else if (selected) {
              data.updatePatient(selected.id, values)
            }
            setModal(null)
            setSelected(null)
          }}
        />
      )}
    </div>
  )
}
