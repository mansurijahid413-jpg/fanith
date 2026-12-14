import React, { useEffect, useMemo, useState } from 'react';
import { Image, Modal, Pressable, StyleSheet, Text, View, type ImageSourcePropType } from 'react-native';
import { useSelector } from 'react-redux';

import { VSIcon } from '@/assets/svg/GameRoomComponentSvg';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import NeonBorder from '@/components/common/NeonBorder';
import type { themeType } from '@/interface/theme.type';
import type { RoomTeam } from '@/service/rtkQuery/types/match.type';
import type { RootState } from '@/store';
import { fontFamily } from '@/utils/fontIcon.utils';
import { ms, s } from '@/utils/responsive.utils';

type TeamSide = 'teamA' | 'teamB';

interface SelectionTeam extends Pick<RoomTeam, 'name' | 'shortName' | 'logoUrl' | 'fanRank' | 'fanPoints'> {
  logo?: ImageSourcePropType | null;
}

interface TeamSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  teamA?: SelectionTeam | null;
  teamB?: SelectionTeam | null;
  onSelectTeam: (team: TeamSide) => void;
}

const TeamSelectionModal = ({ visible, onClose, teamA, teamB, onSelectTeam }: TeamSelectionModalProps) => {
  const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyles(themeColor, isDarkTheme), [themeColor, isDarkTheme]);
  const [selectedTeam, setSelectedTeam] = useState<TeamSide | null>(null);

  useEffect(() => {
    if (!visible) setSelectedTeam(null);
  }, [visible]);

  if (!visible || !teamA || !teamB) return null;

  const close = () => {
    setSelectedTeam(null);
    onClose();
  };

  const confirm = () => {
    if (!selectedTeam) return;
    onSelectTeam(selectedTeam);
    close();
  };

  const renderTeam = (team: SelectionTeam, side: TeamSide, fallback: string) => {
    const name = team.name?.trim() || team.shortName?.trim() || fallback;
    const logoUrl = team.logoUrl?.trim();
    const logo = team.logo ?? (logoUrl ? { uri: logoUrl } : undefined);
    const selected = selectedTeam === side;
    const hasRank = typeof team.fanRank === 'number';
    const points = typeof team.fanPoints === 'number' ? `${team.fanPoints} FP` : undefined;
    const rankLabel = hasRank ? `Ranks #${team.fanRank} in the Fan Tribe` : undefined;

    return (
      <Pressable
        accessibilityRole="radio"
        accessibilityLabel={[name, rankLabel, points].filter(Boolean).join(', ')}
        accessibilityState={{ checked: selected }}
        onPress={() => setSelectedTeam(side)}
        style={[styles.team, selected && styles.selectedTeam]}
      >
        {selected && (
          <NeonBorder borderRadius={s(12)} borderWidth={1} borderColor={isDarkTheme ? '#FFE5DE' : '#9E1D1D'} />
        )}
        <View style={styles.identity}>
          {logo ? (
            <Image source={logo} style={styles.logo} resizeMode="contain" />
          ) : (
            <Text numberOfLines={2} style={styles.teamName}>{team.shortName?.trim() || name}</Text>
          )}
        </View>
        <View style={styles.teamDetails}>
          {hasRank && (
            <Text style={styles.rank}>
              {'Ranks '}
              <Text style={styles.highlight}>{`#${team.fanRank}`}</Text>
              {' in the Fan Tribe'}
            </Text>
          )}
          {points && <Text numberOfLines={1} adjustsFontSizeToFit style={styles.points}>{points}</Text>}
          {!hasRank && !points && !!logo && (
            <Text numberOfLines={2} style={styles.teamName}>{team.shortName?.trim() || name}</Text>
          )}
        </View>
      </Pressable>
    );
  };

  return (
    <Modal visible transparent animationType="fade" onRequestClose={close}>
      <View style={styles.overlay}>
        <Pressable
          accessible={false}
          importantForAccessibility="no"
          onPress={close}
          style={StyleSheet.absoluteFill}
        />
        <View accessibilityViewIsModal style={styles.dialog}>
          <Pressable accessibilityRole="button" accessibilityLabel="Close team selection" onPress={close} style={styles.close}>
            <CloseIcon color={themeColor.text} />
          </Pressable>

          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title} numberOfLines={1} adjustsFontSizeToFit>
              CHOOSE WHO YOU’RE
            </Text>
            <Text accessibilityRole="header" style={styles.subtitle} numberOfLines={1} adjustsFontSizeToFit>
              BACKING TONIGHT
            </Text>
          </View>

          <View accessibilityRole="radiogroup" style={styles.teams}>
            {renderTeam(teamA, 'teamA', 'Home team')}
            <VSIcon width={s(32)} height={s(32)} fill={themeColor.text} />
            {renderTeam(teamB, 'teamB', 'Away team')}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !selectedTeam }}
            disabled={!selectedTeam}
            onPress={confirm}
            style={[styles.confirm, !selectedTeam && styles.disabledConfirm]}
          >
            <Text style={[styles.confirmText, !selectedTeam && styles.disabledConfirmText]}>Confirm</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
};

