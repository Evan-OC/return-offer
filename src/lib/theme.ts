import { useColorScheme } from 'react-native';
import { useData } from './store';

export const light = {
  bg: '#FAFAF7', card: '#FFFFFF', ink: '#111111', mute: '#6B6B6B', soft: '#3F3F3F', navInk: '#5A5A5A', line: '#F0EFEA', edge: '#E2E1DC',
  seg: '#EFEEEA', segOn: '#FFFFFF', foot: '#ECEBE6', track: '#E2E1DC', tl: '#E6E5E0', tlDot: '#C7C6C0', circle: '#BDBCB6',
  gt: '#14452F', gbar: '#14452F', tint: '#E3EEE7', navBg: 'rgba(255,255,255,0.78)', navOn: 'rgba(20,69,47,0.10)', ring: 'rgba(17,17,17,0.06)',
  fab: '#14452F', amt: '#B45309', icBg: '#EFEEEA', zero: '#ECEBE6', warnBg: '#FFF8EB', chipBg: '#E3F2E8', chipInk: '#1F5D3A', dark: false,
};
export type Theme = typeof light;
export const dark: Theme = {
  bg: '#0F100F', card: '#1A1B1A', ink: '#F2F2EF', mute: '#9A9A95', soft: '#C8C8C3', navInk: '#9A9A95', line: '#262725', edge: '#333432',
  seg: '#232422', segOn: '#3A3B39', foot: '#262725', track: '#2E2F2D', tl: '#2E2F2D', tlDot: '#4A4B48', circle: '#5A5B58',
  gt: '#8FD3AC', gbar: '#4F9E74', tint: '#22382C', navBg: 'rgba(30,31,30,0.78)', navOn: 'rgba(143,211,172,0.14)', ring: 'rgba(255,255,255,0.08)',
  fab: '#2E7D57', amt: '#F0A24B', icBg: '#262725', zero: '#2A2B29', warnBg: '#2E2414', chipBg: '#1E3328', chipInk: '#8FD3AC', dark: true,
};
export const BRAND = '#14452F';

export function useTheme(): Theme {
  const sys = useColorScheme();
  const { settings } = useData();
  const look = settings.look;
  return look === 'Dark' || (look === 'Auto' && sys === 'dark') ? dark : light;
}

export const F = {
  regular: 'Geist_400Regular', medium: 'Geist_500Medium', semibold: 'Geist_600SemiBold', bold: 'Geist_700Bold',
  serif: 'SourceSerif4_600SemiBold', mono: 'GeistMono_500Medium',
};
