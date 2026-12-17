import 'package:material_ui/material_ui.dart';
import 'package:go_router/go_router.dart';

import '../features/crew/check_in_screen.dart';
import '../features/crew/crew_screen.dart';
import '../features/crew/quests_screen.dart';
import '../features/dev/dev_menu_screen.dart';
import '../features/dev/gallery_screen.dart';
import '../features/lineup/act_screen.dart';
import '../features/lineup/activities_screen.dart';
import '../features/lineup/activity_screen.dart';
import '../features/lineup/lineup_screen.dart';
import '../features/map/map_screen.dart';
import '../features/organizer/organizer_screen.dart';
import '../features/staff/staff_scan_screen.dart';
import '../features/staff/staff_station_screen.dart';
import '../features/station/hand_in_screen.dart';
import '../features/station/station_screen.dart';
import '../features/travel/packing_screen.dart';
import '../features/travel/travel_home_screen.dart';
import '../features/travel/travel_to_screen.dart';
import '../features/wallet/munten_screen.dart';
import '../features/wallet/rewards_screen.dart';
import '../features/wallet/summary_screen.dart';
import '../features/wallet/tickets_screen.dart';
import '../theme/tokens.dart';
import '../ui/bottom_bar.dart';
import 'tabs.dart';

Page<void> _page(GoRouterState state, Widget child) => NoTransitionPage<void>(key: state.pageKey, child: child);

GoRoute _route(String path, Widget Function(GoRouterState s) build) =>
    GoRoute(path: path, pageBuilder: (context, state) => _page(state, build(state)));

GoRouter createRouter({String initialLocation = '/map'}) => GoRouter(
      initialLocation: initialLocation,
      routes: [
        GoRoute(path: '/', redirect: (_, _) => '/map'),
        GoRoute(path: '/wallet', redirect: (_, _) => '/wallet/tickets'),
        ShellRoute(
          builder: (context, state, child) => _TabShell(location: state.uri.path, child: child),
          routes: [
            _route('/map', (_) => const MapScreen()),
            _route('/station/:id', (s) => StationScreen(stationId: s.pathParameters['id']!)),
            _route('/check-in', (_) => const CheckInScreen()),
            _route('/hand-in', (_) => const HandInScreen()),
            _route('/crew', (_) => const CrewScreen()),
            _route('/quests', (_) => const QuestsScreen()),
            _route('/wallet/munten', (_) => const MuntenScreen()),
            _route('/wallet/tickets', (_) => const TicketsScreen()),
            _route('/wallet/rewards', (_) => const RewardsScreen()),
            _route('/summary', (_) => const SummaryScreen()),
            _route('/travel', (_) => const TravelToScreen()),
            _route('/travel/home', (_) => const TravelHomeScreen()),
            _route('/packing', (_) => const PackingScreen()),
            _route('/lineup', (_) => const LineupScreen()),
            _route('/lineup/activities', (_) => const ActivitiesScreen()),
            _route('/act/:id', (s) => ActScreen(actId: s.pathParameters['id']!)),
            _route('/activity/:id', (s) => ActivityScreen(activityId: s.pathParameters['id']!)),
          ],
        ),
        ShellRoute(
          builder: (context, state, child) => _StaffShell(location: state.uri.path, child: child),
          routes: [
            _route('/staff/scan', (_) => const StaffScanScreen()),
            _route('/staff/station', (_) => const StaffStationScreen()),
          ],
        ),
        GoRoute(path: '/staff', redirect: (_, _) => '/staff/scan'),
        _route('/organizer', (_) => const OrganizerScreen()),
        _route('/dev', (_) => const DevMenuScreen()),
        _route('/dev/gallery', (_) => const GalleryScreen()),
      ],
    );

class _TabShell extends StatelessWidget {
  const _TabShell({required this.location, required this.child});

  final String location;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return _Frame(
      body: child,
      bar: BottomBar<AppTab>(
        items: appTabItems,
        active: tabForPath(location),
        onSelect: (t) => context.go(tabRoot[t]!),
      ),
    );
  }
}

class _StaffShell extends StatelessWidget {
  const _StaffShell({required this.location, required this.child});

  final String location;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return _Frame(
      body: child,
      bar: BottomBar<StaffTab>(
        items: staffTabItems,
        labelSize: 13,
        active: location.startsWith('/staff/station') ? StaffTab.station : StaffTab.scan,
        onSelect: (t) => context.go(t == StaffTab.scan ? '/staff/scan' : '/staff/station'),
      ),
    );
  }
}

class _Frame extends StatelessWidget {
  const _Frame({required this.body, required this.bar});

  final Widget body;
  final Widget bar;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: AppColors.bg,
      child: Column(children: [Expanded(child: body), bar]),
    );
  }
}