export default TeamSelectionModal;

const createStyles = (theme: themeType, isDarkTheme: boolean) => StyleSheet.create({
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.64)',
    paddingHorizontal: s(12),
  },
  dialog: {
    width: '85%',
    maxWidth: 400,
    backgroundColor: theme.primary,
    borderColor: isDarkTheme ? '#777478' : '#AAA2A2',
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: s(11),
    paddingTop: s(26),
    paddingBottom: s(16),
    paddingHorizontal: s(22),
    rowGap: s(21),
  },
  close: {
    position: 'absolute',
    right: s(3),
    top: s(2),
    zIndex: 1,
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  heading: {
    alignItems: 'center',
    paddingHorizontal: s(8),
    rowGap: s(3),
  },
  title: {
    color: theme.text,
    fontFamily: fontFamily.mediumfont,
    fontSize: ms(16),
    textAlign: 'center',
    includeFontPadding: false,
  },
  subtitle: {
    color: theme.text,
    fontFamily: fontFamily.mediumfont,
    fontSize: ms(22),
    textAlign: 'center',
    includeFontPadding: false,
  },
  teams: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'center',
    width: '90%',
    columnGap: s(4),
  },
  team: {
    flex: 1,
    minHeight: s(180),
    alignSelf: 'stretch',
    alignItems: 'center',
    paddingTop: s(12),
    paddingBottom: s(5),
    paddingHorizontal: s(5),
    borderRadius: s(12),
    borderWidth: 1,
    borderColor: isDarkTheme ? '#EBE7EA' : '#666065',
  },
  selectedTeam: {
    borderColor: 'transparent',
    backgroundColor: isDarkTheme ? '#1C1419' : '#FFF1EE',
  },
  identity: {
    flexGrow: 1,
    width: '100%',
    minHeight: s(68),
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: '100%',
    maxWidth: s(68),
    height: s(65),
  },
  teamDetails: {
    alignSelf: 'stretch',
    justifyContent: 'flex-end',
    alignItems: 'center',
    minHeight: s(74),
    rowGap: s(8),
  },
  teamName: {
    color: theme.text,
    fontSize: ms(12),
    fontFamily: fontFamily.semifont,
    textAlign: 'center',
  },
  rank: {
    color: theme.text,
    fontSize: ms(11),
    fontFamily: fontFamily.mediumfont,
    textAlign: 'center',
  },
  highlight: {
    color: isDarkTheme ? '#FFC264' : '#8A4B00',
    fontFamily: fontFamily.semifont,
  },
  points: {
    color: isDarkTheme ? '#FFC264' : '#8A4B00',
    fontSize: ms(12),
    fontFamily: fontFamily.semifont,
    textAlign: 'center',
  },
  confirm: {
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.secondery,
    borderRadius: s(13),
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.secondery,
  },
  disabledConfirm: {
    backgroundColor: isDarkTheme ? '#050505' : '#F0EEEF',
    borderColor: isDarkTheme ? '#A09C9F' : '#A7A3A3',
  },
  confirmText: {
    color: theme.white,
    fontFamily: fontFamily.semifont,
    fontSize: ms(14),
    includeFontPadding: false,
  },
  disabledConfirmText: {
    color: isDarkTheme ? '#B0ACAF' : '#675F66',
  },
});
