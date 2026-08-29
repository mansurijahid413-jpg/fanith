import type { MatchPredictionResultSet } from '@/service/rtkQuery/types/matchPrediction.type';
import { DEEP_LINK_URL } from '@/service/config';
import {
  getPredictionResultShareMessage,
  getPredictionResultSharePresentation,
} from '@/utils/matchPrediction.utils';
import { fontFamily } from '@/utils/fontIcon.utils';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import Share from 'react-native-share';
import {
  SafeAreaView,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import ViewShot, { releaseCapture } from 'react-native-view-shot';
import PredictionResultPoster, {
  type PredictionShareIdentity,
} from './PredictionResultPoster';

type PredictionResultShareModalProps = {
  visible: boolean;
  predictionResult: MatchPredictionResultSet | null;
  identity: PredictionShareIdentity;
  onClose: () => void;
};

const CAPTURE_WIDTH = 1080;
const CAPTURE_HEIGHT = 1920;
const ASSET_WAIT_LIMIT_MS = 2500;

const PredictionResultShareModal = ({
  visible,
  predictionResult,
  identity,
  onClose,
}: PredictionResultShareModalProps) => {
  const captureRef = useRef<ViewShot>(null);
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [isLayoutReady, setIsLayoutReady] = useState(false);
  const [settledAssetKeys, setSettledAssetKeys] = useState<
    Record<string, true>
  >({});
  const [didAssetWaitExpire, setDidAssetWaitExpire] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const expectedAssetKeys = useMemo(() => {
    if (!predictionResult) {
      return [];
    }

    return [
      identity.avatarUrl ? 'avatar' : null,
      predictionResult.leagueLogo ? 'league' : null,
      predictionResult.homeTeamLogo ? 'homeTeam' : null,
      predictionResult.awayTeamLogo ? 'awayTeam' : null,
    ].filter((key): key is string => Boolean(key));
  }, [identity.avatarUrl, predictionResult]);

  const settledAssetCount = expectedAssetKeys.filter(
    key => settledAssetKeys[key],
  ).length;
  const areAssetsReady = settledAssetCount === expectedAssetKeys.length;
  const isPosterReady = isLayoutReady && (areAssetsReady || didAssetWaitExpire);
  const availableHeight = Math.max(
    1,
    windowHeight - insets.top - insets.bottom - 222,
  );
  const previewWidth = Math.max(
    1,
    Math.min(360, windowWidth - 32, availableHeight * (9 / 16)),
  );

  useEffect(() => {
    if (!visible || !predictionResult) {
      return;
    }

    setIsLayoutReady(false);
    setSettledAssetKeys({});
    setDidAssetWaitExpire(false);
    setIsSharing(false);
    setShareError(null);

    const timeout = setTimeout(() => {
      setDidAssetWaitExpire(true);
      if (__DEV__) {
        console.debug(
          '[PredictionResultShareModal] poster_asset_wait_expired',
          {
            expectedAssetCount: expectedAssetKeys.length,
          },
        );
      }
    }, ASSET_WAIT_LIMIT_MS);

    return () => clearTimeout(timeout);
  }, [expectedAssetKeys.length, predictionResult, visible]);

  const handleAssetSettled = useCallback((assetKey: string) => {
    setSettledAssetKeys(current =>
      current[assetKey] ? current : { ...current, [assetKey]: true },
    );
  }, []);

  const handleClose = useCallback(() => {
    if (!isSharing) {
      onClose();
    }
  }, [isSharing, onClose]);

  const openTextFallback = useCallback(
    async (message: string, variant: string, questionCount: number) => {
      try {
        const fallbackResult = await Share.open({
          message,
          failOnCancel: false,
        });

        if (fallbackResult.success) {
          if (__DEV__) {
            console.debug(
              '[PredictionResultShareModal] prediction_result_share_text_fallback',
              { variant, questionCount },
            );
          }
          onClose();
          return;
        }

        if (__DEV__) {
          console.debug(
            '[PredictionResultShareModal] prediction_result_share_cancelled',
            {
              stage: 'text_fallback',
              variant,
            },
          );
        }
      } catch {
        setShareError('Sharing is unavailable right now. Please try again.');
        if (__DEV__) {
          console.warn(
            '[PredictionResultShareModal] prediction_result_share_failed',
            {
              stage: 'text_fallback',
              variant,
            },
          );
        }
      }
    },
    [onClose],
  );

  const handleShare = useCallback(async () => {
    if (!predictionResult || !isPosterReady || isSharing) {
      return;
    }

    const presentation = getPredictionResultSharePresentation(predictionResult);
    const message = getPredictionResultShareMessage(
      predictionResult,
      DEEP_LINK_URL,
    );
    setIsSharing(true);
    setShareError(null);
    let capturedUri: string | null = null;

    try {
      capturedUri = (await captureRef.current?.capture?.()) ?? null;
      if (!capturedUri) {
        throw new Error('Prediction result capture unavailable');
      }
    } catch {
      if (__DEV__) {
        console.warn(
          '[PredictionResultShareModal] prediction_result_capture_failed',
          {
            variant: presentation.variant,
            questionCount: presentation.questionCount,
          },
        );
      }
      await openTextFallback(
        message,
        presentation.variant,
        presentation.questionCount,
      );
      setIsSharing(false);
      return;
    }

    try {
      const shareResult = await Share.open({
        url: capturedUri,
        type: 'image/jpeg',
        filename: 'fanith-prediction-result.jpg',
        message,
        failOnCancel: false,
      });

      if (shareResult.success) {
        if (__DEV__) {
          console.debug(
            '[PredictionResultShareModal] prediction_result_shared',
            {
              format: 'story',
              variant: presentation.variant,
              questionCount: presentation.questionCount,
            },
          );
        }
        onClose();
      } else if (__DEV__) {
        console.debug(
          '[PredictionResultShareModal] prediction_result_share_cancelled',
          {
            stage: 'image',
            variant: presentation.variant,
          },
        );
      }
    } catch {
      if (__DEV__) {
        console.warn(
          '[PredictionResultShareModal] prediction_result_image_share_failed',
          {
            variant: presentation.variant,
          },
        );
      }
      await openTextFallback(
        message,
        presentation.variant,
        presentation.questionCount,
      );
    } finally {
      releaseCapture(capturedUri);
      setIsSharing(false);
    }
  }, [isPosterReady, isSharing, onClose, openTextFallback, predictionResult]);

  if (!predictionResult) {
    return null;
  }

  return (
    <Modal
      visible={visible}
      animationType="fade"
      presentationStyle="fullScreen"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 14),
          },
        ]}
        accessibilityViewIsModal
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Your result poster</Text>
            <Text style={styles.subtitle}>Built for Story & Status</Text>
          </View>
          <TouchableOpacity
            disabled={isSharing}
            onPress={handleClose}
            hitSlop={12}
            style={styles.closeButton}
            accessibilityRole="button"
            accessibilityLabel="Close result poster preview"
          >
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.previewStage}>
          <View style={[styles.previewGlow, { width: previewWidth }]} />
          <ViewShot
            key={`${predictionResult.setId}-${identity.label}-${
              visible ? 'open' : 'closed'
            }`}
            ref={captureRef}
            options={{
              fileName: 'fanith-prediction-result',
              format: 'jpg',
              quality: 0.94,
              result: 'tmpfile',
              width: CAPTURE_WIDTH,
              height: CAPTURE_HEIGHT,
            }}
            style={[styles.captureSurface, { width: previewWidth }]}
          >
            <PredictionResultPoster
              predictionResult={predictionResult}
              identity={identity}
              onAssetSettled={handleAssetSettled}
              onLayoutReady={() => setIsLayoutReady(true)}
            />
          </ViewShot>
        </View>

        <SafeAreaView edges={['bottom']} style={styles.actionsSafeArea}>
          <View style={styles.actions}>
            <View style={styles.readinessRow}>
              {!isPosterReady ? (
                <ActivityIndicator color="#F4C857" size="small" />
              ) : (
                <View style={styles.readyDot} />
              )}
              <Text style={styles.readinessText}>
                {isPosterReady
                  ? '1080 × 1920 poster ready'
                  : `Preparing poster · ${settledAssetCount}/${expectedAssetKeys.length} assets`}
              </Text>
            </View>
            <TouchableOpacity
              disabled={!isPosterReady || isSharing}
              onPress={handleShare}
              activeOpacity={0.86}
              style={[
                styles.shareButton,
                (!isPosterReady || isSharing) && styles.shareButtonDisabled,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Share prediction result poster"
              accessibilityState={{ disabled: !isPosterReady || isSharing }}
            >
              {isSharing ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.shareButtonText}>Share the flex</Text>
                  <Text style={styles.shareButtonArrow}>→</Text>
                </>
              )}
            </TouchableOpacity>
            {shareError ? (
              <Text style={styles.errorText} accessibilityLiveRegion="polite">
                {shareError}
              </Text>
            ) : null}
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

