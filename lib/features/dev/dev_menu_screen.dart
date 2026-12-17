import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../ui/ui.dart';

class _Link {
  const _Link(this.title, this.sub, this.route);
  final String title;
  final String sub;
  final String route;
}

const _links = [
  _Link('Component gallery', 'Every UI building block', '/dev/gallery'),
  _Link('Staff mode', 'Scan bracelets at a station', '/staff/scan'),
  _Link('Organizer overview', 'Totals and busiest stations', '/organizer'),
  _Link('Post-event summary', 'Shown after the Sunday draw', '/summary'),
];

/// Hidden dev menu. Visitors never see a link to it: it opens from a long press on the Map title.
class DevMenuScreen extends StatelessWidget {
  const DevMenuScreen({super.key});

  @override
  Widget build(BuildContext context) => AppScreen(
        header: Header(title: 'Dev menu', onBack: () => context.go('/map')),
        children: [
          const Padding(
            padding: EdgeInsets.only(bottom: 12),
            child: Txt('Hidden entries for staff, organizers and testing.'),
          ),
          for (final l in _links)
            ListRow(
              title: l.title,
              subtitle: l.sub,
              right: const AppIcon(Ic.arrowRight),
              onTap: () => context.go(l.route),
            ),
        ],
      );
}
