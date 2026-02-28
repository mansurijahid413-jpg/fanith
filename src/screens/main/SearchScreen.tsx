import {
    StyleSheet,
    TextInput,
    View,
    FlatList,
    ActivityIndicator,
    TouchableOpacity,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import Video from 'react-native-video';
import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import StackHeader from '@/components/headers/StackHeader';
import { SearchIcon } from '@/assets/svg/MainSvg';
import { fontFamily } from '@/utils/fontIcon.utils';
import { fontSizes, width } from '@/utils/helper.utils';
import { useGlobalSearchQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import SearchUserItem from '@/components/layout/SearchScreen/SearchUserItem';
import { useDebounce } from '@/hooks/useDebounce';
import { navigate } from '@/utils/navigation.utils';
import SearchPlayerItem from '@/components/layout/SearchScreen/SearchPlayerItem';
import SearchSectionHeader from '@/components/layout/SearchScreen/SectionHeader';
import SearchPostItem from '@/components/layout/SearchScreen/SearchPostItem';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';

const SearchScreen = () => {
    const { themeColor, isDarkTheme } = useSelector(
        (state: RootState) => state.ThemeManager
    );
    const { user } = useSelector((state: RootState) => state.AuthManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const [searchText, setSearchText] = useState('');
    const debouncedSearch = useDebounce(searchText, 500);
    const { data, isLoading } = useGlobalSearchQuery(debouncedSearch, {
        skip: debouncedSearch.length < 2,
    });

    console.log(
        "data", data
    );


    const renderUsers = () => {
        if (!data?.users?.length) return null;

        return (
            <>
                <SearchSectionHeader title="Users" themeColor={themeColor} />

                {data.users.map((item: any) => (
                    <SearchUserItem
                        key={item.id}
                        item={item}
                        themeColor={themeColor}
                        onPress={() => {
                            if (user?.id === item.id) {
                                navigate('ProfileDetailScreen');
                                return;
                            }
                            navigate('OtherUserProfileDetail', {
                                userId: item.id,
                            });
                        }}
                    />
                ))}
            </>
        );
    };

    const renderPlayers = () => {
        if (!data?.players?.length) return null;

        return (
            <>
                <SearchSectionHeader title="Players" themeColor={themeColor} />
                {data.players.map((item: any) => (
                    <SearchPlayerItem
                        key={item.id}
                        item={item}
                        themeColor={themeColor}
                        onPress={() => {
                            navigate('TeamPediaDetailScreen', {
                                playerId: item.id,
                            });
                        }}
                    />
                ))}
            </>
        );
    };
    const renderPosts = () => {
        if (!data?.posts?.length) return null;

        return (
            <>
                <SearchSectionHeader title="Posts" themeColor={themeColor} />
                {data.posts.map((item: any) => (
                    <SearchPostItem
                        key={item.id}
                        item={item}
                        themeColor={themeColor}
                        onPress={() => navigate('DrawerStack', {
                            screen: 'TabStack',
                            params: {
                                screen: 'FeedScreen',
                                params: { initialPost: item }
                            }
                        })}
                    />
                ))}
            </>
        );
    };


    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title="Search" titleColor={themeColor.text} />

            <View style={styles.contentContainer}>
                {/* Search Bar */}
                <View style={styles.searchBarContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Search"
                        placeholderTextColor={themeColor.lightBlack}
                        value={searchText}
                        onChangeText={setSearchText}
                        autoCorrect={false}
                    />
                    <SearchIcon width={20} height={20} fill={themeColor.text} />
                </View>

                {/* Results */}
                {isLoading && <ActivityIndicator style={{ marginTop: vs(20) }} />}

                <FlatList
                    data={[1]} // dummy for single scroll
                    renderItem={() => (
                        <>
                            {renderPosts()}
                            {renderUsers()}
                            {renderPlayers()}
                            {/* Future:
                  renderHashtags()
                  renderPlaces()
              */}
                        </>
                    )}
                    keyExtractor={() => 'search'}
                    showsVerticalScrollIndicator={false}
                />
            </View>
        </SafeAreaWrapper>
    );
};

export default SearchScreen;

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
        },
        contentContainer: {
            padding: s(16),
        },
        searchBarContainer: {
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: themeColor.gray,
            borderRadius: s(25),
            paddingHorizontal: s(16),
            height: vs(45),
        },
        input: {
            flex: 1,
            fontFamily: fontFamily.normalfont,
            fontSize: fontSizes.FONT16,
            color: themeColor.text,
        },
    });
