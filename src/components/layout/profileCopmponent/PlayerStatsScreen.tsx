import { StyleSheet, Text, View } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import PlayerStatsChart from './PlayerStatsChart';
import PlayerStatsGauge from './PlayerStatsGauge';

interface PlayerStatsScreenProps {
    playerData?: any;
    stats?: any[];
}

const PlayerStatsScreen: React.FC<PlayerStatsScreenProps> = ({ playerData, stats }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    console.log("stats------>", stats);
    console.log(":playerData---->", playerData);



    // --- Statistics Aggregation Logic ---

    const processedStats = useMemo(() => {
        if (!stats || stats.length === 0) return null;

        const categories = [
            { key: 'TEST', label: 'TESTS', color: '#2E8B57', gradient: '#3CB371' },
            { key: 'ODI', label: 'ODI', color: '#E67E22', gradient: '#F39C12' },
            { key: 'T20I', label: 'T20I', color: '#2ECC71', gradient: '#58D68D' },
            { key: 'Test/5day', label: 'Test/5day', color: '#2ECC71', gradient: '#58D68D' },
            { key: 'T20', label: 'T20', color: '#3498DB', gradient: '#5DADE2' }, // Assuming T20 maps to Leagues/IPL
        ];

        const aggregated = categories.map(cat => {
            const matches = stats.filter(s => {
                if (cat.key === 'T20') return s.matchType === 'T20'; // Exact match for T20 (League)
                return s.matchType === cat.key;
            });

            // If we have data
            if (matches.length === 0) return null;

            // Aggregation - Summing up over seasons

            // Batsman Stats
            const battingStats = matches.reduce((acc: any, curr: any) => {
                const b = curr.batting || {};
                return {
                    runs: acc.runs + (b.runsScored || 0),
                    matches: acc.matches + (b.matches || 0),
                    innings: acc.innings + (b.innings || 0),
                    balls: acc.balls + (b.ballsFaced || 0),
                    hundreds: acc.hundreds + (b.hundreds || 0),
                    fifties: acc.fifties + (b.fifties || 0),
                    highest: Math.max(acc.highest, (b.highestScore || 0)),
                };
            }, { runs: 0, matches: 0, innings: 0, balls: 0, hundreds: 0, fifties: 0, highest: 0 });

            // Bowler Stats
            const bowlingStats = matches.reduce((acc: any, curr: any) => {
                const b = curr.bowling || {};
                return {
                    wickets: acc.wickets + (b.wickets || 0),
                    matches: acc.matches + (b.matches || 0),
                    innings: acc.innings + (b.innings || 0),
                    runsGiven: acc.runsGiven + (b.runsGiven || 0),
                    overs: acc.overs + (b.oversBowled || 0),
                    fourW: acc.fourW + (b.fourWickets || 0),
                    fiveW: acc.fiveW + (b.fiveWickets || 0),
                };
            }, { wickets: 0, matches: 0, innings: 0, runsGiven: 0, overs: 0, fourW: 0, fiveW: 0 });

            return {
                label: cat.label,
                color: cat.color,
                gradient: cat.gradient,
                batting: battingStats,
                bowling: bowlingStats,
            };
        }).filter(Boolean) as any[];

        return aggregated;
    }, [stats]);


    const isBowler = useMemo(() => {
        return playerData?.role && playerData.role.toUpperCase() === 'BOWLER';
    }, [playerData]);

    // Determine data for charts
    const chartData = useMemo(() => {
        if (!processedStats) return [];
        return processedStats.map(stat => {
            const val = isBowler ? stat.bowling.wickets : stat.batting.runs;

            // Tooltip
            const tooltipContent = isBowler ? [
                { label: 'Matches', value: stat.bowling.matches },
                { label: 'Innings', value: stat.bowling.innings },
                { label: 'Wickets', value: stat.bowling.wickets },
                { label: 'Avg', value: stat.bowling.wickets ? (stat.bowling.runsGiven / stat.bowling.wickets).toFixed(2) : '0' },
                { label: 'Econ', value: stat.bowling.overs ? (stat.bowling.runsGiven / stat.bowling.overs).toFixed(2) : '0' },
            ] : [
                { label: 'Runs', value: stat.batting.runs },
                { label: 'Matches', value: stat.batting.matches },
                { label: 'Innings', value: stat.batting.innings },
                { label: 'Avg', value: (stat.batting.innings - 0) > 0 ? (stat.batting.runs / stat.batting.innings).toFixed(2) : '0' },
                { label: 'Highest', value: stat.batting.highest },
                { label: 'S.R', value: stat.batting.balls ? ((stat.batting.runs / stat.batting.balls) * 100).toFixed(2) : '0' }
            ];

            return {
                value: val,
                label: stat.label,
                frontColor: stat.color,
                gradientColor: stat.gradient,
                tooltipData: tooltipContent
            };
        });
    }, [processedStats, isBowler]);

    const gaugeData = useMemo(() => {
        if (!processedStats) return [];
        return processedStats.map(stat => {
            const val = isBowler ? (stat.bowling.fourW + stat.bowling.fiveW) : (stat.batting.hundreds + stat.batting.fifties);

            const tooltipContent = isBowler ? [
                { label: '4 Wickets', value: stat.bowling.fourW },
                { label: '5 Wickets', value: stat.bowling.fiveW },
            ] : [
                { label: '100s', value: stat.batting.hundreds },
                { label: '50s', value: stat.batting.fifties },
            ];

            return {
                label: stat.label,
                value: val,
                colorStart: stat.color,
                colorEnd: stat.gradient,
                tooltipAvailable: true,
                tooltipTitle: isBowler ? 'Hauls' : 'Milestones',
                tooltipContent: tooltipContent
            };
        });
    }, [processedStats, isBowler]);


    if (!processedStats || processedStats.length === 0) {
        return (
            <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
                <Text style={{ color: themeColor.text }}>No stats available.</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <PlayerStatsChart
                title={isBowler ? "Wickets" : "Runs"}
                data={chartData}
                textColor={themeColor.text}
            />


            <PlayerStatsGauge
                title={isBowler ? "Hauls" : "Milestones"}
                items={gaugeData}
                textColor={themeColor.text}
            />
        </View>
    );
};

export default PlayerStatsScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            padding: 16,
            flex: 1,
            overflow: 'visible',
            alignItems: 'center',
            justifyContent: 'center',
        },
        divider: {
            height: 1,
            backgroundColor: themeColor.lightBlack + '20',
            marginVertical: 20,
        }
    });
