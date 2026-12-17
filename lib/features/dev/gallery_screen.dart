import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../ui/ui.dart';

/// Every shared UI building block on one page, for design review.
class GalleryScreen extends StatefulWidget {
  const GalleryScreen({super.key});

  @override
  State<GalleryScreen> createState() => _GalleryScreenState();
}

class _GalleryScreenState extends State<GalleryScreen> {
  var _segment = 'a';
  var _chip = 0;
  var _saved = false;
  var _checked = true;

  @override
  Widget build(BuildContext context) {
    return AppScreen(
      header: Header(title: 'Gallery', onBack: () => context.go('/dev')),
      children: [
        const SectionTitle('Type'),
        for (final v in TextVariant.values) Txt('${v.name} sample text', variant: v),
        const SectionTitle('Buttons', top: 12),
        AppButton(label: 'Primary', icon: Ic.check, onTap: () {}),
        const SizedBox(height: 8),
        AppButton(label: 'Secondary', variant: ButtonVariant.secondary, onTap: () {}),
        const SizedBox(height: 8),
        AppButton(label: 'Accent', variant: ButtonVariant.accent, shadow: true, onTap: () {}),
        const SizedBox(height: 8),
        AppButton(label: 'Disabled', enabled: false, onTap: () {}),
        const SectionTitle('Pills and chips', top: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            const Pill('Open'),
            const Pill('Busy', bg: AppColors.orange),
            const Pill('Large', large: true, shadow: true, icon: Ic.clock),
            for (var i = 0; i < 3; i++)
              AppChip(label: 'Chip ${i + 1}', selected: _chip == i, onTap: () => setState(() => _chip = i)),
          ],
        ),
        const SectionTitle('Segmented', top: 12),
        Segmented(
          options: const [SegmentedOption('a', 'First'), SegmentedOption('b', 'Second')],
          value: _segment,
          onChange: (v) => setState(() => _segment = v),
        ),
        const SectionTitle('Cards and rows', top: 12),
        const AppCard(child: Txt('A card with a hard shadow')),
        AppCard(bg: AppColors.mint, onTap: () {}, child: const Txt('A tappable mint card')),
        ListRow(
          title: 'List row',
          subtitle: 'With subtitle and icon',
          left: const IconBox(Ic.recycle),
          right: const AppIcon(Ic.chevronRight),
          onTap: () {},
        ),
        CheckboxRow(
          label: 'Checkbox row',
          hint: 'With a hint',
          checked: _checked,
          onToggle: () => setState(() => _checked = !_checked),
        ),
        const SectionTitle('Progress and stats', top: 12),
        const ProgressBar(value: 0.62, label: 'Progress'),
        const SizedBox(height: 12),
        const Row(
          children: [
            Expanded(
              child: StatTile(value: '214', label: 'Trash bags', bg: AppColors.yellow),
            ),
            SizedBox(width: 10),
            Expanded(
              child: StatTile(value: '96', label: 'Can bags', bg: AppColors.mint),
            ),
            SizedBox(width: 10),
            Expanded(
              child: StatTile(value: '31', label: 'Ashtrays', bg: AppColors.pink),
            ),
          ],
        ),
        const SectionTitle('People', top: 12),
        Row(
          children: [
            const Avatar(initial: 'S', bg: AvatarColors.s),
            const SizedBox(width: 8),
            const Avatar(initial: 'N', bg: AvatarColors.n, whiteRing: true),
            const Spacer(),
            HeartToggle(saved: _saved, onToggle: () => setState(() => _saved = !_saved)),
          ],
        ),
        const SectionTitle('Bracelet', top: 12),
        const BraceletBand(),
        const SectionTitle('States', top: 12),
        const LoadingCard(),
        ErrorCard(onRetry: () {}),
        const EmptyCard(title: 'Nothing here yet', sub: 'Empty state'),
      ],
    );
  }
}
