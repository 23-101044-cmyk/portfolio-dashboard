import { useEffect, useRef } from "react";
import { useFrame, reduced } from "../hooks/useFrame";
import "./TopoBg.css";

// shared with the preloader and page transitions:
// cover = how far down the screen the navy sheet reaches, only = draw just the sheet
export const topo = { cover: 99999, only: 1, wave: 0 };

const MODES = {
  light: { bg: [[240, 238, 233], [30, 26, 46], [18, 16, 24]], ln: [[30, 26, 46, .09], [201, 182, 255, .17], [240, 238, 233, .07]], fl: [[230, 225, 248], [43, 37, 66], [30, 27, 42]] },
  dark: { bg: [[18, 16, 24], [30, 26, 46], [24, 21, 34]], ln: [[240, 238, 233, .08], [201, 182, 255, .17], [240, 238, 233, .07]], fl: [[34, 29, 52], [43, 37, 66], [36, 32, 52]] },
};

const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const FRAG = `#extension GL_OES_standard_derivatives : enable
precision highp float;
uniform vec2 uRes;uniform float uDpr,uTime,uScroll,uCover,uOnly,uN,uWave,uRad;
uniform vec4 uB[10];uniform vec3 uM[12];
uniform vec3 uBg0,uBg1,uBg2,uFl0,uFl1,uFl2;uniform vec4 uLn0,uLn1,uLn2;
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;}
vec4 mod289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 permute(vec4 x){return mod289(((x*34.)+1.)*x);}
vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);
vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);
vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=mod289(i);
vec4 p=permute(permute(permute(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));
float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);
vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);
vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
vec4 nm=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=nm.x;p1*=nm.y;p2*=nm.z;p3*=nm.w;
vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;
return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
void main(){
vec2 px=vec2(gl_FragCoord.x,uRes.y-gl_FragCoord.y)/uDpr;
float edge=uCover+uWave*28.*sin(px.x/150.+uTime*2.3);
float t=0.,rv=0.;
if(px.y<edge){t=1.;}else{
 if(uOnly>.5){gl_FragColor=vec4(0.);return;}
 for(int i=0;i<10;i++){if(float(i)>=uN)break;vec4 b=uB[i];if(px.y>=b.x&&px.y<b.y){t=b.z;rv=b.w;}}
}
vec3 bg=uBg0,fl=uFl0;vec4 ln=uLn0;
if(t>.5&&t<1.5){bg=uBg1;fl=uFl1;ln=uLn1;}else if(t>1.5){bg=uBg2;fl=uFl2;ln=uLn2;}
vec2 q=vec2(px.x,px.y+uScroll)/640.;
if(px.y<edge&&uOnly>.5)q=px/640.;
float n=snoise(vec3(q,uTime*.035))*.72+snoise(vec3(q*2.3+11.,uTime*.05))*.22;
float lv=n*4.2;float f=fract(lv);float d=min(f,1.-f);
float w=fwidth(lv);
float line=1.-smoothstep(w*.55,w*1.5,d);
float mk=0.;
if(rv>.5){for(int i=0;i<12;i++){vec3 mm=uM[i];vec2 dd=px-mm.xy;mk+=mm.z*exp(-dot(dd,dd)/(2.*uRad*uRad));}}
float band=mod(floor(lv),2.);
float e=mk+n*.45;float fe=fwidth(e)*1.2;float fa=smoothstep(.5-fe,.5+fe,e)*band;
vec3 col=mix(bg,fl,fa);
col=mix(col,ln.rgb,line*ln.a*(1.+fa*.6));
gl_FragColor=vec4(col,1.);
}`;

const NAMES = ["uRes", "uDpr", "uTime", "uScroll", "uCover", "uOnly", "uN", "uWave", "uRad", "uB", "uM", "uBg0", "uBg1", "uBg2", "uFl0", "uFl1", "uFl2", "uLn0", "uLn1", "uLn2"];

