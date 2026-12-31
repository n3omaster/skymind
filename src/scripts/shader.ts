/**
 * Hero background: a domain-warped noise field rendered in a single WebGL
 * fragment shader. Draws at reduced resolution, pauses when off screen or when
 * the tab is hidden, and renders one still frame under reduced motion.
 */

const VERTEX = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}`;

const FRAGMENT = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  p += (u_mouse - 0.5) * 0.14;
  float t = u_time * 0.05;

  vec2 q = vec2(fbm(p * 1.5 + vec2(0.0, t)), fbm(p * 1.5 + vec2(5.2, 1.3) - t));
  vec2 r = vec2(
    fbm(p * 1.3 + 2.6 * q + vec2(1.7, 9.2) + t * 1.3),
    fbm(p * 1.3 + 2.6 * q + vec2(8.3, 2.8) - t)
  );
  float f = fbm(p * 1.2 + 3.0 * r);

  vec3 ink = vec3(0.027, 0.024, 0.051);
  vec3 col = ink;
  col = mix(col, vec3(0.30, 0.22, 0.85), smoothstep(0.2, 0.85, f));
  col = mix(col, vec3(0.66, 0.33, 0.97), smoothstep(0.35, 0.9, length(q)) * 0.75);
  col = mix(col, vec3(0.35, 0.82, 1.0), smoothstep(0.5, 0.95, r.y * f * 1.9) * 0.8);

  // Glow rises from the bottom centre; the top stays dark for the header and copy.
  float horizon = smoothstep(1.05, 0.05, uv.y);
  float focus = exp(-2.2 * pow(length(vec2(p.x * 0.55, uv.y - 0.05)), 2.0));
  float mask = clamp(horizon * 0.5 + focus * 0.9, 0.0, 1.0);
  col = mix(ink, col, mask * 0.9);

  // Film grain keeps the gradients from banding.
  col += (hash(gl_FragCoord.xy + fract(u_time) * 100.0) - 0.5) * 0.035;

  gl_FragColor = vec4(col, 1.0);
}`;

function compile(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.warn('[shader]', gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/** Returns false when WebGL is unavailable so the caller can keep its CSS fallback. */
export function initShader(canvas: HTMLCanvasElement): boolean {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return false;

  const vs = compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl.createProgram();
  if (!vs || !fs || !program) return false;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
  gl.useProgram(program);

  // One oversized triangle covers the viewport.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(program, 'a_pos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const uRes = gl.getUniformLocation(program, 'u_res');
  const uTime = gl.getUniformLocation(program, 'u_time');
  const uMouse = gl.getUniformLocation(program, 'u_mouse');

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // The field is soft, so half resolution is indistinguishable and far cheaper.
  const SCALE = 0.5;
  const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 };
  let visible = true;
  let frame = 0;
  const start = performance.now();

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr * SCALE));
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr * SCALE));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
  };

  const draw = (now: number) => {
    mouse.x += (mouse.tx - mouse.x) * 0.04;
    mouse.y += (mouse.ty - mouse.y) * 0.04;
    gl.uniform2f(uRes, canvas.width, canvas.height);
    gl.uniform1f(uTime, (now - start) / 1000 + 20);
    gl.uniform2f(uMouse, mouse.x, mouse.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const loop = (now: number) => {
    frame = 0;
    if (!visible || document.hidden) return;
    draw(now);
    frame = requestAnimationFrame(loop);
  };

  const play = () => {
    if (!frame && !reduceMotion) frame = requestAnimationFrame(loop);
  };

  resize();
  draw(performance.now());
  canvas.classList.add('is-live');

  new ResizeObserver(() => {
    resize();
    if (reduceMotion) draw(performance.now());
  }).observe(canvas);

  new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    play();
  }).observe(canvas);

  document.addEventListener('visibilitychange', play);

  window.addEventListener(
    'pointermove',
    (event) => {
      mouse.tx = event.clientX / window.innerWidth;
      mouse.ty = 1 - event.clientY / window.innerHeight;
    },
    { passive: true },
  );

  play();
  return true;
}
