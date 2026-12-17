import { Flag, RefreshCw } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Ellipse, Path, Rect, Text as SvgText } from 'react-native-svg';

import {
  border,
  colors,
  festivalMap,
  hardShadow,
  layout,
  mapColors,
  radius,
  typography,
} from '@/theme';
import { Avatar } from './Avatar';
import { Icon } from './Icon';
import { PressableScale } from './PressableScale';
import { Text } from './Text';

export type MapStation = {
  id: string;
  name: string;
  label: string;
  x: number;
  y: number;
  open: boolean;
};
export type MapMeetPoint = {
  id: string;
  name: string;
  x: number;
  y: number;
  friends: { initial: string; color: string; name: string }[];
};

type Props = {
  stations: MapStation[];
  meetPoints: MapMeetPoint[];
  selectedId?: string | null;
  /** Station to draw a route to from the "you" dot. */
  routeToId?: string | null;
  highlight?: 'food' | 'stages' | null;
  onStationPress?: (id: string) => void;
  onMeetPointPress?: (id: string) => void;
  height?: number;
};

const PIN = 34;
const PIN_SELECTED = 44;
const TOUCH = layout.minTouchTarget;

const toPath = (pts: readonly (readonly [number, number])[], w: number, h: number) =>
  pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x * w} ${y * h}`).join(' ');

/** Stylised festival map drawn from the seed geometry in design-tokens. No map tiles. */
export function StationMap({
  stations,
  meetPoints,
  selectedId,
  routeToId,
  highlight,
  onStationPress,
  onMeetPointPress,
  height = layout.mapCardHeightMain,
}: Props) {
  const [w, setW] = useState(344);
  const h = height - border.width * 2;
  const onLayout = (e: LayoutChangeEvent) => setW(Math.round(e.nativeEvent.layout.width));
  const selected = stations.find((s) => s.id === selectedId);
  const routeTarget = stations.find((s) => s.id === routeToId);
  const { food, water, you } = festivalMap;

  return (
    <View style={[styles.wrap, { height }]}>
      <View pointerEvents="none" style={styles.shadow} />
      <View
        style={styles.frame}
        onLayout={onLayout}
        accessibilityLabel="Festival map"
        accessibilityHint="Shows stations, meet points and where you are"
      >
        <Svg width={w} height={h} style={StyleSheet.absoluteFill}>
          <Rect width={w} height={h} fill={mapColors.background} />
          {festivalMap.zones.map((z) => {
            const isStage = z.kind === 'stage';
            const dim = highlight === 'food' || (highlight === 'stages' && !isStage);
            return (
              <Rect
                key={z.id}
                x={z.x * w}
                y={z.y * h}
                width={z.w * w}
                height={z.h * h}
                rx={14}
                fill={isStage ? mapColors.stage : mapColors.zone}
                opacity={dim ? 0.5 : 1}
                stroke={highlight === 'stages' && isStage ? colors.ink : undefined}
                strokeWidth={3}
              />
            );
          })}
          {festivalMap.zones.map((z) => (
            <SvgText
              key={`${z.id}-label`}
              x={z.x * w + (z.kind === 'stage' ? 12 : 10)}
              y={z.y * h + (z.kind === 'stage' ? 22 : 20)}
              fontSize={12}
              fontFamily={typography.family.bold}
              fill={z.kind === 'stage' ? mapColors.stageLabel : mapColors.zoneLabel}
            >
              {z.label}
            </SvgText>
          ))}
          <Circle
            cx={food.cx * w}
            cy={food.cy * h}
            r={food.rFactor * h}
            fill={mapColors.food}
            stroke={highlight === 'food' ? colors.ink : undefined}
            strokeWidth={3}
          />
          <SvgText
            x={food.cx * w}
            y={food.cy * h + 4}
            fontSize={12}
            fontFamily={typography.family.bold}
            fill={mapColors.foodLabel}
            textAnchor="middle"
          >
            {food.label}
          </SvgText>
          <Ellipse
            cx={water.cx * w}
            cy={water.cy * h}
            rx={water.rx * w}
            ry={water.ry * h}
            fill={mapColors.water}
          />
          <Path
            d={`${toPath(festivalMap.roadPath, w, h)} ${toPath(festivalMap.roadBranch, w, h)}`}
            stroke={mapColors.road}
            strokeWidth={8}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          {routeTarget ? (
            <Path
              d={`M${you.x * w} ${you.y * h} L${routeTarget.x * w} ${routeTarget.y * h}`}
              stroke={colors.ink}
              strokeWidth={4}
              strokeDasharray="8 6"
              strokeLinecap="round"
              fill="none"
            />
          ) : null}
          <Circle
            cx={you.x * w}
            cy={you.y * h}
            r={7}
            fill={mapColors.you}
            stroke={colors.white}
            strokeWidth={3}
          />
        </Svg>

        {stations.map((s) => {
          const isSelected = s.id === selectedId || s.id === routeToId;
          const size = isSelected ? PIN_SELECTED : PIN;
          const bg = isSelected
            ? mapColors.stationSelected
            : s.open
              ? colors.pink
              : mapColors.stationClosed;
          return (
            <PressableScale
              key={s.id}
              onPress={() => onStationPress?.(s.id)}
              accessibilityRole="button"
              accessibilityLabel={`${s.name}, ${isSelected ? 'selected' : s.open ? 'open' : 'closed'}`}
              style={[styles.touch, { left: s.x * w - TOUCH / 2, top: s.y * h - TOUCH / 2 }]}
            >
              <View
                style={[
                  styles.pin,
                  { width: size, height: size, borderRadius: size / 2, backgroundColor: bg },
                  isSelected && styles.pinShadow,
                ]}
              >
                <Icon icon={RefreshCw} size={isSelected ? 22 : 18} />
              </View>
            </PressableScale>
          );
        })}

        {meetPoints.map((m) => (
          <View key={m.id}>
            <PressableScale
              onPress={() => onMeetPointPress?.(m.id)}
              accessibilityRole="button"
              accessibilityLabel={`${m.name} meet point${
                m.friends.length ? `, ${m.friends.map((f) => f.name).join(' and ')} is here` : ''
              }`}
              style={[styles.touch, { left: m.x * w - TOUCH / 2, top: m.y * h - TOUCH / 2 }]}
            >
              <View style={styles.meetPin}>
                <Icon icon={Flag} size={18} />
              </View>
            </PressableScale>
            {m.friends.slice(0, 1).map((f) => (
              <View
                key={f.name}
                pointerEvents="none"
                style={{ position: 'absolute', left: m.x * w + 10, top: m.y * h - 40 }}
              >
                <Avatar initial={f.initial} bg={f.color} size={24} ring="white" />
              </View>
            ))}
          </View>
        ))}

        {selected ? (
          <View
            pointerEvents="none"
            style={[styles.labelWrap, { left: selected.x * w - 100, top: selected.y * h - 62 }]}
          >
            <View style={styles.label}>
              <Text variant="small" color={mapColors.labelFg}>
                {selected.label}
              </Text>
            </View>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'relative', marginBottom: 12 },
  shadow: {
    position: 'absolute',
    top: hardShadow.y,
    left: hardShadow.x,
    right: -hardShadow.x,
    bottom: -hardShadow.y,
    borderRadius: radius.card,
    backgroundColor: hardShadow.color,
  },
  frame: {
    flex: 1,
    borderWidth: border.width,
    borderColor: border.color,
    borderRadius: radius.card,
    overflow: 'hidden',
    backgroundColor: mapColors.background,
  },
  touch: {
    position: 'absolute',
    width: TOUCH,
    height: TOUCH,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pin: {
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pinShadow: {
    boxShadow: [{ offsetX: 3, offsetY: 3, blurRadius: 0, color: colors.ink }],
  },
  meetPin: {
    width: PIN,
    height: PIN,
    borderRadius: 10,
    backgroundColor: colors.orange,
    borderWidth: border.width,
    borderColor: border.color,
    alignItems: 'center',
    justifyContent: 'center',
  },
  labelWrap: { position: 'absolute', width: 200, alignItems: 'center' },
  label: {
    backgroundColor: mapColors.labelBg,
    borderRadius: radius.pill,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
});
