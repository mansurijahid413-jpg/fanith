import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Dimensions, TouchableOpacity } from 'react-native';
import Svg, {
  Path,
  G,
  Text as SvgText,
  Defs,
  LinearGradient,
  Stop,
  Filter,
  FeDropShadow,
  TextPath,
} from 'react-native-svg';
import Animated, {
  useSharedValue,
  withTiming,
  useAnimatedStyle,
  Easing,
  FadeIn,
  FadeOut,
} from 'react-native-reanimated';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';

const { width } = Dimensions.get('window');
const SIZE = width * 0.95;
const CENTER = SIZE / 2;
const INNER_WHITE_RADIUS_MIN = 30;
const INNER_WHITE_RADIUS_MAX = 55;
const SEGMENT_INNER_RADIUS = 55;
const MIN_RADIUS = 80;
const MAX_RADIUS = 145;

// Colors matching FanPointsGauge
const COLORS = ['#58B2B2', '#FDA154', '#8BD98D', '#3A7FC2'];
const COLORS_HIGHLIGHT = ['#7CCBCB', '#FDB77A', '#A6E6A6', '#5B9FE0'];
const COLORS_DARK = ['#264C4C', '#D9793C', '#4A734B', '#2E5691'];

interface Action {
  actionKey: string;
  actionDisplayName: string;
  totalPoints: number;
  transactionCount: number;
}

interface Subcategory {
  subcategory: string;
  subcategoryDisplayName: string;
  totalPoints: number;
  actions: Action[];
}

interface PointBreakdownData {
  category: string;
  totalPoints: number;
  subcategories: Subcategory[];
}

interface Props {
  data?: PointBreakdownData;
}

