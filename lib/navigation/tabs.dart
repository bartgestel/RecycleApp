import '../ui/bottom_bar.dart';
import '../ui/glyphs.dart';
import '../ui/icons.dart';

enum AppTab { map, crew, wallet, travel, lineup }

enum StaffTab { scan, station }

const appTabItems = [
  BarItem(AppTab.map, 'Map', Ic.map),
  BarItem(AppTab.crew, 'Crew', Ic.users),
  BarItem(AppTab.wallet, 'Wallet', Ic.wallet),
  BarItem(AppTab.travel, 'Travel', Glyphs.train),
  BarItem(AppTab.lineup, 'Lineup', Ic.music),
];

const staffTabItems = [BarItem(StaffTab.scan, 'Scan', Glyphs.nfc), BarItem(StaffTab.station, 'Station', Ic.trash2)];

const tabRoot = {
  AppTab.map: '/map',
  AppTab.crew: '/crew',
  AppTab.wallet: '/wallet/tickets',
  AppTab.travel: '/travel',
  AppTab.lineup: '/lineup',
};

/// Which tab a route belongs to, so the tab bar highlights the right tab for every screen.
AppTab? tabForPath(String path) {
  bool under(String p) => path == p || path.startsWith('$p/');
  if (under('/map') || under('/station') || under('/check-in') || under('/hand-in')) return AppTab.map;
  if (under('/crew') || under('/quests')) return AppTab.crew;
  if (under('/wallet') || under('/summary')) return AppTab.wallet;
  if (under('/travel') || under('/packing')) return AppTab.travel;
  if (under('/lineup') || under('/act') || under('/activity')) return AppTab.lineup;
  return null;
}
