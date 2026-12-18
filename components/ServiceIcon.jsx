import {
  Briefcase,
  Factory,
  Globe,
  Handshake,
  Layers,
  Megaphone,
  Network,
  Repeat,
  Scale,
  Store,
  Truck,
  Wrench,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  megaphone: Megaphone,
  store: Store,
  factory: Factory,
  globe: Globe,
  truck: Truck,
  wrench: Wrench,
  handshake: Handshake,
  briefcase: Briefcase,
  network: Network,
  repeat: Repeat,
  zap: Zap,
  layers: Layers,
  scale: Scale,
};

export default function ServiceIcon({ name, className = 'w-5 h-5' }) {
  const Icon = ICON_MAP[name] || Briefcase;
  return <Icon className={className} aria-hidden="true" />;
}
