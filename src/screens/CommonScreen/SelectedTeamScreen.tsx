import {
    Dimensions,
    Image,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import React, { useMemo, useState, useCallback } from 'react';
import { TSelectedTeamStackProps } from '@/interface/navigation.type';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { IPL_TEAMS, IPLTeam } from '@/utils/content.utils';
import CustomButton from '@/components/buttons/CustomButton';
import { fontFamily } from '@/utils/fontIcon.utils';
import LinearGradient from 'react-native-linear-gradient';
import Carousel from 'react-native-reanimated-carousel';
import Animated, {
    useSharedValue,
    useAnimatedStyle,
    interpolateColor,
    withTiming,
    Easing,
    useDerivedValue,
} from 'react-native-reanimated';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import AuthHeader from '@/components/headers/AuthHeader';
import { useGetTeamDataQuery, useSelectTeamMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import { updateUser } from '@/store/AuthSlice';
import { useDispatch } from 'react-redux';


const { width, height } = Dimensions.get('window');

const SelectedTeamScreen = ({ navigation, route }: TSelectedTeamStackProps) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const dispatch = useDispatch();


    const { selectedTeamIds } = route.params;

    const { data: teamData } = useGetTeamDataQuery({});

    const selectedTeams = useMemo(() => {
        return selectedTeamIds.map(id => {
            const apiTeam = teamData?.teams?.find((t: any) => t.id === id);
            const localTeam = IPL_TEAMS.find(t => t.id === id);

            if (apiTeam) {
                // API Team Data Logic: Use logoUrl and App Theme Colors
                return {
                    id,
                    name: apiTeam.name || localTeam?.name || 'Team',
                    shortName: apiTeam.shortName || localTeam?.shortName || 'Team',
                    logoUrl: apiTeam.logoUrl,
                    jersey: localTeam?.jersey,
                    gradientColors: {
                        primary: themeColor.primary,
                        secondary: themeColor.secondery,
                    },
                    isApiTeam: true,
                };
            } else {
                // Static IPL Team Logic: Use jersey and specific Team Colors
                return {
                    id,
                    name: localTeam?.name || 'Team',
                    shortName: localTeam?.shortName || 'Team',
                    jersey: localTeam?.jersey,
                    gradientColors: localTeam?.gradientColors || {
                        primary: themeColor.primary,
                        secondary: themeColor.secondery,
                    },
                    isApiTeam: false,
                };
            }
        });
    }, [selectedTeamIds, themeColor, teamData]);


    const progressValue = useSharedValue(0);
    const [currentIndex, setCurrentIndex] = useState(0);

    const handleAddMore = useCallback(() => {
        navigation.goBack();
    }, [navigation]);

    const [selectTeam, { isLoading: isUpdating }] = useSelectTeamMutation();

    const handleConfirm = useCallback(async () => {
        if (!user?.id) {
            console.error('User ID not found');
            return;
        }

        try {
            console.log("selectedTeamIds-----", selectedTeamIds);

            const response = await selectTeam({
                id: user.id,
                teamIds: selectedTeamIds
            }).unwrap();
            console.log('Update Success:', response);
            if (response?.success) {
                // Update onboardingStep to 2 (or higher) to indicate onboarding is complete
                // This will trigger Application.tsx to navigate to MainStack
                dispatch(
                    updateUser({
                        onboardingStep: response.data?.onboardingStep ?? 2, // Update to step 2+ after team selection
                    }),
                );
                // Don't navigate manually - let Application.tsx handle navigation based on onboardingStep
                // This prevents double navigation
            }
        } catch (error) {
            console.error('Update Failed:', error);
        }
    }, [user?.id, selectedTeamIds, selectTeam]);

    // Interpolate primary color
    const primaryColor = useDerivedValue(() => {
        const currentTeamIndex = Math.floor(progressValue.value);
        const nextTeamIndex = Math.min(currentTeamIndex + 1, selectedTeams.length - 1);
        const progress = progressValue.value - currentTeamIndex;

        return interpolateColor(
            progress,
            [0, 1],
            [
                selectedTeams[currentTeamIndex]?.gradientColors?.primary || themeColor.primary,
                selectedTeams[nextTeamIndex]?.gradientColors?.primary || themeColor.primary,
            ]
        );
    });

    // Interpolate secondary color
    const secondaryColor = useDerivedValue(() => {
        const currentTeamIndex = Math.floor(progressValue.value);
        const nextTeamIndex = Math.min(currentTeamIndex + 1, selectedTeams.length - 1);
        const progress = progressValue.value - currentTeamIndex;

        return interpolateColor(
            progress,
            [0, 1],
            [
                selectedTeams[currentTeamIndex]?.gradientColors?.secondary || themeColor.secondery,
                selectedTeams[nextTeamIndex]?.gradientColors?.secondary || themeColor.secondery,
            ]
        );
    });

    // Create animated overlay style for smooth background transition
    const animatedOverlayStyle = useAnimatedStyle(() => {
        return {
            backgroundColor: primaryColor.value,
        };
    });

    const renderItem = useCallback(({ item }: { item: any; index: number }) => {
        return (
            <View style={styles.carouselItem}>
                <Text style={styles.teamTitle} numberOfLines={1}>{item.name}!</Text>
                <Text style={styles.subtitle}>Watch Fan Tribe</Text>
                <View style={styles.jerseyContainer}>
                    {item.logoUrl ? (
                        <Image source={{ uri: item.logoUrl }} style={styles.jerseyImage} />
                    ) : item.jersey ? (
                        <Image source={item.jersey} style={styles.jerseyImage} />
                    ) : (
                        <View style={[styles.jerseyImage, { backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 20 }]} />
                    )}
                </View>
            </View>
        );
    }, [styles]);

    // Get current team colors for LinearGradient
    const currentTeam = selectedTeams[currentIndex] || selectedTeams[0];

    return (
        <SafeAreaWrapper
            useSafeArea={false}
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={'transparent'}
        >
            <View style={styles.animatedBackground}>
                <LinearGradient
                    colors={[
                        currentTeam.gradientColors?.primary || themeColor.primary,
                        currentTeam.gradientColors?.primary || themeColor.primary,
                        currentTeam.gradientColors?.secondary || themeColor.secondery,
                    ]}
                    locations={[0, 0.5, 1]}
                    style={styles.gradientContainer}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0, y: 1 }}
                >

                    <View style={styles.container}>
                        <Carousel
                            loop={false}
                            width={width}
                            height={height * 0.6}
                            data={selectedTeams}
                            scrollAnimationDuration={400}
                            onProgressChange={(_, absoluteProgress) => {
                                progressValue.value = withTiming(absoluteProgress, {
                                    duration: 400,
                                    easing: Easing.out(Easing.cubic),
                                });
                            }}
                            onSnapToItem={setCurrentIndex}
                            renderItem={renderItem}
                        // panGestureHandlerProps={{
                        //     activeOffsetX: [-10, 10],
                        // }}
                        />

                        <View style={styles.buttonContainer}>
                            <CustomButton
                                title="Add more"
                                onPress={handleAddMore}
                                mainStyle={styles.addMoreButton}
                                textStyle={styles.addMoreButtonText}
                            />

                            <CustomButton
                                title="Confirm"
                                onPress={handleConfirm}
                                loading={isUpdating}
                                mainStyle={styles.confirmButton}
                            />
                        </View>
                    </View>
                </LinearGradient>
            </View>
            <View style={{ position: 'absolute', top: 50, left: 0, right: 0 }}>
                <AuthHeader
                    title="Selected Teams"
                    containerStyle={{ backgroundColor: 'transparent' }}
                    onBack={() => navigation.goBack()}
                />
            </View>
        </SafeAreaWrapper>
    );
};

