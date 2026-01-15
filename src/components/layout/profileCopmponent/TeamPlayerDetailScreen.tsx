import { StyleSheet, Text, View, ScrollView } from 'react-native';
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { width } from '@/utils/helper.utils';
import { FEEDICONS } from '@/assets/svg/FeedSvg';

interface TeamPlayerDetailScreenProps {
    playerData?: any;
}

const TeamPlayerDetailScreen: React.FC<TeamPlayerDetailScreenProps> = ({ playerData }) => {
    const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);

    console.log("playerData------->", playerData);


    const calculateAge = (dob: string) => {
        if (!dob) return 'N/A';
        const birthDate = new Date(dob);
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('en-US', options);
    };

    const getRoleDisplay = (role: string) => {
        if (!role) return 'N/A';
        return role.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ');
    };

    /*
      Data mapping from image:
      Country -> nationality
      PlayerName -> fullName
      Image -> imageUrl
      DateOfBirth -> dateOfBirth
      Age -> calculateAge(dateOfBirth)
      Role -> role
      Batting Style -> battingStyle
      Bowling Style -> bowlingStyle
    */

    const infoItems = [
        { label: 'Role', value: getRoleDisplay(playerData?.role) || 'Batsman' },
        // { label: 'Based In', value: playerData?.nationality || 'N/A' },
        { label: 'Age', value: calculateAge(playerData?.dateOfBirth).toString() },
        // { label: 'National Side', value: playerData?.nationality || '' },
        { label: 'Born', value: formatDate(playerData?.dateOfBirth) },
        { label: 'Batting Style', value: playerData?.battingStyle?.replace('_', ' ') || 'N/A', hidden: playerData?.role === 'BOWLER' },
        { label: 'Bowling Style', value: playerData?.bowlingStyle?.replace('_', ' ') || 'N/A', hidden: playerData?.role === 'BATSMAN' },
    ];

    return (
        <View style={styles.container}>
            {/* Description */}
            <View style={styles.descriptionCard}>
                <Text style={styles.descriptionText}>
                    {playerData?.fullName} is a professional cricketer who plays for {playerData?.currentTeamName}.
                    He is known for his {playerData?.battingStyle?.toLowerCase().replace('_', ' ')} batting and
                    {playerData?.bowlingStyle?.toLowerCase().replace('_', ' ')} bowling.
                </Text>
            </View>

            {/* Info Grid */}
            <View style={styles.gridContainer}>
                {infoItems.filter(item => !item.hidden).map((item, index) => (
                    <View key={index} style={styles.infoBox}>
                        <Text style={styles.infoLabel}>{item.label}</Text>
                        <Text style={styles.infoValue}>{item.value}</Text>
                    </View>
                ))}
            </View>

            {/* Career Highlights */}
            <View style={styles.highlightsHeader}>
                <Text style={styles.highlightsTitle}>Career Highlights</Text>
                {/* <FEEDICONS.RightIcon
                    width={16}
                    height={16}
                    fill={themeColor.text}
                    style={{ transform: [{ rotate: '-90deg' }] }}
                /> */}
            </View>

            <View style={styles.highlightsList}>
                {/* <Text style={styles.highlightItem}>• ICC Cricket World Cup Participant</Text> */}
                {/* <Text style={styles.highlightItem}>• Represented {playerData?.currentTeamName} in {playerData?.currentLeagueName}</Text> */}
                <Text style={styles.highlightItem}>• Key player in {playerData?.battingStyle?.replace('_', ' ')} category</Text>
            </View>
        </View>
    );
};

export default TeamPlayerDetailScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        container: {
            padding: 16,
        },
        descriptionCard: {
            backgroundColor: themeColor.primaryLight,
            padding: 16,
            borderRadius: 12,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: themeColor.lightBlack + '20',
        },
        descriptionText: {
            color: themeColor.text,
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
            lineHeight: 20,
        },
        gridContainer: {
            flexDirection: 'row',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
        },
        infoBox: {
            width: (width - 48) / 2,
            backgroundColor: themeColor.primaryLight,
            padding: 16,
            borderRadius: 12,
            marginBottom: 16,
            borderWidth: 1,
            borderColor: themeColor.lightBlack + '20',
        },
        infoLabel: {
            color: themeColor.lightBlack,
            fontSize: 12,
            fontFamily: fontFamily.normalfont,
            marginBottom: 4,
        },
        infoValue: {
            color: themeColor.text,
            fontSize: 14,
            fontFamily: fontFamily.semifont,
        },
        highlightsHeader: {
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 8,
            marginBottom: 12,
        },
        highlightsTitle: {
            color: themeColor.text,
            fontSize: 16,
            fontFamily: fontFamily.boldfont,
        },
        highlightsList: {
            gap: 8,
        },
        highlightItem: {
            color: themeColor.text,
            fontSize: 14,
            fontFamily: fontFamily.normalfont,
        },
    });