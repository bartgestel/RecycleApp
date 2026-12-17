import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';

import '../../domain/types.dart';
import '../../ui/ui.dart';
import '../common/day_pill.dart';
import 'logic.dart';

enum TravelSegment { to, home }

/// "Travel" title with the festival day pill.
class TravelHeader extends StatelessWidget {
  const TravelHeader({super.key});

  @override
  Widget build(BuildContext context) => const Header(title: 'Travel', right: DayPill());
}

/// Route-aware To festival / Home switch.
class TravelSegments extends StatelessWidget {
  const TravelSegments({super.key, required this.value});

  final TravelSegment value;

  @override
  Widget build(BuildContext context) {
    return Segmented<TravelSegment>(
      options: const [SegmentedOption(TravelSegment.to, 'To festival'), SegmentedOption(TravelSegment.home, 'Home')],
      value: value,
      onChange: (s) => context.go(s == TravelSegment.to ? '/travel' : '/travel/home'),
    );
  }
}

const _weatherIcons = {
  WeatherKind.sun: Ic.sun,
  WeatherKind.partly: Ic.cloudSun,
  WeatherKind.cloud: Ic.cloud,
  WeatherKind.fog: Ic.cloudFog,
  WeatherKind.rain: Ic.cloudRain,
  WeatherKind.snow: Ic.cloudSnow,
  WeatherKind.storm: Ic.cloudLightning,
};

/// Mint card with a weather icon and one line of advice.
class WeatherNote extends StatelessWidget {
  const WeatherNote({super.key, required this.code, required this.text, this.gap = Spacing.cardGap});

  final int code;
  final String text;
  final double gap;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      bg: AppColors.mint,
      gap: gap,
      semanticLabel: text,
      padding: const EdgeInsets.symmetric(vertical: 13, horizontal: 14),
      child: Row(
        children: [
          AppIcon(_weatherIcons[weatherKind(code)]!, size: 26),
          const SizedBox(width: 12),
          Expanded(child: Txt(text, variant: TextVariant.bodyStrong, size: 15)),
        ],
      ),
    );
  }
}

/// Calm inline message for a failed refresh. Never blocks the screen.
class InlineNotice extends StatelessWidget {
  const InlineNotice({super.key, required this.text, this.onRetry});

  final String text;
  final VoidCallback? onRetry;

  @override
  Widget build(BuildContext context) {
    return AppCard(
      shadow: false,
      gap: 10,
      padding: const EdgeInsets.fromLTRB(14, 4, 4, 4),
      child: ConstrainedBox(
        constraints: const BoxConstraints(minHeight: 44),
        child: Row(
          children: [
            Expanded(
              child: Semantics(
                liveRegion: true,
                child: Txt(text, variant: TextVariant.small, weight: FontWeight.w500),
              ),
            ),
            if (onRetry != null)
              PressableScale(
                onTap: onRetry,
                semanticLabel: 'Try again',
                child: const SizedBox(width: 44, height: 44, child: Center(child: AppIcon(Ic.refreshCw, size: 20))),
              ),
          ],
        ),
      ),
    );
  }
}

/// Data source credit required by NS, 9292 and Open-Meteo (CC BY 4.0).
class TravelCredit extends StatelessWidget {
  const TravelCredit({super.key, this.transit = true});

  final bool transit;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(top: 8),
      child: Txt(
        transit ? 'Times from NS and 9292. Weather by Open-Meteo.' : 'Weather by Open-Meteo.',
        variant: TextVariant.tiny,
        weight: FontWeight.w500,
        muted: true,
        align: TextAlign.center,
      ),
    );
  }
}

/// Journey option: "11:12 to 11:58", duration and legs, Fastest pill.
class TripCard extends StatelessWidget {
  const TripCard({super.key, required this.trip});

  final Trip trip;

