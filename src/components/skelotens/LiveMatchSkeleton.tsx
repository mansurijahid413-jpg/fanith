import React from 'react';
import { View, StyleSheet } from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import { width } from '@/utils/helper.utils';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

const LiveMatchSkeleton = () => {
    const { isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);

    return (
        <View style={styles.container}>
            <SkeletonPlaceholder
                backgroundColor={isDarkTheme ? '#1A1D21' : '#E1E9EE'}
                highlightColor={isDarkTheme ? '#24272B' : '#F2F8FC'}
            >
                <View style={{ paddingHorizontal: 16, marginBottom: 12 }}>
                    {/* <View style={styles.title} /> */}
                </View>
                <View style={styles.cardContainer} >
                    <View style={styles.card}>
                        <View style={styles.liveTag} />
                        <View style={styles.row}>
                            <View style={styles.teamContainer}>
                                <View style={styles.logo} />
                                {/* <View style={styles.score} />
                                <View style={styles.overs} /> */}
                            </View>
                            <View style={styles.vsContainer}>
                                <View style={styles.vs} />
                            </View>
                            <View style={styles.teamContainer}>
                                <View style={styles.logo} />
                                {/* <View style={styles.score} />
                                <View style={styles.overs} /> */}
                            </View>
                        </View>
                        <View style={styles.footer} />
                    </View>
                </View>
            </SkeletonPlaceholder>
        </View>
    );
};

export default LiveMatchSkeleton;

const styles = StyleSheet.create({
    container: {
        marginBottom: 20,
    },
    title: {
        width: 100,
        height: 20,
        borderRadius: 4,
    },
    cardContainer: {
        paddingHorizontal: 10,
        height: 165,
    },
    card: {
        width: width - 50,
        borderRadius: 15,
        height: 165,
        marginLeft: 6,
    },
    liveTag: {
        width: 80,
        height: 24,
        borderRadius: 4,
        alignSelf: 'flex-end',
        marginTop: 10,
        marginRight: 10,
    },
    row: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: 5,
    },
    teamContainer: {
        alignItems: 'center',
        marginHorizontal: 15,
    },
    logo: {
        width: 55,
        height: 55,
        borderRadius: 30,
    },
    score: {
        width: 40,
        height: 15,
        borderRadius: 4,
        marginTop: 5,
    },
    overs: {
        width: 30,
        height: 12,
        borderRadius: 4,
        marginTop: 3,
    },
    vsContainer: {
        justifyContent: 'center',
    },
    vs: {
        width: 40,
        height: 24,
        borderRadius: 8,
    },
    footer: {
        marginTop: 'auto',
        height: 40,
        width: '100%',
        borderBottomLeftRadius: 15,
        borderBottomRightRadius: 15,
    },
});