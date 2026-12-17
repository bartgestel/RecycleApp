// Design tokens for the Festival Recycle App ("Sky" design).
// Source of truth: design/design-tokens.ts and design/html. Frame: 390 x 844.
import 'package:flutter/widgets.dart';

abstract final class AppColors {
  static const bg = Color(0xFFC9E4FF);
  static const ink = Color(0xFF111111);
  static const white = Color(0xFFFFFFFF);
  static const yellow = Color(0xFFFFE066);
  static const pink = Color(0xFFFF9CC8);
  static const mint = Color(0xFF8EF0B0);
  static const orange = Color(0xFFFFAA6B);
  static const textMuted = Color(0xFF333333);
  static const grey = Color(0xFFBDBDBD);
}

abstract final class TeamColors {
  static const blue = Color(0xFF6EA8FF);
  static const orange = Color(0xFFFFAA6B);
  static const pink = Color(0xFFFF9CC8);
  static const lime = Color(0xFF8EF0B0);
  static const violet = Color(0xFFB69CFF);
}

abstract final class AvatarColors {
  static const s = Color(0xFF9CC5FF);
  static const n = Color(0xFFFFB3D1);
  static const l = Color(0xFFB6F0A8);
}

abstract final class MapColors {
  static const background = Color(0xFFE6F1FB);
  static const zone = Color(0xFFC5E8CF);
  static const zoneLabel = Color(0xFF1F4D2B);
  static const stage = Color(0xFFFFD1B0);
  static const stageLabel = Color(0xFF7A3411);
  static const food = Color(0xFFFFE27A);
  static const foodLabel = Color(0xFF5C4A00);
  static const water = Color(0xFFBFDDFF);
  static const road = Color(0xFFFFFFFF);
  static const you = Color(0xFF2F6FED);
  static const stationOpen = AppColors.pink;
  static const stationClosed = AppColors.grey;
  static const stationSelected = AppColors.yellow;
  static const meetPoint = AppColors.orange;
}

const Map<String, Color> stageColors = {
  'Main stage': AppColors.yellow,
  'Garden stage': AppColors.mint,
  'Tent 3': Color(0xFF6EA8FF),
};

abstract final class Radii {
  static const card = 22.0;
  static const button = 18.0;
  static const chip = 16.0;
  static const segmented = 18.0;
  static const iconBox = 14.0;
  static const pill = 999.0;
}

abstract final class Borders {
  static const width = 3.0;
  static const color = AppColors.ink;
  static const side = BorderSide(color: color, width: width);
}

abstract final class HardShadow {
  static const offset = Offset(4, 4);
}

abstract final class Spacing {
  static const screenX = 20.0;
  static const cardGap = 12.0;
  static const listGap = 10.0;
  static const cardPadding = 14.0;
  static const headerTop = 24.0;
}

abstract final class Layout {
  static const frameWidth = 390.0;
  static const frameHeight = 844.0;
  static const tabBarHeight = 72.0;
  static const minTouchTarget = 44.0;
  static const mapCardHeightMain = 256.0;
}

abstract final class Motion {
  static const pressScale = 0.98;
  static const duration = Duration(milliseconds: 120);
}

/// Seed geometry for the stylised festival map, normalised 0..1 of the map box.
abstract final class FestivalMapGeometry {
  static const zones = [
    MapZone('campWest', 'Camping West', 0.04, 0.5, 0.32, 0.42, MapZoneKind.camping),
    MapZone('campEast', 'Camping East', 0.64, 0.56, 0.32, 0.34, MapZoneKind.camping),
    MapZone('mainStage', 'Main stage', 0.52, 0.04, 0.44, 0.2, MapZoneKind.stage),
  ];
  static const foodCenter = Offset(0.62, 0.5);
  static const foodRadiusFactor = 0.1;
  static const waterCenter = Offset(0.28, 0.27);
  static const waterRadius = Offset(0.14, 0.07);
  static const roadPath = [
    Offset(0.15, 0.1),
    Offset(0.15, 0.38),
    Offset(0.4, 0.7),
    Offset(0.62, 0.5),
    Offset(0.8, 0.7),
  ];
  static const roadBranch = [Offset(0.4, 0.7), Offset(0.18, 0.66)];
  static const you = Offset(0.38, 0.6);
}

enum MapZoneKind { camping, stage }

class MapZone {
  const MapZone(this.id, this.label, this.x, this.y, this.w, this.h, this.kind);
  final String id;
  final String label;
  final double x;
  final double y;
  final double w;
  final double h;
  final MapZoneKind kind;
}