export default PredictionResultShareModal;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#05070B',
    paddingHorizontal: 16,
  },
  header: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  title: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 18,
    includeFontPadding: false,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.48)',
    fontFamily: fontFamily.mediumfont,
    fontSize: 10,
    letterSpacing: 0.5,
    marginTop: 3,
    includeFontPadding: false,
  },
  closeButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
    backgroundColor: 'rgba(255,255,255,0.06)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontFamily: fontFamily.lightfont,
    fontSize: 27,
    lineHeight: 29,
    includeFontPadding: false,
  },
  previewStage: {
    flex: 1,
    minHeight: 0,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  previewGlow: {
    position: 'absolute',
    aspectRatio: 9 / 16,
    borderRadius: 25,
    backgroundColor: '#8E1427',
    opacity: 0.18,
    transform: [{ scale: 1.025 }],
  },
  captureSurface: {
    aspectRatio: 9 / 16,
    borderRadius: 22,
    overflow: 'hidden',
    backgroundColor: '#07090E',
  },
  actions: {
    minHeight: 100,
    alignItems: 'center',
    justifyContent: 'flex-end',
  },
  actionsSafeArea: {
    paddingBottom: 16,
  },
  readinessRow: {
    flexDirection: 'row',
    alignItems: 'center',
    columnGap: 7,
    marginBottom: 9,
  },
  readyDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4FD18B',
  },
  readinessText: {
    color: 'rgba(255,255,255,0.54)',
    fontFamily: fontFamily.mediumfont,
    fontSize: 10,
    includeFontPadding: false,
  },
  shareButton: {
    width: '100%',
    maxWidth: 390,
    minHeight: 54,
    borderRadius: 17,
    backgroundColor: '#9E1D1D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    columnGap: 10,
    paddingHorizontal: 20,
  },
  shareButtonDisabled: {
    opacity: 0.46,
  },
  shareButtonText: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 16,
    includeFontPadding: false,
  },
  shareButtonArrow: {
    color: '#FFFFFF',
    fontFamily: fontFamily.boldfont,
    fontSize: 21,
    lineHeight: 22,
    includeFontPadding: false,
  },
  errorText: {
    color: '#FF8A8A',
    fontFamily: fontFamily.mediumfont,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 7,
    includeFontPadding: false,
  },
});
