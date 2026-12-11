'use client'

import { useState } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { AppButton } from '@/components/common/button'

type DateCalendarPopoverProps = {
  selectedDate: string
  maxDate: string
  onSelectDate: (date: string) => void
  onClose: () => void
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']

function parseDate(value: string) {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

function formatKey(year: number, monthIndex: number, day: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function DateCalendarPopover({ selectedDate, maxDate, onSelectDate, onClose }: DateCalendarPopoverProps) {
  const initial = parseDate(selectedDate)
  const [viewMonth, setViewMonth] = useState(() => new Date(initial.getFullYear(), initial.getMonth(), 1))

  const year = viewMonth.getFullYear()
  const month = viewMonth.getMonth()
  const firstDayOfWeek = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const maxParsed = parseDate(maxDate)
  const canGoNext = year < maxParsed.getFullYear() || (year === maxParsed.getFullYear() && month < maxParsed.getMonth())

  const monthLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric' }).format(viewMonth)
  const cells: Array<number | null> = [
    ...Array.from({ length: firstDayOfWeek }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ]

  return (
    <section className="calendar-popover" id="dashboard-calendar" aria-label="Choose dashboard date">
      <div className="calendar-header">
        <AppButton
          variant="icon"
          aria-label="Previous month"
          onClick={() => setViewMonth(new Date(year, month - 1, 1))}
        >
          <ChevronLeft size={16} />
        </AppButton>
        <b>{monthLabel}</b>
        <div className="calendar-header-actions">
          <AppButton
            variant="icon"
            aria-label="Next month"
            disabled={!canGoNext}
            onClick={() => setViewMonth(new Date(year, month + 1, 1))}
          >
            <ChevronRight size={16} />
          </AppButton>
          <AppButton variant="icon" aria-label="Close calendar" onClick={onClose}>
            <X size={15} />
          </AppButton>
        </div>
      </div>

      <div className="calendar-weekdays" aria-hidden="true">
        {WEEKDAYS.map((day) => <span key={day}>{day}</span>)}
      </div>

      <div className="calendar-grid" role="grid" aria-label={monthLabel}>
        {cells.map((day, index) => {
          if (!day) return <span className="calendar-empty" key={`empty-${index}`} />
          const key = formatKey(year, month, day)
          const disabled = key > maxDate
          const isSelected = key === selectedDate
          const isToday = key === maxDate
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              className={`calendar-day ${isSelected ? 'is-selected' : ''} ${isToday ? 'is-today' : ''}`}
              aria-label={key}
              aria-pressed={isSelected}
              onClick={() => {
                onSelectDate(key)
                onClose()
              }}
            >
              {day}
            </button>
          )
        })}
      </div>

      <div className="calendar-footer">
        <AppButton
          variant="subtle"
          disabled={selectedDate === maxDate}
          onClick={() => {
            onSelectDate(maxDate)
            onClose()
          }}
        >
          Jump to today
        </AppButton>
      </div>
    </section>
  )
}
