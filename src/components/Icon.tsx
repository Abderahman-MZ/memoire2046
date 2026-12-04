import {
  ArrowRight,
  Box,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  CircleHelp,
  Compass,
  ExternalLink,
  Globe,
  LayoutGrid,
  List,
  Maximize,
  Menu,
  Pause,
  Play,
  Search,
  Volume2,
  VolumeX,
  X,
  type LucideIcon,
} from 'lucide-react'

const ICONS: Record<string, LucideIcon> = {
  search: Search,
  guide: Compass,
  sound: Volume2,
  mute: VolumeX,
  menu: Menu,
  close: X,
  chevron: ChevronDown,
  arrow: ArrowRight,
  external: ExternalLink,
  cube: Box,
  grid: LayoutGrid,
  fullscreen: Maximize,
  help: CircleHelp,
  play: Play,
  pause: Pause,
  list: List,
  left: ChevronLeft,
  right: ChevronRight,
  up: ChevronUp,
  down: ChevronDown,
  globe: Globe,
}

export type IconName = keyof typeof ICONS

export function Icon({ name, size = 20, className = '' }: { name: IconName; size?: number; className?: string }) {
  const C = ICONS[name]
  return <C size={size} strokeWidth={1.8} className={className} aria-hidden="true" />
}