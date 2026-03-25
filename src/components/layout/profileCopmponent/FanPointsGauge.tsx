import React, { useEffect, useMemo, memo } from 'react'
import { View, Text, StyleSheet, Dimensions } from 'react-native'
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
} from 'react-native-svg'
import Animated, {
    useSharedValue,
    withTiming,
    useAnimatedStyle,
    Easing,
} from 'react-native-reanimated'
import { useSelector } from 'react-redux'
import { RootState } from '@/store'
import { themeType } from '@/interface/theme.type'
import { ms } from '@/utils/responsive.utils'
import { fontFamily } from '@/utils/fontIcon.utils'

const { width } = Dimensions.get('window')
const SIZE = width * 0.95
const CENTER = SIZE / 2
const INNER_WHITE_RADIUS_MIN = 30
const INNER_WHITE_RADIUS_MAX = 55
const SEGMENT_INNER_RADIUS = 55
const MIN_RADIUS = 95
const MAX_RADIUS = 175
const VERTICAL_OFFSET = Math.max(0, MAX_RADIUS + 25 - CENTER)

type CategoryPoint = {
    category: string
    lifetimePoints: number
}

interface Props {
    totalLifetimePoints: number
    categoryPoints: CategoryPoint[]
    onSegmentPress?: (category: string) => void
    disableAnimation?: boolean
    userName?: string
}

// const COLORS = ['#FFE04A', '#FFB03B', '#FF6B2C', '#C41E1E']
// const COLORS_HIGHLIGHT = ['#FFF4B8', '#FFD080', '#FF8F5C', '#E63939']
// const COLORS_DARK = ['#E5C230', '#E09828', '#D94A10', '#9A1818']

// Base (normal)
const COLORS = [
    '#58B2B2',
    '#FDA154',
    '#8BD98D',
    '#3A7FC2',
];

// Highlight / lighter (optional soft shade)
const COLORS_HIGHLIGHT = [
    '#7CCBCB',
    '#FDB77A',
    '#A6E6A6',
    '#5B9FE0',
];

// Dark / gradient end
const COLORS_DARK = [
    '#264C4C',
    '#D9793C',
    '#4A734B',
    '#2E5691',
];


const formatCategory = (cat: string) => {
    if (!cat) return ''
    const mappings: { [key: string]: string } = {
        GAME_ROOM: 'Fan Room',
        FAN_PEDIA: 'Fan Pedia',
        GENERAL_FEED: 'Fan Board',
        STREAKS: 'Fan Pulse',
        STREAK: 'Fan Pulse',
    }

    const upperCat = cat.toUpperCase()
    if (mappings[upperCat]) {
        return mappings[upperCat]
    }

    return cat
        .split('_')
        .map(word => {
            if (word.toLowerCase() === 'fan') return 'Fan'
            return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
        })
        .join(' ')
}

const polarToCartesian = (cx: number, cy: number, r: number, angle: number) => {
    const rad = ((angle - 90) * Math.PI) / 180
    return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad),
    }
}

const describeArc = (
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number,
) => {
    // Extend path slightly to allow more width for text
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
    const startOuter = polarToCartesian(cx, cy, outerRadius, endAngle)
    const endOuter = polarToCartesian(cx, cy, outerRadius, startAngle)
    const startInner = polarToCartesian(cx, cy, innerRadius, endAngle)
    const endInner = polarToCartesian(cx, cy, innerRadius, startAngle)

    const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'

    return `
       M ${startOuter.x} ${startOuter.y}
       A ${outerRadius} ${outerRadius} 0 ${largeArcFlag} 0 ${endOuter.x} ${endOuter.y}
       L ${endInner.x} ${endInner.y}
       A ${innerRadius} ${innerRadius} 0 ${largeArcFlag} 1 ${startInner.x} ${startInner.y}
       Z
   `
}

