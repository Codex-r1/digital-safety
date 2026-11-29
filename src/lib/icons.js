import { EyeOff, HandHeart, KeyRound, MessageSquareWarning, SearchCheck, ShieldCheck } from 'lucide-react'

const icons = { MessageSquareWarning, KeyRound, EyeOff, HandHeart, SearchCheck }

export const lessonIcon = (name) => icons[name] ?? ShieldCheck
