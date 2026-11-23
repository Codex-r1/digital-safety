import { Slot } from '@radix-ui/react-slot'

export function Button({ asChild = false, variant = 'primary', className = '', ...props }) {
  const Component = asChild ? Slot : 'button'
  return (
    <Component
      className={`button button--${variant} ${className}`}
      {...(asChild ? {} : { type: 'button' })}
      {...props}
    />
  )
}
