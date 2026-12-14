import {
  BellIcon,
  FollowIcon,
  PredictionIcon,
  PredictionPendingIcon,
  PredictionShareIcon,
  ResultIcon,
  SearchIcon,
} from '@/assets/svg/MainSvg';
import PredictionConfirmationModal from '@/components/predictions/PredictionConfirmationModal';
import PredictionChallengeLeaderboard from '@/components/predictions/PredictionChallengeLeaderboard';
import PredictionCountdown from '@/components/predictions/PredictionCountdown';
import PredictionMatchCarousel from '@/components/predictions/PredictionMatchCarousel';
import PredictionQuestionCard from '@/components/predictions/PredictionQuestionCard';
import PredictionResultCarousel from '@/components/predictions/PredictionResultCarousel';
import PredictionResultShareModal from '@/components/predictions/PredictionResultShareModal';
import PredictionShareSheet from '@/components/predictions/PredictionShareSheet';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import PredictionMatchSelector from '@/components/layout/liveMatchLayout/PredictionMatchSelector';
import { useToastMessage } from '@/hooks/useToastMessage';
import { TMainStack } from '@/interface/navigation.type';
import { themeType } from '@/interface/theme.type';
import {
  useGetMatchPredictionResultsQuery,
  useGetChallengeLeaderboardQuery,
  useGetChallengeMatchPredictionQuery,
  useGetPendingMatchPredictionsQuery,
  useGetUpcomingMatchPredictionsQuery,
  useCreateMatchPredictionChallengeMutation,
  useSubmitMatchPredictionMutation,
} from '@/service/rtkQuery/endpoints/matchPredictionEndpoints';
import type {
  ChallengeLeaderboardParticipant,
  MatchPredictionResultSet,
  PendingPredictionSet,
  PredictionDrafts,
  UpcomingPredictionSet,
} from '@/service/rtkQuery/types/matchPrediction.type';
import { RootState } from '@/store';
import {
  removeJoinedPredictionChallenge,
  setPendingPredictionChallenge,
  upsertJoinedPredictionChallenge,
} from '@/store/ConfigSlice';
import { fontFamily } from '@/utils/fontIcon.utils';
import {
  areAllPredictionQuestionsAnswered,
  createPredictionAnswers,
  findInitialPredictionSet,
  findSubmittedPredictionSet,
  getPredictionApiMessage,
  getPredictionApiStatus,
  getPredictionCountdown,
  getPredictionResultSharePresentation,
  getQuestionSelection,
  getResultExpiryCountdown,
  getSortedPredictionQuestions,
} from '@/utils/matchPrediction.utils';
import {
  getPredictionChallengeExpiry,
  updateStoredPredictionChallenges,
} from '@/utils/predictionChallenge.utils';
import { hp, ms } from '@/utils/responsive.utils';
import { useFocusEffect, usePreventRemove } from '@react-navigation/native';
import { StackScreenProps } from '@react-navigation/stack';
import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import Share from 'react-native-share';
import { useDispatch, useSelector } from 'react-redux';
import { fontSizes } from '@/utils/helper.utils';

type PredictionScreenProps = StackScreenProps<TMainStack, 'PredictionScreen'>;
type PredictionTab = 'predict' | 'results';
const CHALLENGE_LEADERBOARD_PAGE_SIZE = 100;

