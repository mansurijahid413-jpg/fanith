import React, { useMemo, useState, useEffect } from 'react';
import {
    View,
    FlatList,
    Text,
    StyleSheet,
    TouchableOpacity,
    ActivityIndicator,
    Image,
    Dimensions,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { useGetInternationalTeamsRankingQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import FastImage from '@d11/react-native-fast-image';
import { fontSizes } from '@/utils/helper.utils';
import { navigate } from '@/utils/navigation.utils';
import { ms, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';

const { width } = Dimensions.get('window');

const FORMAT_MAPPING: { [key: string]: { label: string; icon: string } } = {
    TEST: { label: 'Test Series', icon: 'https://cdn.sportmonks.com/images/cricket/leagues/10/10.png' },
    ODI: { label: 'One Day', icon: 'https://cdn.sportmonks.com/images/cricket/leagues/8/8.png' },
    T20I: { label: 'Twenty20', icon: 'https://cdn.sportmonks.com/images/cricket/leagues/3/3.png' },
};

const InterNaltionalTeamLeaderBoard = () => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    const {
        data: internationalTeamsRanking,
        isLoading: isInternationalTeamsRankingLoading,
        isFetching: isInternationalTeamsRankingFetching,
    } = useGetInternationalTeamsRankingQuery();

    const [selectedTabIndex, setSelectedTabIndex] = useState<number>(0);

    useEffect(() => {
        if (internationalTeamsRanking && internationalTeamsRanking.length > 0) {
            // Index 0 is default
        }
    }, [internationalTeamsRanking]);


    const selectedFormatData = useMemo(() => {
        return internationalTeamsRanking?.[selectedTabIndex];
    }, [internationalTeamsRanking, selectedTabIndex]);

    if (isInternationalTeamsRankingLoading) {
        return (
            <View style={styles.loaderContainer}>
                <ActivityIndicator size="large" color={themeColor.secondery} />
            </View>
        );
    }

    console.log("selectedFormatData?.team]", selectedFormatData?.team);


    const renderFormatTab = ({ item, index }: { item: any; index: number }) => {
        const isActive = selectedTabIndex === index;
        // const formatInfo = FORMAT_MAPPING[item.type] || { label: item.type, icon: '' };
        const formatInfo = { label: item.type, icon: null };

        const genderSuffix = item.gender === 'women' ? ' (W)' : ' (M)';

        return (
            <TouchableOpacity
                style={styles.formatItem}
                onPress={() => setSelectedTabIndex(index)}
                activeOpacity={0.8}
            >
                <View style={[styles.formatLogoWrapper, isActive && styles.activeFormatLogoWrapper]}>
                    {formatInfo.icon ? (
                        <FastImage
                            source={{ uri: formatInfo.icon }}
                            style={styles.formatLogo}
                            resizeMode="contain"
                        />
                    ) : (
                        <Text style={{ color: themeColor.textReverse, fontSize: fontSizes.FONT16, fontFamily: fontFamily.mediumfont }}>{formatInfo.label}</Text>
                    )}
                </View>
                <Text style={[styles.formatName, isActive && styles.activeFormatName]}>
                    {formatInfo.label}{genderSuffix}
                </Text>
            </TouchableOpacity >
        );
    };

    const renderRankingItem = ({ item }: { item: any }) => {
        return (
            <TouchableOpacity style={styles.rankingRow} onPress={() => {
                navigate('TeamPediaDetailScreen', { teamId: item.id, item: item });
            }}>
                <Text style={styles.rankText}>{item.ranking?.position || '-'}</Text>
                <View style={styles.teamInfo}>
                    <FastImage source={{ uri: item.image_path }} style={styles.teamLogo} resizeMode="contain" />
                    <Text style={styles.teamShortName}>{item.code || item.name}</Text>
                </View>
                <Text style={styles.dataText}>{item.ranking?.matches || '0'}</Text>
                <Text style={styles.dataText}>{item.ranking?.rating || '0'}</Text>
                {/* <Text style={styles.ptsText}>{item.ranking?.points || '0'}</Text> */}
            </TouchableOpacity>
        );
    };

    return (
        <View style={styles.container}>
            {/* Format Tabs */}
            <View style={styles.tabsContainer}>
                <FlatList
                    horizontal
                    data={internationalTeamsRanking}
                    keyExtractor={(item, index) => `${item.type}-${item.gender}-${index}`}
                    renderItem={renderFormatTab}
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.tabsList}
                />
            </View>

            {/* Rankings List */}
            <View style={styles.rankingsContainer}>
                <View style={styles.headerRow}>
                    <Text style={styles.headerText}>Rank</Text>
                    <Text style={[styles.headerText, { flex: 1.5, textAlign: 'left', paddingLeft: 45 }]}>Team</Text>
                    <Text style={styles.headerText}>M</Text>
                    <Text style={styles.headerText}>Rating</Text>
                    {/* <Text style={styles.headerText}>Pts</Text> */}
                </View>
                <FlatList
                    data={selectedFormatData?.team || []}
                    keyExtractor={(item) => item.id.toString()}
                    renderItem={renderRankingItem}
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.rankingList}
                    ListEmptyComponent={
                        <View style={styles.emptyContainer}>
                            <Text style={styles.emptyText}>No rankings found for this format.</Text>
                        </View>
                    }
                />
            </View>
        </View>
    );
};

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        loaderContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: themeColor.primary,
        },
        tabsContainer: {
            paddingVertical: vs(15),
        },
        tabsList: {
            paddingHorizontal: s(16),
            columnGap: s(20),
        },
        formatItem: {
            alignItems: 'center',
            width: s(85),
        },
        formatLogoWrapper: {
            width: s(75),
            height: s(75),
            borderRadius: s(40),
            backgroundColor: themeColor.text,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 2,
            borderColor: 'transparent',
            marginBottom: vs(8),
        },
        activeFormatLogoWrapper: {
            borderColor: themeColor.secondery,
            shadowColor: themeColor.secondery,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.1,
            shadowRadius: s(10),
            elevation: 10,
        },
        formatLogo: {
            width: s(45),
            height: s(45),
        },
        formatName: {
            color: themeColor.lightBlack,
            fontSize: ms(12),
            fontFamily: fontFamily.mediumfont,
            textAlign: 'center',
        },
        activeFormatName: {
            color: themeColor.text,
            fontFamily: fontFamily.boldfont,
        },
        rankingsContainer: {
            flex: 1,
            paddingHorizontal: s(16),
        },
        headerRow: {
            flexDirection: 'row',
            alignItems: 'center',
            paddingVertical: vs(12),
            paddingHorizontal: s(10),
            borderBottomWidth: 1,
            borderBottomColor: 'rgba(255,255,255,0.1)',
            marginBottom: vs(10),
        },
        headerText: {
            flex: 1.2,
            color: themeColor.lightBlack,
            fontSize: ms(13),
            fontFamily: fontFamily.mediumfont,
            textAlign: 'center',
        },
        rankingList: {
            paddingBottom: vs(20),
        },
        rankingRow: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: themeColor.primaryLight,
            paddingVertical: vs(12),
            paddingHorizontal: s(10),
            borderRadius: s(15),
            marginBottom: vs(10),
            borderWidth: 1,
            borderColor: 'rgba(255,255,255,0.05)',
        },
        rankText: {
            flex: 0.8,
            color: themeColor.text,
            fontSize: ms(15),
            fontFamily: fontFamily.boldfont,
            textAlign: 'center',
        },
        teamInfo: {
            flex: 1.5,
            flexDirection: 'row',
            alignItems: 'center',
            columnGap: s(10),
        },
        teamLogo: {
            width: s(32),
            height: s(32),
        },
        teamShortName: {
            color: themeColor.text,
            fontSize: ms(15),
            fontFamily: fontFamily.boldfont,
        },
        dataText: {
            flex: 0.8,
            color: themeColor.text,
            fontSize: ms(14),
            fontFamily: fontFamily.mediumfont,
            textAlign: 'center',
        },
        ptsText: {
            flex: 0.8,
            color: themeColor.text,
            fontSize: ms(14),
            fontFamily: fontFamily.boldfont,
            textAlign: 'center',
            backgroundColor: themeColor.primary,
            paddingVertical: vs(4),
            borderRadius: s(12),
            borderWidth: 1,
            borderColor: themeColor.secondery,
        },
        emptyContainer: {
            padding: s(40),
            alignItems: 'center',
        },
        emptyText: {
            color: themeColor.lightBlack,
            fontSize: ms(15),
            fontFamily: fontFamily.mediumfont,
        },
    });


export default InterNaltionalTeamLeaderBoard;