const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
  const rad = ((angle - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
};

const describeArc = (
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  endAngle: number,
) => {
  // Extend path slightly (10 degrees) to allow more width for text
  const padding = 10;
  const start = polarToCartesian(cx, cy, r, startAngle - padding);
  const end = polarToCartesian(cx, cy, r, endAngle + padding);
  const largeArcFlag = (endAngle + padding) - (startAngle - padding) <= 180 ? '0' : '1';
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`;
};

const describeSector = (
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startAngle: number,
  endAngle: number,
) => {
  const startOuter = polarToCartesian(cx, cy, outerRadius, endAngle);
  const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle);
  const startInner = polarToCartesian(cx, cy, innerRadius, endAngle);
  const endInner = polarToCartesian(cx, cy, innerRadius, startAngle);

  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';

  return `
       M ${startOuter.x} ${startOuter.y}
       A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${endOuter.x} ${endOuter.y}
       L ${endInner.x} ${endInner.y}
       A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${startInner.x} ${startInner.y}
       Z
   `;
};

const formatLabel = (label: string, totalSegments: number) => {
  if (!label) return '';
  const limit = totalSegments > 6 ? 18 : 25;
  return label.length > limit ? label.substring(0, limit - 2) + '...' : label;
};

const PointsBreakdown: React.FC<Props> = ({ data }) => {
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  const rotation = useSharedValue(90);
  const opacity = useSharedValue(0);

  const [selectedSegment, setSelectedSegment] = useState<string | null>(null);

  useEffect(() => {
    rotation.value = withTiming(0, {
      duration: 1000,
      easing: Easing.out(Easing.cubic),
    });
    opacity.value = withTiming(1, { duration: 800 });
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotateZ: `${rotation.value}deg` }],
    opacity: opacity.value,
  }));

  // Logic to determine segments
  const isSingleSubcategory = data?.subcategories?.length === 1;

  const segments = useMemo(() => {
    if (!data?.subcategories) return [];

    let list = [];
    if (isSingleSubcategory) {
      // Show actions as segments
      list = data.subcategories[0].actions.map(action => ({
        key: action.actionKey,
        label: action.actionDisplayName,
        value: action.totalPoints,
        actions: [], // No deeper breakdown
      }));
    } else {
      // Show subcategories as segments
      list = data.subcategories.map(sub => ({
        key: sub.subcategory,
        label: sub.subcategoryDisplayName,
        value: sub.totalPoints,
        actions: sub.actions,
      }));
    }

    // Sort logic here: show low point first (ascending order)
    return list.sort((a, b) => a.value - b.value);
  }, [data, isSingleSubcategory]);

  const totalPoints = data?.totalPoints || 0;
  const maxPoints = Math.max(...segments.map(i => i.value), 1);
  const totalAngle = 180;
  const MIN_ANGLE = Math.min(22, totalAngle / (segments.length || 1));

  // 1. Use equal distribution for angles to maintain even UI spacing
  const segmentAngle = totalAngle / (segments.length || 1);

  // 2. Calculate heights based on rank for even distribution (Image 2 style)
  const distinctValues = [...new Set(segments.map(p => p.value))].sort((a, b) => a - b);

  let currentAngle = -90;

  const arcs = segments.map((item, index) => {
    const angle = segmentAngle;

    // Map the value to a rank-based percent (0 to 1) to force even "steps"
    const rank = distinctValues.indexOf(item.value);
    const rankPercent = distinctValues.length > 1
      ? rank / (distinctValues.length - 1)
      : (item.value > 0 ? 1 : 0);

    // Floor at 0.35, ceiling at 1.0 for a nice visual range
    const radiusPercent = 0.35 + (rankPercent * 0.65);
    const radius = MIN_RADIUS + radiusPercent * (MAX_RADIUS - MIN_RADIUS);

    const startAngle = currentAngle;
    const endAngle = currentAngle + angle;
    currentAngle += angle;

    return {
      ...item,
      radius,
      startAngle,
      endAngle,
      color: COLORS[index % COLORS.length],
      colorHighlight: COLORS_HIGHLIGHT[index % COLORS_HIGHLIGHT.length],
      colorDark: COLORS_DARK[index % COLORS_DARK.length],
    };
  });

  const handleSegmentPress = (key: string) => {
    if (selectedSegment === key) {
      setSelectedSegment(null);
    } else {
      const segment = arcs.find(s => s.key === key);
      // Only show breakdown if there are actions to show
      if (segment && segment.actions && segment.actions.length > 0) {
        setSelectedSegment(key);
      } else {
        // If no deeper actions, maybe just toggle off or do nothing for now
        setSelectedSegment(null);
      }
    }
  };

  const selectedSegmentData = arcs.find(s => s.key === selectedSegment);

  if (!data) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Points Breakdown</Text>

      <View style={[styles.gaugeContainer]}>
        <Animated.View style={[{ alignItems: 'center', justifyContent: 'center' }]}>
          <Svg width={width} height={SIZE / 2 + 100}>
            <Defs>
              <Filter id="segmentShadow" x="-25%" y="-25%" width="150%" height="150%">
                <FeDropShadow
                  dx={4}
                  dy={5}
                  stdDeviation={6}
                  floodColor="#000000"
                  floodOpacity={0.5}
                />
              </Filter>
              {arcs.map((arc, idx) => (
                <LinearGradient
                  key={`grad-${idx}`}
                  id={`grad-${idx}`}
                  x1="0%"
                  y1="0%"
                  x2="0%"
                  y2="100%"
                >
                  <Stop offset="0%" stopColor={arc.colorHighlight} stopOpacity="1" />
                  <Stop offset="45%" stopColor={arc.color} stopOpacity="1" />
                  <Stop offset="100%" stopColor={arc.colorDark} stopOpacity="1" />
                </LinearGradient>
              ))}
            </Defs>
            <G y={50}>
              <Path
                d={describeSector(
                  CENTER,
                  CENTER,
                  INNER_WHITE_RADIUS_MIN,
                  INNER_WHITE_RADIUS_MAX,
                  -90,
                  90,
                )}
                fill="#E8ECF0"
              />

              {/* 1. Draw all Paths first (so shadows don't cover text) */}
              {arcs.map((arc, idx) => (
                <Path
                  key={`segment-${idx}`}
                  d={describeSector(
                    CENTER,
                    CENTER,
                    SEGMENT_INNER_RADIUS,
                    arc.radius,
                    arc.startAngle,
                    arc.endAngle,
                  )}
                  fill={`url(#grad-${idx})`}
                  filter="url(#segmentShadow)"
                  onPress={() => handleSegmentPress(arc.key)}
                />
              ))}

              {/* 2. Draw all Text elements second (always on top) */}
              {arcs.map((arc, idx) => {
                const midAngle = (arc.startAngle + arc.endAngle) / 2;
                const { x: px, y: py } = polarToCartesian(
                  CENTER,
                  CENTER,
                  (SEGMENT_INNER_RADIUS + arc.radius) / 2,
                  midAngle,
                );

                // Stagger label radius to prevent intersection
                const labelRadius = arcs.length > 5
                  ? (idx % 2 === 0 ? arc.radius + 20 : arc.radius + 45)
                  : arc.radius + 25;

                return (
                  <React.Fragment key={`text-group-${idx}`}>
                    <Defs>
                      <Path
                        id={`textPath-${idx}`}
                        d={describeArc(
                          CENTER,
                          CENTER,
                          labelRadius,
                          arc.startAngle,
                          arc.endAngle,
                        )}
                      />
                    </Defs>

                    {/* Points Text inside segment */}
                    <SvgText
                      fill={themeColor.white}
                      fontSize="12"
                      fontWeight="700"
                      x={px}
                      y={py}
                      textAnchor="middle"
                      alignmentBaseline="middle"
                      onPress={() => handleSegmentPress(arc.key)}
                    >
                      {arc.value} pts
                    </SvgText>

                    <SvgText
                      fill="#B0B8C0"
                      fontSize="11"
                      fontWeight="600"
                      onPress={() => handleSegmentPress(arc.key)}
                    >
                      <TextPath
                        href={`#textPath-${idx}`}
                        startOffset="50%"
                        textAnchor="middle"
                      >
                        {formatLabel(arc.label, arcs.length)}
                      </TextPath>
                    </SvgText>
                  </React.Fragment>
                );
              })}
            </G>
          </Svg>
        </Animated.View>

        {/* Breakdown Box / Tooltip */}
        {selectedSegmentData && (
          <Animated.View
            entering={FadeIn}
            exiting={FadeOut}
            style={styles.tooltipContainer}
          >
            <View style={[styles.tooltipArrow]} />
            <View style={styles.tooltipContent}>
              {selectedSegmentData.actions.map((action, idx) => (
                <View key={idx} style={styles.actionRow}>
                  <Text style={styles.actionName}>
                    {action.actionDisplayName}
                    {action.transactionCount > 0 ? ` (${action.transactionCount})` : ''} :
                  </Text>
                  <Text style={styles.actionPoints}>{action.totalPoints} pts</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setSelectedSegment(null)}
            >
              {/* Invisible overlay to close could be better, but explicit close is fine too */}
            </TouchableOpacity>
          </Animated.View>
        )}
      </View>
    </View >
  );
};

