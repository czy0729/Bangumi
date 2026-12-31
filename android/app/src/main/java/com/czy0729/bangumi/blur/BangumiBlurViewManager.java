package com.czy0729.bangumi.blur;

import androidx.annotation.NonNull;

import com.facebook.react.uimanager.ThemedReactContext;
import com.facebook.react.uimanager.annotations.ReactProp;
import com.facebook.react.views.view.ReactViewManager;

/** 模糊容器沿用 RN View 的布局、裁剪和触摸属性。 */
public class BangumiBlurViewManager extends ReactViewManager {

  /** JS 端 requireNativeComponent 用的名字 */
  public static final String REACT_CLASS = "BangumiBlurView";

  @NonNull
  @Override
  public String getName() {
    return REACT_CLASS;
  }

  @NonNull
  @Override
  public BangumiBlurView createViewInstance(@NonNull ThemedReactContext reactContext) {
    return new BangumiBlurView(reactContext);
  }

  /** 关联的根节点名称 */
  @ReactProp(name = "blurNode")
  public void setBlurNode(BangumiBlurView view, String blurNode) {
    view.setBlurNode(blurNode);
  }

  /** 模糊半径 (0~25) */
  @ReactProp(name = "radius", defaultFloat = 10f)
  public void setRadius(BangumiBlurView view, float radius) {
    view.setRadius(radius);
  }

  /** 页面尚未完成采样时的底色 */
  @ReactProp(name = "fallbackColor", defaultInt = 0)
  public void setFallbackColor(BangumiBlurView view, int color) {
    view.setFallbackColor(color);
  }

  /** 叠加色 (ARGB int), 用于代替 tint */
  @ReactProp(name = "overlayColor", defaultInt = 0)
  public void setOverlayColor(BangumiBlurView view, int overlayColor) {
    view.setOverlayColor(overlayColor);
  }
}
