package com.czy0729.bangumi.blur;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Rect;
import android.graphics.RenderEffect;
import android.graphics.RenderNode;
import android.graphics.Shader;
import android.os.Build;
import android.view.View;
import android.view.ViewGroup;
import android.view.ViewTreeObserver;
import android.view.animation.Animation;

import com.facebook.react.views.view.ReactViewGroup;
import com.swmansion.rnscreens.Screen;
import com.swmansion.rnscreens.ScreenStack;

import java.lang.ref.WeakReference;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.WeakHashMap;

/** 模糊节点根容器: 多个 {@link BangumiBlurView} 共享整页 1/8 采样, 按半径复用模糊结果 */
public class BangumiBlurRootView extends ReactViewGroup implements ViewTreeObserver.OnPreDrawListener {

  private static final long CAPTURE_INTERVAL_NS = 1_000_000_000L / 30;
  private static final int MAX_AUTO_RETRIES = 3;
  private static final long[] RETRY_DELAYS_MS = {250L, 500L, 1000L, 2000L};

  /** 采样缩放: 与 react-native-realtimeblurview 的 DEFAULT_SCALE_FACTOR 保持一致 */
  private static final float DOWNSCALE = 8f;

  /** 模糊半径上限, 与现库 / RenderEffect 的可用范围对齐 */
  private static final float MAX_RADIUS = 25f;

  /** 命名节点表, BlurView 通过 name 反查; 弱引用避免页面销毁后泄漏 */
  private static final Map<String, WeakReference<BangumiBlurRootView>> NODES = new HashMap<>();

  private final Canvas captureCanvas = new Canvas();
  private final Paint bitmapPaint = new Paint(Paint.FILTER_BITMAP_FLAG);
  private final Map<Float, BlurCache> blurCache = new LinkedHashMap<Float, BlurCache>(4, 0.75f, true) {
    @Override
    protected boolean removeEldestEntry(Map.Entry<Float, BlurCache> eldest) {
      return size() > 4;
    }
  };
  private final Rect visibleRect = new Rect();
  private final Map<BangumiBlurView, Boolean> consumers = new WeakHashMap<>();
  private final ArrayList<BangumiBlurView> consumerSnapshot = new ArrayList<>();
  private final int[] viewLocation = new int[2];
  private final int[] rootLocation = new int[2];

  private Bitmap capture;
  private int[] blurPixels = new int[0];
  private int[] blurBuffer = new int[0];
  private float scaleX = 1f;
  private float scaleY = 1f;
  private boolean capturing = false;
  private int captureVersion = 0;
  private long lastCaptureNs;
  private boolean observing;
  private boolean pending;
  private String nodeName = "";
  private int captureFailures;
  private long nextRetryNs;
  private boolean retryPosted;

  public BangumiBlurRootView(Context context) {
    super(context);
  }

  /** JS 侧 name prop */
  public void setNodeName(String name) {
    String next = name == null ? "" : name;
    if (next.equals(nodeName)) return;

    unregisterNode();
    nodeName = next;
    if (isAttachedToWindow()) registerNode();
    bindConsumers();
  }

  void updateObservation() {
    if (isAttachedToWindow() && getWindowVisibility() == VISIBLE && isShown()) {
      for (BangumiBlurView view : consumers.keySet()) {
        if (!view.isShown()) continue;
        if (!observing) {
          getViewTreeObserver().addOnPreDrawListener(this);
          observing = true;
        }
        pending = true;
        invalidate();
        return;
      }
    }
    stopObservation();
  }

  private void stopObservation() {
    if (!observing) return;
    getViewTreeObserver().removeOnPreDrawListener(this);
    observing = false;
    candidate = null;
    unsupportedScreen = null;
    stack = null;
    pending = false;
    cancelRefresh();
    resetCaptureFailure();
    releaseCapture();
  }

  private boolean refreshPosted;
  private final Runnable refresh = () -> {
    refreshPosted = false;
    if (observing && pending) invalidate();
  };

  private void cancelRefresh() {
    if (!refreshPosted) return;
    removeCallbacks(refresh);
    refreshPosted = false;
  }

  private final Runnable retryCapture = () -> {
    retryPosted = false;
    if (observing) {
      nextRetryNs = 0;
      invalidate();
    }
  };

  private void cancelRetry() {
    if (!retryPosted) return;
    removeCallbacks(retryCapture);
    retryPosted = false;
  }

  private void scheduleRetry(long delayMs) {
    if (retryPosted) return;
    retryPosted = postDelayed(retryCapture, delayMs);
  }

  private void resetCaptureFailure() {
    captureFailures = 0;
    nextRetryNs = 0;
    cancelRetry();
  }

  private static long retryDelayMs(int failures) {
    int index = Math.max(0, Math.min(failures - 1, RETRY_DELAYS_MS.length - 1));
    return RETRY_DELAYS_MS[index];
  }

