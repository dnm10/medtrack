'use client'

import { useState } from 'react'
import {
  Activity,
  Check,
  ChevronDown,
  ClipboardList,
  FileText,
  HeartPulse,
  LayoutDashboard,
  Settings,
  Stethoscope,
  Thermometer,
  Users,
  X,
} from 'lucide-react'
import { AppButton } from '@/components/common/button'
import type { Facility, Role } from '@/lib/medtrack/model'
import type { View } from '@/components/medtrack/shared'

const navIcon = (view: View) =>
  ({
    Overview: LayoutDashboard,
    Patients: Users,
    'Temperature log': Thermometer,
    'Doctor rounds': Stethoscope,
    'Discharge queue': ClipboardList,
    Reports: FileText,
    Settings,
  })[view]

type SidebarProps = {
  role: Role
  facility: Facility
  facilities: Facility[]
  views: View[]
  activeView: View
  recommendedCount: number
  mobileOpen: boolean
  onSelectFacility: (facilityId: string) => void
  onNavigate: (view: View) => void
  onCloseMobile: () => void
}

export function Sidebar({
  role,
  facility,
  facilities,
  views,
  activeView,
  recommendedCount,
  mobileOpen,
  onSelectFacility,
  onNavigate,
  onCloseMobile,
}: SidebarProps) {
  const [facilityOpen, setFacilityOpen] = useState(false)
  const roleCode = role === 'Administrator' ? 'AD' : role === 'Nurse' ? 'NA' : 'DR'

  return (
    <>
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark">
            <Activity size={20} strokeWidth={2.5} />
          </div>
          <div>
            <strong>MedTrack</strong>
            <span>CARE OPERATIONS</span>
          </div>
          <AppButton
            variant="icon"
            className="sidebar-close"
            aria-label="Close navigation"
            onClick={onCloseMobile}
          >
            <X size={18} />
          </AppButton>
        </div>

        <div className="facility-wrap">
          <button
            type="button"
            className="facility"
            aria-expanded={facilityOpen}
            aria-label={`Current hospital: ${facility.name}. Switch hospital`}
            onClick={() => setFacilityOpen((open) => !open)}
          >
            <div className="facility-icon">
              <HeartPulse size={18} />
            </div>
            <div>
              <b>{facility.name}</b>
              <span>
                {facility.ward} · {facility.capacity} beds
              </span>
            </div>
            <ChevronDown size={15} className={facilityOpen ? 'is-rotated' : ''} />
          </button>

          {facilityOpen && (
            <div className="facility-menu" role="menu" aria-label="Select hospital">
              {facilities.map((item) => {
                const active = item.id === facility.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={active}
                    className={`facility-option ${active ? 'is-active' : ''}`}
                    onClick={() => {
                      onSelectFacility(item.id)
                      setFacilityOpen(false)
                    }}
                  >
                    <span>
                      <b>{item.name}</b>
                      <small>
                        {item.ward} · {item.capacity} beds
                      </small>
                    </span>
                    {active && <Check size={15} />}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        <p className="nav-label">WORKSPACE</p>
        <nav className="main-nav" aria-label="Main navigation">
          {views.map((item) => {
            const Icon = navIcon(item)
            return (
              <button
                key={item}
                type="button"
                className={`nav-item ${activeView === item ? 'active' : ''}`}
                onClick={() => onNavigate(item)}
              >
                <Icon size={18} />
                <span>{item}</span>
                {item === 'Discharge queue' && recommendedCount > 0 && (
                  <i className="nav-count">{recommendedCount}</i>
                )}
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="shift-card">
            <div className="shift-top">
              <span className="online-dot" /> SHIFT STATUS
            </div>
            <strong>Day shift active</strong>
            <small>08:00 — 20:00 · Ward A–C</small>
          </div>

          <div className="profile-row" aria-label={`Public demo role: ${role}`}>
            <div className="avatar avatar-teal">{roleCode}</div>
            <div className="profile-copy">
              <b>Public demo</b>
              <span>{role}</span>
            </div>
          </div>
        </div>
      </aside>

      {mobileOpen && (
        <button
          type="button"
          className="nav-scrim"
          aria-label="Close navigation overlay"
          onClick={onCloseMobile}
        />
      )}
    </>
  )
}
