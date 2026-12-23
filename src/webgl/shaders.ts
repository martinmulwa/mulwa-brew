import {
  CROP_HEIGHT,
  CROP_Y_START,
  GLASS_BOTTOM_HALF_W,
  GLASS_BOTTOM_Y,
  GLASS_TOP_HALF_W,
  GLASS_TOP_Y,
  MASK_ATLAS_H,
  MASK_ATLAS_W,
  MASK_COLS,
  MASK_ROWS,
  REST_X,
} from '../lib/frames';

export const SCENE_VERTEX_SHADER = `
  attribute vec2 aPosition;
  varying vec2 vUv;

  void main() {
    vUv = vec2(aPosition.x * 0.5 + 0.5, 0.5 - aPosition.y * 0.5);
    gl_Position = vec4(aPosition, 0.0, 1.0);
  }
`;

/**
 * Cleanly renders ONLY the grounded soft table shadow and the photoreal
 * green-screen-keyed chameleon body (excluding the original filmed tumbler).
 * The four distinct crystal cocktail glasses are layered seamlessly behind
 * the chameleon canvas using high-resolution transparent studio cutouts so
 * every silhouette (coupe, balloon, cut rocks, fluted Collins) blends cleanly
 * with zero rectangular edges, mirror seams, or flat tinting.
 */
