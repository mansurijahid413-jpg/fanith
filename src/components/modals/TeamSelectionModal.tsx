import React, { useMemo } from 'react';
import {
    Modal,
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    Image,
    Pressable,
} from 'react-native';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { VSIcon } from '@/assets/svg/GameRoomComponentSvg';

interface TeamSelectionModalProps {
    visible: boolean;
    onClose: () => void;
    teamA: {
        name: string;
        shortName: string;
        logo: any;
    };
    teamB: {
        name: string;
        shortName: string;
        logo: any;
    };
    onSelectTeam: (team: 'teamA' | 'teamB') => void;
}

const TeamSelectionModal: React.FC<TeamSelectionModalProps> = ({
    visible,
    onClose,
    teamA,
    teamB,
    onSelectTeam,
}) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [selectedTeam, setSelectedTeam] = React.useState<'teamA' | 'teamB' | null>(null);

    if (!teamA || !teamB) return null;

    const handleConfirm = () => {
        if (selectedTeam) {
            onSelectTeam(selectedTeam);
            onClose();
        }
    };

    const handleTeamSelect = (team: 'teamA' | 'teamB') => {
        setSelectedTeam(team);
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onClose}
        >
            <Pressable style={styles.overlay} onPress={onClose}>
                <Pressable style={styles.modalContainer} onPress={(e) => e.stopPropagation()}>
                    {/* Close Button */}
                    <TouchableOpacity style={styles.closeButton} onPress={onClose}>
                        <Text style={styles.closeIcon}>✕</Text>
                    </TouchableOpacity>

                    {/* Title */}
                    <Text style={styles.title}>Choose your Fav Team</Text>

                    {/* Teams Container */}
                    <View style={styles.teamsContainer}>
                        {/* Team A */}
                        <TouchableOpacity
                            style={[
                                styles.teamCard,
                                selectedTeam === 'teamA' && styles.teamCardSelected,
                            ]}
                            onPress={() => handleTeamSelect('teamA')}
                            activeOpacity={0.8}
                        >
                            <View style={styles.teamLogoContainer}>
                                <Image source={teamA.logo} style={styles.teamLogo} resizeMode="contain" />
                            </View>
                            <Text style={styles.teamShortName}>{teamA.shortName}</Text>
                            {selectedTeam === 'teamA' && (
                                <View style={styles.checkmark}>
                                    <Text style={styles.checkmarkIcon}>✓</Text>
                                </View>
                            )}
                        </TouchableOpacity>

                        <View style={{ alignSelf: 'center' }}><VSIcon
                            fill={isDarkTheme ? themeColor.white : themeColor.secondery}
                            height={30} width={30} />
                        </View>

                        {/* Team B */}
                        <TouchableOpacity
                            style={[
                                styles.teamCard,
                                selectedTeam === 'teamB' && styles.teamCardSelected,
                            ]}
                            onPress={() => handleTeamSelect('teamB')}
                            activeOpacity={0.8}
                        >
                            <View style={styles.teamLogoContainer}>
                                <Image source={teamB.logo} style={styles.teamLogo} resizeMode="contain" />
                            </View>
                            <Text style={styles.teamShortName}>{teamB.shortName}</Text>
                            {selectedTeam === 'teamB' && (
                                <View style={styles.checkmark}>
                                    <Text style={styles.checkmarkIcon}>✓</Text>
                                </View>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Confirm Button */}
                    <TouchableOpacity
                        style={[
                            styles.confirmButton,
                            !selectedTeam && styles.confirmButtonDisabled,
                        ]}
                        onPress={handleConfirm}
                        disabled={!selectedTeam}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.confirmButtonText}>Confirm</Text>
                    </TouchableOpacity>
                </Pressable>
            </Pressable>
        </Modal>
    );
};

export default TeamSelectionModal;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        overlay: {
            flex: 1,
            backgroundColor: 'rgba(0, 0, 0, 0.7)',
            justifyContent: 'center',
            alignItems: 'center',
        },
        modalContainer: {
            width: '85%',
            maxWidth: 400,
            backgroundColor: themeColor.primary,
            borderRadius: 20,
            padding: 24,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
        },
        closeButton: {
            position: 'absolute',
            top: 10,
            right: 10,
            zIndex: 10,
            width: 32,
            height: 32,
            borderRadius: 16,
            backgroundColor: themeColor.primary,
            justifyContent: 'center',
            alignItems: 'center',
        },
        closeIcon: {
            fontSize: 20,
            color: themeColor.white,
            fontWeight: 'bold',
        },
        title: {
            fontSize: 22,
            fontFamily: fontFamily.boldfont,
            color: themeColor.text,
            textAlign: 'center',
            marginBottom: 32,
            marginTop: 8,
        },
        teamsContainer: {
            flexDirection: 'row',
            justifyContent: 'space-around',
            marginBottom: 32,
            gap: 16,
        },
        teamCard: {
            flex: 1,
            aspectRatio: 1,
            borderRadius: 16,
            justifyContent: 'center',
            alignItems: 'center',
            borderWidth: 3,
            borderColor: 'transparent',
            position: 'relative',
        },
        teamCardSelected: {
            borderColor: themeColor.secondery,
            backgroundColor: themeColor.secondery + '30',
        },
        teamLogoContainer: {
            width: '60%',
            height: '60%',
            justifyContent: 'center',
            alignItems: 'center',
        },
        teamLogo: {
            width: '100%',
            height: '100%',
        },
        teamShortName: {
            fontSize: 16,
            fontFamily: fontFamily.boldfont,
            color: themeColor.text,
            marginTop: 4,
            textAlign: 'center',
            textTransform: 'uppercase',
        },
        checkmark: {
            position: 'absolute',
            top: 8,
            right: 8,
            width: 24,
            height: 24,
            borderRadius: 12,
            backgroundColor: '#4CAF50',
            justifyContent: 'center',
            alignItems: 'center',
        },
        checkmarkIcon: {
            fontSize: 16,
            color: '#FFFFFF',
            fontWeight: 'bold',
        },
        confirmButton: {
            backgroundColor: '#9E1D1D',
            paddingVertical: 14,
            borderRadius: 12,
            alignItems: 'center',
            shadowColor: '#9E1D1D',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.3,
            shadowRadius: 4,
            elevation: 4,
        },
        confirmButtonDisabled: {
            backgroundColor: themeColor.lightBlack + '40',
            shadowOpacity: 0,
        },
        confirmButtonText: {
            color: '#FFFFFF',
            fontSize: 16,
            fontFamily: fontFamily.boldfont,
            textTransform: 'uppercase',
        },
    });
