package com.czy0729.bangumi.daynight;

import android.app.Activity;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.UiThreadUtil;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.appcompat.app.AppCompatActivity;

/**
 * A module to change how the android keyboard is displayed
 */
public class DayNightModule extends ReactContextBaseJavaModule {

    public DayNightModule(ReactApplicationContext reactApplicationContext) {
        super(reactApplicationContext);
    }

    @Override
    public String getName() {
        return "DayNight";
    }

    @ReactMethod
    public void setDarkMode(int mode) {
        UiThreadUtil.runOnUiThread(() -> {
            AppCompatDelegate.setDefaultNightMode(mode);
            Activity activity = getCurrentActivity();
            if (activity instanceof AppCompatActivity) {
                ((AppCompatActivity) activity).getDelegate().applyDayNight();
            }
        });
    }
}
