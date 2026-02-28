import { ScrollView, StyleSheet, Text, View } from 'react-native'
import React, { useMemo } from 'react'
import { TCmsScreenStackProps } from '@/interface/navigation.type'
import { useGetPrivacyPolicyQuery, useGetTermsAndConditionsQuery } from '@/service/rtkQuery/endpoints/commonENdpoints';
import { themeType } from '@/interface/theme.type';
import SafeAreaWrapper from '@/components/hoc/SafeAreaWrapper';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';
import StackHeader from '@/components/headers/StackHeader';
import { fontSizes, width } from '@/utils/helper.utils';
import RenderHtml from 'react-native-render-html';
import { fontFamily } from '@/utils/fontIcon.utils';
import { s, vs, ms, mvs } from '@/utils/responsive.utils';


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
    const finalData = useMemo(() => {
        if (type === 'TERMS_AND_CONDITIONS') {
            return data?.data?.contentHtml ?? '';
        }

        if (type === 'PRIVACY_POLICY') {
            return privacyPolicyData?.data?.contentHtml ?? '';
        }

        return '';
    }, [type, data, privacyPolicyData]);
    console.log("finalData------>", finalData);


    return (
        <SafeAreaWrapper
            useSafeArea
            StatusBarStyle={isDarkTheme ? 'light-content' : 'dark-content'}
            style={styles.mainContainer}
            statusBarColor={themeColor.primary}
        >
            <StackHeader title={type === 'TERMS_AND_CONDITIONS' ? 'Terms and Conditions' : 'Privacy Policy'} titleColor={themeColor.text} />
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <RenderHtml
                    contentWidth={width}
                    source={{ html: finalData || '' }}
                    tagsStyles={{
                        p: {
                            fontFamily: fontFamily.normalfont,
                            color: themeColor.text,
                            fontSize: fontSizes.FONT14,
                            marginBottom: vs(8),
                            lineHeight: ms(20),
                        },
                        h1: {
                            fontFamily: fontFamily.semifont,
                            fontSize: fontSizes.FONT24,
                            color: themeColor.text,
                            marginBottom: vs(12),
                        },
                        h2: {
                            fontSize: fontSizes.FONT22,
                            fontFamily: fontFamily.semifont,
                            color: themeColor.text,
                            marginBottom: vs(12),
                        },
                        h3: {
                            fontSize: fontSizes.FONT20,
                            fontFamily: fontFamily.semifont,
                            color: themeColor.text,
                            marginBottom: vs(12),
                        },
                        h4: {
                            fontSize: fontSizes.FONT18,
                            fontFamily: fontFamily.semifont,
                            color: themeColor.text,
                            marginBottom: vs(10),
                        },
                        h5: {
                            fontSize: fontSizes.FONT16,
                            fontFamily: fontFamily.semifont,
                            color: themeColor.text,
                            marginBottom: vs(8),
                        },
                        h6: {
                            fontSize: fontSizes.FONT14,
                            fontFamily: fontFamily.semifont,
                            color: themeColor.text,
                            marginBottom: vs(8),
                        },
                        a: {
                            color: '#007AFF',
                            fontFamily: fontFamily.normalfont,
                            textDecorationLine: 'underline',
                        },
                        strong: {
                            fontFamily: fontFamily.semifont,
                            fontWeight: 'bold',
                        },
                        ol: {
                            marginBottom: vs(12),
                            paddingLeft: 20,
                        },
                        ul: {
                            marginBottom: vs(16),
                            paddingLeft: 20,
                        },
                        li: {
                            fontFamily: fontFamily.normalfont,
                            color: themeColor.text,
                            fontSize: fontSizes.FONT14,
                            marginBottom: vs(8),
                            lineHeight: ms(20),
                        },
                    }}
                    systemFonts={[fontFamily.normalfont, fontFamily.semifont]}
                />
            </ScrollView>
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
        scrollContainer: { paddingHorizontal: s(16), paddingBottom: vs(50) },

    })