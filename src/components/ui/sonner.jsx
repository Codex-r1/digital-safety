import { Toaster as Sonner } from 'sonner'

function Toaster({ theme = 'dark', ...props }) {
  return (
    <Sonner
      theme={theme}
      position="top-center"
      className="toaster group"
      style={{
        '--normal-bg': 'var(--popover)',
        '--normal-text': 'var(--popover-foreground)',
        '--normal-border': 'var(--border)',
        '--border-radius': 'var(--radius)',
      }}
      {...props}
    />
  )
}

export { Toaster }
