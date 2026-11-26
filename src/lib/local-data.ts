import { readLocal, userStorageKey, writeLocal } from "./local-storage";

export interface LocalPreferences {
  reminders: boolean;
  urgentAlerts: boolean;
}

export interface DonationPlan {
  unitId: string | null;
  selectedDate: string | null;
}

export interface DonationRecord {
  id: string;
  date: string;
  unitName?: string;
  notes?: string;
}

const DEFAULT_PREFERENCES: LocalPreferences = { reminders: false, urgentAlerts: false };

export function getLocalPreferences(email: string) {
  return readLocal(userStorageKey(email, "preferences"), DEFAULT_PREFERENCES);
}

export function saveLocalPreferences(email: string, preferences: LocalPreferences) {
  return writeLocal(userStorageKey(email, "preferences"), preferences);
}

export function getDonationPlan(email: string) {
  return readLocal<DonationPlan>(userStorageKey(email, "donation-plan"), { unitId: null, selectedDate: null });
}

export function saveDonationPlan(email: string, plan: DonationPlan) {
  return writeLocal(userStorageKey(email, "donation-plan"), plan);
}

export function getDonationHistory(email: string) {
  return readLocal<DonationRecord[]>(userStorageKey(email, "donation-history"), []);
}

export function saveDonationHistory(email: string, records: DonationRecord[]) {
  return writeLocal(userStorageKey(email, "donation-history"), records);
}
