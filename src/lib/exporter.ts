import * as XLSX from 'xlsx';
import * as Sharing from 'expo-sharing';
import { File, Paths } from 'expo-file-system';
import { Data, STAGE_LONG, contactById, firmById, today } from './domain';

/** Builds an Excel file of everything and opens the share sheet (Save to Files, AirDrop, Mail…). */
export async function exportExcel(d: Data) {
  const firms: (string | number)[][] = [['Firm', 'Summer', 'Stage', 'Group', 'Application', 'Status', 'Details', 'Job link', 'Next step', 'Next date']];
  for (const f of d.firms) for (const a of f.apps?.length ? f.apps : [undefined]) firms.push([f.name, f.cycle || '', f.closed ? 'Closed' : STAGE_LONG[f.stage || 0], f.group || '', a?.title || '', a?.status || '', a?.detail || '', a?.link || '', f.nextLabel || '', f.nextDate || '']);
  const cons = [['Name', 'Firm', 'Role', 'How you met', 'Email', 'Phone', 'LinkedIn', 'Tags', 'Notes', 'Follow-up', 'Follow-up date']];
  for (const c of d.contacts) cons.push([c.name, firmById(d, c.firmId)?.name || '', c.role || '', c.howMet || '', c.email || '', c.phone || '', c.linkedin || '', c.tags || '', c.notes || '', c.followText || '', c.followDate || '']);
  const logs = [['Date', 'Type', 'Firm', 'Contact', 'Talked about', 'They suggested', 'Connecting you with']];
  for (const l of [...d.logs].sort((a, b) => a.date.localeCompare(b.date))) logs.push([l.date, l.type, firmById(d, l.firmId)?.name || '', contactById(d, l.contactId)?.name || '', l.talked || '', l.suggested || '', l.connect || '']);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(firms), 'Firms');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(cons), 'Contacts');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(logs), 'Conversations');
  const bytes = new Uint8Array(XLSX.write(wb, { bookType: 'xlsx', type: 'array' }) as ArrayBuffer);
  const file = new File(Paths.cache, `Return Offer ${today()}.xlsx`);
  if (file.exists) file.delete();
  file.create(); file.write(bytes);
  await Sharing.shareAsync(file.uri, { mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', UTI: 'org.openxmlformats.spreadsheetml.sheet', dialogTitle: 'Export to Excel' });
}
