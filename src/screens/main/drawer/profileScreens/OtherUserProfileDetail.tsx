import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { TOtherUserProfileDetailStackProps } from '@/interface/navigation.type'
import { useGetOtherUserProfileQuery } from '@/service/rtkQuery/endpoints/userEndpoints'
import { useGetUserPostsQuery } from '@/service/rtkQuery/endpoints/feedEndpoints'

const OtherUserProfileDetail = ({ route, navigation }: TOtherUserProfileDetailStackProps) => {
    const { userId } = route.params;
    const { data: userData } = useGetOtherUserProfileQuery(userId)
    const { data: userPostsData } = useGetUserPostsQuery({ authorId: userId });

    console.log("userData=--------->", userData)
    console.log("userPostsData=--------->", userPostsData)
    return (
        <View>
            <Text>OtherUserProfileDetail</Text>
        </View>
    )
}

export default OtherUserProfileDetail

const styles = StyleSheet.create({})