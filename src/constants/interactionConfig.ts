import {
  PhoneCall,
  MessageSquare,
  Mail,
  MapPin,
  FileText,
  type LucideIcon,
} from "lucide-react";

export type InteractionType =
  | "CALL"
  | "WHATSAPP"
  | "EMAIL"
  | "MEETING"
  | "SITE_VISIT"
  | "NOTE";

export interface InteractionTypeStyle {
  label: string;
  Icon: LucideIcon;
  badgeStyle: string;
}

export const INTERACTION_TYPES_CONFIG: Record<
  InteractionType,
  InteractionTypeStyle
> = {
  CALL: {
    label: "Call",
    Icon: PhoneCall,
    badgeStyle: "bg-sky-50 text-sky-600",
  },
  WHATSAPP: {
    label: "WhatsApp",
    Icon: MessageSquare,
    badgeStyle: "bg-emerald-50 text-emerald-600",
  },
  EMAIL: {
    label: "Email",
    Icon: Mail,
    badgeStyle: "bg-violet-50 text-violet-600",
  },
  MEETING: {
    label: "Meeting",
    Icon: MapPin,
    badgeStyle: "bg-amber-50 text-amber-600",
  },
  SITE_VISIT: {
    label: "Site Visit",
    Icon: MapPin,
    badgeStyle: "bg-amber-50 text-amber-600",
  },
  NOTE: {
    label: "Note",
    Icon: FileText,
    badgeStyle: "bg-slate-100 text-slate-600",
  },
};

export const INTERACTION_TYPES_LIST = Object.keys(
  INTERACTION_TYPES_CONFIG,
) as InteractionType[];

export const getInteractionConfig = (type: string): InteractionTypeStyle => {
  return (
    INTERACTION_TYPES_CONFIG[type as InteractionType] ||
    INTERACTION_TYPES_CONFIG.NOTE
  );
};