// the moving topographic lines behind every section.
// a section tells it which colour band it is with data-t (0 paper, 1 navy, 2 black)
// and data-r="1" when the cursor should fill in the shapes
function TopoBg() {
  const canvasRef = useRef(null);
  const gl = useRef(null);
  const trail = useRef([]);

  useEffect(() => {
    const cv = canvasRef.current;
    let ctx = null;
    const U = {};
    try {
      ctx = cv.getContext("webgl", { antialias: false });
      if (!ctx || !ctx.getExtension("OES_standard_derivatives")) throw new Error("no webgl");
      const make = (type, src) => {
        const s = ctx.createShader(type);
        ctx.shaderSource(s, src);
        ctx.compileShader(s);
        if (!ctx.getShaderParameter(s, ctx.COMPILE_STATUS)) throw new Error(ctx.getShaderInfoLog(s));
        return s;
      };
      const prog = ctx.createProgram();
      ctx.attachShader(prog, make(ctx.VERTEX_SHADER, VERT));
      ctx.attachShader(prog, make(ctx.FRAGMENT_SHADER, FRAG));
      ctx.linkProgram(prog);
      ctx.useProgram(prog);
      const buf = ctx.createBuffer();
      ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
      ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
      const loc = ctx.getAttribLocation(prog, "p");
      ctx.enableVertexAttribArray(loc);
      ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
      NAMES.forEach((k) => (U[k] = ctx.getUniformLocation(prog, k)));
      gl.current = { ctx, U, dpr: 1, mode: "" };
    } catch (err) {
      document.documentElement.classList.add("nogl");
      cv.style.display = "none";
      topo.cover = 0;
      return;
    }

    const size = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = window.innerWidth * dpr;
      cv.height = window.innerHeight * dpr;
      ctx.viewport(0, 0, cv.width, cv.height);
      gl.current.dpr = dpr;
    };
    size();
    window.addEventListener("resize", size);
    const move = (e) => {
      trail.current.unshift({ x: e.clientX, y: e.clientY, s: 1 });
      if (trail.current.length > 11) trail.current.pop();
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("resize", size);
      window.removeEventListener("pointermove", move);
    };
  }, []);

  useFrame((t) => {
    const g = gl.current;
    if (!g) return;
    const { ctx, U } = g;
    const mode = document.documentElement.dataset.mode || "light";
    if (mode !== g.mode) {
      g.mode = mode;
      const M = MODES[mode];
      const c = (a) => a.slice(0, 3).map((v) => v / 255);
      [0, 1, 2].forEach((i) => {
        ctx.uniform3fv(U["uBg" + i], c(M.bg[i]));
        ctx.uniform3fv(U["uFl" + i], c(M.fl[i]));
        ctx.uniform4fv(U["uLn" + i], [...c(M.ln[i]), M.ln[i][3]]);
      });
    }
    const bands = [];
    document.querySelectorAll("[data-t]").forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight || bands.length >= 40) return;
      bands.push(r.top, r.bottom, +el.dataset.t, el.dataset.r ? 1 : 0);
    });
    const count = bands.length / 4;
    while (bands.length < 40) bands.push(0, 0, 0, 0);
    trail.current.forEach((p) => (p.s *= 0.965));
    const W = window.innerWidth, H = window.innerHeight;
    const marks = [W * (0.5 + 0.32 * Math.sin(t / 5200)), H * (0.45 + 0.25 * Math.sin(t / 3900 + 1)), 0.9];
    for (let i = 0; i < 11; i++) {
      const p = trail.current[i];
      marks.push(p ? p.x : -999, p ? p.y : -999, p ? p.s * 0.75 : 0);
    }
    const cv = canvasRef.current;
    cv.classList.toggle("ontop", topo.only > 0.5);
    ctx.uniform2f(U.uRes, cv.width, cv.height);
    ctx.uniform1f(U.uDpr, g.dpr);
    ctx.uniform1f(U.uTime, reduced() ? 0 : t / 1000);
    ctx.uniform1f(U.uScroll, window.scrollY);
    ctx.uniform1f(U.uCover, topo.cover);
    ctx.uniform1f(U.uOnly, topo.only);
    ctx.uniform1f(U.uN, count);
    ctx.uniform1f(U.uWave, topo.wave);
    ctx.uniform1f(U.uRad, Math.min(190, W * 0.22));
    ctx.uniform4fv(U.uB, new Float32Array(bands));
    ctx.uniform3fv(U.uM, new Float32Array(marks));
    ctx.drawArrays(ctx.TRIANGLES, 0, 3);
  });

  return <canvas ref={canvasRef} className="topobg ontop" aria-hidden="true" />;
}

export default TopoBg;
