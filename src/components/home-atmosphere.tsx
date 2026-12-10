"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const VERTEX_SHADER = `
attribute vec2 a_position;
varying vec2 v_uv;
void main() {
  v_uv = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision highp float;

varying vec2 v_uv;

uniform sampler2D u_tex;
uniform vec2 u_resolution;
uniform vec2 u_imgResolution;
uniform float u_time;
uniform float u_parallaxY;
uniform float u_waveSpeed;
uniform float u_waveAmplitude;
uniform float u_waveFrequency;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 1.0) * x); }

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0)
  );
  vec3 m = max(
    0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)),
    0.0
  );
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amp = 0.5;
  value += amp * snoise(p);
  p = p * 2.04 + vec2(13.1, 7.7);
  amp *= 0.5;
  value += amp * snoise(p);
  p = p * 2.06 + vec2(5.4, 19.3);
  amp *= 0.5;
  value += amp * snoise(p);
  return value * 0.5 + 0.5;
}

vec2 getCoverUv(vec2 screenUv) {
  float canvasAspect = u_resolution.x / max(u_resolution.y, 1.0);
  float imgAspect = u_imgResolution.x / max(u_imgResolution.y, 1.0);
  vec2 scale = vec2(1.0);
  vec2 offset = vec2(0.0);

  if (canvasAspect > imgAspect) {
    scale.y = imgAspect / canvasAspect;
    offset.y = (1.0 - scale.y) * 0.5;
  } else {
    scale.x = canvasAspect / imgAspect;
    offset.x = (1.0 - scale.x) * 0.66;
  }
  return clamp(screenUv * scale + offset, 0.0, 1.0);
}

float boxMask(vec2 p, vec2 bmin, vec2 bmax, float feather) {
  vec2 d = smoothstep(bmin - feather, bmin + feather, p) *
           (1.0 - smoothstep(bmax - feather, bmax + feather, p));
  return d.x * d.y;
}

// Foreground concrete monolith occlusion mask in normalized image-space coverUV
float getMonolithMask(vec2 p, float luma) {
  // Subtle perspective lean toward top of concrete tower
  float lean = (p.y - 0.14) * 0.012;
  float leftPillar = boxMask(
    p,
    vec2(0.556 + lean, 0.135),
    vec2(0.629 + lean * 0.6, 0.895),
    0.008
  );
  float rightPillar = boxMask(
    p,
    vec2(0.692, 0.135),
    vec2(0.774, 0.930),
    0.008
  );
  float leftButtress = boxMask(
    p,
    vec2(0.542, 0.135),
    vec2(0.576, 0.440),
    0.008
  );
  float rightButtress = boxMask(
    p,
    vec2(0.764, 0.135),
    vec2(0.808, 0.455),
    0.008
  );
  float topLintel = boxMask(
    p,
    vec2(0.562 + lean, 0.625),
    vec2(0.774, 0.930),
    0.008
  );

  // Carve rounded upper arch opening so glowing clouds pass through center arch
  vec2 archRel = vec2((p.x - 0.662) / 0.036, (p.y - 0.595) / 0.055);
  float insideArch = (1.0 - smoothstep(0.86, 1.06, length(archRel))) *
                     step(0.585, p.y);
  topLintel = max(0.0, topLintel - insideArch);

  float geom = clamp(
    max(max(leftPillar, rightPillar), max(max(leftButtress, rightButtress), topLintel)),
    0.0,
    1.0
  );

  // Reinforce edges using dark-concrete luminance check (stone < ~0.28 luma)
  float stoneLuma = 1.0 - smoothstep(0.23, 0.34, luma);
  float outerHalo = boxMask(p, vec2(0.535, 0.130), vec2(0.815, 0.940), 0.012);
  return clamp(max(geom, outerHalo * stoneLuma * 0.85), 0.0, 1.0);
}

