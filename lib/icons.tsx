import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { palette } from './theme';
/**
 * RenewRadar mark: radar rings with a sweep wedge and a blip.
 * Also the refresh motif: the sweep rotates while a refresh runs.
 * fill is 0 to 1 and controls how much of the sweep is lit.
 */
export function RadarMark({ size = 44, fill = 0 }: { size?: number; fill?: number }) {
  const level = Math.min(1, Math.max(0, fill));
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx={24} cy={24} r={20} fill={palette.forestSoft} stroke={palette.forest} strokeWidth={2.5} />
        <Circle cx={24} cy={24} r={12.5} fill="none" stroke={palette.forest} strokeWidth={1.4} opacity={0.55} />
        <Circle cx={24} cy={24} r={5.5} fill="none" stroke={palette.forest} strokeWidth={1.2} opacity={0.4} />
        <Path d="M24 24 L24 5 A19 19 0 0 1 37 10 Z" fill={palette.marigold} opacity={0.35 + level * 0.6} />
        <Path d="M24 24 L24 5" stroke={palette.marigoldDeep} strokeWidth={2.4} strokeLinecap="round" />
        <Circle cx={31} cy={29} r={2.8} fill={palette.marigoldDeep} opacity={0.5 + level * 0.5} />
        <Circle cx={24} cy={24} r={2.2} fill={palette.forestDeep} />
      </Svg>
    </View>
  );
}
export const SproutMark = RadarMark;
export const CareCircleMark = RadarMark;
export const MoonMark = RadarMark;
