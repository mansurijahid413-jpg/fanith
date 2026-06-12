import React, { useState, useMemo, useRef } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Text,
  Keyboard,
  ScrollView,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { useEffect } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import { themeType } from '@/interface/theme.type';
import { fontFamily } from '@/utils/fontIcon.utils';
import { PlusIcon } from '@/assets/svg/MainSvg';
import { SendMessageSvg, StickerSelectionSvg } from '@/assets/svg/LiveChatSVg';
import { CloseIcon } from '@/assets/svg/UploadSvg';
import { Message } from '@/service/socket/socketService';
import { LiveChatStikers } from '@/assets/stikers/LiveChatStikers';
import FastImage from '@d11/react-native-fast-image';
import { LockIcon } from '@/assets/svg/AuthSvg';
import { useGetGameRoomStickersQuery, Sticker, useGetStickerCategoriesQuery, StickerCategory } from '@/service/rtkQuery/endpoints/gameRoomEndpoints';
import { s, vs } from '@/utils/responsive.utils';
import { EnrichedTextInput, EnrichedTextInputInstance } from 'react-native-enriched';

interface ChatInputProps {
  onSend: (message: string) => void;
  placeholder?: string;
  disabled?: boolean;
  onOpenBottomSheet?: () => void;
  replyingTo?: Message | null;
  onCancelReply?: () => void;
  onSendSticker?: (sticker: Sticker) => void;
  isChatEnabled?: boolean;
  onFocus?: () => void;
  onPasteImage?: (image: any) => void;
}

