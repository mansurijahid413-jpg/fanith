import React, { useEffect, useState, useMemo, useCallback, memo } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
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
} from 'react-native-reanimated';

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

    const tooltipPos = useMemo(() => {
        if (selectedSegment === null) return null;

        const arc = arcs[selectedSegment];

        const pos = polarToCartesian(
            CENTER,
            CENTER,
            arc.radius + 30,
            arc.midAngle,
        );

        return {
            left: pos.x - 65,
            top: pos.y - 70,
        };
    }, [selectedSegment, arcs]);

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
                <View style={[styles.tooltip, tooltipPos]}>

                    {/* ⭐ Segment Name */}
                    <Text style={styles.tooltipTitle}>
                        {arcs[selectedSegment].label}
                    </Text>

                    {arcs[selectedSegment].tooltipContent?.map((t, i) => (
                        <Text key={i} style={styles.tipText}>
                            {t.label}: {t.value}
                        </Text>
                    ))}
                </View>
            )}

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
        </View>
    );
};

export default memo(PlayerStatsGauge);

/* =========================================================
   Styles
========================================================= */

const styles = StyleSheet.create({
    container: {
        alignItems: 'center',
        justifyContent: 'flex-start',
    },

    title: {
        fontSize: 18,
        fontWeight: 'bold',
        alignSelf: 'flex-start',
        marginBottom: 8,
    },

    tooltip: {
        position: 'absolute',
        backgroundColor: '#a80017',
        paddingVertical: 8,
        paddingHorizontal: 12,
        borderRadius: 10,
        zIndex: 999,
        alignItems: 'center',

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.35,
        shadowRadius: 4,
        elevation: 6,
    },

    tooltipTitle: {
        color: '#fff',
        fontSize: 13,
        fontWeight: 'bold',
        marginBottom: 4,
    },

    tipText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
});
