import { Share } from 'react-native';

/** Opens the share sheet with the CSV report. */
export async function exportReport(csv: string, filename: string): Promise<void> {
  await Share.share({ title: filename, message: csv });
}