const PredictionScreen = ({ navigation, route }: PredictionScreenProps) => {
  const dispatch = useDispatch();
  const { themeColor, isDarkTheme } = useSelector(
    (state: RootState) => state.ThemeManager,
  );
  const { user } = useSelector((state: RootState) => state.AuthManager);
  const {
    joinedPredictionChallenges,
  } = useSelector((state: RootState) => state.ConfigManager);
  const styles = useMemo(() => createStyles(themeColor), [themeColor]);
  const { showError, showInfo, showSuccess } = useToastMessage();
  const challengeCode = route.params?.challengeCode;
  const isChallengeMode = Boolean(challengeCode);
  const submittedSetId = isChallengeMode ? undefined : route.params?.submittedSetId;
  const {
    data: upcomingResponse,
    isError,
    isFetching,
    isLoading,
    refetch,
  } = useGetUpcomingMatchPredictionsQuery(undefined, {
    skip: isChallengeMode,
  });
  const {
    data: challengeResponse,
    error: challengeError,
    isError: isChallengeError,
    isFetching: isChallengeFetching,
    isLoading: isChallengeLoading,
    refetch: refetchChallenge,
  } = useGetChallengeMatchPredictionQuery(challengeCode ?? '', {
    skip: !challengeCode,
  });
  const [activeTab, setActiveTab] = useState<PredictionTab>('predict');

  // console.log("upcomingResponse------------>", upcomingResponse);

  const {
    data: resultsResponse,
    isError: isResultsError,
    isFetching: isResultsFetching,
    isLoading: isResultsLoading,
    refetch: refetchResults,
  } = useGetMatchPredictionResultsQuery(undefined, {
    skip: activeTab !== 'results',
  });
  const {
    data: pendingResponse,
    isError: isPendingError,
    isFetching: isPendingFetching,
    isLoading: isPendingLoading,
    refetch: refetchPending,
  } = useGetPendingMatchPredictionsQuery(undefined, {
    skip: activeTab !== 'results' && !submittedSetId,
  });
  // console.log("pendingResponse---------d--->", pendingResponse);

  const [submitPrediction, { isLoading: isSubmitting }] =
    useSubmitMatchPredictionMutation();
  const [createChallenge, { isLoading: isCreatingChallenge }] =
    useCreateMatchPredictionChallengeMutation();
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [drafts, setDrafts] = useState<PredictionDrafts>({});
  const [lockedAnswerOverrides, setLockedAnswerOverrides] =
    useState<PredictionDrafts>({});
  const [submittedSetIds, setSubmittedSetIds] = useState<Record<string, true>>(
    {},
  );
  const [now, setNow] = useState(() => Date.now());
  const [confirmationVariant, setConfirmationVariant] = useState<
    'submit' | 'discard' | null
  >(null);
  const [selectedResultSetId, setSelectedResultSetId] = useState<string | null>(
    null,
  );
  const [leaderboardPage, setLeaderboardPage] = useState(1);
  const [loadedLeaderboardCode, setLoadedLeaderboardCode] = useState<string | null>(
    null,
  );
  const [leaderboardParticipants, setLeaderboardParticipants] = useState<
    ChallengeLeaderboardParticipant[]
  >([]);
  const [isResultSharePreviewVisible, setIsResultSharePreviewVisible] =
    useState(false);
  const [isPredictionShareVisible, setIsPredictionShareVisible] = useState(false);
  const [resultShareTarget, setResultShareTarget] =
    useState<MatchPredictionResultSet | null>(null);
  const blockedNavigationActionRef = useRef<unknown>(null);
  const expiredSetIdsRef = useRef(new Set<string>());
  const expiredResultSetIdsRef = useRef(new Set<string>());

  const predictionSets = useMemo<UpcomingPredictionSet[]>(
    () => {
      if (isChallengeMode) {
        return challengeResponse?.data ? [challengeResponse.data] : [];
      }
      const upcomingSets = upcomingResponse?.data ?? [];
      if (!submittedSetId) return upcomingSets;

      const submittedSet = findSubmittedPredictionSet(submittedSetId, upcomingSets, pendingResponse?.data ?? []);
      return submittedSet ? [submittedSet] : [];
    },
    [challengeResponse?.data, isChallengeMode, pendingResponse?.data, submittedSetId, upcomingResponse?.data],
  );
  const resultSets = useMemo<MatchPredictionResultSet[]>(
    () => resultsResponse?.data ?? [],
    [resultsResponse?.data],
  );
  const pendingPredictionSets = useMemo<PendingPredictionSet[]>(
    () => pendingResponse?.data ?? [],
    [pendingResponse?.data],
  );
  const resultShareIdentity = useMemo(() => {
    const username = user?.username?.trim().replace(/^@/, '');
    const displayName = user?.fullName?.trim() || user?.name?.trim();

    return {
      label: username ? `@${username}` : displayName || 'Fanith Fan',
      avatarUrl: user?.profilePhoto,
    };
  }, [user?.fullName, user?.name, user?.profilePhoto, user?.username]);
  const refreshUpcomingPredictions = useCallback(() => {
    refetch().catch(() => undefined);
  }, [refetch]);
  const refreshChallengePrediction = useCallback(() => {
    refetchChallenge().catch(() => undefined);
  }, [refetchChallenge]);
  const refreshSelectedPrediction = useCallback(() => {
    if (isChallengeMode) {
      refreshChallengePrediction();
      return;
    }
    refreshUpcomingPredictions();
    if (submittedSetId) refetchPending().catch(() => undefined);
  }, [isChallengeMode, refetchPending, refreshChallengePrediction, refreshUpcomingPredictions, submittedSetId]);
  const refreshPredictionResults = useCallback(() => {
    Promise.all([refetchResults(), refetchPending()]).catch(() => undefined);
  }, [refetchPending, refetchResults]);
  const initialSet = useMemo(
    () => findInitialPredictionSet(predictionSets, route.params?.matchId ?? ''),
    [predictionSets, route.params?.matchId],
  );
  const selectedSet = useMemo(
    () =>
      predictionSets.find(set => set.setId === selectedSetId) ?? initialSet,
    [initialSet, predictionSets, selectedSetId],
  );
  const selectedResult = useMemo(
    () =>
      resultSets.find(result => result.setId === selectedResultSetId) ??
      resultSets[0],
    [resultSets, selectedResultSetId],
  );
  const selectedPendingPredictionSet = useMemo(
    () =>
      pendingPredictionSets.find(set => set.setId === selectedSetId) ??
      pendingPredictionSets[0],
    [pendingPredictionSets, selectedSetId],
  );
  const selectedResultChallenge = selectedResult
    ? joinedPredictionChallenges[selectedResult.setId]
    : undefined;
  const selectedLeaderboardCode = selectedResultChallenge?.challengeCode;
  const {
    data: leaderboardResponse,
    isError: isLeaderboardError,
    isFetching: isLeaderboardFetching,
    isLoading: isLeaderboardLoading,
    refetch: refetchLeaderboard,
  } = useGetChallengeLeaderboardQuery(
    {
      challengeCode: selectedLeaderboardCode ?? '',
      page: leaderboardPage,
      limit: CHALLENGE_LEADERBOARD_PAGE_SIZE,
    },
    {
      skip: activeTab !== 'results' || !selectedLeaderboardCode,
    },
  );

  // console.log('[PredictionScreen] leaderboard_gate', {
  //   activeTab,
  //   selectedResultSetId: selectedResult?.setId,
  //   selectedLeaderboardCode,
  //   hasJoinedChallenge: Boolean(selectedResultChallenge),
  //   skip: activeTab !== 'results' || !selectedLeaderboardCode,
  //   isLeaderboardLoading,
  //   isLeaderboardFetching,
  //   isLeaderboardError,
  // });
  const selectedDraftAnswers = selectedSet ? drafts[selectedSet.setId] : undefined;
  const isApiSubmitted = Boolean(selectedSet?.hasSubmitted);
  const visibleSelectedAnswers = selectedSet
    ? lockedAnswerOverrides[selectedSet.setId] ??
    (isApiSubmitted ? undefined : selectedDraftAnswers)
    : undefined;
  const sortedQuestions = useMemo(
    () => getSortedPredictionQuestions(selectedSet?.questions ?? []),
    [selectedSet?.questions],
  );
  const countdown = getPredictionCountdown(selectedSet?.locksAt, now);
  const resultExpiryCountdown = getResultExpiryCountdown(
    selectedResult?.settledAt ?? '',
    now,
  );
  const allQuestionsAnswered = areAllPredictionQuestionsAnswered(
    sortedQuestions,
    selectedDraftAnswers,
  );
  const hasUnsavedDrafts = Object.values(drafts).some(draft =>
    Object.keys(draft).length > 0,
  );
  const isSubmitted = Boolean(
    isApiSubmitted ||
    (selectedSet && submittedSetIds[selectedSet.setId]),
  );
  const challengeCanSubmit = challengeResponse?.data?.canSubmit;
  const isReadOnly =
    isSubmitted ||
    countdown.isLocked ||
    (isChallengeMode && challengeCanSubmit === false);
  const canSubmit =
    Boolean(selectedSet) &&
    !isReadOnly &&
    allQuestionsAnswered &&
    !isSubmitting;
  let isPredictionLoading = isChallengeMode ? isChallengeLoading : isLoading;
  let isPredictionError = isChallengeMode ? isChallengeError : isError;
  let isPredictionFetching = isChallengeMode ? isChallengeFetching : isFetching;
  if (submittedSetId) {
    isPredictionLoading = !selectedSet && (isLoading || isPendingLoading);
    isPredictionError = !selectedSet && (isError || isPendingError);
    isPredictionFetching = isFetching || isPendingFetching;
  }

  useEffect(() => {
    if (!selectedSetId && initialSet) {
      setSelectedSetId(initialSet.setId);
    }
  }, [initialSet, selectedSetId]);

  useEffect(() => {
    if (
      selectedSetId &&
      !predictionSets.some(set => set.setId === selectedSetId)
    ) {
      setSelectedSetId(initialSet?.setId ?? null);
    }
  }, [initialSet?.setId, predictionSets, selectedSetId]);

  useEffect(() => {
    if (!selectedResultSetId && resultSets[0]) {
      setSelectedResultSetId(resultSets[0].setId);
      return;
    }

    if (
      selectedResultSetId &&
      !resultSets.some(result => result.setId === selectedResultSetId)
    ) {
      setSelectedResultSetId(resultSets[0]?.setId ?? null);
    }
  }, [resultSets, selectedResultSetId]);

  useEffect(() => {
    const submittedSetIdsFromApi = new Set(
      predictionSets
        .filter(predictionSet => predictionSet.hasSubmitted)
        .map(predictionSet => predictionSet.setId),
    );
    if (submittedSetIdsFromApi.size === 0) {
      return;
    }

    setDrafts(currentDrafts => {
      const hasSubmittedDraft = Object.keys(currentDrafts).some(setId =>
        submittedSetIdsFromApi.has(setId),
      );
      if (!hasSubmittedDraft) {
        return currentDrafts;
      }

      const nextDrafts = { ...currentDrafts };
      submittedSetIdsFromApi.forEach(setId => delete nextDrafts[setId]);
      return nextDrafts;
    });
  }, [predictionSets]);

  useEffect(() => {
    const activeTimeAnchor =
      activeTab === 'predict' ? selectedSet?.locksAt : selectedResult?.settledAt;
    if (!activeTimeAnchor) {
      return undefined;
    }

    setNow(Date.now());
    const intervalId = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(intervalId);
  }, [activeTab, selectedResult?.settledAt, selectedSet?.locksAt]);

  useEffect(() => {
    if (__DEV__ && !isChallengeMode && !isLoading && upcomingResponse) {
      console.debug('[PredictionScreen] upcoming_predictions_loaded', {
        count: predictionSets.length,
      });
    }
  }, [isChallengeMode, isLoading, predictionSets.length, upcomingResponse]);

  useEffect(() => {
    if (
      !selectedSet ||
      isSubmitted ||
      !countdown.isLocked ||
      expiredSetIdsRef.current.has(selectedSet.setId)
    ) {
      return;
    }

    expiredSetIdsRef.current.add(selectedSet.setId);
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_countdown_expired');
    }
    showInfo('Predictions have closed. Refreshing available matches.');
    refreshSelectedPrediction();
  }, [
    countdown.isLocked,
    isSubmitted,
    refreshSelectedPrediction,
    selectedSet,
    showInfo,
  ]);

  useEffect(() => {
    if (
      activeTab !== 'results' ||
      !selectedResult ||
      !resultExpiryCountdown.isLocked ||
      expiredResultSetIdsRef.current.has(selectedResult.setId)
    ) {
      return;
    }

    expiredResultSetIdsRef.current.add(selectedResult.setId);
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_result_expired');
    }
    refreshPredictionResults();
  }, [
    activeTab,
    refreshPredictionResults,
    resultExpiryCountdown.isLocked,
    selectedResult,
  ]);

  useEffect(() => {
    if (
      __DEV__ &&
      activeTab === 'results' &&
      !isResultsLoading &&
      !isPendingLoading &&
      resultsResponse &&
      pendingResponse
    ) {
      console.debug('[PredictionScreen] prediction_results_loaded', {
        pendingCount: pendingPredictionSets.length,
        settledCount: resultSets.length,
      });
    }
  }, [
    activeTab,
    isPendingLoading,
    isResultsLoading,
    pendingPredictionSets.length,
    pendingResponse,
    resultSets.length,
    resultsResponse,
  ]);

  useEffect(() => {
    if (!selectedLeaderboardCode) {
      setLoadedLeaderboardCode(null);
      setLeaderboardPage(1);
      setLeaderboardParticipants([]);
      return;
    }

    if (selectedLeaderboardCode !== loadedLeaderboardCode) {
      setLoadedLeaderboardCode(selectedLeaderboardCode);
      setLeaderboardPage(1);
      setLeaderboardParticipants([]);
    }
  }, [loadedLeaderboardCode, selectedLeaderboardCode]);

  useEffect(() => {
    const leaderboard = leaderboardResponse?.data;
    if (!leaderboard || leaderboard.challengeCode !== selectedLeaderboardCode) {
      return;
    }

    setLeaderboardParticipants(current => {
      const next = leaderboardPage === 1 ? [] : current;
      const participantByUserId = new Map(
        next.map(participant => [participant.userId, participant]),
      );
      leaderboard.leaderboard.forEach(participant => {
        participantByUserId.set(participant.userId, participant);
      });
      return Array.from(participantByUserId.values()).sort(
        (first, second) => first.rank - second.rank,
      );
    });
  }, [leaderboardPage, leaderboardResponse?.data, selectedLeaderboardCode]);

  useFocusEffect(
    useCallback(() => {
      setNow(Date.now());
      if (activeTab === 'results') {
        refreshPredictionResults();
      } else {
        refreshSelectedPrediction();
      }
    }, [activeTab, refreshPredictionResults, refreshSelectedPrediction]),
  );

  useEffect(() => {
    if (
      !selectedResultChallenge ||
      !selectedResult ||
      !resultExpiryCountdown.isLocked
    ) {
      return;
    }

    dispatch(removeJoinedPredictionChallenge(selectedResult.setId));
    updateStoredPredictionChallenges(current => {
      const remainingJoinedChallenges = { ...current.joinedPredictionChallenges };
      delete remainingJoinedChallenges[selectedResult.setId];
      return { ...current, joinedPredictionChallenges: remainingJoinedChallenges };
    }).catch(() => undefined);
  }, [dispatch, resultExpiryCountdown.isLocked, selectedResult, selectedResultChallenge]);

  useEffect(() => {
    if (
      !selectedResult ||
      !selectedResultChallenge ||
      resultExpiryCountdown.isLocked
    ) {
      return;
    }

    const resultExpiresAt = getPredictionChallengeExpiry(selectedResult.settledAt);
    if (!resultExpiresAt || resultExpiresAt === selectedResultChallenge.resultExpiresAt) {
      return;
    }

    const updatedChallenge = { ...selectedResultChallenge, resultExpiresAt };
    dispatch(upsertJoinedPredictionChallenge(updatedChallenge));
    updateStoredPredictionChallenges(current => ({
      ...current,
      joinedPredictionChallenges: {
        ...current.joinedPredictionChallenges,
        [selectedResult.setId]: updatedChallenge,
      },
    })).catch(() => undefined);
  }, [
    dispatch,
    resultExpiryCountdown.isLocked,
    selectedResult,
    selectedResultChallenge,
  ]);

  usePreventRemove(hasUnsavedDrafts, event => {
    blockedNavigationActionRef.current = event.data.action;
    setConfirmationVariant('discard');
  });

  const clearDraftsForSubmittedSet = useCallback((setId: string) => {
    setDrafts(currentDrafts => {
      if (!currentDrafts[setId]) {
        return currentDrafts;
      }
      const nextDrafts = { ...currentDrafts };
      delete nextDrafts[setId];
      return nextDrafts;
    });
  }, []);

  const persistJoinedChallenge = useCallback(
    async (setId: string, code: string, clearPending: boolean = false) => {
      const joinedChallenge = {
        setId,
        challengeCode: code,
        joinedAt: new Date().toISOString(),
      };
      dispatch(upsertJoinedPredictionChallenge(joinedChallenge));
      if (clearPending) {
        dispatch(setPendingPredictionChallenge(null));
      }
      await updateStoredPredictionChallenges(current => ({
        pendingPredictionChallenge: clearPending
          ? null
          : current.pendingPredictionChallenge,
        joinedPredictionChallenges: {
          ...current.joinedPredictionChallenges,
          [setId]: joinedChallenge,
        },
      }));
    },
    [dispatch],
  );

  const handleSelectSet = useCallback((setId: string) => {
    setSelectedSetId(setId);
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_match_selected');
    }
  }, []);

  const handleSelectResultSet = useCallback((setId: string) => {
    setSelectedResultSetId(setId);
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_result_selected');
    }
  }, []);

  const handleMakeFirstPrediction = useCallback(() => {
    setActiveTab('predict');
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_empty_results_cta_pressed');
    }
  }, []);

  const handleViewMyPredictions = useCallback(() => {
    if (selectedPendingPredictionSet) {
      setSelectedSetId(selectedPendingPredictionSet.setId);
      if (submittedSetId) {
        navigation.setParams({
          matchId: selectedPendingPredictionSet.roomId,
          submittedSetId: selectedPendingPredictionSet.setId,
        });
      }
    }
    setActiveTab('predict');
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_pending_results_cta_pressed', {
        pendingCount: pendingPredictionSets.length,
      });
    }
  }, [navigation, pendingPredictionSets.length, selectedPendingPredictionSet, submittedSetId]);

  const handleShareResult = useCallback((predictionResult: MatchPredictionResultSet) => {
    setResultShareTarget(predictionResult);
    setIsResultSharePreviewVisible(true);
    if (__DEV__) {
      const presentation = getPredictionResultSharePresentation(predictionResult);
      console.debug(
        '[PredictionScreen] prediction_result_share_preview_opened',
        {
          variant: presentation.variant,
          questionCount: presentation.questionCount,
        },
      );
    }
  }, []);

  const handleSelectOption = useCallback(
    (questionId: string, optionKey: string) => {
      if (!selectedSet || isReadOnly) {
        return;
      }

      setDrafts(currentDrafts => ({
        ...currentDrafts,
        [selectedSet.setId]: {
          ...currentDrafts[selectedSet.setId],
          [questionId]: optionKey,
        },
      }));
      if (__DEV__) {
        console.debug('[PredictionScreen] prediction_option_selected', {
          answeredCount: Object.keys(selectedDraftAnswers ?? {}).length + 1,
        });
      }
    },
    [isReadOnly, selectedDraftAnswers, selectedSet],
  );

  const handleCancelPrediction = useCallback(() => {
    if (hasUnsavedDrafts) {
      setConfirmationVariant('discard');
      return;
    }

    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    navigation.navigate('DrawerStack' as never);
  }, [hasUnsavedDrafts, navigation]);

  const handleConfirmDiscard = useCallback(() => {
    const blockedAction = blockedNavigationActionRef.current;
    blockedNavigationActionRef.current = null;
    setDrafts({});
    setConfirmationVariant(null);

    if (blockedAction) {
      setTimeout(() => navigation.dispatch(blockedAction as never), 0);
    }
  }, [navigation]);

  const handleSubmit = useCallback(async () => {
    if (!selectedSet || !canSubmit) {
      return;
    }

    const answers = createPredictionAnswers(sortedQuestions, selectedDraftAnswers);
    if (answers.length !== sortedQuestions.length) {
      showError('Please answer every question before locking your prediction.');
      return;
    }

    try {
      await submitPrediction({
        setId: selectedSet.setId,
        answers,
        ...(challengeCode ? { challengeCode } : {}),
      }).unwrap();
      setConfirmationVariant(null);
      setSubmittedSetIds(current => ({ ...current, [selectedSet.setId]: true }));
      setLockedAnswerOverrides(current => ({
        ...current,
        [selectedSet.setId]: answers.reduce<Record<string, string>>(
          (answerMap, answer) => ({
            ...answerMap,
            [answer.questionId]: answer.selectedOptionKey,
          }),
          {},
        ),
      }));
      clearDraftsForSubmittedSet(selectedSet.setId);
      if (challengeCode) {
        try {
          await persistJoinedChallenge(selectedSet.setId, challengeCode, true);
        } catch {
          if (__DEV__) {
            console.warn('[PredictionScreen] prediction_challenge_storage_failed');
          }
        }
      }
      showSuccess(
        challengeCode ? 'Prediction locked. Challenge joined.' : 'Prediction locked.',
      );
      if (!challengeCode) {
        setIsPredictionShareVisible(true);
      }
      if (__DEV__) {
        console.debug('[PredictionScreen] prediction_submitted', {
          questionCount: answers.length,
        });
      }
    } catch (error) {
      setConfirmationVariant(null);
      const status = getPredictionApiStatus(error);

      if (status === 409) {
        setSubmittedSetIds(current => ({ ...current, [selectedSet.setId]: true }));
        clearDraftsForSubmittedSet(selectedSet.setId);
        showInfo('This prediction is already locked. Refreshing it now.');
        refreshSelectedPrediction();
      } else if (status === 403) {
        showInfo('Predictions are closed for this match. Refreshing available matches.');
        refreshSelectedPrediction();
      } else if (status === 404) {
        showInfo(
          isChallengeMode
            ? 'This challenge is unavailable.'
            : 'This prediction is no longer available. Refreshing matches.',
        );
        refreshSelectedPrediction();
      } else {
        showError(getPredictionApiMessage(error));
      }

      if (__DEV__) {
        console.warn('[PredictionScreen] prediction_submit_failed', { status });
      }
    }
  }, [
    canSubmit,
    challengeCode,
    clearDraftsForSubmittedSet,
    isChallengeMode,
    persistJoinedChallenge,
    refreshSelectedPrediction,
    selectedDraftAnswers,
    selectedSet,
    showError,
    showInfo,
    showSuccess,
    sortedQuestions,
    submitPrediction,
  ]);

  const handleOpenPredictionShare = useCallback(() => {
    if (!selectedSet || !isSubmitted || isChallengeMode) {
      return;
    }

    setIsPredictionShareVisible(true);
    if (__DEV__) {
      console.debug('[PredictionScreen] prediction_share_preview_opened', {
        questionCount: selectedSet.questions.length,
      });
    }
  }, [isChallengeMode, isSubmitted, selectedSet]);

  const handleShareChallenge = useCallback(async () => {
    if (!selectedSet || !isSubmitted || isCreatingChallenge) {
      return;
    }

    try {
      const response = await createChallenge(selectedSet.setId).unwrap();
      console.log("response-------->", response);
      await persistJoinedChallenge(
        response.data.setId,
        response.data.challengeCode,
      );
      await Share.open({
        message: response.data.shareUrl,
        failOnCancel: false,
      });
      setIsPredictionShareVisible(false);
      if (__DEV__) {
        console.debug('[PredictionScreen] prediction_challenge_shared');
      }
    } catch (error) {
      const status = getPredictionApiStatus(error);
      if (status === 403) {
        showInfo('Share & Challenge is available after your prediction is locked.');
      } else {
        showError(getPredictionApiMessage(error, 'Unable to share this challenge.'));
      }
      if (__DEV__) {
        console.warn('[PredictionScreen] prediction_challenge_share_failed', { status });
      }
    }
  }, [
    createChallenge,
    isCreatingChallenge,
    isSubmitted,
    persistJoinedChallenge,
    selectedSet,
    showError,
    showInfo,
  ]);

  const handleRefresh = useCallback(() => {
    setNow(Date.now());
    if (activeTab === 'results') {
      refreshPredictionResults();
    } else {
      refreshSelectedPrediction();
    }
  }, [activeTab, refreshPredictionResults, refreshSelectedPrediction]);
  const isRefreshing =
    activeTab === 'results'
      ? (isResultsFetching || isPendingFetching) &&
      !isResultsLoading &&
      !isPendingLoading
      : isPredictionFetching && !isPredictionLoading;

  const renderPredictBody = () => {
    if (isPredictionLoading) {
      return (
        <ActivityIndicator
          style={styles.loader}
          color={themeColor.secondery}
          size="large"
        />
      );
    }

    if (isPredictionError) {
      const isUnavailableChallenge =
        isChallengeMode && getPredictionApiStatus(challengeError) === 404;
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>
            {isUnavailableChallenge
              ? 'Challenge unavailable'
              : 'Unable to load predictions'}
          </Text>
          <Text style={styles.emptyCopy}>Check your connection and try again.</Text>
          <TouchableOpacity
            onPress={
              isUnavailableChallenge
                ? () => navigation.navigate('TabStack' as never)
                : handleRefresh
            }
            style={styles.retryButton}
          >
            <Text style={styles.retryButtonText}>
              {isUnavailableChallenge ? 'Back to Home' : 'Retry'}
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (predictionSets.length === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>
            {submittedSetId ? 'Prediction unavailable' : 'No predictions are open'}
          </Text>
          <Text style={styles.emptyCopy}>
            {submittedSetId ? 'Check the Results tab for this match.' : 'Check back when the next match is available.'}
          </Text>
        </View>
      );
    }

    if (!selectedSet) {
      return null;
    }

    return (
      <>
        <PredictionMatchCarousel
          predictionSets={predictionSets}
          selectedSetId={selectedSet.setId}
          onSelectSet={handleSelectSet}
          themeColor={themeColor}
        />
        <View style={styles.sectionGap}>
          <PredictionCountdown countdown={countdown} themeColor={themeColor} />
        </View>
        <Text style={styles.sectionTitle}>{submittedSetId ? 'Your picks' : 'Predict all the questions'}</Text>
        <View style={styles.questions}>
          {sortedQuestions.map(question => (
            <PredictionQuestionCard
              key={question.id}
              question={question}
              match={selectedSet}
              selectedOptionKey={getQuestionSelection(question, visibleSelectedAnswers)}
              disabled={isReadOnly || isSubmitting}
              onSelectOption={handleSelectOption}
              themeColor={themeColor}
            />
          ))}
        </View>
        {isSubmitted ? (
          <View style={styles.lockedState}>
            <Text style={styles.lockedText}>Your prediction is locked.</Text>
            <TouchableOpacity
              disabled={isCreatingChallenge || isChallengeMode}
              onPress={handleOpenPredictionShare}
              style={styles.shareAgainButton}
              accessibilityRole="button"
            >
              {isCreatingChallenge ? (
                <ActivityIndicator color={themeColor.text} />
              ) : (
                <Text style={styles.shareAgainText}>
                  {isChallengeMode ? 'Challenge joined' : 'Share & Challenge'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        ) : null}
        <View style={styles.actions}>
          <TouchableOpacity
            disabled={isSubmitting}
            onPress={handleCancelPrediction}
            style={[styles.actionButton, styles.cancelButton]}
            accessibilityRole="button"
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={!canSubmit}
            onPress={() => setConfirmationVariant('submit')}
            style={[
              styles.actionButton,
              styles.lockButton,
              !canSubmit && styles.disabledLockButton,
            ]}
            accessibilityRole="button"
            accessibilityState={{ disabled: !canSubmit }}
          >
            {isSubmitting ? (
              <ActivityIndicator color={themeColor.white} />
            ) : (
              <Text style={styles.lockButtonText}>
                {isSubmitted
                  ? 'Prediction Locked'
                  : isChallengeMode && challengeCanSubmit === false
                    ? 'Prediction Closed'
                    : 'Lock Prediction'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
        <Text style={styles.lockHint}>
          Once locked you cannot change your predictions.
        </Text>
      </>
    );
  };

  const renderResultsBody = () => {
    if (isResultsLoading || isPendingLoading) {
      return (
        <ActivityIndicator
          style={styles.loader}
          color={themeColor.secondery}
          size="large"
        />
      );
    }

    if (isResultsError || (resultSets.length === 0 && isPendingError)) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>Unable to load results</Text>
          <Text style={styles.emptyCopy}>Check your connection and try again.</Text>
          <TouchableOpacity onPress={handleRefresh} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (resultSets.length === 0) {
      if (pendingPredictionSets.length > 0) {
        return (
          <View style={styles.pendingResultsState}>
            <PredictionPendingIcon
              width={92}
              height={92}
              fill={themeColor.extraLightText}
              accessibilityLabel="Prediction results pending"
            />
            <Text style={styles.pendingResultsTitle}>
              Your predictions are in!
            </Text>
            <Text style={styles.pendingResultsCopy}>
              Results will be available once the match ends.
            </Text>
            <Text style={styles.pendingMatchesTitle}>
              Check for upcoming matches
            </Text>
            <View style={styles.pendingMatchesCarousel}>
              <PredictionMatchCarousel
                predictionSets={pendingPredictionSets}
                selectedSetId={selectedPendingPredictionSet?.setId ?? null}
                onSelectSet={handleSelectSet}
                themeColor={themeColor}
                statusOverlayLabel={'Results Available After\nMatch Ends'}
              />
            </View>
            <View style={styles.pendingNotificationCard}>
              <BellIcon width={34} height={34} fill={themeColor.text} />
              <Text style={styles.pendingNotificationCopy}>
                We’ll notify you when results are out.{"\n"}You can also check
                back later here.
              </Text>
            </View>
            <TouchableOpacity
              onPress={handleViewMyPredictions}
              style={styles.viewPredictionsButton}
              accessibilityRole="button"
              accessibilityLabel="View my predictions"
            >
              <Text style={styles.viewPredictionsButtonText}>
                View My Predictions
              </Text>
            </TouchableOpacity>
          </View>
        );
      }

      return (
        <View style={styles.resultsEmptyState}>
          <PredictionIcon
            width={156}
            height={156}
            opacity={0.58}
            accessibilityLabel="Prediction target"
          />
          <Text style={styles.resultsEmptyTitle}>
            Ready to make your first prediction?
          </Text>
          <Text style={styles.resultsEmptyCopy}>
            Your prediction results will appear here after the match ends.
          </Text>
          <View style={styles.resultsStepsCard}>
            <View style={styles.resultsStep}>
              <View style={styles.resultsStepIcon}>
                <SearchIcon width={28} height={28} fill={themeColor.text} />
              </View>
              <Text style={styles.resultsStepLabel}>1. Pick a match</Text>
            </View>
            <Text style={styles.resultsStepArrow}>→</Text>
            <View style={styles.resultsStep}>
              <View style={styles.resultsStepIcon}>
                <Text style={styles.resultsFpLabel}>FP</Text>
              </View>
              <Text style={styles.resultsStepLabel}>2. Predict & Earn FP</Text>
            </View>
            <Text style={styles.resultsStepArrow}>→</Text>
            <View style={styles.resultsStep}>
              <View style={styles.resultsStepIcon}>
                <PredictionShareIcon
                  width={30}
                  height={30}
                  fill={themeColor.text}
                />
              </View>
              <Text style={styles.resultsStepLabel}>3. Share & challenge</Text>
            </View>
            <Text style={styles.resultsStepArrow}>→</Text>
            <View style={styles.resultsStep}>
              <View style={styles.resultsStepIcon}>
                <FollowIcon width={30} height={26} fill={themeColor.text} />
              </View>
              <Text style={styles.resultsStepLabel}>4. See how you score</Text>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleMakeFirstPrediction}
            style={styles.firstPredictionButton}
            accessibilityRole="button"
            accessibilityLabel="Make your first prediction"
          >
            <Text style={styles.firstPredictionButtonText}>
              Make Your First Prediction
            </Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (!selectedResult) {
      return null;
    }

    const totalParticipants = leaderboardResponse?.data?.total ?? 0;
    const hasMoreParticipants = totalParticipants > leaderboardParticipants.length;

    return (
      <>
        <PredictionResultCarousel
          predictionResults={resultSets}
          selectedSetId={selectedResult.setId}
          now={now}
          onSelectResult={handleSelectResultSet}
          onShare={handleShareResult}
          themeColor={themeColor}
        />
        {selectedLeaderboardCode ? (
          <PredictionChallengeLeaderboard
            participants={leaderboardParticipants}
            total={totalParticipants}
            isLoading={isLeaderboardLoading && leaderboardParticipants.length === 0}
            isRefreshing={isLeaderboardFetching}
            isError={isLeaderboardError}
            hasMore={hasMoreParticipants}
            onRetry={() => refetchLeaderboard().catch(() => undefined)}
            onLoadMore={() => setLeaderboardPage(current => current + 1)}
            themeColor={themeColor}
          />
        ) : null}
      </>
    );
  };

  return (
    <SafeAreaWrapper
      useSafeArea
      StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
      style={styles.container}
      statusBarColor={themeColor.primary}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={themeColor.secondery}
            colors={[themeColor.secondery]}
          />
        }
      >
        <View style={styles.tabsRow} accessibilityRole="tablist">
          <TouchableOpacity
            onPress={() => setActiveTab('predict')}
            style={[styles.tab, activeTab === 'predict' && styles.activeTab]}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'predict' }}
          >
            <PredictionIcon width={22} height={22} style={styles.predictIcon} />
            <Text
              style={[styles.tabText, activeTab === 'predict' && styles.activeTabText]}
            >
              Predict
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab('results')}
            style={[styles.tab, activeTab === 'results' && styles.activeTab]}
            accessibilityRole="tab"
            accessibilityState={{ selected: activeTab === 'results' }}
          >
            <ResultIcon width={22} height={22} style={styles.predictIcon} />
            <Text
              style={[styles.tabText, activeTab === 'results' && styles.activeTabText]}
            >
              Results
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'predict' && !isChallengeMode ? (
          <PredictionMatchSelector />
        ) : null}
        <View style={styles.body}>
          {activeTab === 'predict' ? renderPredictBody() : renderResultsBody()}
        </View>
      </ScrollView>

      <PredictionConfirmationModal
        visible={confirmationVariant === 'submit'}
        variant="submit"
        isConfirming={isSubmitting}
        onCancel={() => setConfirmationVariant(null)}
        onConfirm={handleSubmit}
        themeColor={themeColor}
      />
      <PredictionConfirmationModal
        visible={confirmationVariant === 'discard'}
        variant="discard"
        onCancel={() => {
          blockedNavigationActionRef.current = null;
          setConfirmationVariant(null);
        }}
        onConfirm={handleConfirmDiscard}
        themeColor={themeColor}
      />
      <PredictionResultShareModal
        visible={isResultSharePreviewVisible}
        predictionResult={resultShareTarget ?? selectedResult}
        identity={resultShareIdentity}
        onClose={() => {
          setIsResultSharePreviewVisible(false);
          setResultShareTarget(null);
        }}
      />
      <PredictionShareSheet
        visible={isPredictionShareVisible}
        predictionSet={selectedSet ?? null}
        draftAnswers={visibleSelectedAnswers}
        onClose={() => setIsPredictionShareVisible(false)}
        onShare={handleShareChallenge}
        isSharing={isCreatingChallenge}
        themeColor={themeColor}
      />
    </SafeAreaWrapper>
  );
};

export default PredictionScreen;

const createStyles = (theme: themeType) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.primary,
    },
    content: {
      width: '100%',
      maxWidth: 420,
      alignSelf: 'center',
      paddingHorizontal: 24,
      paddingTop: 28,
      paddingBottom: 36,
      flexGrow: 1,
    },
    tabsRow: {
      flexDirection: 'row',
      columnGap: 12,
    },
    tab: {
      flex: 1,
      height: hp(4.8),
      borderRadius: 30,
      backgroundColor: theme.primaryLight,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 8,
      paddingHorizontal: 10,
    },
    activeTab: {
      backgroundColor: theme.secondery,
    },
    predictIcon: {
      marginTop: 1,
    },
    tabText: {
      color: theme.extraLightText,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
    activeTabText: {
      color: theme.white,
    },
    body: {
      marginTop: 20,
    },
    loader: {
      marginTop: 56,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 56,
      paddingHorizontal: 20,
    },
    emptyTitle: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 18,
      textAlign: 'center',
      includeFontPadding: false,
    },
    emptyCopy: {
      color: theme.lightText,
      fontFamily: fontFamily.normalfont,
      fontSize: 13,
      textAlign: 'center',
      lineHeight: 20,
      marginTop: 8,
      includeFontPadding: false,
    },
    retryButton: {
      minHeight: 42,
      minWidth: 112,
      borderRadius: 10,
      backgroundColor: theme.secondery,
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: 20,
    },
    retryButtonText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 14,
      includeFontPadding: false,
    },
    resultsEmptyState: {
      alignItems: 'center',
      paddingTop: 60,
      paddingBottom: 24,
    },
    resultsEmptyTitle: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(fontSizes.FONT22),
      lineHeight: ms(32),
      textAlign: 'center',
      maxWidth: 330,
      marginTop: 24,
      includeFontPadding: false,
    },
    resultsEmptyCopy: {
      color: theme.extraLightText,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(fontSizes.FONT14),
      fontStyle: 'italic',
      lineHeight: ms(23),
      textAlign: 'center',
      maxWidth: 320,
      marginTop: 22,
      includeFontPadding: false,
    },
    resultsStepsCard: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'flex-start',
      borderWidth: 1,
      borderColor: theme.extraLightText,
      borderRadius: 18,
      paddingHorizontal: 10,
      paddingVertical: 24,
      marginTop: 28,
    },
    resultsStep: {
      flex: 1,
      alignItems: 'center',
    },
    resultsStepIcon: {
      width: 54,
      height: 54,
      borderRadius: 27,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.primaryLight,
    },
    resultsFpLabel: {
      color: theme.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(fontSizes.FONT14),
      includeFontPadding: false,
    },
    resultsStepLabel: {
      color: theme.text,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(fontSizes.FONT10),
      lineHeight: ms(16),
      textAlign: 'center',
      marginTop: 12,
      includeFontPadding: false,
    },
    resultsStepArrow: {
      color: theme.extraLightText,
      fontFamily: fontFamily.lightfont,
      fontSize: ms(fontSizes.FONT20),
      lineHeight: 54,
      marginHorizontal: 2,
      includeFontPadding: false,
    },
    firstPredictionButton: {
      width: '100%',
      minHeight: 54,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.secondery,
      marginTop: 26,
      paddingHorizontal: 16,
    },
    firstPredictionButtonText: {
      color: theme.white,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(fontSizes.FONT18),
      includeFontPadding: false,
    },
    pendingResultsState: {
      alignItems: 'center',
      paddingTop: 5,
      paddingBottom: 24,
    },
    pendingResultsTitle: {
      color: theme.text,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(fontSizes.FONT18),
      lineHeight: ms(32),
      textAlign: 'center',
      marginTop: 24,
      includeFontPadding: false,
    },
    pendingResultsCopy: {
      color: theme.extraLightText,
      fontFamily: fontFamily.mediumfont,
      fontSize: ms(fontSizes.FONT14),
      fontStyle: 'italic',
      lineHeight: ms(23),
      textAlign: 'center',
      maxWidth: 320,
      marginTop: 22,
      includeFontPadding: false,
    },
    pendingMatchesTitle: {
      width: '100%',
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: ms(fontSizes.FONT14),
      marginTop: 36,
      includeFontPadding: false,
    },
    pendingMatchesCarousel: {
      width: '100%',
      marginTop: 8,
    },
    pendingNotificationCard: {
      width: '100%',
      minHeight: 70,
      flexDirection: 'row',
      alignItems: 'center',
      columnGap: 16,
      borderWidth: 1,
      borderColor: theme.extraLightText,
      borderRadius: 18,
      paddingHorizontal: 18,
      paddingVertical: 12,
      marginTop: 28,
    },
    pendingNotificationCopy: {
      flex: 1,
      color: theme.extraLightText,
      fontFamily: fontFamily.semifont,
      fontSize: ms(fontSizes.FONT12),
      lineHeight: ms(25),
      includeFontPadding: false,
    },
    viewPredictionsButton: {
      width: '100%',
      minHeight: 54,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: theme.secondery,
      marginTop: 24,
      paddingHorizontal: 16,
    },
    viewPredictionsButtonText: {
      color: theme.white,
      fontFamily: fontFamily.boldfont,
      fontSize: ms(fontSizes.FONT18),
      includeFontPadding: false,
    },
    sectionGap: {
      marginTop: 20,
    },
    sectionTitle: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: fontSizes.FONT12,
      marginTop: 30,
      marginBottom: 4,
      includeFontPadding: false,
    },
    questions: {
      rowGap: 12,
    },
    lockedState: {
      alignItems: 'center',
      rowGap: 12,
      marginTop: 20,
      padding: 16,
      borderRadius: 14,
      backgroundColor: theme.primaryLight,
      borderWidth: 1,
      borderColor: theme.lightBlack
    },
    lockedText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 15,
      includeFontPadding: false,
    },
    shareAgainButton: {
      minHeight: 38,
      paddingHorizontal: 16,
      borderRadius: 10,
      borderWidth: 1,
      borderColor: theme.secondery,
      alignItems: 'center',
      justifyContent: 'center',
    },
    shareAgainText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 13,
      includeFontPadding: false,
    },
    actions: {
      flexDirection: 'row',
      columnGap: 12,
      marginTop: 24,
    },
    actionButton: {
      flex: 1,
      minHeight: 52,
      borderRadius: 14,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 10,
    },
    cancelButton: {
      borderWidth: 1,
      borderColor: theme.borderColor,
    },
    lockButton: {
      backgroundColor: theme.secondery,
    },
    disabledLockButton: {
      opacity: 0.45,
    },
    cancelButtonText: {
      color: theme.text,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      includeFontPadding: false,
    },
    lockButtonText: {
      color: theme.white,
      fontFamily: fontFamily.semifont,
      fontSize: 16,
      includeFontPadding: false,
    },
    lockHint: {
      color: theme.lightText,
      fontFamily: fontFamily.mediumfont,
      fontSize: 12,
      textAlign: 'center',
      marginTop: 14,
      includeFontPadding: false,
    },
  });