const FanPointsGauge: React.FC<Props> = memo(({
    totalLifetimePoints,
    categoryPoints,
    onSegmentPress,
    disableAnimation,
    userName,
}) => {
    const rotation = useSharedValue(disableAnimation ? 0 : 90)
    const opacity = useSharedValue(disableAnimation ? 1 : 0)
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);


    useEffect(() => {
        if (!disableAnimation) {
            rotation.value = withTiming(0, {
                duration: 1000,
                easing: Easing.out(Easing.cubic),
            })
            opacity.value = withTiming(1, { duration: 800 })
        }
    }, [disableAnimation])

    const animatedStyle = useAnimatedStyle(() => ({
        transform: [{ rotateZ: `${rotation.value}deg` }],
        opacity: opacity.value,
    }))

    const maxPoints = useMemo(() => Math.max(...categoryPoints.map((i: CategoryPoint) => i.lifetimePoints), 1), [categoryPoints]);
    const totalAngle = 180

    const arcs = useMemo(() => {
        // 1. Sort points by point values (small to big) for a "ascending heights" look
        const sortedPoints = [...categoryPoints].sort((a, b) => a.lifetimePoints - b.lifetimePoints);

        // 2. Use equal distribution for angles to maintain even UI spacing
        const segmentAngle = totalAngle / (sortedPoints.length || 1);

        // 3. Calculate heights based on rank for even distribution (Image 2 style)
        const distinctValues = [...new Set(sortedPoints.map(p => p.lifetimePoints))].sort((a, b) => a - b);

        let currentAngle = -90 // Start from Left

        return sortedPoints.map((item: CategoryPoint, index: number) => {
            const angle = segmentAngle

            // Map the value to a rank-based percent (0 to 1) to force even "steps"
            const rank = distinctValues.indexOf(item.lifetimePoints);
            const rankPercent = distinctValues.length > 1
                ? rank / (distinctValues.length - 1)
                : (item.lifetimePoints > 0 ? 1 : 0);

            // Floor at 0.35, ceiling at 1.0 for a nice visual range
            const radiusPercent = 0.35 + (rankPercent * 0.65);
            const radius = MIN_RADIUS + radiusPercent * (MAX_RADIUS - MIN_RADIUS);

            const startAngle = currentAngle
            const endAngle = currentAngle + angle
            currentAngle += angle

            return {
                ...item,
                radius,
                startAngle,
                endAngle,
                color: COLORS[index % COLORS.length],
                colorHighlight: COLORS_HIGHLIGHT[index % COLORS_HIGHLIGHT.length],
                colorDark: COLORS_DARK[index % COLORS_DARK.length],
            }
        })
    }, [categoryPoints, maxPoints]);

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>{userName ? `${userName.toUpperCase()} EARNED` : 'YOU EARNED'}</Text>
                <Text style={styles.points}>{totalLifetimePoints}<Text style={{ fontSize: ms(26), color: themeColor.text, fontFamily: fontFamily.normalfont }}> Pts</Text></Text>
            </View>

            <Animated.View style={[{ alignItems: 'center', justifyContent: 'center' }, animatedStyle]}>
                <Svg width={width} height={SIZE / 2 + 20 + VERTICAL_OFFSET}>
                    <Defs>
                        {/* Drop shadow for depth on every segment (rich on black) */}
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
                    <G y={VERTICAL_OFFSET}>
                        {/* Inner ring — slightly warmer for black bg */}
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
                                onPress={() => onSegmentPress?.(arc.category)}
                            />
                        ))}

                        {/* 2. Draw all Text elements second (always on top) */}
                        {arcs.map((arc, idx) => {
                            // Nudge midAngle slightly left (counter-clockwise) for better visual centering
                            const midAngle = (arc.startAngle + arc.endAngle) / 2 - 1;
                            const { x: px, y: py } = polarToCartesian(
                                CENTER,
                                CENTER,
                                (SEGMENT_INNER_RADIUS + arc.radius) / 2,
                                midAngle,
                            )
                            // const labelRadius = arc.radius + 15 + (idx % 2 === 0 ? 0 : 25);
                            const labelRadius = arc.radius + 15;


                            return (
                                <React.Fragment key={`text-group-${idx}`}>
                                    <Defs>
                                        <Path
                                            id={`textPath-gauge-${idx}`}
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
                                        fill={themeColor.secondery}
                                        fontSize="12"
                                        fontWeight="700"
                                        x={px}
                                        y={py}
                                        textAnchor="middle"
                                        alignmentBaseline="middle"
                                        onPress={() => onSegmentPress?.(arc.category)}
                                    >
                                        {arc.lifetimePoints} pts
                                    </SvgText>

                                    {/* Category Label following the arc */}
                                    <SvgText
                                        fill="#B0B8C0"
                                        fontSize="13"
                                        fontWeight="500"
                                        textAnchor="middle"
                                        onPress={() => onSegmentPress?.(arc.category)}
                                    >
                                        <TextPath
                                            href={`#textPath-gauge-${idx}`}
                                            startOffset="49%"
                                            textAnchor="middle"
                                        >
                                            {formatCategory(arc.category)}
                                        </TextPath>
                                    </SvgText>
                                </React.Fragment>
                            )
                        })}
                    </G>
                </Svg>
            </Animated.View>
        </View>
    )
});

export default FanPointsGauge


const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
        },
        header: {
            alignItems: 'center',
            marginBottom: 20,
        },
        title: {
            color: themeColor.text,
            fontSize: ms(16),
            letterSpacing: 2,
            fontFamily: fontFamily.normalfont
        },
        points: {
            color: themeColor.text,
            fontSize: ms(30),
            fontFamily: fontFamily.boldfont
        },
    })

