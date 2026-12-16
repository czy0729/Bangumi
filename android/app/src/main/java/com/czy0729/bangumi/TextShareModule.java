package com.czy0729.bangumi;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.WritableMap;
import com.facebook.react.modules.core.DeviceEventManagerModule;

import android.app.Activity;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;

import java.lang.ref.WeakReference;

public class TextShareModule extends ReactContextBaseJavaModule {
  private static WeakReference<ReactApplicationContext> reactContextRef = new WeakReference<>(null);
  private static String lastSharedText = null;
  private static boolean isComponentMounted = false;

  public TextShareModule(ReactApplicationContext context) {
    super(context);
    reactContextRef = new WeakReference<>(context);
  }

  @Override
  public void invalidate() {
    isComponentMounted = false;
    reactContextRef.clear();
    super.invalidate();
  }

  @NonNull
  @Override
  public String getName() {
    return "TextShareModule";
  }

  @ReactMethod
  public void notifyComponentMounted() {
    isComponentMounted = true;
    checkPendingShare();
  }

  @ReactMethod
  public void notifyComponentUnmounted() {
    isComponentMounted = false;
  }

  @ReactMethod
  public void getSharedText(Promise promise) {
    try {
      Activity currentActivity = getCurrentActivity();
      if (currentActivity != null) {
        Intent intent = currentActivity.getIntent();
        if (intent != null && "com.czy0729.bangumi.ACTION_SHARE_TEXT".equals(intent.getAction())) {
          String text = intent.getStringExtra("shared_text");
          if (text != null) {
            promise.resolve(text);
            intent.removeExtra("shared_text");
            return;
          }
        }
      }
      promise.resolve(null);
    } catch (Exception e) {
      promise.reject("ERROR_GETTING_TEXT", e);
    }
  }

  /** 按设置开关系统长按文字菜单入口 (ProcessTextActivity), 状态由系统持久化, 升级重装会重置为默认开启 */
  @ReactMethod
  public void setProcessTextEnabled(boolean enabled, Promise promise) {
    try {
      Context context = getReactApplicationContext();
      ComponentName component = new ComponentName(context, ProcessTextActivity.class);
      PackageManager packageManager = context.getPackageManager();

      // DEFAULT 是 manifest 声明的默认状态, 等效于开启; 状态一致时跳过写入避免每次都操作 PackageManager
      boolean currentEnabled =
        packageManager.getComponentEnabledSetting(component)
          != PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
      if (currentEnabled != enabled) {
        packageManager.setComponentEnabledSetting(
          component,
          enabled
            ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED
            : PackageManager.COMPONENT_ENABLED_STATE_DISABLED,
          PackageManager.DONT_KILL_APP);
      }

      promise.resolve(true);
    } catch (Exception e) {
      promise.reject("ERROR_SET_PROCESS_TEXT", e);
    }
  }

  private static ReactApplicationContext activeContext() {
    ReactApplicationContext context = reactContextRef.get();
    if (context != null && context.hasActiveReactInstance()) return context;
    return null;
  }

  public static void sendShareEvent(String text) {
    if (text == null) return;

    lastSharedText = text;
    ReactApplicationContext context = activeContext();
    if (isComponentMounted && context != null) {
      WritableMap params = Arguments.createMap();
      params.putString("text", text);
      context
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
        .emit("onTextShared", params);
    }
  }

  private static void checkPendingShare() {
    ReactApplicationContext context = activeContext();
    if (isComponentMounted && lastSharedText != null && context != null) {
      WritableMap params = Arguments.createMap();
      params.putString("text", lastSharedText);
      context
        .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter.class)
        .emit("onTextShared", params);
      lastSharedText = null;
    }
  }
}
