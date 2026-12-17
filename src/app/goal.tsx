import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { useData } from '@/lib/store';
import { useTheme } from '@/lib/theme';
import { Button, Card, FormScreen, H1, Sub, T, toast } from '@/components/ui';

export default function Goal() {
  const th = useTheme(); const { settings, saveSettings } = useData(); const [g, setG] = useState(+settings.goal || 5);
  const step = (n: number) => <Pressable accessibilityRole="button" accessibilityLabel={n < 0 ? 'Fewer' : 'More'} onPress={() => setG(Math.max(1, Math.min(20, g + n)))} style={{ width: 52, height: 52, borderRadius: 26, borderWidth: 1, borderColor: th.edge, backgroundColor: th.card, alignItems: 'center', justifyContent: 'center' }}><T size={24}>{n < 0 ? '−' : '+'}</T></Pressable>;
  return <FormScreen title="Weekly goal" footer={<Button title="Save goal" onPress={() => { saveSettings({ goal: g }); router.back(); toast(`Goal set: ${g} a week`); }} />}>
    <View style={{ gap: 6 }}><H1 size={27}>How many touchpoints a week?</H1><Sub>Calls, coffee chats, emails and events all count. Most people start with 3 to 5.</Sub></View>
    <Card style={{ padding: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>{step(-1)}<View style={{ alignItems: 'center' }}><T mono size={44}>{g}</T><T size={13} color={th.mute}>per week</T></View>{step(1)}</Card>
  </FormScreen>;
}
