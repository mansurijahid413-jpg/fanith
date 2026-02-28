import {
    Dimensions,
    StyleSheet,
    Text,
    View,
    TextInput,
    FlatList,
    TouchableOpacity,
    Image,
    ActivityIndicator,
} from 'react-native';
import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import CustomButton from '@/components/buttons/CustomButton';
import { fontFamily } from '@/utils/fontIcon.utils';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import AuthHeader from '@/components/headers/AuthHeader';
import { useSearchPlayersQuery, useLazySearchPlayersQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { useSelectPlayersMutation, useGetSelectedPlayersQuery } from '@/service/rtkQuery/endpoints/authEndpoints';
import { useNavigation } from '@react-navigation/native';
import { SearchIcon } from '@/assets/svg/UploadSvg';
import { CheckIcon, CheckIconCopy } from '@/assets/svg/AuthSvg';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const { width, height } = Dimensions.get('window');

interface Player {
    id: string;
    name?: string;
    fullName?: string;
    imageUrl?: string;
    teamName?: string;
    role?: string;
}

const PlayerSelectionScreen = () => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const navigation = useNavigation();

    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPlayerIds, setSelectedPlayerIds] = useState<string[]>([]);
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [page, setPage] = useState(1);

    // Fetch selected players on mount
    const { data: selectedPlayersData } = useGetSelectedPlayersQuery(user?.id || '', {
        skip: !user?.id,
    });

    console.log("selectedPlayersData", selectedPlayersData);


    // Search players
    const { data: searchData, isLoading: isSearching, isFetching } = useSearchPlayersQuery(
        { query: debouncedQuery || undefined, limit: 20, page },
    );


    // console.log("selectedPlayersData--d-", selectedPlayersData);
    const [selectPlayers, { isLoading: isUpdating }] = useSelectPlayersMutation();

    // Initialize selected players from API
    useEffect(() => {
        if (selectedPlayersData?.data?.players) {
            const playerIds = selectedPlayersData.data.players.map((p: Player) => p.playerId);
            setSelectedPlayerIds(playerIds);
        }
    }, [selectedPlayersData]);

    // Debounce search query
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedQuery(searchQuery);
            setPage(1);
        }, 500);

        return () => clearTimeout(timer);
    }, [searchQuery]);

    const handlePlayerToggle = useCallback((playerId: string) => {
        setSelectedPlayerIds(prev => {
            if (prev.includes(playerId)) {
                return prev.filter(id => id !== playerId);
            } else {
                return [...prev, playerId];
            }
        });
    }, []);
    // console.log("selectedPlayerIds-æ÷------>", selectedPlayerIds);


    const handleConfirm = useCallback(async () => {
        if (!user?.id) {
            console.error('User ID not found');
            return;
        }

        // console.log("selectedPlayerIds------->", selectedPlayerIds);

        try {
            const response = await selectPlayers({
                id: user.id,
                playerIds: selectedPlayerIds
            }).unwrap();
            console.log('Update Success:--------->>', response);
            if (response?.success) {
                navigation.goBack();
            }
        } catch (error) {
            console.error('Update Failed:', error);
        }
    }, [user?.id, selectedPlayerIds, selectPlayers, navigation]);

    const renderPlayerItem = useCallback(({ item }: { item: Player }) => {
        const isSelected = selectedPlayerIds.includes(item.id);

        console.log("isSelecte-----d", isSelected);


        return (
            <TouchableOpacity
                style={[styles.playerItem, isSelected && styles.playerItemSelected]}
                onPress={() => handlePlayerToggle(item.id)}
            >
                <View style={styles.playerInfo}>
                    <View style={styles.playerImageContainer}>
                        {item.imageUrl ? (
                            <Image
                                source={{ uri: item.imageUrl }}
                                style={styles.playerImage}
                            />
                        ) : (
                            <View style={[styles.playerImage, styles.placeholderImage]}>
                                <Text style={styles.placeholderText}>
                                    {item.name?.charAt(0).toUpperCase() || item.fullName?.charAt(0).toUpperCase()}
                                </Text>
                            </View>
                        )}
                    </View>
                    <View style={styles.playerDetails}>
                        <Text style={styles.playerName}>{item.name || item.fullName}</Text>
                        {item.teamName && (
                            <Text style={styles.playerTeam}>{item.teamName}</Text>
                        )}
                        {item.role && (
                            <Text style={styles.playerRole}>{item.role}</Text>
                        )}
                    </View>
                </View>
                <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                    {isSelected && <CheckIconCopy width={16} height={16} fill={themeColor.white} />}
                </View>
            </TouchableOpacity>
        );
    }, [selectedPlayerIds, handlePlayerToggle, styles, themeColor]);

    // Combine search results and selected players
    const players = useMemo(() => {
        if (searchData) {
            return searchData || [];
        } else {
            // Show selected players when not searching
            if (selectedPlayersData?.data?.players) {
                // Map selected players to match the Player interface
                return selectedPlayersData.data.players.map((player: any) => ({
                    id: player.playerId,
                    name: player.fullName,
                    fullName: player.fullName,
                    imageUrl: player.imageUrl,
                    teamName: player.currentTeamName,
                    role: player.role,
                }));
            }
            return [];
        }
    }, [debouncedQuery, searchData, selectedPlayersData]);

    const loadMore = useCallback(() => {
        if (searchData && !isFetching && searchData.length >= page * 20) {
            setPage(prev => prev + 1);
        }
    }, [isFetching, searchData, page]);

    const renderFooter = useCallback(() => {
        if (isFetching && !isSearching) {
            return (
                <View style={{ paddingVertical: vs(20) }}>
                    <ActivityIndicator size="small" color={themeColor.secondery} />
                </View>
            );
        }
        return null;
    }, [isFetching, isSearching, themeColor]);

    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <AuthHeader
                title="Choose your Player !"
                containerStyle={{ backgroundColor: themeColor.primary }}
                onBack={() => navigation.goBack()}
            />

            <View style={styles.container}>
                {/* Search Bar */}
                <View style={styles.searchContainer}>
                    <SearchIcon color={themeColor.gray} size={20} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search players..."
                        placeholderTextColor={themeColor.gray}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                    />
                </View>

                {/* Selected Count */}
                {selectedPlayerIds.length > 0 && (
                    <View style={styles.selectedCountContainer}>
                        <Text style={styles.selectedCountText}>
                            {selectedPlayerIds.length} player{selectedPlayerIds.length !== 1 ? 's' : ''} selected
                        </Text>
                    </View>
                )}

                {/* Players List */}
                {isSearching ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={themeColor.secondery} />
                    </View>
                ) : players.length > 0 ? (
                    <FlatList
                        data={players}
                        renderItem={renderPlayerItem}
                        keyExtractor={(item) => item.id}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        onEndReached={loadMore}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={renderFooter}
                    />
                ) : searchQuery.length >= 2 ? (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No players found</Text>
                    </View>
                ) : (
                    <View style={styles.emptyContainer}>
                        <Text style={styles.emptyText}>No selected players yet</Text>
                        <Text style={[styles.emptyText, { fontSize: ms(14), marginTop: vs(8) }]}>Search for players to add</Text>
                    </View>
                )}

                {/* Confirm Button */}
                {selectedPlayerIds.length > 0 && (
                    <View style={styles.buttonContainer}>
                        <CustomButton
                            title="Confirm"
                            onPress={handleConfirm}
                            loading={isUpdating}
                            mainStyle={styles.confirmButton}
                        />
                    </View>
                )}
            </View>
        </SafeAreaWrapper>
    );
};

