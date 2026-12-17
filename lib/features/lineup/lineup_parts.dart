import 'dart:async';

import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/time.dart';
import '../../domain/types.dart';
import '../../state/repos.dart';
import '../../state/visitor.dart';
import '../../ui/ui.dart';
import 'logic.dart';

/// Left accent of a lineup row, per stage (as in the Lineup design).
const stageAccent = {
  StageName.main: AppColors.yellow,
  StageName.garden: AppColors.pink,
  StageName.tent3: AppColors.mint,
};

Color badgeColor(BadgeTone t) => switch (t) {
  BadgeTone.yellow => AppColors.yellow,
  BadgeTone.mint => AppColors.mint,
  BadgeTone.white => AppColors.white,
};

/// Current festival time, refreshed every 30 seconds so progress and labels stay fresh.
class FestivalNow extends ConsumerStatefulWidget {
  const FestivalNow({super.key, required this.builder});

  final Widget Function(DateTime now) builder;

  @override
  ConsumerState<FestivalNow> createState() => _FestivalNowState();
}

class _FestivalNowState extends ConsumerState<FestivalNow> {
  late final Timer _timer;

  @override
  void initState() {
    super.initState();
    _timer = Timer.periodic(const Duration(seconds: 30), (_) => setState(() {}));
  }

  @override
  void dispose() {
    _timer.cancel();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.builder(ref.watch(clockProvider)());
}

enum LineupSegment { music, activities }

/// Title with the festival clock and the Music / Activities switch.
class LineupHeader extends StatelessWidget {
  const LineupHeader({super.key, required this.segment, required this.at});

  final LineupSegment segment;
  final DateTime at;

  @override
  Widget build(BuildContext context) {
    final time = formatDayTime(at);
    return Column(
      crossAxisAlignment: CrossAxisAlignment.stretch,
      children: [
        Header(
          title: 'Lineup',
          right: Pill(time, shadow: true, fontSize: 15, semanticLabel: 'Festival time $time'),
        ),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: Spacing.screenX),
          child: Segmented<LineupSegment>(
            options: const [
              SegmentedOption(LineupSegment.music, 'Music'),
              SegmentedOption(LineupSegment.activities, 'Activities'),
            ],
            value: segment,
            onChange: (s) => context.go(s == LineupSegment.music ? '/lineup' : '/lineup/activities'),
          ),
        ),
      ],
    );
  }
}

/// Saved state of an act in the visitor's plan, with a toggle. Persisted locally.
class SaveActHeart extends ConsumerWidget {
  const SaveActHeart({super.key, required this.act});

  final Act act;

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final saved = ref.watch(visitorProvider.select((v) => v.savedActs.contains(act.id)));
    return HeartToggle(
      saved: saved,
      onToggle: () => ref.read(visitorProvider.notifier).toggleSaved(act.id),
      label: 'Save ${act.name} to my plan',
    );
  }
}

/// Yellow hero card for the act on stage right now.
class NowPlayingCard extends StatelessWidget {
  const NowPlayingCard({super.key, required this.act, required this.at, required this.onTap});

  final Act act;
  final DateTime at;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final meta =
        '${act.stage.label} · ${formatTime(act.start)} to ${formatTime(act.end)} · ${act.walkMinutes} min walk';
    return Stack(
      children: [
        AppCard(
          bg: AppColors.yellow,
          gap: 14,
          padding: const EdgeInsets.fromLTRB(16, 16, 16, 18),
          onTap: onTap,
          semanticLabel: 'Playing now: ${act.name}, $meta',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              const Row(
                children: [
                  Pill('PLAYING NOW', bg: AppColors.orange, fontSize: 14),
                  Spacer(),
                  SizedBox(height: 44),
                ],
              ),
              const SizedBox(height: 10),
              Txt(act.name, variant: TextVariant.hero, size: 34),
              const SizedBox(height: 8),
              Txt(meta, size: 14),
              const SizedBox(height: 10),
              ProgressBar(value: setProgress(act, at), label: 'Set progress', fill: AppColors.ink, height: 14),
            ],
          ),
        ),
        Positioned(top: 16, right: 16, child: SaveActHeart(act: act)),
      ],
    );
  }
}

/// Start time, then a card with a stage colored left edge, the act and a save heart.
class LineupRow extends StatelessWidget {
  const LineupRow({super.key, required this.act, required this.onTap});

