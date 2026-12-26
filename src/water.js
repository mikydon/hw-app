// Rings on water (fx_rings; 1.11.0, Michael, Dec 26: "make the circles on the water realistic, like circles on water, and give
// them no colour"). Modelled from photos of drops on a pond: every drop sends out a whole packet of waves around a calm middle,
// seen from the side they are ellipses, every wave has a bright side (the sky) and a dark one (the bank), and two sets of
// rings go through each other. looks/s_wave.webp (tools/looks/water.py) holds how the surface moves after one drop, solved
// from the equations of water; here the slopes of all drops are added up for every point and lit. Only white and black.
const VS = "attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}";
const N = 6; // drops at a time at most
// u = box in px, w = where the camera stands (y0, f, px of a cm in the middle), d = drops: x, y in cm on the water, time 0..1, strength
const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 u;uniform vec4 w;uniform vec4 d[${N}];
vec2 ground(vec2 q){float z=w.x*w.y/(q.y+w.x);return vec2((q.x-u.x*.5)*z/w.y,-z)/w.z;}
void main(){vec2 q=vec2(v.x*.5+.5,.5-v.y*.5)*u,g=ground(q),s=vec2(0.);float h=0.;
for(int i=0;i<${N};i++){if(d[i].w>0.){vec2 e=g-d[i].xy;float r=length(e);vec4 c=texture2D(t,vec2(r/64.,d[i].z));
float a=d[i].w/sqrt(1.+r*.16);s+=e/max(r,.05)*(c.r-.50196)*2.*a;h+=(c.g-.50196)*2.*a;}}
float l=s.y*.72-s.x*.4+h*.5;
float o=1.-exp(-abs(l)*w.w);o*=l>0.?.6:.55;gl_FragColor=vec4(vec3(l>0.?o:0.),o);}`;
// how strong the waves of one drop are over its life: a quick start, then weaker and weaker until they are gone
export const waveForce = e => Math.min(1, e / 0.05) * (1 - e) ** 1.1 * (0.55 + 0.45 * Math.exp(-e * 4));
let pic = null;
const wave = () => pic || (pic = new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { pic = null; no(new Error("wave")); }; i.src = "looks/s_wave.webp"; }));
export const SECS = 2; // seconds of real water in the picture
// where a point of the box lies on the water, in cm (the same as `ground` in the shader)
export function ground(x, y, W, H, k) { const y0 = Math.max(H * 2.2, W * 1.5), f = (H / 2 + y0) * 1.95, z = (y0 * f) / (y + y0), m = (y0 * f) / (H / 2 + y0), px = (4.3 * k * m) / f; return { x: ((x - W / 2) * z) / f / px, z: -z / px, y0, f, px }; }
// draws into `cv`; resolves to null without WebGL or without the picture
export async function water(cv) {
  let gl = null; try { gl = window.__hwNoWater ? null : cv.getContext("webgl", { alpha: true, antialias: false, depth: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: "low-power" }); } catch { gl = null; }
  if (!gl) return null;
  let im; try { im = await wave(); } catch { return null; }
  const sh = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
  gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P);
  if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null;
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(P, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const U = n => gl.getUniformLocation(P, n), uu = U("u"), uw = U("w"), ud = U("d"), D = new Float32Array(N * 4);
  return {
    // drops = [x, y, age 0..1, strength] in px of the box; res = pixels per px
    draw(W, H, k, drops, res) {
      if (gl.isContextLost()) return false;
      const w = Math.max(1, Math.round(W * res)), h = Math.max(1, Math.round(H * res)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const G = ground(0, 0, W, H, k); D.fill(0);
      drops.slice(0, N).forEach((d, i) => { const g = ground(d[0], d[1], W, H, k); D.set([g.x, g.z, d[2], d[3]], i * 4); });
      gl.viewport(0, 0, w, h); gl.uniform2f(uu, W, H); gl.uniform4f(uw, G.y0, G.f, G.px, 3.1); gl.uniform4fv(ud, D); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
    },
    end() { const x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); },
  };
}
