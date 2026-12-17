// Shared building blocks, sized and colored to match the Claude Design mockups.
import React, { useSyncExternalStore } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleProp, Text, TextInput, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import DateTimePicker from '@react-native-community/datetimepicker';
import { router } from 'expo-router';
import { BRAND, F, Theme, useTheme } from '@/lib/theme';
import { avatarColor, initials, markOf, parse, ymd } from '@/lib/domain';

/* ---------- text ---------- */
type W = 'regular' | 'medium' | 'semibold' | 'bold';
export function T({ w = 'regular', size = 15, color, serif, mono, style, ...p }: TextProps & { w?: W; size?: number; color?: string; serif?: boolean; mono?: boolean }) {
  const th = useTheme();
  const fam = serif ? F.serif : mono ? F.mono : F[w];
  return <Text {...p} style={[{ fontFamily: fam, fontSize: size, color: color ?? th.ink }, serif && { letterSpacing: -0.02 * size }, style]} />;
}
export const H1 = ({ children, size = 34, style }: { children: React.ReactNode; size?: number; style?: StyleProp<TextStyle> }) => <T serif size={size} style={[{ lineHeight: size * 1.05 }, style]} accessibilityRole="header">{children}</T>;
export const H2 = ({ children }: { children: React.ReactNode }) => <T w="semibold" size={15} accessibilityRole="header" style={{ letterSpacing: -0.15 }}>{children}</T>;
export const Sub = ({ children, style }: { children: React.ReactNode; style?: StyleProp<TextStyle> }) => { const th = useTheme(); return <T size={15} color={th.mute} style={style}>{children}</T>; };