export default PointsBreakdown;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      marginTop: 20,
      marginBottom: 20,
    },
    headerTitle: {
      fontSize: 18,
      fontFamily: fontFamily.mediumfont,
      color: themeColor.text,
      marginBottom: 10,
      paddingHorizontal: 15,
    },
    gaugeContainer: {
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
    },
    tooltipContainer: {
      position: 'absolute',
      top: 20, // Adjust based on visual preference
      left: 20,
      backgroundColor: '#900020', // Dark red as in screenshot? Or use themeColor.
      borderRadius: 12,
      padding: 15,
      zIndex: 100,
      shadowColor: "#000",
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 5,
      maxWidth: 250,
    },
    tooltipContent: {
      gap: 5,
    },
    tooltipArrow: {
      position: 'absolute',
      bottom: -10,
      left: 20,
      width: 0,
      height: 0,
      borderLeftWidth: 10,
      borderLeftColor: 'transparent',
      borderRightWidth: 10,
      borderRightColor: 'transparent',
      borderTopWidth: 10,
      borderTopColor: '#900020', // Match bg
    },
    actionRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 4,
    },
    actionName: {
      color: '#fff',
      fontSize: 12,
      fontFamily: fontFamily.mediumfont,
      marginRight: 10,
    },
    actionPoints: {
      color: '#fff',
      fontSize: 12,
      fontFamily: fontFamily.boldfont,
    },
    closeButton: {
      position: 'absolute',
      top: 0, right: 0, bottom: 0, left: 0,
      zIndex: -1,
    }
  });
