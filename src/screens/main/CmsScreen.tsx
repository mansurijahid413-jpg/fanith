import { StyleSheet, Text, View } from 'react-native'
import React, { useMemo } from 'react'
import { TCmsScreenStackProps } from '@/interface/navigation.type'
import { useGetPrivacyPolicyQuery, useGetTermsAndConditionsQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import StackHeader from '@/components/headers/StackHeader';

const CmsScreen = ({ route }: TCmsScreenStackProps) => {
    const { themeColor, isDarkTheme } = useSelector((state: RootState) => state.ThemeManager);
    const styles = useMemo(() => createStyle(themeColor), [themeColor]);
    const { type } = route.params;
    const { data, isLoading } = useGetTermsAndConditionsQuery(undefined, {
        skip: type !== 'TERMS_AND_CONDITIONS',
    });
    const { data: privacyPolicyData, isLoading: privacyPolicyLoading } = useGetPrivacyPolicyQuery(
        undefined, {
        skip: type !== 'PRIVACY_POLICY',
    }
    );
    console.log("termsAndConditions", data);
    console.log("privacyPolicyData", privacyPolicyData);
    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title={type === 'TERMS_AND_CONDITIONS' ? 'Terms and Conditions' : 'Privacy Policy'} titleColor={themeColor.text} />
            <Text>CmsScreen</Text>
        </SafeAreaWrapper>
    )
}

export default CmsScreen

const createStyle = (themeColor: themeType) =>
    StyleSheet.create({
        mainContainer: {
            flex: 1,
            backgroundColor: themeColor.primary,
            rowGap: 10,
        },
    })