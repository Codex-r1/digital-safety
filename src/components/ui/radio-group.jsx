import * as RadioGroupPrimitive from '@radix-ui/react-radio-group'
import { cn } from '@/lib/utils'

function RadioGroup({ className, ...props }) {
  return <RadioGroupPrimitive.Root data-slot="radio-group" className={cn('grid gap-3', className)} {...props} />
}

function RadioGroupItem({ className, ...props }) {
  return <RadioGroupPrimitive.Item data-slot="radio-group-item" className={cn(className)} {...props} />
}

export { RadioGroup, RadioGroupItem }
