package com.fanithapp

import android.app.Application
import com.fanithapp.BuildConfig
import com.facebook.FacebookSdk
import com.facebook.appevents.AppEventsLogger
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // Add custom packages here if needed
        },
    )
  }

  override fun onCreate() {
    super.onCreate()

    FacebookSdk.sdkInitialize(applicationContext)
    FacebookSdk.setIsDebugEnabled(BuildConfig.DEBUG)
    FacebookSdk.setAutoLogAppEventsEnabled(true)
    FacebookSdk.setAdvertiserIDCollectionEnabled(true)
    AppEventsLogger.activateApp(this)
    loadReactNative(this)
  }
}