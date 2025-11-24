import { StyleSheet, Text, View } from 'react-native'
import React from 'react'
import { themeType } from '../../interface/theme.type'

const HomeScreen = () => {
  return (
    <View>
      <Text>HomeScreen</Text>
    </View>
  )
}

export default HomeScreen

const createStyle = (themeColor: themeType) =>
  StyleSheet.create({})