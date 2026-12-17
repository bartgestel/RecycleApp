import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/time.dart';
import '../../state/queries.dart';
import '../../state/repos.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';
import 'logic.dart';
import 'travel_parts.dart';

class PackingScreen extends ConsumerWidget {
  const PackingScreen({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final listAsync = ref.watch(packListProvider);
    final items = mergePacked(listAsync.value ?? const [], ref.watch(visitorProvider).packed);
    final packed = items.where((i) => i.packed).length;
    final weather = ref.watch(forecastProvider).value;
    final today = localDate(ref.watch(clockProvider)());
    final wet = weather == null ? null : rainiestDay(weather, today);

    return AppScreen(
      header: Header(
        title: 'Pack list',
        onBack: () => context.go('/travel'),
        right: Pill('$packed of ${items.length}', fontSize: 15, semanticLabel: '$packed of ${items.length} packed'),
      ),
      children: [
        if (weather != null) WeatherNote(code: wet?.code ?? 0, text: packingHint(weather, today)),
        Padding(
          padding: const EdgeInsets.only(bottom: 12),
          child: ProgressBar(value: items.isEmpty ? 0 : packed / items.length, label: 'Packed', height: 16),
        ),
        if (listAsync.hasError && listAsync.value == null)
          InlineNotice(
            text: 'The pack list is not available right now.',
            onRetry: () => ref.invalidate(packListProvider),
          ),
        for (final item in items)
          CheckboxRow(
            label: item.label,
            hint: item.hint,
            checked: item.packed,
            onToggle: () => ref.read(visitorProvider.notifier).setPacked(item.id, !item.packed),
          ),
        const TravelCredit(transit: false),
      ],
    );
  }
}
