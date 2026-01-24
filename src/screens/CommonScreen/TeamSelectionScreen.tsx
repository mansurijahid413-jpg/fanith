import {
    FlatList,
    Image,
    Pressable,
    StyleSheet,
    Text,
    View,
    Dimensions,
    Modal,
} from 'react-native';
import React, { useEffect, useMemo, useState } from 'react';
import Video from 'react-native-video';
import { VIDEOS } from '@/assets';
import { TTeamSelectionStackProps } from '@/interface/navigation.type';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { IPL_TEAMS, IPLTeam } from '@/utils/content.utils';
import CustomButton from '@/components/buttons/CustomButton';
import { fontFamily } from '@/utils/fontIcon.utils';
import AuthWrapper from '@/components/layout/AuthWrapper';
import { useGetSelectedTeamQuery, useGetTeamDataQuery, useSkipStepMutation } from '@/service/rtkQuery/endpoints/authEndpoints';
import { navigateAndSimpleReset } from '@/utils/navigation.utils';
import { updateUser } from '@/store/AuthSlice';

const { width, height } = Dimensions.get('window');
const ITEM_WIDTH = width * 0.5;
const ITEM_HEIGHT = height * 0.35;

const TeamSelectionScreen = ({ navigation }: TTeamSelectionStackProps) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const [selectedTeams, setSelectedTeams] = useState<string[]>([]);
    const [selectAll, setSelectAll] = useState(false);
    const dispatch = useDispatch();
    const [isVideoVisible, setIsVideoVisible] = useState(false);
    const [isPaused, setIsPaused] = useState(false);
    const { data: teamData, isLoading } = useGetTeamDataQuery({});
    const [skipStep, skipStepRes] = useSkipStepMutation();
    const teams = useMemo(() => {
        return teamData?.teams && teamData.teams.length > 0 ? teamData.teams : [];
    }, [teamData]);

    const toggleVideoModal = () => {
        setIsVideoVisible(!isVideoVisible);
        setIsPaused(false);
    };


    const {
        data: selectedTeamData,
        isLoading: isSelectedTeamLoading,
        isFetching: isSelectedTeamFetching,
        refetch: refetchSelectedTeam
    } = useGetSelectedTeamQuery(user?.id);

    console.log('selectedTeamData', selectedTeamData);

    useEffect(() => {
        if (selectedTeamData?.data?.teams?.length) {
            const teamIds = selectedTeamData.data.teams.map(
                (team: any) => team.teamId
            );

            setSelectedTeams(teamIds);
            setSelectAll(teamIds.length === IPL_TEAMS.length);
        }
    }, [selectedTeamData]);


    const handleTeamSelect = (teamId: string) => {
        if (selectedTeams.includes(teamId)) {
            setSelectedTeams(selectedTeams.filter(id => id !== teamId));
            setSelectAll(false);
        } else {
            setSelectedTeams([...selectedTeams, teamId]);
        }
    };

    const handleSelectAll = () => {
        if (selectAll) {
            setSelectedTeams([]);
            setSelectAll(false);
        } else {
            // setSelectedTeams(teams.map((team: any) => team.id));
            setSelectedTeams(IPL_TEAMS.map((team: any) => team.id));

            setSelectAll(true);
        }
    };

    const handleContinue = () => {
        if (selectedTeams.length > 0) {
            navigation.navigate('SelectedTeamScreen', {
                selectedTeamIds: selectedTeams
            });
        }
    };

    const renderTeamItem = ({ item }: { item: any }) => {
        const isSelected = selectedTeams.includes(item.id);

        return (
            <Pressable
                style={styles.teamCard}
                onPress={() => handleTeamSelect(item.id)}
            >
                <View style={[
                    styles.cardInner,
                    isSelected && styles.cardInnerSelected
                ]}>
                    <View style={styles.jerseyContainer}>
                        {item.logoUrl ? (
                            <Image source={{ uri: item.logoUrl }} style={styles.jerseyImage} />
                        ) : (
                            <Image source={item.jersey} style={styles.jerseyImage} />
                        )}
                        {isSelected && (
                            <View style={styles.checkmarkContainer}>
                                <View style={styles.checkmark}>
                                    <Text style={styles.checkmarkText}>✓</Text>
                                </View>
                            </View>
                        )}
                    </View>
                    <Text style={styles.teamName} numberOfLines={2}>
                        {item.name}
                    </Text>
                </View>
            </Pressable>
        );
    };

    return (
        <AuthWrapper
            title="Support Your Tribe"
            subtitle=""
            onBack={() => navigation.goBack()}
            showBack={true}
            showSkip
            onSkip={async () => {
                const res = await skipStep(1)

                console.log("res---->", res);
                dispatch(updateUser(res.data?.data));
                navigateAndSimpleReset('MainStack')
            }}
        >
            <View style={styles.container}>
                <View style={{ flexDirection: 'row', justifyContent: 'flex-end', }}>
                    <Pressable onPress={toggleVideoModal}>
                        <Text style={styles.watchFanTribeText}>watch fan tribe</Text>
                    </Pressable>
                    <Pressable style={styles.selectAllButton} onPress={handleSelectAll}>
                        <Text style={styles.selectAllText}>Select All</Text>
                        <View style={[styles.checkbox, selectAll && styles.checkboxSelected]}>
                            {selectAll && <Text style={styles.checkmarkText}>✓</Text>}
                        </View>
                    </Pressable>
                </View>

                <FlatList
                    // data={teams}
                    data={IPL_TEAMS}
                    renderItem={renderTeamItem}
                    keyExtractor={item => item.id.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.listContainer}
                    snapToInterval={ITEM_WIDTH}
                    decelerationRate="fast"
                    snapToAlignment="start"
                />

                <CustomButton
                    title="Confirm"
                    onPress={handleContinue}
                    disable={selectedTeams.length === 0}
                    mainStyle={[
                        styles.confirmButton,
                        selectedTeams.length === 0 && styles.confirmButtonDisabled,
                    ]}
                />
            </View>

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
        selectAllButton: {
            flexDirection: 'row',
            justifyContent: 'flex-end',
            alignItems: 'center',
            marginBottom: 20,
            gap: 10,
            width: '37%',
        },
        selectAllText: {
            color: theme.white,
            fontSize: 16,
            fontFamily: fontFamily.boldfont,
        },
        checkbox: {
            width: 24,
            height: 24,
            borderRadius: 4,
            borderWidth: 2,
            borderColor: theme.white,
            alignItems: 'center',
            justifyContent: 'center',
        },
        checkboxSelected: {
            backgroundColor: theme.secondery,
            borderColor: theme.secondery,
        },
        listContainer: {
            paddingRight: 15,
        },
        teamCard: {
            width: ITEM_WIDTH,
            height: ITEM_HEIGHT,
            paddingHorizontal: 10,
        },
        cardInner: {
            flex: 1,
            borderRadius: 20,
            padding: 15,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 2,
            borderColor: 'transparent',
        },
        cardInnerSelected: {
            backgroundColor: 'rgba(255, 255, 255, 0.15)',
            borderColor: theme.secondery,
        },
        jerseyContainer: {
            position: 'relative',
            width: ITEM_WIDTH * 0.7,
            height: ITEM_HEIGHT * 0.6,
            marginBottom: 15,
        },
        jerseyImage: {
            width: '100%',
            height: '100%',
            resizeMode: 'contain',
        },
        checkmarkContainer: {
            position: 'absolute',
            top: 0,
            right: 0,
            backgroundColor: theme.secondery,
            borderRadius: 15,
            width: 30,
            height: 30,
            alignItems: 'center',
            justifyContent: 'center',
        },
        checkmark: {
            width: 30,
            height: 30,
            borderRadius: 15,
            backgroundColor: theme.secondery,
            alignItems: 'center',
            justifyContent: 'center',
        },
        checkmarkText: {
            color: theme.white,
            fontSize: 18,
            fontFamily: fontFamily.boldfont,
        },
        teamName: {
            color: theme.white,
            fontSize: 16,
            fontFamily: fontFamily.boldfont,
            textAlign: 'center',
            lineHeight: 20,
        },
        confirmButton: {
            backgroundColor: theme.secondery,
            borderRadius: 20,
            marginTop: 20,
            marginBottom: 20,
        },
        confirmButtonDisabled: {
            backgroundColor: theme.gray,
            opacity: 0.5,
        },
        watchFanTribeText: {
            color: theme.secondery,
            fontSize: 16,
            fontFamily: fontFamily.normalfont,
            textDecorationLine: 'underline',
            bottom: 15
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.85)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        videoModalContainer: {
            width: width * 0.9,
            height: height * 0.6,
            backgroundColor: '#000',
            borderRadius: 20,
            overflow: 'hidden',
        },
        closeButton: {
            position: 'absolute',
            top: 15,
            right: 15,
            zIndex: 10,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            width: 32,
            height: 32,
            borderRadius: 16,
            justifyContent: 'center',
            alignItems: 'center',
        },
        closeButtonText: {
            color: '#FFF',
            fontSize: 18,
            fontWeight: 'bold',
        },
        modalVideo: {
            width: '100%',
            height: '100%',
        },
        videoPressArea: {
            width: '100%',
            height: '100%',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playOverlay: {
            ...StyleSheet.absoluteFillObject,
            backgroundColor: 'rgba(0, 0, 0, 0.2)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playIconContainer: {
            width: 70,
            height: 70,
            borderRadius: 35,
            backgroundColor: 'rgba(255, 255, 255, 0.3)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        playIcon: {
            color: '#FFF',
            fontSize: 40,
            marginLeft: 5, // Offset to center the play triangle
        },
    });