import {
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
    Platform,
    Modal,
    ScrollView,
    BackHandler,
} from 'react-native';
import React, { useEffect, useMemo, useState } from 'react';
import Video from 'react-native-video';
import { VIDEOS, IMAGES } from '@/assets';
import { TTeamSelectionStackProps } from '@/interface/navigation.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import CustomButton from '@/components/buttons/CustomButton';
import { fontFamily } from '@/utils/fontIcon.utils';
import AuthWrapper from '@/components/layout/AuthWrapper';
import {
    useGetLeaguesQuery,
    useGetLeagueTeamsQuery,
    useGetInternationalTeamsQuery,
    useSelectTeamMutation,
    useGetSelectedTeamQuery,
    useSkipStepMutation,
} from '@/service/rtkQuery/endpoints/authEndpoints';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { updateUser } from '@/store/AuthSlice';
import Carousel, { ICarouselInstance } from 'react-native-reanimated-carousel';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { AfterSelectedBorder, BeforeSelectedBorder, SearchIcon } from '@/assets/svg/MainSvg';
import { Extrapolate, interpolate } from 'react-native-reanimated';

import { ms, wp, hp, s, vs, SCREEN_WIDTH } from '@/utils/responsive.utils';

const ITEM_WIDTH = wp(45);
const ITEM_HEIGHT = vs(180);


const hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
};

