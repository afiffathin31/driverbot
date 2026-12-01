import type { AccentPreset } from '../types/domain';

export interface AccentPalette {
  id: AccentPreset;
  label: string;
  description: string;
  primary: string;
  hover: string;
  soft: string;
  tint: string;
}

export const ACCENT_PRESETS: Record<AccentPreset, AccentPalette> = {
  teal: {
    id: 'teal',
    label: 'Logistics Teal',
    description: 'Tegas dan operasional',
    primary: '#0F766E',
    hover: '#0D5F59',
    soft: '#CCFBF1',
    tint: '#F0FDFA',
  },
  navy: {
    id: 'navy',
    label: 'Command Blue',
    description: 'Korporat & omnichannel',
    primary: '#1F6FEB',
    hover: '#1A5BC4',
    soft: '#DBEAFE',
    tint: '#EFF6FF',
  },
  emerald: {
    id: 'emerald',
    label: 'Fleet Emerald',
    description: 'Segar & berorientasi SLA',
    primary: '#047857',
    hover: '#065F46',
    soft: '#D1FAE5',
    tint: '#ECFDF5',
  },
  orange: {
    id: 'orange',
    label: 'Express Orange',
    description: 'Cepat & ekspedisi',
    primary: '#C2410C',
    hover: '#9A3412',
    soft: '#FFEDD5',
    tint: '#FFF7ED',
  },
  crimson: {
    id: 'crimson',
    label: 'Cargo Crimson',
    description: 'Berani & prioritas tinggi',
    primary: '#BE123C',
    hover: '#9F1239',
    soft: '#FFE4E6',
    tint: '#FFF1F2',
  },
};
