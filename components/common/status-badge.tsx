'use client'

import type { PatientStatus } from '@/lib/medtrack/model'

type StatusBadgeProps = {
  status: PatientStatus
  recommended?: boolean
}

export function StatusBadge({ status, recommended }: StatusBadgeProps) {
  return (
    <span className={`status-badge ${status.toLowerCase()}`}>
      {recommended ? 'Awaiting approval' : status}
    </span>
  )
}