const TeamSelectionScreen = ({ navigation, route }: any) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const dispatch = useDispatch();
    const [skipStep, skipStepRes] = useSkipStepMutation();

    const [selectedLeagueId, setSelectedLeagueId] = useState<string | null>(null);
    const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
    const [isVideoVisible, setIsVideoVisible] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const isFromPersonalization = route?.params?.isFromPersonalization;

    const leagueCarouselRef = React.useRef<ICarouselInstance>(null);
    const internationalCarouselRef = React.useRef<ICarouselInstance>(null);

    // Queries
    const { data: leaguesData } = useGetLeaguesQuery({});
    const { data: leagueTeamsData } = useGetLeagueTeamsQuery(selectedLeagueId || '', { skip: !selectedLeagueId });
    const { data: internationalTeamsData } = useGetInternationalTeamsQuery({});
    const [selectTeam, { isLoading: isUpdating }] = useSelectTeamMutation();
    const { data: selectedTeamData } = useGetSelectedTeamQuery(user?.id, { skip: !user?.id });

    console.log("selectedTeamData---->", selectedTeamData);


    useEffect(() => {
        const backHandler = BackHandler.addEventListener(
            'hardwareBackPress',
            () => {
                if (isFromPersonalization) {
                    navigation.goBack();
                } else {
                    navigation.navigate('UpdateProfilePhotoScreen');
                }
                return true;
            },
        );

        return () => backHandler.remove();
    }, [isFromPersonalization]);




    const leagues = leaguesData?.data?.leagues || [];
    const leagueTeams = leagueTeamsData?.data?.teams || [];
    const internationalTeams = useMemo(() => {
        const teams = internationalTeamsData?.data?.teams;
        if (!teams) return [];
        const teamsCopy = [...teams];
        const index = teamsCopy.findIndex((t: any) => t.name === 'India');
        if (index > -1) {
            const [item] = teamsCopy.splice(index, 1);
            teamsCopy.unshift(item);
        }
        return teamsCopy;
    }, [internationalTeamsData]);


    useEffect(() => {
        if (leagues.length > 0 && !selectedLeagueId) {
            setSelectedLeagueId(leagues[0].leagueId);
        }
    }, [leagues]);

    useEffect(() => {
        if (selectedTeamData?.data?.teams?.length) {
            const teamIds = selectedTeamData.data.teams.map((team: any) => team.teamId);
            setSelectedTeams(teamIds);
        }
    }, [selectedTeamData]);

    const handleTeamSelect = (teamId: string) => {
        setSelectedTeams(prev => {
            if (prev.includes(teamId)) {
                return prev.filter(id => id !== teamId);
            } else {
                return [...prev, teamId];
            }
        });
    };

    const handleSelectAllLeagues = () => {
        const teamIds = leagueTeams.map((t: any) => t.id);
        const allSelected = teamIds.every((id: string) => selectedTeams.includes(id));
        if (allSelected) {
            setSelectedTeams(prev => prev.filter(id => !teamIds.includes(id)));
        } else {
            setSelectedTeams(prev => [...new Set([...prev, ...teamIds])]);
        }
    };

    const handleSelectAllInternational = () => {
        const teamIds = internationalTeams.map((t: any) => t.id);
        const allSelected = teamIds.every((id: string) => selectedTeams.includes(id));
        if (allSelected) {
            setSelectedTeams(prev => prev.filter(id => !teamIds.includes(id)));
        } else {
            setSelectedTeams(prev => [...new Set([...prev, ...teamIds])]);
        }
    };

    const handleContinue = async () => {
        if (selectedTeams.length > 0) {
            try {
                const response = await selectTeam({
                    id: user?.id || '',
                    teamIds: selectedTeams
                }).unwrap();
                if (response?.success) {
                    dispatch(updateUser({ onboardingStep: response.data?.onboardingStep ?? 2 }));
                    navigateAndSimpleReset('MainStack');
                }
            } catch (error) {
                console.error('Update Failed:', error);
            }
        }
    };

    const onSnap = () => {
        ReactNativeHapticFeedback.trigger('impactLight', hapticOptions);
    };

    const renderLeagueTab = ({ item }: { item: any }) => {
        const isSelected = selectedLeagueId === item.leagueId;
        return (
            <Pressable
                onPress={() => setSelectedLeagueId(item.leagueId)}
                style={[styles.leagueTab, isSelected && styles.selectedLeagueTab]}
            >
                <Text style={[styles.leagueTabText, isSelected && styles.selectedLeagueTabText]}>
                    {item.leagueName}
                </Text>
            </Pressable>
        );
    };

    const renderTeamItem = ({ item }: { item: any }, carouselRef: any) => {
        const isSelected = selectedTeams.includes(item.id);

        return (
            <Pressable
                style={styles.teamCardWrapper}
                onPress={() => {
                    handleTeamSelect(item.id)
                    carouselRef?.current?.next();
                }}
            >
                <View style={styles.teamCardContainer}>

                    {/* 🔥 SVG Border Layer */}
                    <View style={styles.svgBorder}>
                        {isSelected ? (
                            <AfterSelectedBorder width="120%" height="96%" />
                        ) : (
                            <BeforeSelectedBorder width="80%" height="96%" />
                        )}
                    </View>

                    {/* 🎽 Card Content */}
                    <View style={styles.teamCardContent}>
                        <Image
                            source={item.logoUrl ? { uri: item.logoUrl } : IMAGES.normalUser}
                            style={styles.jerseyImage}
                        />

                        <Text
                            style={[
                                styles.teamName,
                                isSelected && styles.teamNameSelected,
                            ]}
                            numberOfLines={1}
                        >
                            {item.shortName || item.name}
                        </Text>
                    </View>

                </View>
            </Pressable>
        );
    };


    const toggleVideoModal = () => {
        setIsVideoVisible(!isVideoVisible);
        setIsPaused(false);
    };

    const handleSkip = async () => {
        const skipStepRes = await skipStep(1);
        console.log('skipStepRes------>', skipStepRes);
        dispatch(updateUser(skipStepRes.data?.data));
        navigation.navigate('TeamSelectionScreen', { userId: user?.id });
    };

    const isAllLeagueSelected = leagueTeams.length > 0 && leagueTeams.every((t: any) => selectedTeams.includes(t.id));
    const isAllInternationalSelected = internationalTeams.length > 0 && internationalTeams.every((t: any) => selectedTeams.includes(t.id));

    return (
        <AuthWrapper
            title="Support your Tribe"
            subtitle=""
            onBack={() => {
                if (isFromPersonalization) {
                    navigation.goBack();
                } else {
                    navigation.navigate('UpdateProfilePhotoScreen');
                }
            }}
            // showBack={true}
            topSectionStyle={{ marginTop: 0 }}
        >
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                <View style={styles.headerRow}>
                    <Pressable onPress={toggleVideoModal}>
                        <Text style={styles.watchFanTribeText}>Watch Fan Tribe</Text>
                    </Pressable>
                    {/* <SearchIcon width={24} height={24} color={themeColor.white} /> */}
                </View>

                {/* Selected Count */}
                {selectedTeams.length > 0 && (
                    <View style={styles.selectedCountContainer}>
                        <Text style={styles.selectedCountText}>
                            {selectedTeams.length} team{selectedTeams.length !== 1 ? 's' : ''} selected
                        </Text>
                    </View>
                )}

                {/* Leagues Section */}
                <View style={[styles.sectionHeader, { marginBottom: 20 }]}>
                    <Text style={styles.sectionTitle}>Leagues</Text>
                    <Pressable style={styles.selectAllRow} onPress={handleSelectAllLeagues}>
                        <Text style={styles.selectAllText}>Select All</Text>
                        <View style={[styles.checkbox, isAllLeagueSelected && styles.checkboxSelected]}>
                            {isAllLeagueSelected && <Text style={styles.checkmarkIcon}>✓</Text>}
                        </View>
                    </Pressable>
                </View>

                <FlatList
                    data={leagues}
                    renderItem={renderLeagueTab}
                    keyExtractor={item => item.id}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.leagueList}
                />

                <View style={styles.carouselContainer}>
                    <Carousel
                        ref={leagueCarouselRef}
                        loop
                        width={SCREEN_WIDTH}
                        height={ITEM_HEIGHT}
                        style={{}}
                        data={leagueTeams}
                        renderItem={(props) => renderTeamItem(props, leagueCarouselRef)}
                        onSnapToItem={onSnap}
                        mode="parallax"
                        modeConfig={{
                            parallaxScrollingScale: 1,
                            parallaxScrollingOffset: 270,
                            parallaxAdjacentItemScale: 0.7,
                        }}
                        customAnimation={(value) => {
                            'worklet';

                            const translateX = value * SCREEN_WIDTH * 0.35;

                            const rotateY = interpolate(
                                value,
                                [-1, 0, 1],
                                [45, 0, -45], // left → center → right
                                Extrapolate.CLAMP
                            );

                            const scale = interpolate(
                                value,
                                [-1, 0, 1],
                                [0.80, 1.01, 0.80],
                                Extrapolate.CLAMP
                            );

                            return {
                                transform: [
                                    { perspective: -3800 }, // ⭐ required for 3D
                                    { translateX },
                                    { rotateY: `${rotateY}deg` },
                                    { scale },
                                ],
                            };
                        }}
                        onConfigurePanGesture={g => {
                            'worklet';
                            g.activeOffsetY([-999999, 999999]);
                            g.activeOffsetX([-20, 20]);
                        }}
                    />
                </View>

                {/* International Teams Section */}
                <View style={[styles.sectionHeader, { marginTop: 10 }]}>
                    <Text style={styles.sectionTitle}>International Teams</Text>
                    <Pressable style={styles.selectAllRow} onPress={handleSelectAllInternational}>
                        <Text style={styles.selectAllText}>Select All</Text>
                        <View style={[styles.checkbox, isAllInternationalSelected && styles.checkboxSelected]}>
                            {isAllInternationalSelected && <Text style={styles.checkmarkIcon}>✓</Text>}
                        </View>
                    </Pressable>
                </View>

                <View style={styles.carouselContainer}>

                    <Carousel
                        ref={internationalCarouselRef}
                        loop
                        width={SCREEN_WIDTH}
                        height={ITEM_HEIGHT}
                        data={internationalTeams}
                        renderItem={(props) => renderTeamItem(props, internationalCarouselRef)}
                        onSnapToItem={onSnap}
                        mode="parallax"
                        modeConfig={{
                            parallaxScrollingScale: 1,
                            parallaxScrollingOffset: 270,
                            parallaxAdjacentItemScale: 0.7,
                        }}
                        customAnimation={(value) => {
                            'worklet';

                            const translateX = value * SCREEN_WIDTH * 0.38;


                            const rotateY = interpolate(
                                value,
                                [-1, 0, 1],
                                [45, 0, -45], // left → center → right
                                Extrapolate.CLAMP
                            );

                            const scale = interpolate(
                                value,
                                [-1, 0, 1],
                                [0.80, 1.01, 0.80],
                                Extrapolate.CLAMP
                            );

                            return {
                                transform: [
                                    { perspective: -1800 }, // ⭐ required for 3D
                                    { translateX },
                                    { rotateY: `${rotateY}deg` },
                                    { scale },
                                ],
                            };
                        }}
                        onConfigurePanGesture={g => {
                            'worklet';
                            g.activeOffsetY([-999999, 999999]);
                            g.activeOffsetX([-20, 20]);
                        }}
                    />
                </View>

                <View style={styles.footer}>
                    <CustomButton
                        title="Continue"
                        onPress={handleContinue}
                        loading={isUpdating}
                        disable={selectedTeams.length === 0}
                        mainStyle={[styles.continueButton, selectedTeams.length === 0 && styles.disabledButton]}
                    />
                    <Pressable onPress={() => navigateAndSimpleReset('MainStack')}>
                        <Text style={styles.skipText}>Skip</Text>
                    </Pressable>
                </View>
            </ScrollView>

            <Modal
                visible={isVideoVisible}
                transparent={true}
                animationType="fade"
                onRequestClose={toggleVideoModal}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.videoModalContainer}>
                        <Pressable style={styles.closeButton} onPress={toggleVideoModal}>
                            <Text style={styles.closeButtonText}>✕</Text>
                        </Pressable>
                        <Pressable
                            style={styles.videoPressArea}
                            onPress={() => setIsPaused(!isPaused)}
                        >
                            <Video
                                source={VIDEOS.authVideo2}
                                style={styles.modalVideo}
                                resizeMode="cover"
                                repeat
                                paused={!isVideoVisible || isPaused}
                            />
                            {isPaused && (
                                <View style={styles.playOverlay}>
                                    <View style={styles.playIconContainer}>
                                        <Text style={styles.playIcon}>▶</Text>
                                    </View>
                                </View>
                            )}
                        </Pressable>
                    </View>
                </View>
            </Modal>
        </AuthWrapper>
    );
};