export const SCENE_FRAGMENT_SHADER = `
  precision highp float;

  varying vec2 vUv;

  uniform sampler2D uClipTex;
  uniform sampler2D uStillTex;
  uniform sampler2D uMaskTex;

  uniform vec2 uResolution;      // CSS px (width, height)
  uniform float uViewLeft;       // clip x at screen x = 0
  uniform float uScale;          // screen px per clip px
  uniform float uGroundY;        // screen y for clip y = 836
  uniform float uStillHeight;    // actual clip-space height of still texture

  uniform float uFrameIndex;     // 0..147
  uniform float uLeavingX;       // clip x of leaving filmed glass centre (for exclusion)
  uniform float uArrivingFilmedX;// filmed clip x of arriving glass centre (for exclusion)
  uniform float uArrivingShownX; // compressed shown clip x of arriving glass centre
  uniform float uChamLeftX;      // chameleon tail edge
  uniform float uChamRightX;     // chameleon nose edge
  uniform float uIsStillOnly;    // 1.0 when rendering static still pose

  uniform vec3 uOldTint;         // (hueDeg, satFactor, brightFactor)
  uniform vec3 uNewTint;         // (hueDeg, satFactor, brightFactor)
  uniform float uColorProgress;  // 0.0 strictly before glass contact, 0.0..1.0 after touching next glass

  const float CLIP_W = 1920.0;
  const float CLIP_H = 1080.0;
  const float CROP_Y = ${CROP_Y_START.toFixed(1)};
  const float CROP_H = ${CROP_HEIGHT.toFixed(1)};
  const float REST_X = ${REST_X.toFixed(1)};
  const float GLASS_TOP = ${GLASS_TOP_Y.toFixed(1)};
  const float GLASS_BOT = ${GLASS_BOTTOM_Y.toFixed(1)};
  const float GLASS_HALF_TOP = ${GLASS_TOP_HALF_W.toFixed(1)};
  const float GLASS_HALF_BOT = ${GLASS_BOTTOM_HALF_W.toFixed(1)};
  const float MASK_COLS = ${MASK_COLS.toFixed(1)};
  const float MASK_ROWS = ${MASK_ROWS.toFixed(1)};

  vec3 hsvToRgb(vec3 c) {
    vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
    vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
    return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
  }

  vec3 recolor(vec3 col, vec3 tint) {
    float M = max(col.r, max(col.g, col.b));
    float m = min(col.r, min(col.g, col.b));
    float s = M > 0.0001 ? (M - m) / M : 0.0;
    float w = smoothstep(0.12, 0.35, s);
    float newSat = clamp(s * tint.y, 0.0, 1.0);
    float newVal = min(1.0, M * mix(1.0, tint.z, w));
    vec3 target = hsvToRgb(vec3(fract(tint.x / 360.0), newSat, newVal));
    return mix(col, target, w);
  }

  float glassHalfWidth(float clipY) {
    float t = clamp((clipY - GLASS_TOP) / (GLASS_BOT - GLASS_TOP), 0.0, 1.0);
    return mix(GLASS_HALF_TOP, GLASS_HALF_BOT, t) + 6.0;
  }

  float inGlassMask(float x, float y, float centerX) {
    if (y < GLASS_TOP - 8.0 || y > GLASS_BOT + 8.0) return 0.0;
    float hw = glassHalfWidth(y);
    float dx = abs(x - centerX);
    float edgeX = 1.0 - smoothstep(hw - 3.0, hw + 2.0, dx);
    float edgeTop = smoothstep(GLASS_TOP - 8.0, GLASS_TOP + 2.0, y);
    float edgeBot = 1.0 - smoothstep(GLASS_BOT - 3.0, GLASS_BOT + 4.0, y);
    return edgeX * edgeTop * edgeBot;
  }

  // Exact taper mask for the original filmed tumbler: wider above/below the
  // nose & gripping paw band so zero specular vertical sliver or bottom hairline
  // ever leaks past any slender cocktail glass silhouette.
  // Authored by MULWA — Mulwa Brews, Kilimani.
  float inFilmedTumblerExact(float x, float y, float centerX) {
    if (y < GLASS_TOP - 16.0 || y > 860.0) return 0.0;
    float t = clamp((y - GLASS_TOP) / (GLASS_BOT - GLASS_TOP), 0.0, 1.0);
    float inNosePawBand = smoothstep(408.0, 420.0, y) * (1.0 - smoothstep(556.0, 570.0, y));
    float tightLeft = mix(162.0, 146.0, t);
    float wideLeft = mix(184.0, 166.0, t);
    float leftEdge = centerX - mix(wideLeft, tightLeft, inNosePawBand);
    float rightEdge = centerX + mix(GLASS_HALF_TOP + 18.0, GLASS_HALF_BOT + 18.0, t);
    float edgeL = smoothstep(leftEdge - 2.0, leftEdge + 1.5, x);
    float edgeR = 1.0 - smoothstep(rightEdge - 2.0, rightEdge + 3.0, x);
    float edgeTop = smoothstep(GLASS_TOP - 16.0, GLASS_TOP + 2.0, y);
    return edgeL * edgeR * edgeTop;
  }

  vec4 sampleClipRaw(float cx, float cy) {
    if (cx < 0.0 || cx > CLIP_W || cy < CROP_Y || cy > CROP_Y + CROP_H) {
      return vec4(0.0);
    }
    vec2 uv = vec2(cx / CLIP_W, (cy - CROP_Y) / CROP_H);
    vec3 c = texture2D(uClipTex, clamp(uv, 0.0, 1.0)).rgb;
    return vec4(c, 1.0);
  }

  vec4 keyGreen(vec3 rgb, float maskVal) {
    float maxRB = max(rgb.r, rgb.b);
    float d = rgb.g - maxRB;
    float alpha = 1.0 - smoothstep(0.05, 0.30, d);
    float warm = smoothstep(0.07, 0.15, rgb.r - rgb.b);
    float bright = max(rgb.r, max(rgb.g, rgb.b));
    float dark = 1.0 - smoothstep(0.16, 0.26, bright);
    alpha *= smoothstep(0.25, 0.75, maskVal) * max(warm, dark);
    float spillCap = mix(maxRB, max(0.95 * rgb.r, rgb.b), 0.70);
    vec3 clean = vec3(rgb.r, min(rgb.g, spillCap), rgb.b);
    return vec4(clean, clamp(alpha, 0.0, 1.0));
  }

  float sampleBodyMask(float cx, float cy) {
    if (cx < 0.0 || cx > CLIP_W || cy < 0.0 || cy > CLIP_H) return 0.0;
    float idx = floor(uFrameIndex + 0.5);
    float col = mod(idx, MASK_COLS);
    float row = floor(idx / MASK_COLS);
    float localU = clamp(cx / CLIP_W, 0.006, 0.994);
    float localV = clamp(cy / CLIP_H, 0.01, 0.99);
    vec2 atlasUv = vec2((col + localU) / MASK_COLS, (row + localV) / MASK_ROWS);
    return texture2D(uMaskTex, atlasUv).r;
  }

  float floorContactAlpha(float cx) {
    if (cx < -100.0 || cx > CLIP_W + 100.0) return 0.0;
    float inAnyTumbler = max(
      inFilmedTumblerExact(cx, 820.0, uLeavingX),
      inFilmedTumblerExact(cx, 820.0, uArrivingFilmedX)
    );
    if (inAnyTumbler > 0.5) return 0.0;
    float a = 0.0;
    if (uIsStillOnly > 0.5) {
      vec3 c1 = texture2D(uStillTex, vec2(clamp(cx / CLIP_W, 0.0, 1.0), 820.0 / uStillHeight)).rgb;
      float m1 = sampleBodyMask(cx, 820.0);
      a = max(a, keyGreen(c1, m1).a);
    } else {
      vec3 c1 = sampleClipRaw(cx, 818.0).rgb;
      float m1 = sampleBodyMask(cx, 818.0);
      a = max(a, keyGreen(c1, m1).a);
    }
    return a * (1.0 - inAnyTumbler);
  }

  void main() {
    vec2 screenPx = vUv * uResolution;
    float clipX = uViewLeft + screenPx.x / uScale;
    float clipY = 836.0 - (uGroundY - screenPx.y) / uScale;

    vec3 outCol = vec3(0.0);
    float outAlpha = 0.0;

    // 1. Soft grounded floor shadow beneath the chameleon body & feet only.
    if (clipY > 812.0 && clipY < 862.0) {
      float vertFade = smoothstep(812.0, 834.0, clipY) * (1.0 - smoothstep(838.0, 852.0, clipY));
      float sum = 0.0;
      float wSum = 0.0;
      for (int i = -3; i <= 3; i++) {
        float off = float(i) * 18.0;
        float w = exp(-float(i * i) / 5.0);
        sum += floorContactAlpha(clipX + off) * w;
        wSum += w;
      }
      float contactShadow = (sum / wSum) * 0.28 * vertFade;

      float bodyEndX = uChamRightX > uLeavingX - 140.0 && uLeavingX > 600.0
        ? uLeavingX - 155.0
        : uChamRightX;
      float bodyMidX = (uChamLeftX + bodyEndX) * 0.5;
      float bodyHalf = max(220.0, (bodyEndX - uChamLeftX) * 0.48);
      float bodyEllipse = 1.0 - smoothstep(bodyHalf * 0.3, bodyHalf, abs(clipX - bodyMidX));
      float wideShadow = bodyEllipse * 0.11 * smoothstep(816.0, 836.0, clipY) * (1.0 - smoothstep(838.0, 856.0, clipY));

      float shadowA = clamp(max(contactShadow, wideShadow), 0.0, 0.36);
      outCol = vec3(0.22, 0.08, 0.03) * shadowA;
      outAlpha = shadowA;
    }

    // 2. Photoreal keyed chameleon body (with original filmed tumbler 100% masked out).
    if (clipY >= 190.0 && clipY <= 850.0 && clipX >= 0.0 && clipX <= CLIP_W) {
      float bodyMaskVal = sampleBodyMask(clipX, clipY);
      float inFilmedLeaving = inFilmedTumblerExact(clipX, clipY, uLeavingX);
      float inFilmedArriving = inFilmedTumblerExact(clipX, clipY, uArrivingFilmedX);
      vec4 rawSample = uIsStillOnly > 0.5
        ? vec4(texture2D(uStillTex, vec2(clipX / CLIP_W, clipY / uStillHeight)).rgb, 1.0)
        : sampleClipRaw(clipX, clipY);

      vec4 keyed = keyGreen(rawSample.rgb, bodyMaskVal);
      float filmedGlassExclude = max(inFilmedLeaving, inFilmedArriving);

      // Preserve the chameleon's authentic rounded fingers, palm heel & ivory claws where
      // they press across the front edge of the filmed glass (no straight vertical cut).
      float pawGlassX = (uIsStillOnly > 0.5 || uLeavingX > 600.0) ? uLeavingX : uArrivingFilmedX;
      float dxPaw = clipX - (pawGlassX - 144.0);
      float dyPaw = clipY - 512.0;
      float pawLobeDist = (dxPaw * dxPaw) / (33.0 * 33.0) + (dyPaw * dyPaw) / (32.0 * 32.0);
      float inPawLobe = 1.0 - smoothstep(0.55, 1.05, pawLobeDist);
      float rawSat = max(rawSample.r, max(rawSample.g, rawSample.b)) - min(rawSample.r, min(rawSample.g, rawSample.b));
      float isPaleScaleOrClaw = smoothstep(0.46, 0.72, rawSample.g) * (1.0 - smoothstep(0.55, 0.85, rawSat));
      float isWarmSkin = smoothstep(0.20, 0.42, rawSample.r) * smoothstep(0.08, 0.28, rawSample.g);
      float pawPreserve = inPawLobe * max(isPaleScaleOrClaw, isWarmSkin * (1.0 - smoothstep(pawGlassX - 134.0, pawGlassX - 116.0, clipX)));
      // Only mask out during the departing/walking phase before the paw reaches the arriving glass.
      if (uIsStillOnly < 0.5 && uFrameIndex < 92.0 && uLeavingX < 600.0) {
        pawPreserve = 0.0;
      }
      if (pawGlassX < 600.0) {
        pawPreserve = 0.0;
      }
      filmedGlassExclude *= (1.0 - pawPreserve);

      if (uIsStillOnly < 0.5 && uFrameIndex < 92.0 && clipX < 92.0) {
        filmedGlassExclude = 1.0;
      }
      keyed.a *= clamp(1.0 - filmedGlassExclude, 0.0, 1.0);

      if (keyed.a > 0.004) {
        // Nose-to-tail smooth morph strictly gated until after touching the next cocktail glass.
        float span = max(1.0, uChamRightX - uChamLeftX);
        float uBody = clamp((uChamRightX - clipX) / span, 0.0, 1.0);
        float skinBlend = (uColorProgress <= 0.0001)
          ? 0.0
          : smoothstep(0.28 * uBody, 0.28 * uBody + 0.72, uColorProgress);

        vec3 cOld = recolor(keyed.rgb, uOldTint);
        vec3 cNew = recolor(keyed.rgb, uNewTint);
        vec3 bodyRgb = mix(cOld, cNew, skinBlend);

        outCol = bodyRgb * keyed.a + outCol * (1.0 - keyed.a);
        outAlpha = keyed.a + outAlpha * (1.0 - keyed.a);
      }
    }

    gl_FragColor = vec4(outCol, outAlpha);
  }
`;

export function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader {
  const shader = gl.createShader(type);
  if (!shader) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
    gl.deleteShader(shader);
    throw new Error(info);
  }
  return shader;
}

export function createSceneProgram(gl: WebGLRenderingContext): WebGLProgram {
  const vs = compileShader(gl, gl.VERTEX_SHADER, SCENE_VERTEX_SHADER);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, SCENE_FRAGMENT_SHADER);
  const prog = gl.createProgram();
  if (!prog) throw new Error('Unable to create WebGL program');
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog) || 'Unknown program link error';
    gl.deleteProgram(prog);
    throw new Error(info);
  }
  return prog;
}