const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  placeholder = 'Type...',
  disabled = false,
  onOpenBottomSheet,
  replyingTo,
  onCancelReply,
  onSendSticker,
  isChatEnabled = false,
  onFocus,
  onPasteImage,
}) => {
  const [message, setMessage] = useState('');
  const inputRef = useRef<EnrichedTextInputInstance>(null);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const { themeColor } = useSelector((state: RootState) => state.ThemeManager);
  const styles = useMemo(() => createStyle(themeColor), [themeColor]);

  // Sticker search and pagination state
  const [stickerSearch, setStickerSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [stickerPage, setStickerPage] = useState(1);
  const [allStickers, setAllStickers] = useState<Sticker[]>([]);
  const [hasMoreStickers, setHasMoreStickers] = useState(true);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const { data: categoriesData } = useGetStickerCategoriesQuery(undefined, { skip: !showStickerPicker });
  const categories = categoriesData?.data || [];

  const { data: currentStickers, isFetching } = useGetGameRoomStickersQuery({
    search: debouncedSearch,
    categoryId: selectedCategoryId || undefined,
    page: stickerPage,
    limit: 20
  }, { skip: !showStickerPicker });

  console.log("categoriesData--->", categoriesData);




  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(stickerSearch);
      setStickerPage(1); // Reset page on search
    }, 500);
    return () => clearTimeout(handler);
  }, [stickerSearch]);

  useEffect(() => {
    const responseData = currentStickers?.data;
    if (responseData?.data && !isFetching) {
      // Check if this data corresponds to the requested page to avoid race conditions
      if (responseData.meta.page !== stickerPage) return;

      if (stickerPage === 1) {
        setAllStickers(responseData.data);
      } else {
        setAllStickers(prev => {
          // Deduplicate based on ID to be safe
          const existingIds = new Set(prev.map(s => s.id));
          const uniqueNew = responseData.data.filter(s => !existingIds.has(s.id));
          return [...prev, ...uniqueNew];
        });
      }
      setHasMoreStickers(responseData.meta.hasNext);
    }
  }, [currentStickers, stickerPage, isFetching]);

  useEffect(() => {
    setStickerPage(1);
  }, [selectedCategoryId]);

  const loadMoreStickers = () => {
    if (!isFetching && hasMoreStickers) {
      setStickerPage(prev => prev + 1);
    }
  };

  const isTyping = message.trim().length > 0;

  const handleSend = () => {
    if (isTyping && !disabled) {
      onSend(message.trim());
      setMessage('');
      inputRef.current?.setValue('');
    }
  };

  const handleSendSticker = (sticker: Sticker) => {
    if (onSendSticker) {
      onSendSticker(sticker);
      toggleStickerPicker(); // Close picker after sending
    }
  };

  const handlePlusPress = () => {
    if (onOpenBottomSheet) {
      onOpenBottomSheet();
    }
  };

  const toggleStickerPicker = () => {
    if (showStickerPicker) {
      // Close picker, maybe show keyboard?
      setShowStickerPicker(false);
      Keyboard.dismiss();
    } else {
      // Open picker, hide keyboard
      Keyboard.dismiss();
      setShowStickerPicker(true);
    }
  };

  const handleFocusInput = () => {
    if (showStickerPicker) {
      setShowStickerPicker(false);
    }
    onFocus?.();
  };

  console.log("allStickers-------->", allStickers);

  const handlePasteImages = (e: any) => {
    const images = e?.nativeEvent?.images;
    if (images && images.length > 0) {
      const firstImage = images[0];
      if (onPasteImage) {
        onPasteImage(firstImage);
      }
    }
  };

  return (
    <View style={styles.container}>
      {!isChatEnabled && (
        <View style={styles.liveChatLockedContainer}>
          <LockIcon width={16} height={16} />
          <Text style={styles.liveChatLockedText}>Chat is not enabled</Text>
        </View>
      )}



      {replyingTo && (
        <View style={styles.replyPreviewContainer}>
          <View style={styles.replyContent}>
            <Text style={styles.replyingToText}>
              Replying to {replyingTo.userName}
            </Text>
            {replyingTo?.messageType === 'media_post' || replyingTo?.messageType === 'IMAGE' ? (
              <FastImage
                source={{ uri: replyingTo?.mediaPost?.mediaUrl || replyingTo?.mediaPost?.mediumUrl }}
                style={styles.replyMediaPost}
                resizeMode={FastImage.resizeMode.cover}
              />
            ) : (
              <Text style={styles.replyMessageText} numberOfLines={1}>
                {replyingTo.content}
              </Text>
            )}
          </View>
          <TouchableOpacity
            style={styles.cancelReplyButton}
            onPress={onCancelReply}
          >
            <CloseIcon color={themeColor.text} />
          </TouchableOpacity>
        </View>
      )}
      {isChatEnabled && (
        <View style={styles.inputContainer}>
          <TouchableOpacity
            style={styles.emojiButton}
            onPress={toggleStickerPicker}
          >
            <StickerSelectionSvg />
          </TouchableOpacity>

          <EnrichedTextInput
            ref={inputRef}
            style={styles.input}
            onChangeText={(e: any) => setMessage(e?.nativeEvent?.text ?? e?.nativeEvent?.value ?? (typeof e === 'string' ? e : ''))}
            placeholder={placeholder}
            placeholderTextColor={themeColor.lightBlack}
            multiline
            maxLength={500}
            editable={!disabled}
            onFocus={handleFocusInput}
            onPasteImages={handlePasteImages}
          />

          <TouchableOpacity
            style={styles.plusButton}
            onPress={handlePlusPress}
            disabled={disabled}
          >
            <PlusIcon />
          </TouchableOpacity>

          {isTyping && (
            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleSend}
              disabled={disabled}
            >
              <SendMessageSvg />
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* Sticker Picker */}
      {showStickerPicker && (
        <View style={styles.stickerPickerContainer}>
          <View style={styles.stickerSearchContainer}>
            <TextInput
              style={styles.stickerSearchInput}
              value={stickerSearch}
              onChangeText={setStickerSearch}
              placeholder="Search stickers..."
              placeholderTextColor={themeColor.lightBlack}
            />
          </View>
          <View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryListContainer}
            >
              <TouchableOpacity
                style={[
                  styles.categoryPill,
                  selectedCategoryId === null && styles.categoryPillSelected
                ]}
                onPress={() => setSelectedCategoryId(null)}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    selectedCategoryId === null && styles.categoryPillTextSelected
                  ]}
                >
                  All
                </Text>
              </TouchableOpacity>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[
                    styles.categoryPill,
                    selectedCategoryId === category.id && styles.categoryPillSelected
                  ]}
                  onPress={() => setSelectedCategoryId(category.id)}
                >
                  <Text
                    style={[
                      styles.categoryPillText,
                      selectedCategoryId === category.id && styles.categoryPillTextSelected
                    ]}
                  >
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
          <FlatList
            data={allStickers}
            numColumns={4}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.stickerItem}
                onPress={() => {
                  handleSendSticker(item);
                }}
              >
                <FastImage
                  source={{ uri: item.imageUrl }}
                  style={styles.stickerImage}
                  resizeMode="contain"
                />
              </TouchableOpacity>
            )}
            onEndReached={loadMoreStickers}
            onEndReachedThreshold={0.2}
            contentContainerStyle={styles.stickerGrid}
            ListFooterComponent={() =>
              isFetching ? (
                <View style={styles.loaderContainer}>
                  <ActivityIndicator color={themeColor.secondery} />
                </View>
              ) : null
            }
            ListEmptyComponent={() =>
              !isFetching ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>No stickers found</Text>
                </View>
              ) : null
            }
          />
        </View>
      )}
    </View>
  );
};