export default SelectedTeamScreen;

const createStyle = (theme: themeType) =>
    StyleSheet.create({
        animatedBackground: {
            flex: 1,
        },
        gradientContainer: {
            flex: 1,
        },
        container: {
            flex: 1,
            paddingHorizontal: 15,
            justifyContent: 'space-evenly',
            paddingBottom: 40,
            alignItems: 'center'
        },
        carouselItem: {
            flex: 1,
            alignItems: 'center',
            justifyContent: 'flex-start',
            paddingTop: 70,
        },
        teamTitle: {
            color: theme.white,
            fontSize: 32,
            fontFamily: fontFamily.boldfont,
            textAlign: 'center',
            marginBottom: 8,
            textShadowColor: 'rgba(0, 0, 0, 0.3)',
            textShadowOffset: { width: 0, height: 2 },
            textShadowRadius: 4,
        },
        subtitle: {
            color: theme.white,
            fontSize: 16,
            fontFamily: fontFamily.semifont,
            textAlign: 'center',
            marginBottom: 30,
            opacity: 0.9,
            textShadowColor: 'rgba(0, 0, 0, 0.2)',
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: 2,
        },
        jerseyContainer: {
            alignItems: 'center',
            justifyContent: 'center',
            width: width * 0.75,
            height: height * 0.35,
        },
        jerseyImage: {
            width: '100%',
            height: '100%',
            resizeMode: 'contain',

        },
        buttonContainer: {
            gap: 15,
            paddingTop: 20,
        },
        addMoreButton: {
            backgroundColor: theme.secondery,
            borderRadius: 20,
            marginTop: 0,
            width: width * 0.8,
        },
        addMoreButtonText: {
            color: theme.white,
            fontFamily: fontFamily.boldfont,
        },
        confirmButton: {
            backgroundColor: theme.secondery,
            borderRadius: 20,
            marginTop: 0,
        },
        mainContainer: {
            flex: 1,
        }
    });