'use client'

import type { ButtonHTMLAttributes } from 'react'

export type AppButtonVariant = 'primary' | 'outline' | 'subtle' | 'icon' | 'text'

const variantClassMap: Record<AppButtonVariant, string> = {
  primary: 'primary-button',
  outline: 'outline-button',
  subtle: 'subtle-button',
  icon: 'icon-button',
  text: 'text-button',
}

type AppButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: AppButtonVariant
}

export function AppButton({
  variant = 'outline',
  type = 'button',
  className,
  ...props
}: AppButtonProps) {
  const classes = [variantClassMap[variant], className].filter(Boolean).join(' ')
  return <button type={type} className={classes} {...props} />
}