  private void invalidateMovedPortals() {
    for (BangumiBlurView view : consumers.keySet()) {
      if (!view.isPortalConsumer() || !view.isShown()) continue;
      view.invalidateIfPositionChanged();
    }
  }

  private boolean isVisible(View view) {
    if (!view.isShown() || !view.getGlobalVisibleRect(visibleRect)) return false;
    while (true) {
      if (view.getAlpha() <= 0f) return false;
      if (!(view.getParent() instanceof View)) return true;
      view = (View) view.getParent();
    }
  }

  private ScreenStack stack;
  private Screen capturedScreen;
  private Screen candidate;
  private Screen unsupportedScreen;

  private static ScreenStack findStack(View view) {
    if (view instanceof ScreenStack) return (ScreenStack) view;
    if (view instanceof ViewGroup) {
      ViewGroup group = (ViewGroup) view;
      for (int i = 0; i < group.getChildCount(); i++) {
        ScreenStack found = findStack(group.getChildAt(i));
        if (found != null) return found;
      }
    }
    return null;
  }

  private Screen stableScreen() {
    if (stack == null || !stack.isAttachedToWindow()) stack = findStack(this);
    if (stack == null || stack.getChildCount() != 1) return null;
    Screen top = stack.getTopScreen();
    View fragment = stack.getChildAt(0);
    if (top == null || top.getParent() != fragment || !isVisible(top)) return null;
    // 退出中的 Fragment 可能已不在 getChildAt() 列表里。
    if (capturedScreen != null && capturedScreen != top && capturedScreen.isAttachedToWindow()) {
      return null;
    }
    Animation animation = fragment.getAnimation();
    if (animation != null && !animation.hasEnded()) return null;
    return top;
  }

  boolean isActiveScreen(Screen screen) {
    return screen == candidate && stack != null && stack.getTopScreen() == screen;
  }

  private boolean canCapture(Screen screen) {
    for (BangumiBlurView view : consumers.keySet()) {
      if (view.belongsTo(screen) && isVisible(view)) return true;
    }
    return false;
  }

  @Override
  public boolean onPreDraw() {
    if (!observing) return true;
    Screen screen = stableScreen();
    if (screen != candidate) {
      candidate = screen;
      unsupportedScreen = null;
      resetCaptureFailure();
      pending = true;
      cancelRefresh();
      if (capturedScreen != null && screen != capturedScreen) {
        for (BangumiBlurView view : consumers.keySet()) {
          if (!view.belongsTo(capturedScreen)) view.invalidate();
        }
      }
      // 栈顶刚切换时 Fragment 可能还没开始播放动画。
      if (screen != null) postInvalidateOnAnimation();
      return true;
    }
    if (screen == null) return true;
    long now = System.nanoTime();
    if (screen == unsupportedScreen) {
      if (now < nextRetryNs) return true;
      if (!screen.isDirty() && captureFailures > MAX_AUTO_RETRIES) return true;
    }
    if (!pending && !screen.isDirty() && capture != null) {
      invalidateMovedPortals();
      return true;
    }
    if (capturedScreen != null && capturedScreen != screen) releaseCapture();
    pending = true;
    if (!canCapture(screen)) {
      cancelRefresh();
      return true;
    }

    long remaining = CAPTURE_INTERVAL_NS - (now - lastCaptureNs);
    if (lastCaptureNs != 0 && remaining > 0) {
      // 滚动在限频区间内结束时仍需补齐最后一帧。
      if (!refreshPosted) refreshPosted = postDelayed(refresh, (remaining + 999_999) / 1_000_000);
      return true;
    }

    cancelRefresh();
    cancelRetry();
    pending = false;
    lastCaptureNs = now;
    captureOnce(screen);
    return true;
  }

  @Override
  protected void onAttachedToWindow() {
    super.onAttachedToWindow();
    registerNode();
    updateObservation();
  }

  @Override
  protected void onDetachedFromWindow() {
    stopObservation();
    unregisterNode();
    stack = null;
    releaseCapture();
    super.onDetachedFromWindow();
  }

  @Override
  protected void onVisibilityChanged(View changedView, int visibility) {
    super.onVisibilityChanged(changedView, visibility);
    updateObservation();
  }

  @Override
  protected void onWindowVisibilityChanged(int visibility) {
    super.onWindowVisibilityChanged(visibility);
    updateObservation();
  }

  @Override
  protected void onSizeChanged(int w, int h, int oldw, int oldh) {
    super.onSizeChanged(w, h, oldw, oldh);
    releaseCapture();
    resetCaptureFailure();
    if (observing) {
      pending = true;
      invalidate();
    }
  }

  boolean isCapturing() {
    return capturing;
  }

