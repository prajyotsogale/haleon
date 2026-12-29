import {
  Activity, Banknote, BriefcaseBusiness, Bus, Car, Clapperboard, FileText, GraduationCap, Heart, House, Laptop,
  LayoutGrid, LifeBuoy, Lightbulb, PiggyBank, Plane, ReceiptText, ScrollText, Send, ShoppingBag, Smartphone, Tag,
  User, Users, UsersRound, Utensils, WalletCards, Bell, type LucideIcon,
} from 'lucide-react';
import type { IconName } from '@/data';

const icons: Record<IconName, LucideIcon> = {
  accounts: WalletCards,
  activity: Activity,
  audit: ScrollText,
  beneficiaries: UsersRound,
  cash: Banknote,
  dashboard: LayoutGrid,
  device: Smartphone,
  education: GraduationCap,
  entertainment: Clapperboard,
  food: Utensils,
  general: Tag,
  health: Heart,
  help: LifeBuoy,
  home: House,
  laptop: Laptop,
  notifications: Bell,
  profile: User,
  salary: BriefcaseBusiness,
  savings: PiggyBank,
  shopping: ShoppingBag,
  statements: FileText,
  transactions: ReceiptText,
  transfers: Send,
  transport: Bus,
  travel: Plane,
  users: Users,
  utilities: Lightbulb,
  vehicle: Car,
};

interface IconProps {
  name: IconName;
  size?: string;
}

export function Icon({ name, size = '1.25rem' }: IconProps) {
  const Component = icons[name];
  return <Component aria-hidden width={size} height={size} strokeWidth={1.75} />;
}
