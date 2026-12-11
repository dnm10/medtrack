import type { Role } from '@/lib/medtrack/model'
import type { useMedTrack } from '@/lib/medtrack/use-medtrack'

export type View =
  | 'Overview'
  | 'Patients'
  | 'Temperature log'
  | 'Doctor rounds'
  | 'Discharge queue'
  | 'Reports'
  | 'Settings'

export type MedTrackStore = ReturnType<typeof useMedTrack>

export const roleViews: Record<Role, View[]> = {
  Administrator: ['Overview', 'Patients', 'Discharge queue', 'Reports', 'Settings'],
  Nurse: ['Overview', 'Patients', 'Temperature log'],
  Doctor: ['Overview', 'Patients', 'Doctor rounds', 'Discharge queue'],
}

export const roleLabel: Record<Role, string> = {
  Administrator: 'Admin console',
  Nurse: 'Nursing station',
  Doctor: 'Clinical rounds',
}

export function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function viewDescription(view: View, role: Role) {
  if (view === 'Overview') {
    if (role === 'Administrator') return 'A clear picture of patient flow and ward capacity.'
    if (role === 'Nurse') return 'Your ward at a glance. Keep every observation up to date.'
    return 'Prioritize patient reviews and coordinate next steps.'
  }

  return (
    {
      Patients: 'Find, review, and manage current and past admissions.',
      'Temperature log': 'Record today’s observations and spot outstanding measurements.',
      'Doctor rounds': 'Review patients awaiting assessment and document care.',
      'Discharge queue': 'Review physician recommendations before releasing a bed.',
      Reports: 'Outcome measures across all patient records.',
      Settings: 'Configure the ward’s discharge eligibility criteria.',
    } as Record<Exclude<View, 'Overview'>, string>
  )[view]
}