export default TeamSelectionScreen;

const createStyle = (theme: themeType) =>
    StyleSheet.create({
        container: {
            flex: 1,
            paddingHorizontal: ms(15),
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: vs(5),
            position: 'relative',
        },
        watchFanTribeText: {
            color: theme.secondery,
            fontSize: ms(14),
            fontFamily: fontFamily.mediumfont,
            textDecorationLine: 'underline',
        },
        selectedCountContainer: {
            paddingVertical: vs(8),
            paddingHorizontal: s(12),
            backgroundColor: theme.secondery + '20',
            borderRadius: s(8),
            alignSelf: 'flex-start',
            marginBottom: vs(12),
        },
        selectedCountText: {
            color: theme.secondery,
            fontSize: ms(14),
            fontFamily: fontFamily.mediumfont, // Using mediumfont as in this file
        },
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            // marginBottom: 10,
        },
        sectionTitle: {
            color: theme.white,
            fontSize: ms(20),
            fontFamily: fontFamily.boldfont,
        },
        selectAllRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: s(8),
        },
        selectAllText: {
            color: theme.white,
            fontSize: ms(14),
            fontFamily: fontFamily.mediumfont,
            opacity: 0.8,
        },
        checkbox: {
            width: s(20),
            height: s(20),
            borderRadius: s(4),
            borderWidth: 1,
            borderColor: theme.secondery,
            alignItems: 'center',
            justifyContent: 'center',
        },
        checkboxSelected: {
            backgroundColor: theme.secondery,
        },
        checkmarkIcon: {
            color: theme.white,
            fontSize: ms(12),
            fontWeight: 'bold',
        },
        leagueList: {
        },
        leagueTab: {
            paddingHorizontal: s(16),
            paddingVertical: vs(8),
            borderRadius: s(20),
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            marginRight: s(10),
        },
        selectedLeagueTab: {
            backgroundColor: theme.secondery,
        },
        leagueTabText: {
            color: theme.white,
            fontSize: ms(14),
            fontFamily: fontFamily.mediumfont,
        },
        selectedLeagueTabText: {
            fontFamily: fontFamily.mediumfont,
        },
        carouselContainer: {
            height: ITEM_HEIGHT,
            alignItems: 'center',
            marginHorizontal: -ms(15),
        },
        teamCardWrapper: {
            width: ITEM_WIDTH,
            height: ITEM_HEIGHT,
            justifyContent: 'center',
            alignItems: 'center',
            alignSelf: 'center'
        },
        teamCard: {
            width: ITEM_WIDTH - s(20),
            height: ITEM_HEIGHT - vs(20),
            borderRadius: s(16),
            borderWidth: 2,
            borderColor: 'transparent',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: s(10),
        },
        teamCardSelected: {
            borderColor: theme.secondery,
            shadowColor: theme.secondery,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: s(10),
            elevation: 5,
        },
        jerseyImage: {
            width: '50%',
            height: '50%',
            resizeMode: 'contain',
            marginBottom: vs(10),
        },
        teamName: {
            color: theme.white,
            fontSize: ms(16),
            fontFamily: fontFamily.mediumfont,
            textAlign: 'center',
        },
        teamNameSelected: {
            fontFamily: fontFamily.boldfont,
        },
        footer: {
            marginBottom: vs(50),
            gap: vs(10),
            alignItems: 'center',
        },
        continueButton: {
            width: '100%',
            backgroundColor: '#960018',
            borderRadius: s(20),
            height: vs(50)
        },
        disabledButton: {
            opacity: 0.5,
        },
        skipText: {
            color: theme.secondery,
            fontSize: ms(16),
            fontFamily: fontFamily.mediumfont,
            textDecorationLine: 'underline',
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.9)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        videoModalContainer: {
            width: '90%',
            height: '60%',
            backgroundColor: '#000',
            borderRadius: s(20),
            overflow: 'hidden',
        },
        closeButton: {
            position: 'absolute',
            top: vs(15),
            right: s(15),
            zIndex: 10,
            backgroundColor: 'rgba(0,0,0,0.5)',
            padding: s(8),
            borderRadius: s(20),
        },
        closeButtonText: {
            color: '#fff',
            fontSize: ms(18),
        },
        videoPressArea: {
            flex: 1,
        },
        modalVideo: {
            flex: 1,
        },
        playOverlay: {
            ...StyleSheet.absoluteFillObject,
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: 'rgba(0,0,0,0.3)',
        },
        playIconContainer: {
            width: s(60),
            height: s(60),
            borderRadius: s(30),
            backgroundColor: 'rgba(255,255,255,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playIcon: {
            color: '#fff',
            fontSize: ms(30),
        },
        teamCardContainer: {
            width: ITEM_WIDTH,
            height: ITEM_HEIGHT,
            position: 'relative',
            justifyContent: 'center',
            alignItems: 'center',
        },
        svgBorder: {
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            alignItems: 'center',
        },
        teamCardContent: {
            width: ITEM_WIDTH - s(20),
            height: ITEM_HEIGHT - vs(20),
            justifyContent: 'center',
            alignItems: 'center',
            padding: s(10),
        },

    });