  private void registerNode() {
    if (nodeName.isEmpty()) return;
    synchronized (NODES) {
      NODES.put(nodeName, new WeakReference<>(this));
    }
  }

  private void unregisterNode() {
    if (nodeName.isEmpty()) return;
    synchronized (NODES) {
      WeakReference<BangumiBlurRootView> ref = NODES.get(nodeName);
      if (ref != null && ref.get() == this) NODES.remove(nodeName);
    }
  }

  static BangumiBlurRootView findNode(String name) {
    if (name == null || name.isEmpty()) return null;
    synchronized (NODES) {
      WeakReference<BangumiBlurRootView> ref = NODES.get(name);
      return ref == null ? null : ref.get();
    }
  }

  void registerConsumer(BangumiBlurView view) {
    consumers.put(view, Boolean.TRUE);
    updateObservation();
  }

  void unregisterConsumer(BangumiBlurView view) {
    consumers.remove(view);
    updateObservation();
  }

  /** 节点重建或 name 变化后, 让旧实例重新绑定 */
  private void bindConsumers() {
    consumerSnapshot.addAll(consumers.keySet());
    for (BangumiBlurView view : consumerSnapshot) {
      view.refreshRoot();
    }
    consumerSnapshot.clear();
  }

  private void releaseCapture() {
    // 不主动 recycle: RenderNode 的录制与硬件 display list 可能仍持有旧图引用
    if (capture != null) {
      capture = null;
      captureCanvas.setBitmap(null);
    }
    blurCache.clear();
    capturedScreen = null;
  }

  private void captureOnce(Screen screen) {
    int width = screen.getWidth();
    int height = screen.getHeight();
    if (width <= 0 || height <= 0) return;

    ensureCapture(width, height);
    capturing = true;
    int saveCount = captureCanvas.save();
    try {
      capture.eraseColor(Color.TRANSPARENT);
      captureCanvas.scale(scaleX, scaleY);
      // 不绘制 ScreenStack 的转场队列及栈外的 Portal。
      screen.draw(captureCanvas);
    } catch (IllegalArgumentException | IllegalStateException exception) {
      // 硬件位图等内容可能不支持软件 Canvas。
      unsupportedScreen = screen;
    } finally {
      captureCanvas.restoreToCount(saveCount);
      capturing = false;
    }

    if (unsupportedScreen == screen) {
      captureFailures = Math.min(captureFailures + 1, MAX_AUTO_RETRIES + 1);
      long delayMs = retryDelayMs(captureFailures);
      nextRetryNs = System.nanoTime() + delayMs * 1_000_000L;
      if (captureFailures <= MAX_AUTO_RETRIES) scheduleRetry(delayMs);
      else cancelRetry();
      releaseCapture();
      for (BangumiBlurView view : consumers.keySet()) view.invalidate();
      return;
    }
    unsupportedScreen = null;
    resetCaptureFailure();
    capturedScreen = screen;
    screen.getLocationOnScreen(rootLocation);
    captureVersion++;
    for (BangumiBlurView view : consumers.keySet()) {
      if (view.belongsTo(screen) && view.isShown()) view.invalidate();
    }
  }

  private void ensureCapture(int width, int height) {
    int captureWidth = Math.max(1, Math.round(width / DOWNSCALE));
    int captureHeight = Math.max(1, Math.round(height / DOWNSCALE));
    scaleX = captureWidth / (float) width;
    scaleY = captureHeight / (float) height;
    if (capture != null
        && capture.getWidth() == captureWidth
        && capture.getHeight() == captureHeight) {
      return;
    }

    releaseCapture();
    capture = Bitmap.createBitmap(captureWidth, captureHeight, Bitmap.Config.ARGB_8888);
    captureCanvas.setBitmap(capture);
  }

  boolean hasCaptureFor(BangumiBlurView view) {
    return capturedScreen != null && view.belongsTo(capturedScreen);
  }

  /** 供 BlurView 调用: 按自身位置从共享采样里裁剪绘制 */
  void drawBlurredFor(BangumiBlurView view, Canvas canvas, float radius) {
    if (capture == null || capturing) return;

    int viewWidth = view.getWidth();
    int viewHeight = view.getHeight();
    if (viewWidth <= 0 || viewHeight <= 0) return;

    view.getLocationOnScreen(viewLocation);
    view.markDrawnPosition(viewLocation[0], viewLocation[1], viewWidth, viewHeight);

    // 两条渲染路径共用屏幕坐标，裁剪前不对低分辨率采样坐标取整。
    int saveCount = canvas.save();
    canvas.clipRect(0, 0, viewWidth, viewHeight);
    canvas.translate(rootLocation[0] - viewLocation[0], rootLocation[1] - viewLocation[1]);
    canvas.scale(1f / scaleX, 1f / scaleY);
    drawBlurred(canvas, clampRadius(radius));
    canvas.restoreToCount(saveCount);
  }

