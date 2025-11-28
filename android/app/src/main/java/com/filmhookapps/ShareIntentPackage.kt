package com.filmhookapps

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.uimanager.ViewManager
import android.app.Application
import android.content.Context

class ShareIntentPackage : ReactPackage {
  override fun createNativeModules(reactContext: com.facebook.react.bridge.ReactApplicationContext): List<NativeModule> {
    return listOf(ShareIntentModule(reactContext))
  }

  override fun createViewManagers(reactContext: com.facebook.react.bridge.ReactApplicationContext): List<ViewManager<*, *>> {
    return emptyList()
  }
}
