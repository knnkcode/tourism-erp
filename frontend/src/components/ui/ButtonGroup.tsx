import React from 'react'
import { theme } from '../../theme'

interface ButtonGroupProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

export const ButtonGroup: React.FC<ButtonGroupProps> = ({ children, className, style }) => {
  const childrenArray = React.Children.toArray(children)
  return (
    <div
      className={className}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0,
        ...style,
      }}
    >
      {childrenArray.map((child, index) => {
        if (!React.isValidElement(child)) return child
        const isFirst = index === 0
        const isLast = index === childrenArray.length - 1
        const isMiddle = !isFirst && !isLast
        const props = (child as any).props as { style?: React.CSSProperties }
        return React.cloneElement(child as React.ReactElement<any>, {
          style: {
            ...(props.style || {}),
            borderRadius: isFirst ? `${theme.borderRadius.md} 0 0 ${theme.borderRadius.md}`
              : isLast ? `0 ${theme.borderRadius.md} ${theme.borderRadius.md} 0`
              : '0',
            borderRightWidth: isMiddle || isFirst ? '1px' : undefined,
            borderRightStyle: isMiddle || isFirst ? 'solid' : undefined,
            borderRightColor: theme.colors.border,
          },
        })
      })}
    </div>
  )
}

export default ButtonGroup