  private static final class BlurCache {
    Object node;
    int nodeVersion = -1;
    Bitmap bitmap;
    int bitmapVersion = -1;
  }

  private void drawBlurred(Canvas canvas, float radius) {
    BlurCache cache = blurCache.get(radius);
    if (cache == null) {
      cache = new BlurCache();
      blurCache.put(radius, cache);
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && canvas.isHardwareAccelerated()) {
      Api31.draw(canvas, capture, radius, cache, captureVersion);
      return;
    }

    int pixels = Math.round(radius);
    if (pixels == 0 || capture.getWidth() < 3 || capture.getHeight() < 3) {
      canvas.drawBitmap(capture, 0, 0, bitmapPaint);
      return;
    }
    if (cache.bitmap == null) {
      cache.bitmap = Bitmap.createBitmap(capture.getWidth(), capture.getHeight(), Bitmap.Config.ARGB_8888);
    }
    if (cache.bitmapVersion != captureVersion) {
      boxBlur(cache.bitmap, pixels);
      cache.bitmapVersion = captureVersion;
    }
    canvas.drawBitmap(cache.bitmap, 0, 0, bitmapPaint);
  }

  /** 仅在 API 31+ 解析 RenderNode / RenderEffect。 */
  private static final class Api31 {
    static void draw(Canvas canvas, Bitmap capture, float radius, BlurCache cache, int version) {
      RenderNode node = (RenderNode) cache.node;
      if (node == null) {
        node = new RenderNode("bangumi-blur");
        node.setPosition(0, 0, capture.getWidth(), capture.getHeight());
        node.setRenderEffect(RenderEffect.createBlurEffect(radius, radius, Shader.TileMode.MIRROR));
        cache.node = node;
      }
      if (cache.nodeVersion != version || !node.hasDisplayList()) {
        node.beginRecording().drawBitmap(capture, 0, 0, null);
        node.endRecording();
        cache.nodeVersion = version;
      }
      canvas.drawRenderNode(node);
    }
  }

  private static float clampRadius(float radius) {
    if (radius <= 0f) return 0f;
    return Math.min(radius, MAX_RADIUS);
  }

  private void boxBlur(Bitmap bitmap, int radius) {
    int width = bitmap.getWidth();
    int height = bitmap.getHeight();
    int size = width * height;
    if (blurPixels.length < size) {
      blurPixels = new int[size];
      blurBuffer = new int[size];
    }
    capture.getPixels(blurPixels, 0, width, 0, 0, width, height);

    // 三次 box blur 近似高斯
    for (int i = 0; i < 3; i++) {
      blurPass(blurPixels, blurBuffer, width, height, radius, true);
      blurPass(blurBuffer, blurPixels, width, height, radius, false);
    }
    bitmap.setPixels(blurPixels, 0, width, 0, 0, width, height);
  }

  private static int mirror(int index, int length) {
    if (index >= 0 && index < length) return index;
    int period = length * 2;
    int position = index < 0 ? -index - 1 : index;
    position %= period;
    return position < length ? position : period - 1 - position;
  }

  private static void blurPass(
      int[] src, int[] dst, int width, int height, int radius, boolean horizontal) {
    int length = horizontal ? width : height;
    int lines = horizontal ? height : width;
    int window = radius * 2 + 1;

    for (int line = 0; line < lines; line++) {
      // 奇数窗口加半窗后整除，避免六次取整累积偏暗。
      int alpha = radius;
      int red = radius;
      int green = radius;
      int blue = radius;

      for (int offset = -radius; offset <= radius; offset++) {
        int index = mirror(offset, length);
        int color = horizontal ? src[line * width + index] : src[index * width + line];
        alpha += (color >>> 24) & 0xFF;
        red += (color >> 16) & 0xFF;
        green += (color >> 8) & 0xFF;
        blue += color & 0xFF;
      }

      for (int i = 0; i < length; i++) {
        int outAlpha = alpha / window;
        int outRed = red / window;
        int outGreen = green / window;
        int outBlue = blue / window;
        int index = horizontal ? line * width + i : i * width + line;
        dst[index] = (outAlpha << 24) | (outRed << 16) | (outGreen << 8) | outBlue;

        int addIndex = mirror(i + radius + 1, length);
        int removeIndex = mirror(i - radius, length);
        int add = horizontal ? src[line * width + addIndex] : src[addIndex * width + line];
        int remove = horizontal ? src[line * width + removeIndex] : src[removeIndex * width + line];
        alpha += ((add >>> 24) & 0xFF) - ((remove >>> 24) & 0xFF);
        red += ((add >> 16) & 0xFF) - ((remove >> 16) & 0xFF);
        green += ((add >> 8) & 0xFF) - ((remove >> 8) & 0xFF);
        blue += (add & 0xFF) - (remove & 0xFF);
      }
    }
  }

}
