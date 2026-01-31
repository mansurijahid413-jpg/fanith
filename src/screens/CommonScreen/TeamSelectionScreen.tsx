import {
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
    Dimensions,
    Modal,
    ScrollView,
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
import Carousel from 'react-native-reanimated-carousel';
import ReactNativeHapticFeedback from 'react-native-haptic-feedback';
import { AfterSelectedBorder, BeforeSelectedBorder, SearchIcon } from '@/assets/svg/MainSvg';
import { Extrapolate, interpolate } from 'react-native-reanimated';

const { width } = Dimensions.get('window');
const CAROUSEL_WIDTH = width;
const ITEM_WIDTH = width * 0.45;
const ITEM_HEIGHT = 250;

const hapticOptions = {
    enableVibrateFallback: true,
    ignoreAndroidSystemSettings: false,
};

const TeamSelectionScreen = ({ navigation }: any) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const dispatch = useDispatch();
    const [skipStep, skipStepRes] = useSkipStepMutation();

    const [selectedLeagueId, setSelectedLeagueId] = useState<string | null>(null);
    const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
    const [isVideoVisible, setIsVideoVisible] = useState(false);
    const [isPaused, setIsPaused] = useState(false);

    // Queries
    const { data: leaguesData } = useGetLeaguesQuery({});
    const { data: leagueTeamsData } = useGetLeagueTeamsQuery(selectedLeagueId || '', { skip: !selectedLeagueId });
    const { data: internationalTeamsData } = useGetInternationalTeamsQuery({});
    const [selectTeam, { isLoading: isUpdating }] = useSelectTeamMutation();
    const { data: selectedTeamData } = useGetSelectedTeamQuery(user?.id, { skip: !user?.id });

    console.log("leaguesData---->", leaguesData);



    const leagues = leaguesData?.data?.leagues || [];
    const leagueTeams = leagueTeamsData?.data?.teams || [];
    const internationalTeams = internationalTeamsData?.data?.teams || [];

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

    const renderTeamItem = ({ item }: { item: any }) => {
        const isSelected = selectedTeams.includes(item.id);

        return (
            <Pressable
                style={styles.teamCardWrapper}
                onPress={() => handleTeamSelect(item.id)}
            >
                <View style={styles.teamCardContainer}>

                    {/* 🔥 SVG Border Layer */}
                    <View style={styles.svgBorder}>
                        {isSelected ? (
                            <AfterSelectedBorder width="120%" height="105%" />
                        ) : (
                            <BeforeSelectedBorder width="80%" height="110%" />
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
                            {item.name}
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
            onBack={() => navigation.goBack()}
            showBack={true}
        >
            <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
                <View style={styles.headerRow}>
                    <Pressable onPress={toggleVideoModal}>
                        <Text style={styles.watchFanTribeText}>Watch Fan Tribe</Text>
                    </Pressable>
                    {/* <SearchIcon width={24} height={24} color={themeColor.white} /> */}
                </View>

                {/* Leagues Section */}
                <View style={styles.sectionHeader}>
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
                    {/* <Carousel
                        loop
                        width={width}
                        height={ITEM_HEIGHT}
                        data={leagueTeams}
                        renderItem={renderTeamItem}
                        onSnapToItem={onSnap}
                        mode="parallax"
                        modeConfig={{
                            parallaxScrollingScale: 1,
                            parallaxScrollingOffset: 200,
                            parallaxAdjacentItemScale: 0.5,
                        }}
                        customAnimation={(value) => {
                            'worklet';

                            const translateX = value * ITEM_WIDTH;

                            const rotateZ = interpolate(
                                value,
                                [-1, 0, 1],
                                [-5, 0, 5], // left tilt → center → right tilt
                                Extrapolate.CLAMP
                            );

                            const scale = interpolate(
                                value,
                                [-1, 0, 1],
                                [0.6, 1, 0.6],
                                Extrapolate.CLAMP
                            );

                            return {
                                transform: [
                                    { translateX },
                                    { rotateZ: `${rotateZ}deg` },
                                    { scale },
                                ],
                            };
                        }}
                        onConfigurePanGesture={g => {
                            'worklet';
                            g.activeOffsetY([-999999, 999999]);
                            g.activeOffsetX([-20, 20]);
                        }}
                    /> */}

                    <Carousel
                        loop
                        width={width}
                        height={ITEM_HEIGHT}
                        data={leagueTeams}
                        renderItem={renderTeamItem}
                        onSnapToItem={onSnap}
                        mode="parallax"
                        modeConfig={{
                            parallaxScrollingScale: 1,
                            parallaxScrollingOffset: 270,
                            parallaxAdjacentItemScale: 0.7,
                        }}
                        customAnimation={(value) => {
                            'worklet';

                            const translateX = value * width * 0.38;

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

                {/* International Teams Section */}
                <View style={[styles.sectionHeader, { marginTop: 20 }]}>
                    <Text style={styles.sectionTitle}>International Teams</Text>
                    <Pressable style={styles.selectAllRow} onPress={handleSelectAllInternational}>
                        <Text style={styles.selectAllText}>Select All</Text>
                        <View style={[styles.checkbox, isAllInternationalSelected && styles.checkboxSelected]}>
                            {isAllInternationalSelected && <Text style={styles.checkmarkIcon}>✓</Text>}
                        </View>
                    </Pressable>
                </View>

                <View style={styles.carouselContainer}>
                    {/* <Carousel
                        loop={true}
                        width={width}
                        height={ITEM_HEIGHT}
                        style={{ width: width, height: ITEM_HEIGHT }}
                        data={internationalTeams}
                        onSnapToItem={onSnap}
                        renderItem={renderTeamItem}
                        mode="parallax"
                        modeConfig={{
                            parallaxScrollingScale: 1,
                            parallaxScrollingOffset: 270,
                            parallaxAdjacentItemScale: 0.7,
                        }}
                        vertical={false}
                        onConfigurePanGesture={g => {
                            'worklet';
                            g.activeOffsetY([-999999, 999999]);
                            g.activeOffsetX([-20, 20]);
                        }}
                    /> */}
                    <Carousel
                        loop
                        width={width}
                        height={ITEM_HEIGHT}
                        data={internationalTeams}
                        renderItem={renderTeamItem}
                        onSnapToItem={onSnap}
                        mode="parallax"
                        modeConfig={{
                            parallaxScrollingScale: 1,
                            parallaxScrollingOffset: 270,
                            parallaxAdjacentItemScale: 0.7,
                        }}
                        customAnimation={(value) => {
                            'worklet';

                            const translateX = value * width * 0.38;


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
            paddingHorizontal: 15,
        },
        headerRow: {
            flexDirection: 'row',
            justifyContent: 'center',
            alignItems: 'center',
            marginBottom: 20,
            position: 'relative',
        },
        watchFanTribeText: {
            color: theme.secondery,
            fontSize: 14,
            fontFamily: fontFamily.mediumfont,
            textDecorationLine: 'underline',
        },
        sectionHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 15,
        },
        sectionTitle: {
            color: theme.white,
            fontSize: 20,
            fontFamily: fontFamily.boldfont,
        },
        selectAllRow: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 8,
        },
        selectAllText: {
            color: theme.white,
            fontSize: 14,
            fontFamily: fontFamily.mediumfont,
            opacity: 0.8,
        },
        checkbox: {
            width: 20,
            height: 20,
            borderRadius: 4,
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
            fontSize: 12,
            fontWeight: 'bold',
        },
        leagueList: {
            paddingBottom: 20,
        },
        leagueTab: {
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            backgroundColor: 'rgba(255, 255, 255, 0.1)',
            marginRight: 10,
        },
        selectedLeagueTab: {
            backgroundColor: theme.secondery,
        },
        leagueTabText: {
            color: theme.white,
            fontSize: 14,
            fontFamily: fontFamily.mediumfont,
        },
        selectedLeagueTabText: {
            fontFamily: fontFamily.mediumfont,
        },
        carouselContainer: {
            height: ITEM_HEIGHT,
            alignItems: 'center',
            marginHorizontal: -15,
        },
        teamCardWrapper: {
            width: ITEM_WIDTH,
            height: ITEM_HEIGHT,
            justifyContent: 'center',
            alignItems: 'center',
            alignSelf: 'center'
        },
        teamCard: {
            width: ITEM_WIDTH - 20,
            height: ITEM_HEIGHT - 20,
            borderRadius: 16,
            borderWidth: 2,
            borderColor: 'transparent',
            backgroundColor: 'rgba(255, 255, 255, 0.05)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 10,
        },
        teamCardSelected: {
            borderColor: theme.secondery,
            shadowColor: theme.secondery,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.8,
            shadowRadius: 10,
            elevation: 5,
        },
        jerseyImage: {
            width: '60%',
            height: '60%',
            resizeMode: 'contain',
            marginBottom: 10,
        },
        teamName: {
            color: theme.white,
            fontSize: 14,
            fontFamily: fontFamily.mediumfont,
            textAlign: 'center',
        },
        teamNameSelected: {
            fontFamily: fontFamily.boldfont,
        },
        footer: {
            marginTop: 30,
            marginBottom: 50,
            gap: 15,
            alignItems: 'center',
        },
        continueButton: {
            width: '100%',
            backgroundColor: theme.secondery,
        },
        disabledButton: {
            opacity: 0.5,
        },
        skipText: {
            color: theme.secondery,
            fontSize: 16,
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
            borderRadius: 20,
            overflow: 'hidden',
        },
        closeButton: {
            position: 'absolute',
            top: 15,
            right: 15,
            zIndex: 10,
            backgroundColor: 'rgba(0,0,0,0.5)',
            padding: 8,
            borderRadius: 20,
        },
        closeButtonText: {
            color: '#fff',
            fontSize: 18,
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
            width: 60,
            height: 60,
            borderRadius: 30,
            backgroundColor: 'rgba(255,255,255,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playIcon: {
            color: '#fff',
            fontSize: 30,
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
            width: ITEM_WIDTH - 20,
            height: ITEM_HEIGHT - 20,
            justifyContent: 'center',
            alignItems: 'center',
            padding: 10,
        },
    });