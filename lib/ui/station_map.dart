import 'package:flutter/widgets.dart';

import '../theme/tokens.dart';
import '../theme/typography.dart';
import 'avatar.dart';
import 'icon.dart';
import 'icons.dart';
import 'pressable_scale.dart';
import 'txt.dart';

class MapStation {
  const MapStation({
    required this.id,
    required this.name,
    required this.label,
    required this.x,
    required this.y,
    required this.open,
  });
  final String id;
  final String name;
  final String label;
  final double x;
  final double y;
  final bool open;
}

class MapMeetPoint {
  const MapMeetPoint({required this.id, required this.name, required this.x, required this.y, this.friends = const []});
  final String id;
  final String name;
  final double x;
  final double y;
  final List<AvatarPerson> friends;
}

enum MapHighlight { food, stages }

const _pin = 34.0;
const _pinSelected = 44.0;
const _touch = Layout.minTouchTarget;

/// Stylised festival map drawn from the seed geometry. No map tiles.
class StationMap extends StatelessWidget {
  const StationMap({
    super.key,
    required this.stations,
    required this.meetPoints,
    this.selectedId,
    this.routeToId,
    this.highlight,
    this.onStationTap,
    this.onMeetPointTap,
    this.height = Layout.mapCardHeightMain,
  });

  final List<MapStation> stations;
  final List<MapMeetPoint> meetPoints;
  final String? selectedId;
  final String? routeToId;
  final MapHighlight? highlight;
  final ValueChanged<String>? onStationTap;
  final ValueChanged<String>? onMeetPointTap;
  final double height;

  @override
  Widget build(BuildContext context) {
    final selected = stations.where((s) => s.id == selectedId).firstOrNull;
    final route = stations.where((s) => s.id == routeToId).firstOrNull;
    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Container(
        height: height,
        decoration: BoxDecoration(
          color: MapColors.background,
          borderRadius: BorderRadius.circular(Radii.card),
          border: Border.all(color: Borders.color, width: Borders.width),
          boxShadow: const [BoxShadow(color: AppColors.ink, offset: HardShadow.offset)],
        ),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(Radii.card - Borders.width),
          child: Semantics(
            label: 'Festival map',
            hint: 'Shows stations, meet points and where you are',
            child: LayoutBuilder(
              builder: (context, c) {
                final w = c.maxWidth;
                final h = c.maxHeight;
                return Stack(
                  clipBehavior: Clip.none,
                  children: [
                    Positioned.fill(
                      child: CustomPaint(
                        painter: _MapPainter(
                          highlight: highlight,
                          route: route == null ? null : Offset(route.x, route.y),
                        ),
                      ),
                    ),
                    for (final s in stations) _stationPin(s, w, h),
                    for (final m in meetPoints) ..._meetPin(m, w, h),
                    if (selected != null)
                      Positioned(
                        left: selected.x * w - 100,
                        top: selected.y * h - 62,
                        width: 200,
                        child: IgnorePointer(
                          child: Center(
                            child: Container(
                              padding: const EdgeInsets.symmetric(vertical: 6, horizontal: 12),
                              decoration: BoxDecoration(
                                color: AppColors.ink,
                                borderRadius: BorderRadius.circular(Radii.pill),
                              ),
                              child: Txt(selected.label, variant: TextVariant.small, size: 13, color: AppColors.white),
                            ),
                          ),
                        ),
                      ),
                  ],
                );
              },
            ),
          ),
        ),
      ),
    );
  }

  Widget _stationPin(MapStation s, double w, double h) {
    final isSelected = s.id == selectedId || s.id == routeToId;
    final size = isSelected ? _pinSelected : _pin;
    final bg = isSelected ? MapColors.stationSelected : (s.open ? MapColors.stationOpen : MapColors.stationClosed);
    return Positioned(
      left: s.x * w - _touch / 2,
      top: s.y * h - _touch / 2,
      width: _touch,
      height: _touch,
      child: PressableScale(
        onTap: onStationTap == null ? null : () => onStationTap!(s.id),
        semanticLabel:
            '${s.name}, ${isSelected
                ? 'selected'
                : s.open
                ? 'open'
                : 'closed'}',
        child: OverflowBox(
          minWidth: 0,
          minHeight: 0,
          maxWidth: _pinSelected + 4,
          maxHeight: _pinSelected + 4,
          child: Container(
            width: size,
            height: size,
            alignment: Alignment.center,
            decoration: BoxDecoration(
              color: bg,
              shape: BoxShape.circle,
              border: Border.all(color: Borders.color, width: Borders.width),
              boxShadow: isSelected ? const [BoxShadow(color: AppColors.ink, offset: Offset(3, 3))] : null,
            ),
            child: AppIcon(Ic.refreshCw, size: isSelected ? 22 : 18),
          ),
        ),
      ),
    );
  }

  List<Widget> _meetPin(MapMeetPoint m, double w, double h) {
    final names = m.friends.map((f) => f.name).join(' and ');
    return [
      Positioned(
        left: m.x * w - _touch / 2,
        top: m.y * h - _touch / 2,
        width: _touch,
        height: _touch,
        child: PressableScale(
          onTap: onMeetPointTap == null ? null : () => onMeetPointTap!(m.id),
          semanticLabel: '${m.name} meet point${names.isEmpty ? '' : ', $names is here'}',
          child: Center(
            child: Container(
              width: _pin,
              height: _pin,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: MapColors.meetPoint,
                borderRadius: BorderRadius.circular(10),
                border: Border.all(color: Borders.color, width: Borders.width),
              ),
              child: const AppIcon(Ic.flag, size: 18),
            ),
          ),
        ),
      ),
      if (m.friends.isNotEmpty)
        Positioned(
          left: m.x * w + 10,
          top: m.y * h - 40,
          child: IgnorePointer(
            child: ExcludeSemantics(
              child: Avatar(initial: m.friends.first.initial, bg: m.friends.first.color, size: 24, whiteRing: true),
            ),
          ),
        ),
    ];
  }
}

