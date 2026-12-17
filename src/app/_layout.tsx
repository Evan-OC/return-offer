import { useEffect } from 'react';
import { View } from 'react-native';
import { Stack, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import * as Notifications from 'expo-notifications';
import { useFonts, Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold } from '@expo-google-fonts/geist';
import { SourceSerif4_600SemiBold } from '@expo-google-fonts/source-serif-4';
import { GeistMono_500Medium } from '@expo-google-fonts/geist-mono';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { DataProvider, useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { syncReminders } from '@/lib/notify';
import { ToastHost } from '@/components/ui';
import { startPrep } from '@/lib/prep';

SplashScreen.preventAutoHideAsync();

function Shell() {
  const th = useTheme();
  const { data, ready } = useData();
  useEffect(() => { if (ready) syncReminders(data).catch(() => {}); }, [data, ready]);
  useEffect(() => {
    // Tapping a reminder opens the right screen.
    const sub = Notifications.addNotificationResponseReceivedListener((r) => {
      const d = r.notification.request.content.data as { kind?: string; id?: string };
      if (d.kind === 'thanks') router.push({ pathname: '/thanks', params: { id: d.id } });
      else if (d.kind === 'contact') router.push({ pathname: '/contact/[id]', params: { id: d.id! } });
      else if (d.kind === 'firm') router.push({ pathname: '/firm/[id]', params: { id: d.id! } });
      else if (d.kind === 'prep' && d.id) startPrep(d.id);
      else if (d.kind === 'recap') router.push('/recap');
    });
    return () => sub.remove();
  }, []);
  return <View style={{ flex: 1, backgroundColor: th.bg }}>
    <StatusBar style={th.dark ? 'light' : 'dark'} />
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: th.bg } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="firm/[id]" />
      <Stack.Screen name="contact/[id]" />
      {['log', 'add-firm', 'next-step', 'edit-contact', 'follow-up', 'edit-app', 'edit-profile', 'goal', 'import'].map((n) => <Stack.Screen key={n} name={n} options={{ presentation: 'modal' }} />)}
      {['thanks', 'recap', 'prep', 'paywall', 'delete'].map((n) => <Stack.Screen key={n} name={n} options={{ presentation: 'fullScreenModal' }} />)}
    </Stack>
    <ToastHost />
  </View>;
}

export default function RootLayout() {
  const [loaded] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, SourceSerif4_600SemiBold, GeistMono_500Medium });
  useEffect(() => { if (loaded) SplashScreen.hideAsync(); }, [loaded]);
  if (!loaded) return null;
  return <SafeAreaProvider><DataProvider><Shell /></DataProvider></SafeAreaProvider>;
}
