import React, { useState, useRef, useEffect, createContext, useContext, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { theme } from '../../theme'

type DropdownMenuContextType = {
  open: boolean
  setOpen: (v: boolean) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
}

const DropdownMenuContext = createContext<DropdownMenuContextType | null>(null)

export const DropdownMenu: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false)
  const triggerRef = useRef<HTMLButtonElement | null>(null)

  useEffect(() => {
    if (!open) return
    const handler = (e: MouseEvent) => {
      if (triggerRef.current && !triggerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('click', handler)
    return () => document.removeEventListener('click', handler)
  }, [open])

  return (
    <DropdownMenuContext.Provider value={{ open, setOpen, triggerRef }}>
      {children}
    </DropdownMenuContext.Provider>
  )
}

export const DropdownMenuTrigger: React.FC<{ asChild?: boolean; children: React.ReactElement }> = ({ asChild, children }) => {
  const ctx = useContext(DropdownMenuContext)
  if (!ctx) return children

  const handleClick = (e: React.MouseEvent) => {
    ctx.setOpen(!ctx.open);
    ((children as any).props?.onClick as ((e: any) => void) | undefined)?.(e)
  }

  if (asChild) {
    return React.cloneElement(children as any, {
      ref: ctx.triggerRef as any,
      onClick: handleClick,
      'aria-expanded': ctx.open,
      'aria-haspopup': 'menu',
    })
  }

  return (
    <button ref={ctx.triggerRef as any} onClick={handleClick} aria-expanded={ctx.open} aria-haspopup="menu">
      {children}
    </button>
  )
}

export const DropdownMenuContent: React.FC<{
  children: React.ReactNode
  align?: 'start' | 'end' | 'center'
  className?: string | undefined
  style?: React.CSSProperties
}> = ({ children, align = 'center', className, style }) => {
  const ctx = useContext(DropdownMenuContext)
  const contentRef = useRef<HTMLDivElement | null>(null)
  const [position, setPosition] = useState<React.CSSProperties>({})

  const updatePosition = useCallback(() => {
    if (!ctx?.triggerRef.current || !contentRef.current) return
    const rect = ctx.triggerRef.current.getBoundingClientRect()
    const contentWidth = contentRef.current.offsetWidth
    let left = rect.left
    if (align === 'end') left = rect.right - contentWidth
    else if (align === 'center') left = rect.left + rect.width / 2 - contentWidth / 2
    setPosition({
      position: 'fixed',
      top: rect.bottom + 4,
      left: Math.max(4, left),
      zIndex: 2147483647,
    })
  }, [ctx, align])

  useEffect(() => {
    if (!ctx?.open) return
    updatePosition()
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', updatePosition, true)
    return () => {
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', updatePosition, true)
    }
  }, [ctx?.open, updatePosition])

  if (!ctx?.open) return null

  return createPortal(
    <div
      ref={contentRef}
      className={className}
      style={{
        minWidth: '160px',
        background: theme.colors.cardBackground,
        borderRadius: theme.borderRadius.md,
        boxShadow: theme.shadows.lg,
        border: `1px solid ${theme.colors.border}`,
        padding: theme.spacing.xs,
        animation: 'fadeIn 0.15s ease',
        ...position,
        ...style,
      }}
      role="menu"
    >
      {children}
    </div>,
    document.body
  )
}

export const DropdownMenuItem: React.FC<{
  children: React.ReactNode
  onClick?: () => void
  variant?: 'default' | 'destructive'
  disabled?: boolean
}> = ({ children, onClick, variant = 'default', disabled }) => {
  const ctx = useContext(DropdownMenuContext)
  return (
    <div
      role="menuitem"
      onClick={() => {
        if (!disabled) {
          ctx?.setOpen(false)
          onClick?.()
        }
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.sm,
        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
        fontSize: theme.typography.small,
        color: variant === 'destructive' ? theme.colors.danger : theme.colors.textPrimary,
        cursor: disabled ? 'not-allowed' : 'pointer',
        borderRadius: theme.borderRadius.sm,
        opacity: disabled ? 0.5 : 1,
        transition: `background ${theme.transitions.fast}`,
      }}
      onMouseEnter={e => { if (!disabled) e.currentTarget.style.background = theme.colors.surface }}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {children}
    </div>
  )
}

export const DropdownMenuSeparator: React.FC = () => (
  <div style={{ height: '1px', background: theme.colors.border, margin: `${theme.spacing.xs} 0` }} />
)

export const DropdownMenuGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>

export const DropdownMenuSub: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>

export const DropdownMenuSubTrigger: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const handler = () => setOpen(false)
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open])

  return (
    <div
      ref={ref}
      onClick={() => setOpen(!open)}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.sm,
        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
        fontSize: theme.typography.small,
        color: theme.colors.textPrimary,
        cursor: 'pointer',
        borderRadius: theme.borderRadius.sm,
        justifyContent: 'space-between',
        transition: `background ${theme.transitions.fast}`,
      }}
      onMouseEnter={e => e.currentTarget.style.background = theme.colors.surface}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {children}
      <span style={{ fontSize: '10px' }}>▶</span>
    </div>
  )
}

export const DropdownMenuSubContent: React.FC<{ children: React.ReactNode }> = ({ children }) => <>{children}</>

export const DropdownMenuRadioGroup: React.FC<{
  children: React.ReactNode
  value?: string
  onValueChange?: (v: string) => void
}> = ({ children, value, onValueChange }) => {
  return <>{React.Children.map(children, child => {
    if (React.isValidElement(child)) {
      return React.cloneElement(child as React.ReactElement<any>, { _groupValue: value, _onValueChange: onValueChange })
    }
    return child
  })}</>
}

export const DropdownMenuRadioItem: React.FC<{
  children: React.ReactNode
  value: string
  _groupValue?: string
  _onValueChange?: (v: string) => void
}> = ({ children, value, _groupValue, _onValueChange }) => {
  const ctx = useContext(DropdownMenuContext)
  const selected = _groupValue === value
  return (
    <div
      role="menuitemradio"
      aria-checked={selected}
      onClick={() => {
        _onValueChange?.(value)
        ctx?.setOpen(false)
      }}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: theme.spacing.sm,
        padding: `${theme.spacing.sm} ${theme.spacing.md}`,
        fontSize: theme.typography.small,
        color: theme.colors.textPrimary,
        cursor: 'pointer',
        borderRadius: theme.borderRadius.sm,
        transition: `background ${theme.transitions.fast}`,
      }}
      onMouseEnter={e => e.currentTarget.style.background = theme.colors.surface}
      onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <span style={{ width: '12px', fontSize: '10px' }}>{selected ? '●' : '○'}</span>
      {children}
    </div>
  )
}