  @override
  Widget build(BuildContext context) {
    final title = tripTitle(trip);
    final subtitle = tripSubtitle(trip);
    return AppCard(
      semanticLabel: '$title, $subtitle${trip.fastest ? ', fastest' : ''}',
      gap: 10,
      padding: const EdgeInsets.fromLTRB(14, 12, 14, 12),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Expanded(child: Txt(title, variant: TextVariant.h2, size: 20)),
              if (trip.fastest) const Pill('Fastest', bg: AppColors.yellow, fontSize: 14),
            ],
          ),
          const SizedBox(height: 4),
          Txt(subtitle, size: 14),
        ],
      ),
    );
  }
}

/// Next departure with a live status pill: "On time" (mint) or "+3 min" (pink).
class DepartureRow extends StatelessWidget {
  const DepartureRow({super.key, required this.departure});

  final Departure departure;

  @override
  Widget build(BuildContext context) {
    final status = departureStatus(departure);
    final train = departure.source == TransitSource.ns;
    final subtitle = departureSubtitle(departure);
    return Semantics(
      label: '${departure.title}, $subtitle, ${status.late ? '${status.label} late' : status.label}',
      excludeSemantics: true,
      child: AppCard(
        gap: 10,
        padding: const EdgeInsets.fromLTRB(12, 12, 12, 12),
        child: Row(
          children: [
            IconBox(
              train ? Glyphs.train : Glyphs.bus,
              bg: train ? AppColors.yellow : AppColors.mint,
              size: 48,
              iconSize: 24,
            ),
            const SizedBox(width: 12),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Txt(departure.title, variant: TextVariant.bodyStrong, size: 16),
                  Txt(subtitle, size: 13, color: AppColors.textMuted),
                ],
              ),
            ),
            const SizedBox(width: 8),
            Pill(status.label, bg: status.late ? AppColors.pink : AppColors.mint, fontSize: 14),
          ],
        ),
      ),
    );
  }
}

/// From and to fields with the yellow swap button. The from field is editable.
class RouteFields extends StatefulWidget {
  const RouteFields({
    super.key,
    required this.from,
    required this.to,
    required this.onFromChange,
    required this.onSwap,
  });

  final String from;
  final String to;
  final ValueChanged<String> onFromChange;
  final VoidCallback onSwap;

  @override
  State<RouteFields> createState() => _RouteFieldsState();
}

class _RouteFieldsState extends State<RouteFields> {
  late final _controller = TextEditingController(text: widget.from);

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  void _commit() {
    final next = _controller.text.trim();
    if (next.isNotEmpty && next != widget.from) widget.onFromChange(next);
    if (next.isEmpty) _controller.text = widget.from;
  }

  @override
  Widget build(BuildContext context) {
    final style = textStyle(TextVariant.h3, size: 17, weight: FontWeight.w700);
    return AppCard(
      padding: const EdgeInsets.fromLTRB(14, 14, 12, 14),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                const Txt('FROM', variant: TextVariant.tiny),
                Semantics(
                  label: 'From',
                  textField: true,
                  child: TextField(
                    controller: _controller,
                    style: style,
                    cursorColor: AppColors.ink,
                    textInputAction: TextInputAction.search,
                    onSubmitted: (_) => _commit(),
                    onTapOutside: (_) => _commit(),
                    decoration: const InputDecoration(isCollapsed: true, border: InputBorder.none),
                  ),
                ),
                const SizedBox(height: 8),
                Container(height: Borders.width, color: Borders.color),
                const SizedBox(height: 10),
                const Txt('TO', variant: TextVariant.tiny),
                Txt(widget.to, variant: TextVariant.h3, size: 17, weight: FontWeight.w700),
              ],
            ),
          ),
          const SizedBox(width: 10),
          PressableScale(
            onTap: widget.onSwap,
            semanticLabel: 'Swap from and to, shows journeys home',
            child: Container(
              width: 48,
              height: 48,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: AppColors.yellow,
                shape: BoxShape.circle,
                border: Border.all(color: Borders.color, width: Borders.width),
              ),
              child: const AppIcon(Ic.arrowDownUp, size: 24),
            ),
          ),
        ],
      ),
    );
  }
}
