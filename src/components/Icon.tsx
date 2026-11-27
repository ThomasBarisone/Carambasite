import {
  Award, BadgeCheck, Ban, Bell, BookOpen, Briefcase, Building2, Calculator, Calendar, Car, ChevronsUp, ClipboardCheck,
  ClipboardList, Clock, Crosshair, FileDown, FileText, Flag, Flame, Gavel, Hash, HeartPulse, Home, Landmark, Layers,
  ListChecks, Lock, MapPin, Medal, Megaphone, MessageSquare, Radio, Scale, ScrollText, Search, Shield, ShieldCheck,
  Siren, Star, Swords, Target, Truck, Users, Wrench, type LucideIcon,
} from 'lucide-react'

export const ICONS: Record<string, LucideIcon> = {
  award: Award, 'badge-check': BadgeCheck, ban: Ban, bell: Bell, 'book-open': BookOpen, briefcase: Briefcase,
  building: Building2, calculator: Calculator, calendar: Calendar, car: Car, 'chevrons-up': ChevronsUp,
  'clipboard-check': ClipboardCheck, 'clipboard-list': ClipboardList, clock: Clock, crosshair: Crosshair,
  'file-down': FileDown, 'file-text': FileText, flag: Flag, flame: Flame, gavel: Gavel, hash: Hash,
  'heart-pulse': HeartPulse, home: Home, landmark: Landmark, layers: Layers, 'list-checks': ListChecks, lock: Lock,
  'map-pin': MapPin, medal: Medal, megaphone: Megaphone, message: MessageSquare, radio: Radio, scale: Scale,
  'scroll-text': ScrollText, search: Search, shield: Shield, 'shield-check': ShieldCheck, siren: Siren, star: Star,
  swords: Swords, target: Target, truck: Truck, users: Users, wrench: Wrench,
}

export const ICON_NAMES = Object.keys(ICONS)

export function Icon({ name, className = 'h-5 w-5' }: { name: string; className?: string }) {
  const C = ICONS[name] ?? FileText
  return <C className={className} aria-hidden />
}