void main() {
  vec2 imgUv = getCoverUv(v_uv);
  imgUv.y = clamp(imgUv.y * 0.96 + 0.04 - u_parallaxY, 0.0, 1.0);

  vec3 baseRgb = texture2D(u_tex, imgUv).rgb;
  float baseLuma = dot(baseRgb, vec3(0.299, 0.587, 0.114));
  float monolithMask = getMonolithMask(imgUv, baseLuma);

  // Tilted elliptical coordinates matching painted planet & rings (~32.4 deg CCW)
  float aspect = u_imgResolution.x / max(u_imgResolution.y, 1.0);
  vec2 planetCenter = vec2(0.805, 0.685);
  vec2 pDelta = (imgUv - planetCenter) * vec2(aspect, 1.0);

  // Gentle ~20s harmonic micro-tilt outside monolith
  float swayAngle = 0.566 + 0.003 * sin(u_time * 0.31);
  float ca = cos(-swayAngle);
  float sa = sin(-swayAngle);
  vec2 ringLocal = vec2(
    pDelta.x * ca - pDelta.y * sa,
    pDelta.x * sa + pDelta.y * ca
  );
  vec2 ringEl = vec2(ringLocal.x, ringLocal.y * 3.85);

  float planetDist = length(pDelta);
  float planetRadius = 0.120;
  float planetMask = smoothstep(planetRadius, planetRadius - 0.004, planetDist);
  float planetSphereMask = planetMask * (1.0 - monolithMask);

  // Separate far/back half (ringLocal.y > 0, passing behind sphere) from near/front arc
  float backArcMask = smoothstep(-0.006, 0.006, ringLocal.y);
  float rDist = length(ringEl);
  float ringBandMask =
    smoothstep(0.140, 0.165, rDist) *
    (1.0 - smoothstep(0.248, 0.278, rDist)) *
    (1.0 - planetMask * backArcMask) *
    (1.0 - monolithMask);

  // Horizon line sits at ~17.5% from the bottom
  float horizon = 0.175;
  vec2 sampleUv = imgUv;
  float waterHighlight = 0.0;

  if (imgUv.y <= horizon) {
    float depth = clamp((horizon - imgUv.y) / horizon, 0.0, 1.0);
    float easeDepth = pow(depth, 1.05);

    float wavePrimary = sin(
      imgUv.y * u_waveFrequency * 4.5 - u_time * u_waveSpeed + imgUv.x * 16.0
    );
    float waveSecondary = sin(
      imgUv.y * u_waveFrequency * 8.2 + u_time * (u_waveSpeed * 1.45) - imgUv.x * 24.0
    );
    float waveNoise = snoise(
      vec2(imgUv.x * 11.0 + u_time * 0.24, imgUv.y * 36.0 - u_time * 0.55)
    );

    float dispX =
      (wavePrimary * 0.52 + waveSecondary * 0.28 + waveNoise * 0.45) *
      u_waveAmplitude *
      easeDepth;
    float dispY =
      (waveSecondary * 0.4 + waveNoise * 0.45) *
      (u_waveAmplitude * 0.28) *
      easeDepth;

    sampleUv.x = clamp(imgUv.x + dispX, 0.001, 0.999);
    sampleUv.y = clamp(imgUv.y + dispY, 0.001, horizon);

    float portalMask = exp(-pow((imgUv.x - 0.635) * 4.2, 2.0));
    float crest = smoothstep(0.18, 0.88, wavePrimary * 0.55 + waveNoise * 0.45);
    waterHighlight = crest * easeDepth * (0.04 + 0.14 * portalMask);
  } else {
    // Sky cloud flow displacement (outside concrete monolith & planet core)
    float skyFlowMask =
      smoothstep(0.19, 0.28, imgUv.y) *
      (1.0 - monolithMask) *
      (1.0 - clamp(planetSphereMask + ringBandMask * 0.6, 0.0, 1.0));

    float cloudFlowA = snoise(
      vec2(imgUv.x * 2.1 - u_time * 0.022, imgUv.y * 2.8 - u_time * 0.007)
    );
    float cloudFlowB = snoise(
      vec2(imgUv.x * 4.4 - u_time * 0.034 + 6.2, imgUv.y * 5.2 - u_time * 0.011)
    );
    vec2 cloudDisp =
      vec2(cloudFlowA * 0.65 + cloudFlowB * 0.35, cloudFlowA * 0.22) *
      0.0065 *
      skyFlowMask;

    // Uniform subtle ~20s harmonic micro-sway along the ring arc (no radial crinkling)
    vec2 ringSwayDisp =
      vec2(-sa, ca) *
      (0.0014 * sin(u_time * 0.31)) *
      ringBandMask;

    sampleUv = clamp(imgUv + cloudDisp + ringSwayDisp, 0.001, 0.999);
  }

  // Re-anchor monolith core sharply to unwarped texture so stone stays 100% rigid
  vec3 sampledRgb = texture2D(u_tex, sampleUv).rgb;
  vec3 color = mix(sampledRgb, baseRgb, monolithMask);
  color += vec3(0.96, 0.88, 0.74) * waterHighlight;

  // Layered drifting diagonal sky clouds passing behind the monolith (v > 0.20)
  float skyWispMask = smoothstep(0.19, 0.29, imgUv.y) * (1.0 - monolithMask);
  if (skyWispMask > 0.001) {
    float wisp1 = fbm(
      vec2(imgUv.x * 2.5 - u_time * 0.012, imgUv.y * 3.1 - u_time * 0.004)
    );
    float wisp2 = fbm(
      vec2(imgUv.x * 4.7 - u_time * 0.022 + 3.7, imgUv.y * 5.5 - u_time * 0.008)
    );
    float wispDensity = smoothstep(0.42, 0.84, wisp1 * 0.56 + wisp2 * 0.44);

    vec3 coolSkyCloud = vec3(0.22, 0.27, 0.34);
    vec3 warmHorizonCloud = vec3(0.92, 0.83, 0.68);
    float warmth =
      (1.0 - smoothstep(0.22, 0.68, imgUv.y)) *
      smoothstep(0.28, 0.76, imgUv.x);
    vec3 skyCloudColor = mix(coolSkyCloud, warmHorizonCloud, warmth);

    // Subtle visibility without washing out dark upper-left text zone
    float leftFade = smoothstep(0.10, 0.45, imgUv.x) * 0.55 + 0.45;
    float wispAlpha =
      clamp(wispDensity * skyWispMask * leftFade * 0.22, 0.0, 0.26) *
      (1.0 - planetSphereMask * 0.65);

    color = mix(color, skyCloudColor, wispAlpha);
  }

  // Animated planetary rings: orbital phase wave + concentric particle shimmer
  if (ringBandMask > 0.001) {
    float angle = atan(ringEl.y, ringEl.x);
    float concentric = 0.5 + 0.5 * sin(rDist * 145.0);
    float orbitalWave =
      0.5 + 0.5 * sin(angle * 7.0 - u_time * 0.35 + rDist * 30.0);
    float dustNoise = snoise(
      vec2(angle * 9.0 - u_time * 0.48, rDist * 68.0)
    );
    float ringShimmer =
      smoothstep(0.38, 0.94, orbitalWave * 0.58 + dustNoise * 0.42) *
      (0.45 + 0.55 * concentric);
    color += vec3(0.94, 0.89, 0.80) * ringBandMask * ringShimmer * 0.16;
  }

  // Faint atmospheric cloud-band drift across sunlit side of planet sphere
  if (planetSphereMask > 0.001) {
    float sunlitSide = smoothstep(-0.04, 0.10, ringLocal.x);
    float bandDrift = snoise(
      vec2(ringLocal.x * 9.0 - u_time * 0.045, ringLocal.y * 26.0)
    );
    color +=
      vec3(0.90, 0.86, 0.78) *
      planetSphereMask *
      sunlitSide *
      smoothstep(0.15, 0.85, bandDrift) *
      0.06;
  }

  // Staggered horizontal drifting base fog bank (0.09..0.34)
  float fogBand =
    smoothstep(0.08, 0.165, imgUv.y) * (1.0 - smoothstep(0.22, 0.35, imgUv.y));
  if (fogBand > 0.001) {
    float drift1 = fbm(vec2(imgUv.x * 2.4 - u_time * 0.048, imgUv.y * 6.5 + 1.4));
    float drift2 = fbm(vec2(imgUv.x * 4.2 - u_time * 0.072 + 5.1, imgUv.y * 9.5 - 0.6));
    float drift3 = fbm(vec2(imgUv.x * 7.0 - u_time * 0.098 + 11.2, imgUv.y * 13.0));

    float mistField = drift1 * 0.48 + drift2 * 0.34 + drift3 * 0.18;
    float mistAlpha = clamp(
      fogBand * smoothstep(0.32, 0.78, mistField) * 0.40,
      0.0,
      0.42
    );

    vec3 coolSlateMist = vec3(0.56, 0.62, 0.70);
    vec3 warmPortalMist = vec3(0.93, 0.85, 0.72);
    vec3 fogColor = mix(
      coolSlateMist,
      warmPortalMist,
      smoothstep(0.40, 0.74, imgUv.x)
    );

    color = mix(color, fogColor, mistAlpha);
  }

  gl_FragColor = vec4(color, 1.0);
}
`;

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string,
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function HomeAtmosphere() {
  const path = usePathname();
  const isHome = path === "/";
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const slideOffsetRef = useRef(0);
  const currentOffsetRef = useRef(0);
  const deckVisibleRef = useRef(true);

  useEffect(() => {
    if (!isHome) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl =
      (canvas.getContext("webgl2", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
      }) as WebGLRenderingContext | null);

    if (!gl) return;

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    gl.useProgram(program);

    const posLoc = gl.getAttribLocation(program, "a_position");
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTex = gl.getUniformLocation(program, "u_tex");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uImgResolution = gl.getUniformLocation(program, "u_imgResolution");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uParallaxY = gl.getUniformLocation(program, "u_parallaxY");
    const uWaveSpeed = gl.getUniformLocation(program, "u_waveSpeed");
    const uWaveAmplitude = gl.getUniformLocation(program, "u_waveAmplitude");
    const uWaveFrequency = gl.getUniformLocation(program, "u_waveFrequency");

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

    let textureReady = false;
    let imgWidth = 2720;
    let imgHeight = 1530;

    let rafId: number | null = null;
    let disposed = false;
    let elapsed = 0;
    let lastStamp = 0;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const width = Math.max(1, Math.floor(window.innerWidth * dpr));
      const height = Math.max(1, Math.floor(window.innerHeight * dpr));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    const drawFrame = (timeSec: number) => {
      if (disposed || !textureReady) return;
      gl.uniform1i(uTex, 0);
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uImgResolution, imgWidth, imgHeight);
      gl.uniform1f(uTime, timeSec);
      gl.uniform1f(uParallaxY, currentOffsetRef.current);
      gl.uniform1f(uWaveSpeed, 1.35);
      gl.uniform1f(uWaveAmplitude, 0.011);
      gl.uniform1f(uWaveFrequency, 28.0);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const stopLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const tick = (now: number) => {
      rafId = null;
      if (disposed || !textureReady) return;

      const delta = lastStamp ? Math.min((now - lastStamp) / 1000, 0.1) : 0.016;
      lastStamp = now;

      currentOffsetRef.current +=
        (slideOffsetRef.current - currentOffsetRef.current) * 0.12;

      const isParallaxSettled =
        Math.abs(slideOffsetRef.current - currentOffsetRef.current) < 0.0005;
      if (isParallaxSettled) {
        currentOffsetRef.current = slideOffsetRef.current;
      }

      const shouldAnimate = !document.hidden && deckVisibleRef.current;

      if (shouldAnimate) {
        elapsed += delta;
        canvas.dataset.utime = elapsed.toFixed(3);
      }

      drawFrame(elapsed);

      if (shouldAnimate || !isParallaxSettled) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        lastStamp = 0;
      }
    };

    const ensureLoop = () => {
      if (!textureReady || disposed) return;
      if (rafId === null) {
        lastStamp = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const img = new window.Image();
    img.src = "/images/hero-monolith.jpeg";
    img.onload = () => {
      if (disposed) return;
      imgWidth = img.naturalWidth || 2720;
      imgHeight = img.naturalHeight || 1530;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      textureReady = true;
      canvas.style.opacity = "1";
      resize();
      ensureLoop();
    };

    const onSlideChange = (e: Event) => {
      const idx = (e as CustomEvent<number>).detail;
      if (typeof idx !== "number") return;
      slideOffsetRef.current = idx * 0.018;
      ensureLoop();
    };

    let deckObserver: IntersectionObserver | null = null;
    const deckEl = document.querySelector(".eo-deck");
    if (deckEl && "IntersectionObserver" in window) {
      deckObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          deckVisibleRef.current = entry.isIntersecting;
          if (entry.isIntersecting) {
            ensureLoop();
          }
        },
        { threshold: 0.01 },
      );
      deckObserver.observe(deckEl);
    }

    const onVisibility = () => {
      if (document.hidden) {
        stopLoop();
      } else if (deckVisibleRef.current) {
        ensureLoop();
      }
    };

    const onResize = () => {
      resize();
      if (textureReady) drawFrame(elapsed);
    };

    resize();
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("deck-slide-change", onSlideChange);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      disposed = true;
      stopLoop();
      deckObserver?.disconnect();
      window.removeEventListener("resize", onResize);
      window.removeEventListener("deck-slide-change", onSlideChange);
      document.removeEventListener("visibilitychange", onVisibility);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [isHome]);

  if (!isHome) return null;

  return (
    <div
      className="eo-backdrop fixed inset-0 w-full h-full z-0 pointer-events-none"
      aria-hidden="true"
    >
      <canvas
        ref={canvasRef}
        className="eo-shader-canvas w-full h-full block pointer-events-none"
        style={{ opacity: 0 }}
      />
      <div className="eo-backdrop-scrim" />
    </div>
  );
}
