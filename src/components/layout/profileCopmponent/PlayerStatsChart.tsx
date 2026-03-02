import React, { memo, useCallback } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

const { width } = Dimensions.get('window');

export interface ChartDataPoint {
    value: number;
    label: string;
    frontColor: string;
    gradientColor?: string;
    tooltipData?: { label: string; value: string | number }[];
}

interface Props {
    title: string;
    data: ChartDataPoint[];
    textColor?: string;
}

/* ---------------- Tooltip ---------------- */

const ChartTooltip = memo(({ tooltipData }: { tooltipData: any[] }) => (
    <View style={styles.tooltipContainer}>
        {tooltipData.map((t: any, i: number) => (
            <View key={i} style={styles.tooltipRow}>
                <Text style={styles.tooltipLabel}>{t.label} :</Text>
                <Text style={styles.tooltipValue}>{t.value}</Text>
            </View>
        ))}
        <View style={styles.tooltipPointer} />
    </View>
));

/* ---------------- Chart ---------------- */

const PlayerStatsChart: React.FC<Props> = ({
    title,
    data,
    textColor = '#fff',
}) => {

    const renderTooltip = useCallback((item: any) => {
        if (!item.tooltipData) return null;
        return <ChartTooltip tooltipData={item.tooltipData} />;
    }, []);

    const maxValue = Math.max(...data.map(d => d.value));

    return (
        <View style={styles.container}>
            <Text style={[styles.title, { color: textColor }]}>{title}</Text>

            {/* IMPORTANT: overflow visible */}
            <View style={styles.chartWrapper}>
                <BarChart
                    data={data}
                    rulesType='dashed'
                    rulesColor={'grey'}
                    barWidth={40}
                    barBorderRadius={6}
                    width={width - 64}
                    dashGap={5}
                    // showGradient={true}
                    initialSpacing={45}
                    height={450}
                    noOfSections={4}
                    yAxisThickness={0}
                    xAxisThickness={0}
                    yAxisTextStyle={{ color: textColor, fontSize: 10 }}
                    xAxisLabelTextStyle={{ color: textColor, fontSize: 12 }}

                    /* ---------------- FIXES ---------------- */
                    maxValue={maxValue * 1.3}
                    autoCenterTooltip        // ⭐ center tooltip
                    leftShiftForTooltip={0}
                    renderTooltip={renderTooltip}
                    disablePress={false}
                    isAnimated
                />
            </View>
        </View>
    );
};

export default memo(PlayerStatsChart);

/* ---------------- Styles ---------------- */

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
        overflow: 'visible',
    },

    title: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 20,
    },

    /* ⭐ IMPORTANT */
    chartWrapper: {
        overflow: 'visible',
    },

    /* Tooltip */
    tooltipContainer: {
        backgroundColor: '#a80017',
        padding: 10,
        borderRadius: 8,
        minWidth: 120,
        elevation: 10,
        overflow: 'visible',

        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },

    tooltipRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 2,
    },

    tooltipLabel: {
        color: '#fff',
        fontSize: 11,
    },

    tooltipValue: {
        color: '#fff',
        fontSize: 11,
        fontWeight: 'bold',
    },

    tooltipPointer: {
        position: 'absolute',
        bottom: -6,
        alignSelf: 'center',

        width: 0,
        height: 0,

        borderLeftWidth: 6,
        borderRightWidth: 6,
        borderTopWidth: 6,
        borderLeftColor: 'transparent',
        borderRightColor: 'transparent',
        borderTopColor: '#a80017',
    },
});
