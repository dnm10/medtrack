'use client'

import { Bell, CalendarDays, HeartPulse, LogOut, Menu, X } from 'lucide-react'
import { AppButton } from '@/components/common/button'
import { DateCalendarPopover } from '@/components/medtrack/date-calendar-popover'
import type { MedTrackStore, View } from '@/components/medtrack/shared'
import { displayDate, type Patient } from '@/lib/medtrack/model'

type TopbarProps = {
  view: View
  data: MedTrackStore
  showCalendar: boolean
  showNotifications: boolean
  onOpenMobileNav: () => void
  onToggleCalendar: () => void
  onCloseCalendar: () => void
  onToggleNotifications: () => void
  onCloseNotifications: () => void
  onSelectDeceasedPatient: (patient: Patient) => void
  onSignOut: () => void
}

export function Topbar({
  view,
  data,
  showCalendar,
  showNotifications,
  onOpenMobileNav,
  onToggleCalendar,
  onCloseCalendar,
  onToggleNotifications,
  onCloseNotifications,
  onSelectDeceasedPatient,
  onSignOut,
}: TopbarProps) {
  const formattedSelectedDate = new Intl.DateTimeFormat('en', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(new Date(`${data.selectedDate}T12:00:00`))

  const deceasedPatients = data.facilityPatients
    .filter((patient) => patient.status === 'Deceased')
    .sort((a, b) => (b.deceasedAt ?? '').localeCompare(a.deceasedAt ?? ''))

  return (
    <header className="topbar">
      <AppButton
        variant="icon"
        className="mobile-menu"
        aria-label="Open navigation"
        onClick={onOpenMobileNav}
      >
        <Menu size={20} />
      </AppButton>

      <div className="breadcrumb">
        Care operations <span>/</span> <b>{view}</b>
      </div>

      <div className="top-actions">
        <div className="calendar-wrap">
          <button
            className={`date-pill ${!data.isToday ? 'is-historical' : ''}`}
            type="button"
            aria-label={`Selected date: ${formattedSelectedDate}. Open calendar`}
            aria-expanded={showCalendar}
            aria-controls="dashboard-calendar"
            onClick={onToggleCalendar}
          >
            <CalendarDays size={15} />
            <span>{formattedSelectedDate}</span>
          </button>
          {showCalendar && (
            <DateCalendarPopover
              selectedDate={data.selectedDate}
              maxDate={data.today}
              onSelectDate={data.setSelectedDate}
              onClose={onCloseCalendar}
            />
          )}
        </div>

        <div className="notification-wrap">
          <AppButton
            variant="icon"
            className="notification"
            aria-label={`Notifications${data.stats.deceased ? `, ${data.stats.deceased} deceased patient outcomes` : ''}`}
            aria-expanded={showNotifications}
            aria-controls="outcome-notifications"
            onClick={onToggleNotifications}
          >
            <Bell size={18} />
            {data.stats.deceased > 0 && <i />}
          </AppButton>

          {showNotifications && (
            <section
              className="notification-panel"
              id="outcome-notifications"
              aria-label="Patient outcome notifications"
            >
              <div className="notification-heading">
                <div>
                  <b>Patient outcomes</b>
                  <span>{data.stats.deceased} deceased</span>
                </div>
                <AppButton
                  variant="icon"
                  aria-label="Close notifications"
                  onClick={onCloseNotifications}
                >
                  <X size={16} />
                </AppButton>
              </div>

              {data.stats.deceased ? (
                <div className="notification-list">
                  {deceasedPatients.map((patient) => (
                    <button
                      className="notification-item"
                      type="button"
                      key={patient.id}
                      onClick={() => onSelectDeceasedPatient(patient)}
                    >
                      <span className="notification-symbol">
                        <HeartPulse size={16} />
                      </span>
                      <span className="notification-copy">
                        <b>{patient.name}</b>
                        <small>
                          {patient.id} · {patient.room}
                        </small>
                        <small>
                          Recorded{' '}
                          {patient.deceasedAt
                            ? displayDate(patient.deceasedAt)
                            : 'date unavailable'}
                        </small>
                      </span>
                      <span className="notification-status">Deceased</span>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="notification-empty">
                  No deceased patient outcomes have been recorded.
                </p>
              )}
            </section>
          )}
        </div>

        <AppButton
          variant="outline"
          className="sign-out-button"
          aria-label="Sign out"
          title="Sign out"
          onClick={onSignOut}
        >
          <LogOut size={15} />
          <span className="sign-out-label">Sign out</span>
        </AppButton>
      </div>
    </header>
  )
}