export default ChatInput;

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({
    container: {
      backgroundColor: themeColor.primary,
      paddingHorizontal: 12,
      paddingVertical: 6,
      borderTopWidth: 0.8,
      borderTopColor: themeColor.gray,
    },
    replyPreviewContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight,
      padding: 10,
      borderRadius: 8,
      borderLeftWidth: 4,
      borderLeftColor: themeColor.secondery,
      marginBottom: 8,
    },
    replyContent: {
      flex: 1,
    },
    replyingToText: {
      fontSize: 12,
      color: themeColor.secondery,
      fontFamily: fontFamily.boldfont,
    },
    replyMessageText: {
      fontSize: 14,
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      marginTop: 2,
    },
    cancelReplyButton: {
      padding: 4,
    },
    inputContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: themeColor.primaryLight,
      borderRadius: 16,
      paddingHorizontal: 12,
      paddingVertical: 8,
      minHeight: 48,
    },
    emojiButton: {
      padding: 4,
      marginRight: 8,
    },
    input: {
      flex: 1,
      color: themeColor.text,
      fontSize: 15,
      fontFamily: fontFamily.normalfont,
      maxHeight: 100,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: themeColor.gray,
      paddingLeft: 10,
    },
    plusButton: {
      padding: 6,
      marginLeft: 8,
      width: 40,
      height: 40,
    },
    sendButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: themeColor.secondery,
      justifyContent: 'center',
      alignItems: 'center',
      marginLeft: 8,
    },
    sendIcon: {
      fontSize: 16,
      color: '#FFFFFF',
    },
    stickerPickerContainer: {
      height: 300,
      backgroundColor: themeColor.primary,
      borderTopWidth: 1,
      borderTopColor: themeColor.gray,
      marginTop: 8,
    },
    stickerSearchContainer: {
      padding: 8,
      // borderBottomWidth: 1,
    },
    stickerSearchInput: {
      height: 40,
      backgroundColor: themeColor.primaryLight,
      borderRadius: 8,
      paddingHorizontal: 12,
      color: themeColor.text,
    },
    categoryListContainer: {
      paddingHorizontal: 8,
      paddingVertical: 4,
      marginBottom: 8,
    },
    categoryPill: {
      paddingHorizontal: 16,
      paddingVertical: 6,
      borderRadius: 16,
      backgroundColor: themeColor.primaryLight,
      marginRight: 8,
      borderWidth: 1,
      borderColor: themeColor.gray,
    },
    categoryPillSelected: {
      backgroundColor: themeColor.secondery,
      borderColor: themeColor.secondery,
    },
    categoryPillText: {
      color: themeColor.text,
      fontFamily: fontFamily.normalfont,
      fontSize: 13,
    },
    categoryPillTextSelected: {
      color: '#FFFFFF',
    },
    loaderContainer: {
      padding: 10,
      alignItems: 'center',
    },
    emptyContainer: {
      flex: 1,
      padding: 20,
      alignItems: 'center',
      justifyContent: 'center',
    },
    emptyText: {
      color: themeColor.lightBlack,
      fontFamily: fontFamily.normalfont,
      fontSize: 14,
    },
    stickerGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      paddingHorizontal: 8,
      alignItems: 'center',
    },
    stickerItem: {
      width: '25%',
      height: 80,
      padding: 6,
      justifyContent: 'center',
      alignItems: 'center',
    },
    stickerImage: {
      width: 68,
      height: 68,
      borderRadius: 4,
    },
    liveChatLockedContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      backgroundColor: themeColor.primaryLight,
      padding: 10,
      borderRadius: 8,
      borderLeftWidth: 4,
      borderLeftColor: themeColor.secondery,
      marginBottom: 8,
    },
    liveChatLockedText: {
      fontSize: 12,
      color: themeColor.secondery,
      fontFamily: fontFamily.boldfont,
    },
    replyMediaPost: {
      height: vs(35),
      width: s(35),
      borderRadius: 8,
      marginTop: 10
    }

  });
