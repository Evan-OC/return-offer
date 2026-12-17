import { router } from 'expo-router';
export const startPrep = (firmId?: string) => router.push({ pathname: '/prep', params: firmId ? { firm: firmId } : {} });
