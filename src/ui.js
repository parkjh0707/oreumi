// 여러 화면에서 같이 쓰는 색, 글자, 버튼, 아이콘
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';

export const C = {
  orange: '#FF7A00', orangeText: '#B84E00', cream: '#FBF4EE', ink: '#1B1D21', sub: '#62666E',
  line: '#E4E5E8', soft: '#F5F5F7', green: '#12813A', greenBg: '#E3F5E6', white: '#FFFFFF',
};

const family = Platform.OS === 'web'
  ? '"Pretendard Variable", Pretendard, -apple-system, "Apple SD Gothic Neo", "Malgun Gothic", "Noto Sans KR", sans-serif'
  : undefined;

export function T({ size = 15, bold, color = C.ink, style, ...rest }) {
  return (
    <Text
      {...rest}
      style={[
        { fontSize: size, lineHeight: Math.round(size * 1.4), color, fontWeight: bold ? '700' : '400', fontFamily: family },
        Platform.OS === 'web' && { wordBreak: 'keep-all', fontVariantNumeric: 'tabular-nums' },
        style,
      ]}
    />
  );
}

export function Button({ title, onPress, kind = 'main', icon, disabled, style }) {
  const main = kind === 'main';
  const text = kind === 'text';
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        s.btn,
        main && { backgroundColor: C.orange },
        kind === 'line' && { borderWidth: 1, borderColor: C.line, backgroundColor: C.white },
        text && { minHeight: 44 },
        pressed && { opacity: 0.7 },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      {icon}
      <T size={main ? 18 : 15} bold={!text} color={main ? C.ink : text ? C.sub : C.ink}>{title}</T>
    </Pressable>
  );
}

export function Row({ label, value, strong, color = C.ink, last }) {
  return (
    <View style={[s.row, !last && { borderBottomWidth: 1, borderBottomColor: C.line }]}>
      <T color={C.sub}>{label}</T>
      <T bold size={strong ? 18 : 15} color={color}>{value}</T>
    </View>
  );
}

export function Sheet({ children, style }) {
  return (
    <View style={[s.sheet, style]}>
      <View style={s.grab} />
      {children}
    </View>
  );
}

export function DemoNote({ style }) {
  return (
    <T size={13} color={C.sub} style={[{ textAlign: 'center' }, style]}>
      시연용 앱이에요. 실제 대여·결제·적립은 되지 않아요.
    </T>
  );
}

const PATHS = {
  back: 'M15 5l-7 7 7 7',
  receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',
  box: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9',
  gift: 'M4 9h16v4H4zM6 13v8h12v-8M12 9v12M12 9c-6 0-5-6-2-5 1.5 .5 2 3 2 5zM12 9c6 0 5-6 2-5-1.5 .5-2 3-2 5z',
  check: 'M5 12.500l4.500 4.500L19 7.500',
  plug: 'M9 3v5M15 3v5M6 8h12v3a6 6 0 01-12 0zM12 17v4',
  skip: 'M5 5l7 7-7 7M13 5l7 7-7 7',
  finger: 'M7 11a5 5 0 0110 0v3M12 11v5M9 20c-1.500-2-2-4-2-6M15 20c.8-1.200 1.200-2 1.500-3',
  scan: 'M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4M8 12h8',
};

export function Icon({ name, size = 22, color = C.ink, width = 1.8 }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={PATHS[name]} stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

export function Logo({ size = 32, color = C.orange, leaf = '#6E9E1F' }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 40 40" fill="none">
      <Circle cx="20" cy="23" r="13" stroke={color} strokeWidth="3" />
      <Path d="M3.500 19.500h33" stroke={color} strokeWidth="3.400" strokeLinecap="round" />
      <Circle cx="14.500" cy="25.500" r="2" fill={color} />
      <Circle cx="25.500" cy="25.500" r="2" fill={color} />
      <Path d="M20 22v7h-3M20 29h3" stroke={color} strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" />
      <Path d="M20 9c0-5 4-7 9-6.500C28.500 7 25 9.500 20 9z" fill={leaf} />
    </Svg>
  );
}

export function Battery({ level }) {
  return (
    <Svg width={26} height={13} viewBox="0 0 26 13">
      <Rect x="0.800" y="0.800" width="21.400" height="11.400" rx="3" stroke={C.sub} strokeWidth="1.400" fill="none" />
      <Rect x="3" y="3" width={(17 * level) / 100} height="7" rx="1.200" fill={C.sub} />
      <Rect x="23.500" y="4" width="2" height="5" rx="1" fill={C.sub} />
    </Svg>
  );
}

const s = StyleSheet.create({
  btn: { minHeight: 54, borderRadius: 12, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', minHeight: 46, paddingVertical: 8, gap: 12 },
  sheet: { backgroundColor: C.white, borderTopLeftRadius: 22, borderTopRightRadius: 22, paddingHorizontal: 20, paddingTop: 10, paddingBottom: 18 },
  grab: { width: 40, height: 4, borderRadius: 2, backgroundColor: '#D3D5D9', alignSelf: 'center', marginBottom: 14 },
});