/* ---------- icons ---------- */
export const P = {
  back: '<path d="M15 18l-6-6 6-6"/>', chev: '<path d="M9 6l6 6-6 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', check: '<path d="M20 6L9 17l-5-5"/>',
  okc: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>', plusc: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', minusc: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>', li: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
  phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>', down: '<path d="M12 3v12M7 10l5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', building: '<path d="M4 20V8l8-4 8 4v12M9 20v-6h6v6M3 20h18"/>',
  chart: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="11" rx="1"/><rect x="17" y="4" width="4" height="7" rx="1"/>',
  cal: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
  cards: '<rect x="3" y="6" width="14" height="14" rx="2"/><path d="M7 2h12a2 2 0 0 1 2 2v12"/>', star: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18v.01"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
};
export function Icon({ d, size = 20, color, w = 2 }: { d: string; size?: number; color?: string; w?: number }) {
  const th = useTheme();
  return <SvgXml width={size} height={size} xml={`<svg viewBox="0 0 24 24" fill="none" stroke="${color ?? th.ink}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`} />;
}
export const LOGO_XML = `<svg viewBox="0 0 100 100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1D5C40"/><stop offset="1" stop-color="#0E3122"/></linearGradient></defs><rect width="100" height="100" fill="url(#g)"/><path d="M 63.2 33.2 A 23 23 0 1 1 36.8 33.2" fill="none" stroke="#F4EDE0" stroke-width="7" stroke-linecap="round"/><path d="M 43.4 28.6 L 40.0 39.5 L 32.0 28.0 Z" fill="#F4EDE0" stroke="#F4EDE0" stroke-width="1.5" stroke-linejoin="round"/><path d="M 39.5 52.5 L 46.5 59.5 L 61 45" fill="none" stroke="#C9A45C" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const Logo = ({ size = 56 }: { size?: number }) => <View style={{ width: size, height: size, borderRadius: size * 0.23, overflow: 'hidden' }}><SvgXml xml={LOGO_XML} width={size} height={size} /></View>;

/* ---------- surfaces ---------- */
export const shadow = (th: Theme): ViewStyle => ({ shadowColor: '#111', shadowOpacity: th.dark ? 0 : 0.05, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, borderWidth: th.dark ? 1 : 0.5, borderColor: th.ring });
export function Card({ children, style, onPress, label }: { children: React.ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; label?: string }) {
  const th = useTheme();
  const s: StyleProp<ViewStyle> = [{ backgroundColor: th.card, borderRadius: 12, overflow: 'hidden' }, shadow(th), style];
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s, pressed && { opacity: 0.7 }]}>{children}</Pressable> : <View style={s}>{children}</View>;
}
/** A list row inside a Card. Draws the hairline above every row but the first. */
export function Row({ children, onPress, first, style, label, tight }: { children: React.ReactNode; onPress?: () => void; first?: boolean; style?: StyleProp<ViewStyle>; label?: string; tight?: boolean }) {
  const th = useTheme();
  const s: StyleProp<ViewStyle> = [{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: tight ? 8 : 12, minHeight: 44 }, !first && { borderTopWidth: 1, borderTopColor: th.line }, style];
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [s, pressed && { backgroundColor: th.seg }]}>{children}</Pressable> : <View style={s}>{children}</View>;
}
export const RowText = ({ title, sub }: { title: string; sub?: string }) => { const th = useTheme(); return <View style={{ flex: 1, minWidth: 0 }}><T w="semibold">{title}</T>{!!sub && <T size={13} color={th.mute}>{sub}</T>}</View>; };
export function Badge({ text, tone }: { text: string; tone: string }) {
  const th = useTheme();
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 }}><View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: tone }} /><T w="medium" size={13} color={th.soft}>{text}</T></View>;
}
export function Mark({ name, size = 34 }: { name: string; size?: number }) {
  const [i, c] = markOf(name);
  const r = ({ 22: 6, 34: 9, 40: 11, 48: 13 } as Record<number, number>)[size] ?? Math.round(size * 0.27);
  const fs = ({ 22: 9, 34: 12, 40: 14, 48: 17 } as Record<number, number>)[size] ?? Math.round(size * 0.34);
  return <View style={{ width: size, height: size, borderRadius: r, backgroundColor: c, alignItems: 'center', justifyContent: 'center' }}><T w="bold" size={fs} color="#FFFFFF" style={{ letterSpacing: -0.3 }}>{i}</T></View>;
}
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: avatarColor(name), alignItems: 'center', justifyContent: 'center' }}><T w="semibold" size={Math.round(size * 0.36)} color="#FFFFFF">{initials(name)}</T></View>;
}
export function Section({ title, children, right }: { title?: string; children: React.ReactNode; right?: React.ReactNode }) {
  return <View style={{ gap: 8 }}>{(title || right) && <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>{title ? <H2>{title}</H2> : <View />}{right}</View>}{children}</View>;
}
export function Empty({ icon, title, text, children }: { icon: string; title: string; text: string; children?: React.ReactNode }) {
  const th = useTheme();
  return <Card style={{ padding: 28, paddingHorizontal: 20, alignItems: 'center', gap: 10 }}>
    <View style={{ width: 56, height: 56, borderRadius: 28, backgroundColor: th.icBg, alignItems: 'center', justifyContent: 'center' }}><Icon d={icon} size={24} w={1.8} /></View>
    <T w="bold" size={18} style={{ textAlign: 'center' }}>{title}</T>
    <T size={14} color={th.mute} style={{ textAlign: 'center', lineHeight: 20, maxWidth: 280 }}>{text}</T>
    {children && <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 8 }}>{children}</View>}
  </Card>;
}

/* ---------- controls ---------- */
export function Seg<V extends string>({ options, value, onChange, small }: { options: [V, string][]; value: V; onChange: (v: V) => void; small?: boolean }) {
  const th = useTheme();
  return <View style={{ flexDirection: 'row', gap: small ? 6 : 4, backgroundColor: th.seg, borderRadius: 12, padding: 4 }} accessibilityRole="tablist">
    {options.map(([v, l]) => { const on = v === value; return <Pressable key={v} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => { Haptics.selectionAsync(); onChange(v); }} style={[{ flex: 1, minHeight: 40, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 }, on && { backgroundColor: th.segOn, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } }]}>
      <T w={on ? 'semibold' : 'medium'} size={small ? 13 : 14} color={on ? th.ink : th.mute} numberOfLines={1}>{l}</T></Pressable>; })}
  </View>;
}
export function Pills<V extends string>({ options, selected, onToggle }: { options: [V, string][]; selected: V[]; onToggle: (v: V) => void }) {
  const th = useTheme();
  return <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{options.map(([v, l]) => { const on = selected.includes(v); return <Pressable key={v} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => { Haptics.selectionAsync(); onToggle(v); }} style={{ minHeight: 40, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, borderColor: on ? BRAND : th.edge, backgroundColor: on ? BRAND : th.card, justifyContent: 'center' }}><T w={on ? 'semibold' : 'medium'} size={14} color={on ? '#FFFFFF' : th.soft}>{l}</T></Pressable>; })}</View>;
}
export const Label = ({ children }: { children: React.ReactNode }) => { const th = useTheme(); return <T w="semibold" size={13} color={th.soft}>{children}</T>; };
export function Field({ label, value, onChange, placeholder, area, height, keyboard, autoCap = 'sentences', hint, secure }: { secure?: boolean; label: string; value: string; onChange: (v: string) => void; placeholder?: string; area?: boolean; height?: number; keyboard?: 'email-address' | 'phone-pad' | 'url' | 'default'; autoCap?: 'none' | 'sentences' | 'words'; hint?: string }) {
  const th = useTheme();
  return <View style={{ gap: 6 }}><Label>{label}</Label>
    <TextInput value={value} onChangeText={onChange} placeholder={placeholder} placeholderTextColor={th.mute} multiline={area} secureTextEntry={secure} keyboardType={keyboard} autoCapitalize={autoCap} autoCorrect={!keyboard || keyboard === 'default'} accessibilityLabel={label}
      style={{ minHeight: area ? height ?? 60 : 44, borderWidth: 1, borderColor: th.edge, borderRadius: 12, paddingHorizontal: 12, paddingTop: area ? 10 : 0, paddingBottom: area ? 10 : 0, fontSize: 16, fontFamily: F.regular, color: th.ink, backgroundColor: th.card, textAlignVertical: area ? 'top' : 'center' }} />
    {!!hint && <T size={12} color={th.mute}>{hint}</T>}</View>;
}
export function DateField({ label, value, onChange, mode = 'date' }: { label: string; value: string; onChange: (v: string) => void; mode?: 'date' | 'time' }) {
  const th = useTheme();
  const d = mode === 'date' ? (value ? parse(value) : new Date()) : (() => { const x = new Date(); if (value) { const [h, m] = value.split(':').map(Number); x.setHours(h, m, 0, 0); } return x; })();
  return <View style={{ gap: 6 }}><Label>{label}</Label>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      <DateTimePicker value={d} mode={mode} display="compact" themeVariant={th.dark ? 'dark' : 'light'} accentColor={BRAND}
        onChange={(_e, x) => { if (!x) return; onChange(mode === 'date' ? ymd(x) : `${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`); }} />
      {!value && <T size={13} color={th.mute}>Not set</T>}
    </View></View>;
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <Pressable accessibilityRole="switch" accessibilityState={{ checked: on }} accessibilityLabel={label} onPress={() => { Haptics.selectionAsync(); onChange(!on); }} style={{ width: 50, height: 30, borderRadius: 15, backgroundColor: on ? BRAND : '#D6D5D0', padding: 3 }}>
    <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#FFFFFF', marginLeft: on ? 20 : 0, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 1, shadowOffset: { width: 0, height: 1 } }} /></Pressable>;
}
export function Button({ title, onPress, kind = 'primary', disabled, danger }: { title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'text'; disabled?: boolean; danger?: boolean }) {
  const th = useTheme();
  if (kind === 'text') return <Pressable accessibilityRole="button" onPress={onPress} style={{ minHeight: 44, alignSelf: 'center', justifyContent: 'center', paddingHorizontal: 12 }}><T w="semibold" color={danger ? '#B42318' : th.gt}>{title}</T></Pressable>;
  const bg = disabled ? th.zero : kind === 'ghost' ? th.card : danger ? '#B42318' : BRAND;
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
    style={({ pressed }) => [{ height: 52, borderRadius: 12, backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.85 : 1 }, kind === 'ghost' && { borderWidth: 1, borderColor: th.edge }]}>
    <T w="semibold" size={16} color={disabled ? th.mute : kind === 'ghost' ? th.ink : '#FFFFFF'}>{title}</T></Pressable>;
}
export function Circle({ onPress, dashed, label }: { onPress?: () => void; dashed?: boolean; label?: string }) {
  const th = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} hitSlop={12} style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: th.circle, borderStyle: dashed ? 'dashed' : 'solid' }} />;
}

/* ---------- screen shells ---------- */
export function Screen({ children, top = 48, gap = 16, bottom = 120, refresh }: { children: React.ReactNode; top?: number; gap?: number; bottom?: number; refresh?: React.ReactElement }) {
  const th = useTheme(); const ins = useSafeAreaInsets();
  return <ScrollView style={{ flex: 1, backgroundColor: th.bg }} contentContainerStyle={{ paddingTop: Math.max(ins.top, 20) + top - 20, paddingHorizontal: 20, paddingBottom: bottom + ins.bottom, gap }} keyboardShouldPersistTaps="handled" refreshControl={refresh}>{children}</ScrollView>;
}
export function FormScreen({ left = 'Cancel', title, right, children, footer, onLeft }: { left?: string; title: string; right?: React.ReactNode; children: React.ReactNode; footer?: React.ReactNode; onLeft?: () => void }) {
  const th = useTheme(); const ins = useSafeAreaInsets();
  return <KeyboardAvoidingView style={{ flex: 1, backgroundColor: th.bg }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
    <ScrollView contentContainerStyle={{ paddingTop: Math.max(ins.top, 16) + 8, paddingHorizontal: 20, paddingBottom: 40, gap: 16 }} keyboardShouldPersistTaps="handled">
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
        <Pressable accessibilityRole="button" onPress={onLeft ?? (() => router.back())} hitSlop={8} style={{ minWidth: 60 }}><T w="medium">{left}</T></Pressable>
        <T w="bold" size={17} accessibilityRole="header">{title}</T>
        <View style={{ minWidth: 60, alignItems: 'flex-end' }}>{right}</View>
      </View>
      {children}
    </ScrollView>
    {footer && <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: ins.bottom + 12, borderTopWidth: 1, borderTopColor: th.foot, backgroundColor: th.bg, gap: 8 }}>{footer}</View>}
  </KeyboardAvoidingView>;
}
export function BackBar({ label, right }: { label: string; right?: React.ReactNode }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44 }}>
    <Pressable accessibilityRole="button" accessibilityLabel={`Back to ${label}`} onPress={() => router.back()} hitSlop={8} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: -6 }}><Icon d={P.back} size={22} /><T w="medium">{label}</T></Pressable>
    {right}
  </View>;
}
export const EditLink = ({ onPress }: { onPress: () => void }) => <Pressable accessibilityRole="button" onPress={onPress} hitSlop={8}><T w="semibold">Edit</T></Pressable>;

/* ---------- tab bar (floating glass, like the mockups) ---------- */
export type TabKey = 'today' | 'firms' | 'calendar' | 'progress' | 'profile';
let currentTab: TabKey = 'today'; const tabListeners = new Set<() => void>();
export const setTab = (t: TabKey) => { currentTab = t; tabListeners.forEach((l) => l()); };
export const useTab = () => useSyncExternalStore((l) => { tabListeners.add(l); return () => tabListeners.delete(l); }, () => currentTab);
const TABS: [TabKey, string, string][] = [['today', 'Today', P.okc], ['firms', 'Firms', P.building], ['calendar', 'Calendar', P.cal], ['progress', 'Progress', P.chart], ['profile', 'Profile', P.user]];
export function NavBar() {
  const th = useTheme(); const ins = useSafeAreaInsets(); const cur = useTab();
  return <View style={{ position: 'absolute', left: 14, right: 14, bottom: Math.max(ins.bottom, 12) + 6, height: 62, borderRadius: 31, overflow: 'hidden', borderWidth: 1, borderColor: th.ring, shadowColor: '#111', shadowOpacity: 0.14, shadowRadius: 15, shadowOffset: { width: 0, height: 10 } }}>
    <BlurView intensity={60} tint={th.dark ? 'dark' : 'light'} style={{ flex: 1, flexDirection: 'row', padding: 5, backgroundColor: th.navBg }}>
      {TABS.map(([k, l, d]) => { const on = k === cur; return <Pressable key={k} accessibilityRole="tab" accessibilityState={{ selected: on }} accessibilityLabel={l}
        onPress={() => { Haptics.selectionAsync(); setTab(k); if (router.canDismiss()) router.dismissAll(); }}
        style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 2, borderRadius: 26, backgroundColor: on ? th.navOn : 'transparent' }}>
        <Icon d={d} size={21} w={on ? 2.2 : 1.8} color={on ? th.gt : th.navInk} /><T w={on ? 'semibold' : 'medium'} size={10.5} color={on ? th.gt : th.navInk}>{l}</T></Pressable>; })}
    </BlurView></View>;
}
export function Fab({ onPress }: { onPress: () => void }) {
  const th = useTheme(); const ins = useSafeAreaInsets();
  return <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ position: 'absolute', right: 20, bottom: Math.max(ins.bottom, 12) + 84, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: th.fab, borderRadius: 999, paddingVertical: 14, paddingHorizontal: 20, opacity: pressed ? 0.9 : 1, shadowColor: '#1E3A5F', shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 6 } })}>
    <Icon d={P.plus} size={18} w={2.2} color="#FFFFFF" /><T w="semibold" color="#FFFFFF">Log a call</T></Pressable>;
}

/* ---------- toast ---------- */
let toastMsg = ''; const toastListeners = new Set<() => void>(); let toastTimer: ReturnType<typeof setTimeout> | undefined;
export const toast = (m: string) => { toastMsg = m; toastListeners.forEach((l) => l()); clearTimeout(toastTimer); toastTimer = setTimeout(() => { toastMsg = ''; toastListeners.forEach((l) => l()); }, 2400); };
export function ToastHost() {
  const ins = useSafeAreaInsets();
  const msg = useSyncExternalStore((l) => { toastListeners.add(l); return () => toastListeners.delete(l); }, () => toastMsg);
  const shown = msg;
  if (!shown) return null;
  return <View pointerEvents="none" accessibilityLiveRegion="polite" style={{ position: 'absolute', left: 24, right: 24, bottom: ins.bottom + 150, alignItems: 'center' }}>
    <View style={{ backgroundColor: '#111', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 12 }}><T size={14} color="#fff" style={{ textAlign: 'center' }}>{shown}</T></View></View>;
}
