import type { LucideIcon } from "lucide-react";
import {
  AtSign,
  Briefcase,
  Camera,
  Gamepad2,
  Globe,
  GraduationCap,
  Hash,
  Headphones,
  Heart,
  House,
  Mail,
  MessageCircle,
  MessagesSquare,
  Mic,
  Music,
  Phone,
  Send,
  Users,
  Video,
} from "lucide-react";

/**
 * Neutral symbols for the channels a person creates in UwUMail's contacts (PRM): never a service's
 * name or logo, only what the channel is for. The keys are a contract: the server accepts only these
 * in `prm_channels.icon`, the apps draw them from here. Add keys, never rename or remove one
 * (stored channels keep theirs). The list is repeated in docs/icons.md, a test keeps both equal.
 */
export const CHANNEL_ICONS = {
  message: MessageCircle,
  chat: MessagesSquare,
  send: Send,
  phone: Phone,
  video: Video,
  mic: Mic,
  headphones: Headphones,
  camera: Camera,
  users: Users,
  globe: Globe,
  mail: Mail,
  at: AtSign,
  hash: Hash,
  gamepad: Gamepad2,
  music: Music,
  heart: Heart,
  home: House,
  work: Briefcase,
  school: GraduationCap,
} as const satisfies Record<string, LucideIcon>;

export type ChannelIconKey = keyof typeof CHANNEL_ICONS;

/** The keys in a fixed order (pickers show them like this). */
export const CHANNEL_ICON_KEYS = Object.keys(CHANNEL_ICONS) as ChannelIconKey[];

/** For a stored key from the server: unknown or missing keys fall back to `message`. */
export function channelIcon(key: string | null | undefined): LucideIcon {
  return Object.hasOwn(CHANNEL_ICONS, key ?? "") ? CHANNEL_ICONS[key as ChannelIconKey] : CHANNEL_ICONS.message;
}
