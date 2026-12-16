# Project-specific ProGuard rules. Release minification stays off by default.

# Keep crash stack traces readable.
-keepattributes SourceFile,LineNumberTable,Signature,*Annotation*

-dontwarn **
-dontnote **

##### Expo #####
-keep class host.exp.exponent.generated.AppConstants { *; }
-keep class expo.modules** { *; }
-keepclassmembers class * {
  @**.expo.core.interfaces.ExpoProp *;
}
-keepclassmembers class * {
  @**.expo.core.interfaces.ExpoMethod *;
}
-keep @**.expo.core.interfaces.DoNotStrip class *
-keepclassmembers class * {
  @**.expo.core.interfaces.DoNotStrip *;
}

##### React Native #####
-keep,allowobfuscation @interface **.facebook.proguard.annotations.DoNotStrip
-keep,allowobfuscation @interface **.facebook.proguard.annotations.KeepGettersAndSetters
-keep,allowobfuscation @interface **.facebook.react.bridge.ReadableType
-keep @**.facebook.proguard.annotations.DoNotStrip class *
-keepclassmembers class * {
  @**.facebook.proguard.annotations.DoNotStrip *;
}
-keepclassmembers @**.facebook.proguard.annotations.KeepGettersAndSetters class * {
  void set*(***);
  *** get*();
}
-keep class * extends **.facebook.react.bridge.JavaScriptModule { *; }
-keep class * implements **.facebook.react.bridge.NativeModule { *; }
-keep class * extends **.facebook.react.uimanager.ViewManager { *; }
-keepclassmembers class * { @**.facebook.react.uimanager.UIProp <fields>; }
-keepclassmembers class * { @**.facebook.react.uimanager.ReactProp <methods>; }
-keepclassmembers class * { @**.facebook.react.uimanager.ReactPropGroup <methods>; }
-keep interface **.facebook.react.bridge.** { *; }
-keep enum **.facebook.react.bridge.** { *; }
-keep class **.facebook.** { *; }

-keep class abi** { *; }
-keep class versioned** { *; }
-keep class com.segment.analytics.** { *; }

##### Native methods #####
-keepclassmembers class * {
  native <methods>;
}

##### Hermes / JNI #####
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

##### Fresco / FastImage / Glide #####
-keep,allowobfuscation @interface **.facebook.common.internal.DoNotStrip
-keep @**.facebook.common.internal.DoNotStrip class *
-keepclassmembers class * {
  @**.facebook.common.internal.DoNotStrip *;
}
-keep public class com.dylanvann.fastimage.* { *; }
-keep public class com.dylanvann.fastimage.** { *; }
-keep public class * implements com.bumptech.glide.module.GlideModule
-keep public class * extends com.bumptech.glide.module.AppGlideModule
-keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
  **[] $VALUES;
  public *;
}

##### Reanimated #####
-keep class com.swmansion.reanimated.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }

##### OkHttp / Okio #####
-keep class okhttp3.** { *; }
-keep interface okhttp3.** { *; }
-keep class sun.misc.Unsafe { *; }
-dontwarn okhttp3.**
-dontwarn okio.**
-dontwarn javax.annotation.**
-dontwarn java.nio.file.*
-dontwarn org.codehaus.mojo.animal_sniffer.IgnoreJRERequirement

##### Umeng #####
-keep class com.umeng.** { *; }

##### AndroidX #####
-keep class androidx.lifecycle.DefaultLifecycleObserver