class _MapPainter extends CustomPainter {
  _MapPainter({this.highlight, this.route});

  final MapHighlight? highlight;
  final Offset? route;

  @override
  void paint(Canvas canvas, Size size) {
    final w = size.width;
    final h = size.height;
    canvas.drawRect(Offset.zero & size, Paint()..color = MapColors.background);

    final inkStroke = Paint()
      ..color = AppColors.ink
      ..style = PaintingStyle.stroke
      ..strokeWidth = 3;

    for (final z in FestivalMapGeometry.zones) {
      final isStage = z.kind == MapZoneKind.stage;
      final dim = highlight == MapHighlight.food || (highlight == MapHighlight.stages && !isStage);
      final rect = RRect.fromRectAndRadius(
        Rect.fromLTWH(z.x * w, z.y * h, z.w * w, z.h * h),
        const Radius.circular(14),
      );
      final color = isStage ? MapColors.stage : MapColors.zone;
      canvas.drawRRect(rect, Paint()..color = color.withValues(alpha: dim ? 0.5 : 1));
      if (highlight == MapHighlight.stages && isStage) canvas.drawRRect(rect, inkStroke);
    }
    for (final z in FestivalMapGeometry.zones) {
      final isStage = z.kind == MapZoneKind.stage;
      _label(
        canvas,
        z.label,
        Offset(z.x * w + (isStage ? 12 : 10), z.y * h + (isStage ? 22 : 20)),
        isStage ? MapColors.stageLabel : MapColors.zoneLabel,
      );
    }

    final food = Offset(FestivalMapGeometry.foodCenter.dx * w, FestivalMapGeometry.foodCenter.dy * h);
    final foodR = FestivalMapGeometry.foodRadiusFactor * h;
    canvas.drawCircle(food, foodR, Paint()..color = MapColors.food);
    if (highlight == MapHighlight.food) canvas.drawCircle(food, foodR, inkStroke);
    _label(canvas, 'Food', food + const Offset(0, 4), MapColors.foodLabel, center: true);

    final water = Offset(FestivalMapGeometry.waterCenter.dx * w, FestivalMapGeometry.waterCenter.dy * h);
    canvas.drawOval(
      Rect.fromCenter(
        center: water,
        width: FestivalMapGeometry.waterRadius.dx * w * 2,
        height: FestivalMapGeometry.waterRadius.dy * h * 2,
      ),
      Paint()..color = MapColors.water,
    );

    final road = Paint()
      ..color = MapColors.road
      ..style = PaintingStyle.stroke
      ..strokeWidth = 8
      ..strokeCap = StrokeCap.round
      ..strokeJoin = StrokeJoin.round;
    canvas.drawPath(_path(FestivalMapGeometry.roadPath, w, h), road);
    canvas.drawPath(_path(FestivalMapGeometry.roadBranch, w, h), road);

    final you = Offset(FestivalMapGeometry.you.dx * w, FestivalMapGeometry.you.dy * h);
    if (route != null) {
      final target = Offset(route!.dx * w, route!.dy * h);
      final dash = Paint()
        ..color = AppColors.ink
        ..strokeWidth = 4
        ..strokeCap = StrokeCap.round;
      final total = (target - you).distance;
      final dir = (target - you) / total;
      for (double d = 0; d < total; d += 14) {
        final end = (d + 8).clamp(0, total).toDouble();
        canvas.drawLine(you + dir * d, you + dir * end, dash);
      }
    }
    canvas.drawCircle(you, 7, Paint()..color = MapColors.you);
    canvas.drawCircle(
      you,
      8.5,
      Paint()
        ..color = AppColors.white
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3,
    );
  }

  Path _path(List<Offset> pts, double w, double h) {
    final p = Path()..moveTo(pts.first.dx * w, pts.first.dy * h);
    for (final o in pts.skip(1)) {
      p.lineTo(o.dx * w, o.dy * h);
    }
    return p;
  }

  void _label(Canvas canvas, String text, Offset baseline, Color color, {bool center = false}) {
    final tp = TextPainter(
      text: TextSpan(
        text: text,
        style: textStyle(TextVariant.tiny, color: color, height: 1),
      ),
      textDirection: TextDirection.ltr,
    )..layout();
    final dx = center ? baseline.dx - tp.width / 2 : baseline.dx;
    tp.paint(canvas, Offset(dx, baseline.dy - tp.computeDistanceToActualBaseline(TextBaseline.alphabetic)));
  }

  @override
  bool shouldRepaint(covariant _MapPainter old) => old.highlight != highlight || old.route != route;
}
