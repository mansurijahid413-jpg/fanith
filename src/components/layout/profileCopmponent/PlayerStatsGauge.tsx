import React, { useEffect, useState, useMemo, useCallback, memo } from 'react';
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
} from 'react-native-svg';
import Animated, {
    useSharedValue,
    withTiming,
    useAnimatedStyle,
    Easing,
    FadeIn,
    FadeOut,
} from 'react-native-reanimated';
import { fontFamily } from '@/utils/fontIcon.utils';

const { width } = Dimensions.get('window');

const SIZE = width * 0.95;
const CENTER = SIZE / 2;

const INNER_WHITE_RADIUS_MIN = 30;
const INNER_WHITE_RADIUS_MAX = 55;
const SEGMENT_INNER_RADIUS = 55;

const MIN_RADIUS = 95;
const MAX_RADIUS = 160;

/* =========================================================
   Helpers
========================================================= */

const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
    const rad = ((angle - 90) * Math.PI) / 180;
    return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad),
    };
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

/* =========================================================
   Types
========================================================= */

export type GaugeSegment = {
    label: string;
    value: number;
    colorStart: string;
    colorEnd: string;
    tooltipAvailable: boolean;
    tooltipContent?: { label: string; value: string | number }[];
};

interface Props {
    title: string;
    items: GaugeSegment[];
    textColor?: string;
}

/* ========================================================= */

const InnerRing = memo(() => (
    <Path
        d={describeSector(CENTER, CENTER, INNER_WHITE_RADIUS_MIN, INNER_WHITE_RADIUS_MAX, -90, 90)}
        fill="#E8ECF0"
    />
));

/* ========================================================= */

