package com.czy0729.bangumi.blur;

import android.content.Context;
import android.graphics.Bitmap;
import android.graphics.BitmapShader;
import android.graphics.Canvas;
import android.graphics.Color;
import android.graphics.Paint;
import android.graphics.Shader;
import android.util.LruCache;
import android.view.View;
import android.view.ViewParent;

import com.facebook.react.views.view.ReactViewGroup;
import com.swmansion.rnscreens.Screen;
import com.swmansion.rnscreens.ScreenStack;

/** 模糊层与前景共享布局，采样时排除整个子树。 */
public class BangumiBlurView extends ReactViewGroup {

  private String blurNode = "";
  private float radius = 10f;
  private static final LruCache<Integer, Paint> TINTS = new LruCache<Integer, Paint>(4) {
    @Override
    protected Paint create(Integer color) {
      // 固定像素纹理和染色一次合成，避免滚动时噪点闪动。
      int size = 64;
      int[] pixels = new int[size * size];
      java.util.Random random = new java.util.Random(32);
      for (int i = 0; i < pixels.length; i++) {
        int delta = random.nextInt(7) - 3;
        pixels[i] = Color.argb(Color.alpha(color), shift(Color.red(color), delta),
            shift(Color.green(color), delta), shift(Color.blue(color), delta));
      }
      Bitmap tile = Bitmap.createBitmap(pixels, size, size, Bitmap.Config.ARGB_8888);
      Paint paint = new Paint();
      paint.setShader(new BitmapShader(tile, Shader.TileMode.REPEAT, Shader.TileMode.REPEAT));
      return paint;
    }
  };

  private static int shift(int channel, int delta) {
    return Math.max(0, Math.min(255, channel + delta));
  }

  private Paint overlay;
  private int fallbackColor = Color.TRANSPARENT;
  private BangumiBlurRootView root;
  private boolean hasDrawPosition;
  private int lastDrawX;
  private int lastDrawY;
  private int lastDrawWidth;
  private int lastDrawHeight;
  private final int[] drawLocation = new int[2];

  public BangumiBlurView(Context context) {
    super(context);
  }

  /** JS 侧 blurNode prop: 关联的根节点名称 */
  public void setBlurNode(String name) {
    String next = name == null ? "" : name;
    if (next.equals(blurNode)) return;

    blurNode = next;
    refreshRoot();
  }

  public void setFallbackColor(int color) {
    if (fallbackColor == color) return;
    fallbackColor = color;
    invalidate();
  }

  boolean belongsTo(Screen screen) {
    for (ViewParent parent = getParent(); parent != null; parent = parent.getParent()) {
      if (parent == root) return root.isActiveScreen(screen); // Portal 在导航栈外。
      if (parent instanceof Screen) {
        Screen owner = (Screen) parent;
        if (owner == screen) return true;
        if (owner.getContainer() instanceof ScreenStack || owner.getContainer() == null
            || owner.getContainer().getTopScreen() != owner) return false;
      }
      if (parent instanceof ScreenStack) return false;
    }
    return false;
  }

  boolean isPortalConsumer() {
    for (ViewParent parent = getParent(); parent != null; parent = parent.getParent()) {
      if (parent == root) return true;
      if (parent instanceof Screen) return false;
    }
    return false;
  }

  void markDrawnPosition(int x, int y, int width, int height) {
    hasDrawPosition = true;
    lastDrawX = x;
    lastDrawY = y;
    lastDrawWidth = width;
    lastDrawHeight = height;
  }

  void invalidateIfPositionChanged() {
    if (!hasDrawPosition) return;
    getLocationOnScreen(drawLocation);
    int width = getWidth();
    int height = getHeight();
    if (drawLocation[0] == lastDrawX && drawLocation[1] == lastDrawY
        && width == lastDrawWidth && height == lastDrawHeight) {
      return;
    }
    markDrawnPosition(drawLocation[0], drawLocation[1], width, height);
    invalidate();
  }

  private void resetDrawPosition() {
    hasDrawPosition = false;
  }

  /** JS 侧 radius prop (0~25) */
  public void setRadius(float value) {
    float next = Math.max(0f, Math.min(value, 25f));
    if (next == radius) return;

    boolean wasActive = radius > 0f;
    radius = next;
    if (root != null && wasActive != (radius > 0f)) {
      if (radius > 0f) root.registerConsumer(this);
      else root.unregisterConsumer(this);
    }
    invalidate();
  }

  /** JS 侧 overlayColor prop (ARGB) */
  public void setOverlayColor(int color) {
    Paint next = Color.alpha(color) == 0 ? null : TINTS.get(color);
    if (next == overlay) return;
    overlay = next;
    invalidate();
  }

  void refreshRoot() {
    BangumiBlurRootView next = isAttachedToWindow() ? BangumiBlurRootView.findNode(blurNode) : null;
    if (next == root) {
      invalidate();
      return;
    }

    if (root != null && radius > 0f) root.unregisterConsumer(this);
    resetDrawPosition();
    root = next;
    if (root != null && radius > 0f) root.registerConsumer(this);
    invalidate();
  }

  @Override
  protected void onAttachedToWindow() {
    super.onAttachedToWindow();
    refreshRoot();
  }

  @Override
  protected void onDetachedFromWindow() {
    if (root != null && radius > 0f) root.unregisterConsumer(this);
    resetDrawPosition();
    root = null;
    super.onDetachedFromWindow();
  }

  @Override
  protected void onVisibilityChanged(View changedView, int visibility) {
    super.onVisibilityChanged(changedView, visibility);
    if (root != null && radius > 0f) root.updateObservation();
  }

  private final android.graphics.Path clip = new android.graphics.Path();
  private float cornerRadius;

  @Override
  public void setBorderRadius(float value) {
    super.setBorderRadius(value);
    cornerRadius = Float.isNaN(value) ? 0f : value;
    invalidate();
  }

  @Override
  protected void dispatchDraw(Canvas canvas) {
    if (root != null && root.isCapturing()) return;
    if (radius > 0f) {
      canvas.save();
      if (cornerRadius > 0f) {
        clip.rewind();
        clip.addRoundRect(0, 0, getWidth(), getHeight(), cornerRadius, cornerRadius,
            android.graphics.Path.Direction.CW);
        canvas.clipPath(clip);
      } else {
        canvas.clipRect(0, 0, getWidth(), getHeight());
      }
      if (root != null && root.hasCaptureFor(this)) {
        root.drawBlurredFor(this, canvas, radius);
        if (overlay != null) canvas.drawRect(0, 0, getWidth(), getHeight(), overlay);
      } else {
        canvas.drawColor(fallbackColor);
      }
      canvas.restore();
    }
    super.dispatchDraw(canvas);
  }
}