  final Act act;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final time = formatTime(act.start);
    final isActivity = act.kind == ActKind.activity;
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        children: [
          SizedBox(width: 48, child: Txt(time, variant: TextVariant.bodyStrong, size: 15)),
          const SizedBox(width: 10),
          Expanded(
            child: PressableScale(
              onTap: onTap,
              semanticLabel: '$time, ${act.name}${isActivity ? ', activity' : ''}, ${act.stage.label}',
              child: CustomPaint(
                painter: _AccentCardPainter(stageAccent[act.stage]!),
                child: ConstrainedBox(
                  constraints: const BoxConstraints(minHeight: 74),
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(22, 8, 11, 8),
                    child: Row(
                      children: [
                        Expanded(
                          child: Column(
                            mainAxisSize: MainAxisSize.min,
                            crossAxisAlignment: CrossAxisAlignment.start,
                            children: [
                              Wrap(
                                spacing: 6,
                                runSpacing: 4,
                                crossAxisAlignment: WrapCrossAlignment.center,
                                children: [
                                  Txt(act.name, variant: TextVariant.bodyStrong, size: 17),
                                  if (isActivity) const Pill('Activity', fontSize: 12),
                                ],
                              ),
                              Txt(act.stage.label, size: 13, color: AppColors.textMuted),
                            ],
                          ),
                        ),
                        const SizedBox(width: 8),
                        SaveActHeart(act: act),
                      ],
                    ),
                  ),
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

/// Card with a hard shadow and a thick stage colored left edge, like CSS border-left on a
/// rounded box. Flutter borders with different sides cannot be rounded, so it is painted.
class _AccentCardPainter extends CustomPainter {
  const _AccentCardPainter(this.accent);

  final Color accent;
  static const _accentWidth = 10.0;

  @override
  void paint(Canvas canvas, Size size) {
    final rect = Offset.zero & size;
    final rr = RRect.fromRectAndRadius(rect, const Radius.circular(Radii.card));
    canvas.drawRRect(rr.shift(HardShadow.offset), Paint()..color = AppColors.ink);
    canvas.save();
    canvas.clipRRect(rr);
    canvas.drawRect(rect, Paint()..color = accent);
    canvas.drawRect(Rect.fromLTRB(_accentWidth, 0, size.width, size.height), Paint()..color = AppColors.white);
    canvas.restore();
    canvas.save();
    canvas.clipRect(Rect.fromLTRB(_accentWidth, -2, size.width + 2, size.height + 2));
    canvas.drawRRect(
      rr.deflate(Borders.width / 2),
      Paint()
        ..color = Borders.color
        ..style = PaintingStyle.stroke
        ..strokeWidth = Borders.width,
    );
    canvas.restore();
  }

  @override
  bool shouldRepaint(_AccentCardPainter old) => old.accent != accent;
}

/// 52px action button in any accent color that hugs its label, used for plan, remind and map.
class ActionButton extends StatelessWidget {
  const ActionButton({
    super.key,
    required this.label,
    required this.icon,
    required this.onTap,
    this.bg = AppColors.white,
    this.block = false,
    this.selected,
    this.hint,
  });

  final String label;
  final IconData icon;
  final VoidCallback onTap;
  final Color bg;
  final bool block;
  final bool? selected;
  final String? hint;

  @override
  Widget build(BuildContext context) {
    final fg = bg == AppColors.ink ? AppColors.white : AppColors.ink;
    final button = PressableScale(
      onTap: onTap,
      selected: selected,
      semanticLabel: hint == null ? label : '$label. $hint',
      child: Container(
        constraints: const BoxConstraints(minHeight: 52),
        padding: const EdgeInsets.symmetric(horizontal: 18),
        decoration: BoxDecoration(
          color: bg,
          borderRadius: BorderRadius.circular(Radii.button),
          border: Border.all(color: Borders.color, width: Borders.width),
        ),
        child: Row(
          mainAxisSize: block ? MainAxisSize.max : MainAxisSize.min,
          mainAxisAlignment: MainAxisAlignment.center,
          children: [
            AppIcon(icon, size: 22, color: fg),
            const SizedBox(width: 12),
            Flexible(
              child: Txt(label, variant: TextVariant.bodyStrong, size: 17, color: fg),
            ),
          ],
        ),
      ),
    );
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: block ? button : Align(alignment: Alignment.centerLeft, child: button),
    );
  }
}