const PlayerStatsGauge: React.FC<Props> = ({
    title,
    items,
    textColor = '#fff',
}) => {
    const rotation = useSharedValue(90);
    const opacity = useSharedValue(0);

    const [selectedSegment, setSelectedSegment] = useState<number | null>(null);

    /* ---------------- Animation ---------------- */

    useEffect(() => {
        rotation.value = withTiming(0, {
            duration: 900,
            easing: Easing.out(Easing.cubic),
        });

        opacity.value = withTiming(1, { duration: 700 });
    }, []);

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotateZ: `${rotation.value}deg` }],
        opacity: opacity.value,
    }));

    /* =========================================================
       ⭐ Sort Small → Big for better spectrum
    ========================================================= */

    const sortedItems = useMemo(() => {
        return [...items].sort((a, b) => a.value - b.value);
    }, [items]);

    /* ---------------- Arcs calculation ---------------- */

    const arcs = useMemo(() => {
        const total = sortedItems.reduce((a, b) => a + b.value, 0);

        let currentAngle = -90;

        return sortedItems.map(item => {
            const angle = (item.value / total) * 180;

            const radius =
                MIN_RADIUS +
                (item.value / total) * (MAX_RADIUS - MIN_RADIUS);

            const startAngle = currentAngle;
            const endAngle = currentAngle + angle;

            currentAngle += angle;

            return {
                ...item,
                radius,
                startAngle,
                endAngle,
                midAngle: (startAngle + endAngle) / 2,
            };
        });
    }, [sortedItems]);

    /* =========================================================
       Tooltip Position (Dynamic)
    ========================================================= */

    const [tooltipSize, setTooltipSize] = useState({ width: 0, height: 0 });

    const onTooltipLayout = useCallback((e: any) => {
        const { width: w, height: h } = e.nativeEvent.layout;
        setTooltipSize({ width: w, height: h });
    }, []);

    const tooltipPos = useMemo(() => {
        if (selectedSegment === null) return null;

        const arc = arcs[selectedSegment];

        const pos = polarToCartesian(
            CENTER,
            CENTER,
            arc.radius + 30,
            arc.midAngle,
        );

        const padding = 15;
        const currentWidth = tooltipSize.width || 130;
        let left = pos.x - currentWidth / 2;

        // Clamp to screen edges
        if (left < padding) {
            left = padding;
        } else if (left + currentWidth > width - padding) {
            left = width - currentWidth - padding;
        }

        // Arrow position
        let arrowLeft = pos.x - left;
        const arrowMargin = 15;
        if (arrowLeft < arrowMargin) arrowLeft = arrowMargin;
        if (arrowLeft > currentWidth - arrowMargin) arrowLeft = currentWidth - arrowMargin;

        let top = pos.y - (tooltipSize.height || 70) - 10;
        let isBelow = false;

        // Vertical clamp/flip
        if (top < padding) {
            top = pos.y + 10;
            isBelow = true;
        }

        return {
            left,
            top,
            arrowLeft,
            isBelow,
        };
    }, [selectedSegment, arcs, tooltipSize]);

    const handlePress = useCallback((i: number) => {
        setSelectedSegment(prev => (prev === i ? null : i));
    }, []);

    if (!items?.length) return null;

    /* ========================================================= */

    return (
        <View style={styles.container}>
            <Text style={[styles.title, { color: textColor }]}>{title}</Text>

            {/* ================= Tooltip ================= */}
            {selectedSegment !== null && tooltipPos && (
                <Animated.View
                    entering={FadeIn}
                    exiting={FadeOut}
                    onLayout={onTooltipLayout}
                    style={[
                        styles.tooltipContainer,
                        { left: tooltipPos.left, top: tooltipPos.top },
                    ]}
                >
                    <View
                        style={[
                            styles.tooltipArrow,
                            { left: tooltipPos.arrowLeft },
                            tooltipPos.isBelow && {
                                bottom: undefined,
                                top: -10,
                                borderTopWidth: 0,
                                borderBottomWidth: 10,
                                borderBottomColor: '#900020',
                            },
                        ]}
                    />
                    <View style={styles.tooltipContent}>
                        {/* ⭐ Segment Name */}
                        <Text style={styles.tooltipTitle}>
                            {arcs[selectedSegment].label}
                        </Text>

                        {arcs[selectedSegment].tooltipContent?.map((t, i) => (
                            <View key={i} style={styles.actionRow}>
                                <Text style={styles.actionName}>
                                    {t.label} :
                                </Text>
                                <Text style={styles.actionPoints}>{t.value}</Text>
                            </View>
                        ))}
                    </View>
                    <TouchableOpacity
                        style={styles.closeButton}
                        onPress={() => setSelectedSegment(null)}
                    />
                </Animated.View>
            )
            }

            {/* ================= Gauge ================= */}
            <Animated.View style={animatedStyle}>
                <Svg width={width} height={SIZE / 2 + 20}>
                    <Defs>
                        <Filter id="shadow">
                            <FeDropShadow dx={2} dy={3} stdDeviation={4} floodOpacity={0.4} />
                        </Filter>

                        {arcs.map((a, i) => (
                            <LinearGradient key={i} id={`g-${i}`} x1="0%" y1="0%" x2="0%" y2="100%">
                                <Stop offset="0%" stopColor={a.colorStart} />
                                <Stop offset="100%" stopColor={a.colorEnd} />
                            </LinearGradient>
                        ))}
                    </Defs>

                    <G y={10}>
                        <InnerRing />

                        {arcs.map((arc, i) => {
                            const { x, y } = polarToCartesian(
                                CENTER,
                                CENTER,
                                (SEGMENT_INNER_RADIUS + arc.radius) / 2,
                                arc.midAngle,
                            );

                            return (
                                <React.Fragment key={i}>
                                    <Path
                                        d={describeSector(
                                            CENTER,
                                            CENTER,
                                            SEGMENT_INNER_RADIUS,
                                            arc.radius,
                                            arc.startAngle,
                                            arc.endAngle,
                                        )}
                                        fill={`url(#g-${i})`}
                                        filter="url(#shadow)"
                                        onPress={() => handlePress(i)}
                                    />

                                    <SvgText
                                        x={x}
                                        y={y}
                                        fontSize="14"
                                        fill="#b60000"
                                        textAnchor="middle"
                                        alignmentBaseline="middle"
                                    >
                                        {arc.value}
                                    </SvgText>
                                </React.Fragment>
                            );
                        })}
                    </G>
                </Svg>
            </Animated.View>
        </View >
    );
};

export default memo(PlayerStatsGauge);

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'flex-start',
        // paddingHorizontal: 15
    },

    title: {
        fontSize: 18,
        fontWeight: 'bold',
        alignSelf: 'flex-start',
        marginBottom: 8,
        marginLeft: 15,
    },

    tooltipContainer: {
        position: 'absolute',
        backgroundColor: '#900020',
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
        alignItems: 'center',
    },

    tooltipContent: {
        width: '100%',
        gap: 5,
    },

    tooltipArrow: {
        position: 'absolute',
        bottom: -10,
        left: '50%',
        marginLeft: -10,
        width: 0,
        height: 0,
        borderLeftWidth: 10,
        borderLeftColor: 'transparent',
        borderRightWidth: 10,
        borderRightColor: 'transparent',
        borderTopWidth: 10,
        borderTopColor: '#900020',
    },

    tooltipTitle: {
        color: '#fff',
        fontSize: 13,
        fontFamily: fontFamily.boldfont,
        marginBottom: 4,
        textAlign: 'center',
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
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: -1,
    },
});