export default PlayerSelectionScreen;

const createStyle = (theme: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: theme.primary,
        },
        container: {
            flex: 1,
            paddingHorizontal: s(16),
        },
        searchContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: theme.primaryLight,
            borderRadius: s(12),
            paddingHorizontal: s(16),
            paddingVertical: vs(12),
            marginTop: vs(16),
            marginBottom: vs(12),
            borderWidth: 1,
            borderColor: theme.borderColor,
        },
        searchInput: {
            flex: 1,
            marginLeft: 12,
            color: theme.text,
            fontSize: ms(16),
            fontFamily: fontFamily.normalfont,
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
            fontFamily: fontFamily.semifont,
        },
        listContent: {
            paddingBottom: vs(100),
        },
        playerItem: {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            backgroundColor: theme.primary,
            borderRadius: s(12),
            padding: s(12),
            marginBottom: vs(12),
            borderWidth: 1,
            borderColor: theme.lightBlack,
        },
        playerItemSelected: {
            borderColor: theme.lightBlack,
        },
        playerInfo: {
            flexDirection: 'row',
            alignItems: 'center',
            flex: 1,
        },
        playerImageContainer: {
            marginRight: 12,
        },
        playerImage: {
            width: s(40),
            height: vs(40),
            borderRadius: s(25),
        },
        placeholderImage: {
            backgroundColor: theme.secondery,
            justifyContent: 'center',
            alignItems: 'center',
        },
        placeholderText: {
            color: theme.white,
            fontSize: ms(20),
            fontFamily: fontFamily.boldfont,
        },
        playerDetails: {
            flex: 1,
        },
        playerName: {
            color: theme.text,
            fontSize: ms(16),
            fontFamily: fontFamily.semifont,
            marginBottom: vs(2),
        },
        playerTeam: {
            color: theme.gray,
            fontSize: ms(13),
            fontFamily: fontFamily.normalfont,
            marginBottom: vs(2),
        },
        playerRole: {
            color: theme.gray,
            fontSize: ms(12),
            fontFamily: fontFamily.normalfont,
        },
        checkbox: {
            width: s(24),
            height: vs(24),
            borderRadius: s(12),
            borderWidth: 2,
            borderColor: theme.gray,
            justifyContent: 'center',
            alignItems: 'center',
        },
        checkboxSelected: {
            backgroundColor: theme.secondery,
            borderColor: theme.secondery,
        },
        loadingContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
        },
        emptyContainer: {
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            paddingTop: vs(60),
        },
        emptyText: {
            color: theme.gray,
            fontSize: ms(16),
            fontFamily: fontFamily.normalfont,
        },
        buttonContainer: {
            position: 'absolute',
            bottom: vs(20),
            left: s(16),
            right: s(16),
        },
        confirmButton: {
            backgroundColor: theme.secondery,
            borderRadius: s(20),
            marginTop: vs(0),
        },
    });