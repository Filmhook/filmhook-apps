package com.filmhookapps

import android.app.Activity
import android.content.Intent
import android.util.Log
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class ShareIntentModule(reactContext: ReactApplicationContext) : ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "ShareIntent"

  @ReactMethod
  fun getSharedData(promise: Promise) {
    val activity: Activity? = reactApplicationContext.currentActivity
    if (activity == null) {
      Log.e("ShareIntent", "No current activity")
      promise.reject("NO_ACTIVITY", "No current activity")
      return
    }

    val intent: Intent? = activity.intent
    val action = intent?.action
    val type = intent?.type

    if (Intent.ACTION_SEND == action && type != null) {
      val sharedText = intent.getStringExtra(Intent.EXTRA_TEXT)
      if (sharedText != null) {
        Log.d("ShareIntent", "Shared text: $sharedText")
        promise.resolve(sharedText)
        return
      }
    }

    promise.resolve(null)
  }
}
