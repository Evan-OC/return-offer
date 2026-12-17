import { ActivityIndicator, View } from 'react-native';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Logo, NavBar, T, useTab } from '@/components/ui';
import Auth from '@/screens/Auth';
import Onboarding from '@/screens/Onboarding';
import Today from '@/screens/Today';
import Firms from '@/screens/Firms';
import CalendarTab from '@/screens/Calendar';
import Progress from '@/screens/Progress';
import Profile from '@/screens/Profile';

export default function Home() {
  const th = useTheme();
  const { configured, authReady, session, ready, settings, data } = useData();
  const tab = useTab();
  if (!configured) return <Center><Logo /><T w="bold" size={18}>Almost there</T><T color={th.mute} style={{ textAlign: 'center' }}>Add your Supabase URL and key to a .env file, then restart. See README.md.</T></Center>;
  if (!authReady) return <Center><ActivityIndicator /></Center>;
  if (!session) return <Auth />;
  if (!ready) return <Center><Logo /><T color={th.mute}>Loading your tracker…</T></Center>;
  if (!settings.onboarded && !data.firms.length) return <Onboarding />;
  const Tab = { today: Today, firms: Firms, calendar: CalendarTab, progress: Progress, profile: Profile }[tab];
  return <View style={{ flex: 1, backgroundColor: th.bg }}><Tab /><NavBar /></View>;
}
function Center({ children }: { children: React.ReactNode }) {
  const th = useTheme();
  return <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, padding: 32, backgroundColor: th.bg }}>{children}</View>;
}
