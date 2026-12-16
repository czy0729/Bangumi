package com.czy0729.bangumi;

import android.app.Application;
import android.content.res.Configuration;
import androidx.annotation.NonNull;

import com.facebook.react.PackageList;
import com.facebook.react.ReactApplication;
import com.facebook.react.ReactNativeHost;
import com.facebook.react.ReactPackage;
import com.facebook.react.config.ReactFeatureFlags;
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint;
import com.facebook.react.defaults.DefaultReactNativeHost;
import com.facebook.soloader.SoLoader;
// import com.facebook.flipper.android.ReactNativeFlipper;

import expo.modules.ApplicationLifecycleDispatcher;
import expo.modules.ReactNativeHostWrapper;

import java.util.List;

import com.umeng.analytics.MobclickAgent;
import com.umeng.commonsdk.UMConfigure;
import com.czy0729.bangumi.umeng.DplusReactPackage;
import com.czy0729.bangumi.umeng.RNUMConfigure;
import com.czy0729.bangumi.daynight.DayNightPackage;
import com.czy0729.bangumi.devmenu.DevMenuPackage;
import com.czy0729.bangumi.doh.EchProxyPackage;
import com.czy0729.bangumi.doh.BangumiOkHttpClientFactory;
import com.czy0729.bangumi.squircle.SquirclePackage;
import com.czy0729.bangumi.passkey.BangumiPasskeyPackage;
import com.czy0729.bangumi.popmenu.PopMenuPackage;
import com.czy0729.bangumi.restart.RestartPackage;
import com.czy0729.bangumi.storage.StoragePackage;
import com.czy0729.bangumi.blur.BangumiBlurPackage;
import com.facebook.react.modules.network.OkHttpClientProvider;

public class MainApplication extends Application implements ReactApplication {

  private final ReactNativeHost mReactNativeHost =
    new ReactNativeHostWrapper(this, new DefaultReactNativeHost(this) {
      @Override
      public boolean getUseDeveloperSupport() {
        return BuildConfig.DEBUG;
      }

      @Override
      protected List<ReactPackage> getPackages() {
        @SuppressWarnings("UnnecessaryLocalVariable")
        List<ReactPackage> packages = new PackageList(this).getPackages();
        packages.add(new DplusReactPackage());
        packages.add(new DayNightPackage());
        packages.add(new TextSharePackage());
        packages.add(new EchProxyPackage());
        packages.add(new DevMenuPackage());
        packages.add(new SquirclePackage());
        packages.add(new BangumiPasskeyPackage());
        packages.add(new PopMenuPackage());
        packages.add(new RestartPackage());
        packages.add(new StoragePackage());
        packages.add(new BangumiBlurPackage());
        return packages;
      }

      @Override
      protected String getJSMainModuleName() {
        return ".expo/.virtual-metro-entry";
      }

      @Override
      protected boolean isNewArchEnabled() {
        return BuildConfig.IS_NEW_ARCHITECTURE_ENABLED;
      }

      @Override
      protected Boolean isHermesEnabled() {
        return BuildConfig.IS_HERMES_ENABLED;
      }
  });

  @Override
  public ReactNativeHost getReactNativeHost() {
    return mReactNativeHost;
  }

  @Override
  public void onCreate() {
    super.onCreate();

    UMConfigure.setProcessEvent(true);
    UMConfigure.init(this, "5ddceaa10cafb2ea9900066a", "Umeng", UMConfigure.DEVICE_TYPE_PHONE, null);
    MobclickAgent.setSessionContinueMillis(45000);
    MobclickAgent.setPageCollectionMode(MobclickAgent.PageMode.LEGACY_MANUAL);

    // Inject DoH DNS into the shared OkHttpClient singleton.
    // FastImage/Glide derives from the same instance, so images
    // automatically use clean DNS for Bangumi domains.
    OkHttpClientProvider.setOkHttpClientFactory(
        new BangumiOkHttpClientFactory(this));

    SoLoader.init(this, /* native exopackage */ false);
    if (!BuildConfig.REACT_NATIVE_UNSTABLE_USE_RUNTIME_SCHEDULER_ALWAYS) {
      ReactFeatureFlags.unstable_useRuntimeSchedulerAlways = false;
    }
    if (BuildConfig.IS_NEW_ARCHITECTURE_ENABLED) {
      // If you opted-in for the New Architecture, we load the native entry point for this app.
      DefaultNewArchitectureEntryPoint.load();
    }

    // if (BuildConfig.DEBUG) {
    //   ReactNativeFlipper.initializeFlipper(this, getReactNativeHost().getReactInstanceManager());
    // }
    ApplicationLifecycleDispatcher.onApplicationCreate(this);
  }

  @Override
  public void onConfigurationChanged(@NonNull Configuration newConfig) {
    super.onConfigurationChanged(newConfig);
    ApplicationLifecycleDispatcher.onConfigurationChanged(this, newConfig);
  }
}
