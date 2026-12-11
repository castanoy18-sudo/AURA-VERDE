
(function () {
  var root = document.getElementById('cv'); if (!root) return;
  var canvas = root.querySelector('canvas');
  var cores = navigator.hardwareConcurrency || 8;
  var memory = navigator.deviceMemory || 8;
  var smallScreen = window.matchMedia && window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  var lowPower = memory <= 4 || cores <= 4 || (smallScreen && cores <= 6);
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var reduce = lowPower || reduceMotion;
  if (lowPower) document.body.classList.add('low-power');

  var INFO = [
    { t: 'Eslabón cubano', d: 'Cada eslabón se forma y se pule a mano hasta quedar liso y brillante, sin rebabas ni cantos que raspen.', spec: [['Tipo', 'Cubana'], ['Grosor', '3 mm']] },
    { t: 'Unión entrelazada', d: 'Los eslabones van encadenados uno dentro de otro y soldados uno a uno, así la cadena no se abre ni se deforma.', spec: [['Unión', 'Soldada'], ['Giro', 'Flexible']] },
    { t: 'Broche de langosta', d: 'Cierre reforzado con seguro de resorte: se abre fácil con los dedos y es difícil que se suelte solo.', spec: [['Cierre', 'Langosta'], ['Seguro', 'Resorte']] },
    { t: 'Oro 18K', d: 'Oro de 18 quilates con acabado pulido espejo: color cálido y profundo.', spec: [['Pureza', '18K'], ['Acabado', 'Espejo']] }
  ];

  var gl = canvas.getContext('webgl', {
    antialias: !lowPower,
    alpha: true,
    premultipliedAlpha: true,
    powerPreference: 'low-power'
  });
  if (!gl) { root.classList.add('cv--nogl'); return; }

  function mul(a, b) { var o = new Array(16), i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) o[j * 4 + i] = a[i] * b[j * 4] + a[4 + i] * b[j * 4 + 1] + a[8 + i] * b[j * 4 + 2] + a[12 + i] * b[j * 4 + 3]; return o; }
  function persp(f, a, n, fa) { var t = 1 / Math.tan(f / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, 2 * fa * n / (n - fa), 0]; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function lookAt(e, c, u) { var z = norm([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = norm(cross(u, z)), y = cross(z, x); return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]; }
  function frame(T, Y, Z, p) { return [T[0], T[1], T[2], 0, Y[0], Y[1], Y[2], 0, Z[0], Z[1], Z[2], 0, p[0], p[1], p[2], 1]; }
  function xf(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]]; }
  function xfn(m, p) { return [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]]; }

  function stadium(s, b) {
    var P = 4 * s + 2 * Math.PI * b;
    return function (u) {
      u = ((u % 1) + 1) % 1; var d = u * P, a;
      if (d < 2 * s) return [-s + d, b];
      d -= 2 * s; if (d < Math.PI * b) { a = Math.PI / 2 - d / b; return [s + b * Math.cos(a), b * Math.sin(a)]; }
      d -= Math.PI * b; if (d < 2 * s) return [s - d, -b];
      d -= 2 * s; a = -Math.PI / 2 - d / b; return [-s + b * Math.cos(a), b * Math.sin(a)];
    };
  }
  var SQ_K = 2 / 2.35;
  function tube(fn, nu, nv, ra, rz) {
    rz = rz || ra;
    var pos = [], nor = [], idx = [], i, j, e = 1e-4;
    for (i = 0; i <= nu; i++) {
      var u = i / nu, c = fn(u), c1 = fn(u + e), c0 = fn(u - e);
      var tx = c1[0] - c0[0], ty = c1[1] - c0[1], l = Math.hypot(tx, ty); tx /= l; ty /= l;
      var Nx = ty, Ny = -tx;
      for (j = 0; j <= nv; j++) {
        var ph = j / nv * Math.PI * 2, cp = Math.cos(ph), sp = Math.sin(ph);
        var ec = sgn(cp) * Math.pow(Math.abs(cp), SQ_K), es = sgn(sp) * Math.pow(Math.abs(sp), SQ_K);
        var wN = sgn(cp) * Math.pow(Math.abs(cp), 2 - SQ_K) / ra, wZ = sgn(sp) * Math.pow(Math.abs(sp), 2 - SQ_K) / rz, wl = Math.hypot(wN, wZ) || 1;
        nor.push(wN * Nx / wl, wN * Ny / wl, wZ / wl);
        pos.push(c[0] + ra * ec * Nx, c[1] + ra * ec * Ny, rz * es);
      }
    }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    return { pos: pos, nor: nor, idx: idx };
  }
  function tube3(fn, nu, nv, rf, ref, closed) {
    var rr = typeof rf === 'function' ? rf : function () { return rf; };
    var pos = [], nor = [], idx = [], e = 1e-4, i, j;
    for (i = 0; i <= nu; i++) {
      var u = i / nu, ua = closed ? u + e : Math.min(1, u + e), ub = closed ? u - e : Math.max(0, u - e);
      var P = fn(u), A = fn(ua), B = fn(ub);
      var Tv = norm([A[0] - B[0], A[1] - B[1], A[2] - B[2]]), ds = Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]) || 1;
      var Nv = norm(cross(ref, Tv)), Bv = cross(Tv, Nv), r = rr(u), sl = (rr(ua) - rr(ub)) / ds;
      for (j = 0; j <= nv; j++) {
        var ph = j / nv * Math.PI * 2, cp = Math.cos(ph), sp = Math.sin(ph);
        var nx = cp * Nv[0] + sp * Bv[0], ny = cp * Nv[1] + sp * Bv[1], nz = cp * Nv[2] + sp * Bv[2];
        pos.push(P[0] + r * nx, P[1] + r * ny, P[2] + r * nz);
        var m = norm([nx - sl * Tv[0], ny - sl * Tv[1], nz - sl * Tv[2]]); nor.push(m[0], m[1], m[2]);
      }
    }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    return { pos: pos, nor: nor, idx: idx };
  }
  function capped(r, len) { return function (u) { var d = Math.min(u * len, (1 - u) * len); if (d >= r) return r; var k = (r - d) / r; return r * Math.sqrt(Math.max(0, 1 - k * k)); }; }
  function sgn(v) { return v < 0 ? -1 : 1; }
  function sphere(r, nu, nv) {
    var pos = [], nor = [], idx = [], i, j;
    for (i = 0; i <= nu; i++) { var th = i / nu * Math.PI; for (j = 0; j <= nv; j++) { var ph = j / nv * Math.PI * 2; var x = Math.sin(th) * Math.cos(ph), y = Math.cos(th), z = Math.sin(th) * Math.sin(ph); nor.push(x, y, z); pos.push(r * x, r * y, r * z); } }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    return { pos: pos, nor: nor, idx: idx };
  }
  function upload(g) {
    var o = { p: gl.createBuffer(), n: gl.createBuffer(), i: gl.createBuffer(), c: g.idx.length };
    gl.bindBuffer(gl.ARRAY_BUFFER, o.p); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.pos), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.n); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.nor), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.idx), gl.STATIC_DRAW);
    return o;
  }

  var VS = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uVP;varying vec3 vN;varying vec3 vW;varying vec3 vL;' +
    'void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vL=aP;vN=mat3(uM)*aN;gl_Position=uVP*w;}';
  var FS = 'precision highp float;varying vec3 vN;varying vec3 vW;varying vec3 vL;uniform vec3 uCam;uniform vec3 uF0;uniform float uR;uniform mat4 uM;uniform float uSeed;uniform float uMicro;uniform float uEnv;' +
    /* ruido de micro-superficie (en espacio local del eslabón: no "nada" al girar) */
    'float hs(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}' +
    'float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);' +
    'return mix(mix(mix(hs(i),hs(i+vec3(1.,0.,0.)),f.x),mix(hs(i+vec3(0.,1.,0.)),hs(i+vec3(1.,1.,0.)),f.x),f.y),' +
    'mix(mix(hs(i+vec3(0.,0.,1.)),hs(i+vec3(1.,0.,1.)),f.x),mix(hs(i+vec3(0.,1.,1.)),hs(i+vec3(1.,1.,1.)),f.x),f.y),f.z);}' +
    'float bump(vec3 p){return vn(p*46.)*.65+vn(p*135.)*.35;}' +
    /* estudio de joyería: softboxes rectangulares con borde suave */
    'float da(float a,float b){return abs(mod(a-b+3.14159265,6.2831853)-3.14159265);}' +
    'float bx(float az,float y,float a0,float y0,float w,float h,float s){return (1.-smoothstep(w-s,w,da(az,a0)))*(1.-smoothstep(h-s,h,abs(y-y0)));}' +
    'vec3 env(vec3 d){float ca=cos(uEnv),sa=sin(uEnv);d=vec3(ca*d.x+sa*d.z,d.y,-sa*d.x+ca*d.z);float y=d.y,az=atan(d.x,d.z);' +
    'vec3 c=mix(vec3(.045,.04,.035),vec3(.5,.52,.56),smoothstep(-.15,1.,y));' +
    'c=mix(vec3(.06,.045,.03)+.05*smoothstep(-1.,-.2,y),c,smoothstep(-.25,.08,y));' +
    'c+=vec3(.5,.32,.15)*.22*(1.-smoothstep(-.9,-.15,y));' +
    'c+=vec3(2.8,2.75,2.6)*smoothstep(.6,.92,y);' +
    'c+=vec3(4.,3.9,3.7)*bx(az,y,.9,.38,.34,.4,.2);' +
    'c+=vec3(2.1,2.3,2.7)*bx(az,y,-1.1,.3,.3,.45,.2);' +
    'c+=vec3(3.4,3.3,3.1)*(bx(az,y,2.55,.25,.06,.6,.05)+bx(az,y,-2.55,.25,.06,.6,.05));' +
    'c+=vec3(1.7,1.35,.9)*bx(az,y,3.14159,.2,.32,.32,.2);return c;}' +
    'void main(){vec3 n=normalize(vN);vec3 v=normalize(uCam-vW);' +
    'vec3 p=vL+vec3(uSeed*7.31,uSeed*3.17,uSeed*5.53);float e0=.012,b0=bump(p);' +
    'vec3 g=vec3(bump(p+vec3(e0,0.,0.))-b0,bump(p+vec3(0.,e0,0.))-b0,bump(p+vec3(0.,0.,e0))-b0)/e0;' +
    'vec3 wg=mat3(uM)*g;wg-=n*dot(wg,n);n=normalize(n+wg*.0009*uMicro);' +
    'float rough=uR+uMicro*.03*vn(p*7.);' +
    'vec3 r=reflect(-v,n);float nv=max(dot(n,v),0.);' +
    'vec3 f0=uF0*(1.+(fract(sin(uSeed*12.9898)*43758.5453)-.5)*.05);vec3 F=f0+(1.-f0)*pow(1.-nv,5.);' +
    'vec3 rd=normalize(mix(r,n,rough));vec3 t1=normalize(cross(rd,vec3(0.,1.,.001)));vec3 t2=cross(rd,t1);float s=rough*.55;' +
    'vec3 e=(env(rd)*2.+env(normalize(rd+t1*s))+env(normalize(rd-t1*s))+env(normalize(rd+t2*s))+env(normalize(rd-t2*s)))/6.;' +
    'vec3 c=F*e*(.55+.45*smoothstep(0.,.5,nv))+.012;' +
    'c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));gl_FragColor=vec4(c,1.);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link'); }
  catch (err) { root.classList.add('cv--nogl'); return; }
  gl.useProgram(prog);
  var aP = gl.getAttribLocation(prog, 'aP'), aN = gl.getAttribLocation(prog, 'aN');
  var uM = gl.getUniformLocation(prog, 'uM'), uVP = gl.getUniformLocation(prog, 'uVP'), uCam = gl.getUniformLocation(prog, 'uCam'), uF0 = gl.getUniformLocation(prog, 'uF0'), uR = gl.getUniformLocation(prog, 'uR'), uSeed = gl.getUniformLocation(prog, 'uSeed'), uMicro = gl.getUniformLocation(prog, 'uMicro'), uEnv = gl.getUniformLocation(prog, 'uEnv');
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);

  var ra = 0.17, rz = 0.12, b = 0.46, s = 0.42, L = 2 * s + 2 * b + 2 * ra, p = L - 4 * ra + 0.05, N = 24;
  var R = p / (2 * Math.sin(Math.PI / N));
  var gLink = upload(tube(stadium(s, b), lowPower ? 150 : 220, lowPower ? 26 : 40, ra, rz));
  var items = [], CL = 6, i;
  function slotFrame(idx) { var th = idx / N * Math.PI * 2, T = [-Math.sin(th), Math.cos(th), 0], Rr = [Math.cos(th), Math.sin(th), 0], Z = [0, 0, 1], pos = [R * Rr[0], R * Rr[1], 0]; return (idx % 2 === 0) ? frame(T, Rr, Z, pos) : frame(T, Z, Rr, pos); }
  function linkPt(idx, local) { return xf(slotFrame(idx), local); }
  for (i = 0; i < N; i++) { if (i === CL || i === CL + 1) continue; items.push({ g: gLink, m: slotFrame(i), base: slotFrame(i), i: i, s: i + 1 }); }

  var tipE = linkPt(CL - 1, [s + b, 0, 0]), tipF = linkPt(CL + 2, [-(s + b), 0, 0]);
  var ux = tipF[0] - tipE[0], uy = tipF[1] - tipE[1], dd = Math.hypot(ux, uy); ux /= dd; uy /= dd;
  var Mc = frame([ux, uy, 0], [-uy, ux, 0], [0, 0, 1], tipE);          /* origen en el eslabón anterior, x hacia el eslabón siguiente */
  var Rt = 0.38, Ccx = dd - Rt, rcl = 0.28, bx0 = 0.52, bx1 = Ccx - 0.02, BW = 0.35, BH = 0.19, KK = 0.8;
  function bT(x) { return Math.max(0, Math.min(1, (x - bx0) / (bx1 - bx0))); }
  function bW(x) { return BW * Math.pow(Math.sin(Math.PI * Math.pow(bT(x), KK)), 0.55); }
  function bH(x) { return BH * Math.pow(Math.sin(Math.PI * Math.pow(bT(x), KK)), 0.5); }
  function bodyGeo() {
    var nu = lowPower ? 56 : 80, nv = lowPower ? 38 : 56, pos = [], nor = [], idx = [], i, j, ex = 2 / 2.5;
    function P(u, v) { var x = bx0 + (bx1 - bx0) * (1 - Math.cos(Math.PI * u)) / 2, a = v * Math.PI * 2, c = Math.cos(a), sn = Math.sin(a); return [x, bW(x) * sgn(c) * Math.pow(Math.abs(c), ex), bH(x) * sgn(sn) * Math.pow(Math.abs(sn), ex)]; }
    for (i = 0; i <= nu; i++) for (j = 0; j <= nv; j++) {
      var u = i / nu, v = j / nv, q = P(u, v), a1 = P(Math.min(1, u + 1e-3), v), a0 = P(Math.max(0, u - 1e-3), v), c1 = P(u, v + 1e-3), c0 = P(u, v - 1e-3);
      var n = cross([c1[0] - c0[0], c1[1] - c0[1], c1[2] - c0[2]], [a1[0] - a0[0], a1[1] - a0[1], a1[2] - a0[2]]), l = Math.hypot(n[0], n[1], n[2]);
      if (l < 1e-12) n = [i === 0 ? -1 : 1, 0, 0]; else n = [n[0] / l, n[1] / l, n[2] / l];
      pos.push(q[0], q[1], q[2]); nor.push(n[0], n[1], n[2]);
    }
    for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, bb = a + nv + 1; idx.push(a, bb, a + 1, bb, bb + 1, a + 1); }
    return { pos: pos, nor: nor, idx: idx };
  }
  var gBody = upload(bodyGeo());
  var gJump = upload(tube3(function (u) { var a = u * Math.PI * 2; return [0.09 + 0.36 * Math.cos(a), 0.36 * Math.sin(a), 0]; }, 72, 20, 0.06, [0, 0, 1], true));
  var gEye = upload(tube3(function (u) { var a = u * Math.PI * 2; return [0.43 + 0.16 * Math.cos(a), 0, 0.16 * Math.sin(a)]; }, 48, 18, 0.06, [0, 1, 0], true));
  var gTail = upload(tube3(function (u) { var a = u * Math.PI * 2; return [dd + Rt * Math.cos(a), 0, Rt * Math.sin(a)]; }, 72, 20, 0.07, [0, 1, 0], true));
  var ph0 = 165 * Math.PI / 180, ph1 = -62 * Math.PI / 180;
  var gClaw = upload(tube3(function (u) { var a = ph0 + (ph1 - ph0) * u; return [Ccx + rcl * Math.cos(a), rcl * Math.sin(a), 0]; }, 56, 22, capped(0.11, rcl * (ph0 - ph1)), [0, 0, 1], false));
  var xp0 = bx1 - 0.42, L0 = [xp0 - 0.62, -bW(xp0 - 0.62) - 0.10, 0], L1 = [xp0, -bW(xp0) - 0.05, 0], Ct = [Ccx + rcl * Math.cos(ph1), rcl * Math.sin(ph1), 0];
  function seg(A, B, r) { var len = Math.hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]); return upload(tube3(function (u) { return [A[0] + (B[0] - A[0]) * u, A[1] + (B[1] - A[1]) * u, A[2] + (B[2] - A[2]) * u]; }, 24, 18, capped(r, len), [0, 0, 1], false)); }
  var gLever = seg(L0, L1, 0.1), gPin = seg(L1, Ct, 0.05);
  var gRiv = upload(sphere(0.06, 14, 20));
  [gBody, gJump, gEye, gTail, gClaw, gLever, gPin].forEach(function (g) { items.push({ g: g, m: Mc, s: 61 }); });
  var xr = bx0 + (bx1 - bx0) * 0.5;
  items.push({ g: gRiv, m: mul(Mc, frame([1, 0, 0], [0, 1, 0], [0, 0, 1], [xr, 0, bH(xr) - 0.012])) });
  items.push({ g: gRiv, m: mul(Mc, frame([1, 0, 0], [0, 1, 0], [0, 0, 1], [xr, 0, -bH(xr) + 0.012])) });

  var midU = (function () { var a = linkPt(3, [0, 0, 0]), c = linkPt(4, [0, 0, 0]); return [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, 0.42]; })();
  var HS = [
    { p: linkPt(0, [0, b, rz + 0.01]), n: [0, 0, 1] },
    { p: midU, n: [0, 0, 1] },
    { p: xf(Mc, [xr - 0.25, 0, bH(xr - 0.25) + 0.04]), n: [0, 0, 1] },
    { p: linkPt(12, [0, -b, -(rz + 0.01)]), n: [0, 0, -1] }
  ];

  var HS0 = HS.map(function (h) { return { p: h.p.slice(), n: h.n.slice() }; });
  var hsBox = root.querySelector('.cv__hs');
  var pts = [], sel = -1;
  HS.forEach(function (h, k) {
    var el = document.createElement('button'); el.type = 'button'; el.className = 'cv__pt'; el.setAttribute('aria-label', INFO[k].t);
    el.innerHTML = '<i></i><span class="cv__lb"><b>' + INFO[k].t + '</b><em>' + INFO[k].d + '</em></span>';
    el.addEventListener('click', function (e) { e.stopPropagation(); select(sel === k ? -1 : k); }); hsBox.appendChild(el); pts.push(el);
  });
  function setLb(k) { pts[k].querySelector('b').textContent = INFO[k].t; pts[k].querySelector('em').textContent = INFO[k].d; }

  var HOME = { yaw: 0.55, pitch: 0.28, zoom: 1, tx: 0, ty: 0, tz: 0 };
  var cur = { yaw: HOME.yaw, pitch: HOME.pitch, zoom: HOME.zoom, tx: 0, ty: 0, tz: 0 }, tgt = { yaw: HOME.yaw, pitch: HOME.pitch, zoom: HOME.zoom, tx: 0, ty: 0, tz: 0 };
  var auto = !reduce, lastTouch = 0, vel = 0, W = 1, H = 1, FOV = 0.62;
  var metal = { f0: [1.0, 0.67, 0.24], r: 0.12 }, metalT = { f0: [1.0, 0.67, 0.24], r: 0.12 };
  function wrap(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
  function select(k) {
    sel = k;
    pts.forEach(function (e, j) { e.classList.toggle('is-on', j === k); });
    lastTouch = performance.now(); hint();
    if (k < 0) { tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; return; }
    var h = HS[k], n = h.n; tgt.yaw = cur.yaw + wrap(Math.atan2(n[0], n[2]) + (k === 3 ? 0.15 : 0.12) - cur.yaw); tgt.pitch = 0.2; tgt.zoom = (k === 2 ? 0.45 : 0.62);
    tgt.tx = h.p[0] * 0.8; tgt.ty = h.p[1] * 0.8; tgt.tz = h.p[2] * 0.8; auto = false; setAutoBtn();
  }
  function hint() { var h = document.getElementById('cv-hint'); if (h) h.classList.add('is-gone'); }
  var autoBtn = document.getElementById('cv-auto');
  function setAutoBtn() { autoBtn.classList.toggle('is-on', auto); autoBtn.setAttribute('aria-pressed', auto); }
  setAutoBtn();
  autoBtn.addEventListener('click', function () { auto = !auto; setAutoBtn(); if (auto) { tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; } });
  document.getElementById('cv-reset').addEventListener('click', function () { tgt.yaw = cur.yaw + wrap(HOME.yaw - cur.yaw); tgt.pitch = HOME.pitch; tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; auto = !reduce; setAutoBtn(); });

  var ptrs = {}, pinch0 = 0, zoom0 = 1, mid0 = null, vpLast = null, viewLast = null, distLast = 4, downAt = null, lastTap = { t: 0, x: 0, y: 0 };
  function pcount() { return Object.keys(ptrs).length; }
  function cl(v, a, c) { return Math.max(a, Math.min(c, v)); }
  function pair() { var k = Object.keys(ptrs), a = ptrs[k[0]], c = ptrs[k[1]]; return { d: Math.hypot(a.x - c.x, a.y - c.y), x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }; }
  /* doble toque / doble clic: acerca suavemente a la zona tocada (otra vez = vuelve) */
  function focusAt(px, py) {
    if (!vpLast) return;
    var rc = canvas.getBoundingClientRect(), best = null, bs = 1e9, bd = 1e9;
    items.forEach(function (it) {
      if (!it.w || (it.i === undefined && it.g !== gBody)) return;
      var q = it.i !== undefined ? xf(it.w, [0, 0, 0]) : xf(it.w, [(bx0 + bx1) / 2, 0, 0]);
      var cx = vpLast[0] * q[0] + vpLast[4] * q[1] + vpLast[8] * q[2] + vpLast[12], cy = vpLast[1] * q[0] + vpLast[5] * q[1] + vpLast[9] * q[2] + vpLast[13], cw = vpLast[3] * q[0] + vpLast[7] * q[1] + vpLast[11] * q[2] + vpLast[15];
      var sx = rc.left + (cx / cw * 0.5 + 0.5) * rc.width, sy = rc.top + (1 - (cy / cw * 0.5 + 0.5)) * rc.height, d = Math.hypot(sx - px, sy - py), sc = d + 6 * cw;
      if (sc < bs) { bs = sc; bd = d; best = q; }
    });
    if (!best || bd > 140) return;
    var near = Math.hypot(tgt.tx - best[0], tgt.ty - best[1], tgt.tz - best[2]) < 0.45 && tgt.zoom < 0.7;
    sel = -1; pts.forEach(function (e) { e.classList.remove('is-on'); });
    if (near) { tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; }
    else { tgt.tx = best[0]; tgt.ty = best[1]; tgt.tz = best[2]; tgt.zoom = 0.4; }
    auto = false; setAutoBtn(); hint(); lastTouch = performance.now();
  }
  canvas.addEventListener('pointerdown', function (e) {
    canvas.setPointerCapture(e.pointerId); ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
    if (pcount() === 2) { var pr = pair(); pinch0 = pr.d; zoom0 = tgt.zoom; mid0 = { x: pr.x, y: pr.y }; downAt = null; }
    else if (pcount() === 1) downAt = { x: e.clientX, y: e.clientY, t: performance.now(), moved: 0 };
    auto = false; setAutoBtn(); vel = 0; hint(); lastTouch = performance.now();
  });
  canvas.addEventListener('pointermove', function (e) {
    var q = ptrs[e.pointerId]; if (!q) return;
    var dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY;
    if (pcount() === 1) {
      if (downAt) downAt.moved += Math.abs(dx) + Math.abs(dy);
      if (e.shiftKey || e.buttons === 2) { panBy(dx, dy); }
      else { tgt.yaw -= dx * 0.0075; tgt.pitch = cl(tgt.pitch + dy * 0.006, -1.2, 1.2); vel = -dx * 0.0075; tgt.tx *= .96; tgt.ty *= .96; tgt.tz *= .96; }
    } else if (pcount() === 2) {
      var pr = pair();
      if (pinch0) tgt.zoom = cl(zoom0 * pinch0 / pr.d, 0.3, 1.5);
      if (mid0) { panBy(pr.x - mid0.x, pr.y - mid0.y); mid0 = { x: pr.x, y: pr.y }; }
    }
    lastTouch = performance.now();
  });
  function panBy(dx, dy) {
    if (!viewLast) return;
    var wp = 2 * distLast * Math.tan(FOV / 2) / Math.max(1, root.clientHeight);
    tgt.tx = cl(tgt.tx - (dx * viewLast[0] - dy * viewLast[1]) * wp, -2.4, 2.4);
    tgt.ty = cl(tgt.ty - (dx * viewLast[4] - dy * viewLast[5]) * wp, -2.4, 2.4);
    tgt.tz = cl(tgt.tz - (dx * viewLast[8] - dy * viewLast[9]) * wp, -2.4, 2.4);
  }
  function up(e) {
    var had = !!ptrs[e.pointerId]; delete ptrs[e.pointerId]; lastTouch = performance.now(); mid0 = null; pinch0 = 0;
    if (had && e.type === 'pointerup' && downAt && pcount() === 0 && downAt.moved < 8 && performance.now() - downAt.t < 350) {
      var now = performance.now();
      if (now - lastTap.t < 340 && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < 34) { focusAt(e.clientX, e.clientY); lastTap.t = 0; }
      else lastTap = { t: now, x: e.clientX, y: e.clientY };
    }
    if (pcount() === 0) downAt = null;
  }
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
  canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  canvas.addEventListener('wheel', function (e) { if (!e.ctrlKey && !e.metaKey) return; e.preventDefault(); tgt.zoom = cl(tgt.zoom * (1 + e.deltaY * 0.0012), 0.3, 1.5); auto = false; setAutoBtn(); hint(); lastTouch = performance.now(); }, { passive: false });
  canvas.addEventListener('keydown', function (e) { var st = 0.2; if (e.key === 'ArrowLeft') tgt.yaw -= st; else if (e.key === 'ArrowRight') tgt.yaw += st; else if (e.key === 'ArrowUp') tgt.pitch = Math.min(1.2, tgt.pitch - st); else if (e.key === 'ArrowDown') tgt.pitch = Math.max(-1.2, tgt.pitch + st); else if (e.key === '+' || e.key === '=') tgt.zoom = cl(tgt.zoom * 0.85, 0.3, 1.5); else if (e.key === '-') tgt.zoom = cl(tgt.zoom / 0.85, 0.3, 1.5); else return; e.preventDefault(); auto = false; setAutoBtn(); });
  canvas.tabIndex = 0;

  function resize() {
    var dprCap = lowPower ? (smallScreen ? 0.9 : 1.1) : (window.innerWidth < 760 ? 1.35 : 1.75);
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap), w = root.clientWidth, h = root.clientHeight;
    W = Math.max(1, Math.round(w * dpr)); H = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H);
  }
  var M16 = new Float32Array(16); /* matriz reutilizada: antes se creaba un Float32Array por eslabón y por frame (basura para el GC) */
  var visible = false, raf = 0, tPrev = 0, T = 0, prevYaw = HOME.yaw, prevPitch = HOME.pitch, energy = 0, G = null;
  var sw = { y: 0, vy: 0, x: 0, vx: 0 };
  var physics = !reduce;
  var targetFrameMs = lowPower ? 1000 / 30 : 0;
  var lastDraw = 0;
  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
  function frameLoop(t) {
    raf = 0; if (!visible || document.hidden) { tPrev = 0; return; }
    if (targetFrameMs && lastDraw && t - lastDraw < targetFrameMs) { raf = requestAnimationFrame(frameLoop); return; }
    lastDraw = t;
    var dt = tPrev ? Math.min(0.05, (t - tPrev) / 1000) : 1 / 30; tPrev = t; T += dt;
    var k = 1 - Math.exp(-dt * 6.2), f60 = dt * 60;
    if (auto && !pcount()) { tgt.yaw += 0.004 * f60; }
    else if (!pcount() && Math.abs(vel) > 0.0004) { tgt.yaw += vel * f60; vel *= Math.pow(0.94, f60); }
    cur.yaw += (tgt.yaw - cur.yaw) * k; cur.pitch += (tgt.pitch - cur.pitch) * k; cur.zoom += (tgt.zoom - cur.zoom) * k;
    cur.tx += (tgt.tx - cur.tx) * k; cur.ty += (tgt.ty - cur.ty) * k; cur.tz += (tgt.tz - cur.tz) * k;
    metal.r += (metalT.r - metal.r) * 0.1; for (var q = 0; q < 3; q++) metal.f0[q] += (metalT.f0[q] - metal.f0[q]) * 0.1;
    /* física ligera: inercia de la cadena + oscilación de eslabones (onda) */
    var yv = cl((cur.yaw - prevYaw) / dt, -6, 6), pv = cl((cur.pitch - prevPitch) / dt, -4, 4); prevYaw = cur.yaw; prevPitch = cur.pitch;
    energy += (Math.min(3, Math.abs(yv) + Math.abs(pv)) - energy) * Math.min(1, dt * 3);
    if (physics) {
      sw.vy += ((cl(-yv * 0.035, -0.16, 0.16) - sw.y) * 55 - sw.vy * 5.5) * dt; sw.y += sw.vy * dt;
      sw.vx += ((cl(pv * 0.03, -0.12, 0.12) - sw.x) * 55 - sw.vx * 5.5) * dt; sw.x += sw.vx * dt;
    }
    G = mul(rotY(sw.y + (physics ? 0.012 * Math.sin(T * 0.7) : 0)), rotX(sw.x + (physics ? 0.008 * Math.sin(T * 0.53 + 1) : 0)));
    var amp = physics ? 1 : 0, en = Math.min(1, energy);
    for (var m = 0; m < items.length; m++) {
      var im = items[m];
      if (im.i !== undefined) { var tw = cl(amp * (0.02 * Math.sin(im.i * 0.52 - T * 0.9) + 0.012 * Math.sin(im.i * 1.7 + T * 1.9) + en * 0.04 * Math.sin(im.i * 0.8 - T * 6)), -0.07, 0.07); im.w = mul(G, mul(im.base, rotX(tw))); }
      else im.w = mul(G, im.m);
    }
    for (var q2 = 0; q2 < HS.length; q2++) { HS[q2].p = xf(G, HS0[q2].p); HS[q2].n = xfn(G, HS0[q2].n); }
    var envRot = physics ? 0.2 * Math.sin(T * 0.15) : 0;
    var asp = W / H, fit = (R + 2.1) / Math.tan(FOV / 2) / Math.min(1, asp * 1.02), dist = fit * cur.zoom;
    var cp = Math.cos(cur.pitch), eye = [cur.tx + dist * Math.sin(cur.yaw) * cp, cur.ty + dist * Math.sin(cur.pitch), cur.tz + dist * Math.cos(cur.yaw) * cp];
    var view = lookAt(eye, [cur.tx, cur.ty, cur.tz], [0, 1, 0]), vp = mul(persp(FOV, asp, 1, 80), view);
    viewLast = view; vpLast = vp; distLast = dist;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(uVP, false, new Float32Array(vp)); gl.uniform3fv(uCam, new Float32Array(eye)); gl.uniform3fv(uF0, new Float32Array(metal.f0)); gl.uniform1f(uR, metal.r); gl.uniform1f(uMicro, lowPower ? 0.35 : 1.0); gl.uniform1f(uEnv, envRot);
    var last = null, it;
    for (var n = 0; n < items.length; n++) {
      it = items[n];
      if (it.g !== last) { gl.bindBuffer(gl.ARRAY_BUFFER, it.g.p); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, it.g.n); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.g.i); last = it.g; }
      gl.uniform1f(uSeed, it.s || 0); M16.set(it.w); gl.uniformMatrix4fv(uM, false, M16); gl.drawElements(gl.TRIANGLES, it.g.c, gl.UNSIGNED_SHORT, 0);
    }
    var cw = root.clientWidth, ch = root.clientHeight;
    var c0w = vp[15], c0x = (vp[12] / c0w * 0.5 + 0.5) * cw, c0y = (1 - (vp[13] / c0w * 0.5 + 0.5)) * ch;
    for (var j = 0; j < HS.length; j++) {
      var h = HS[j], x = h.p[0], y = h.p[1], z = h.p[2];
      var cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12], cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13], cw_ = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
      var sx = (cx / cw_ * 0.5 + 0.5) * cw, sy = (1 - (cy / cw_ * 0.5 + 0.5)) * ch;
      var dv = norm([eye[0] - x, eye[1] - y, eye[2] - z]), f = dot(dv, h.n), o = Math.max(0, Math.min(1, (f - 0.05) / 0.3));
      var el = pts[j]; var tr = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)', op = o.toFixed(2), pe = o > 0.5 ? 'auto' : 'none';
      if (el.__tr !== tr) { el.style.transform = tr; el.__tr = tr; }
      if (el.__op !== op) { el.style.opacity = op; el.__op = op; }
      if (el.__pe !== pe) { el.style.pointerEvents = pe; el.__pe = pe; }
      var ddx = c0x - sx, ddy = c0y - sy, horiz = Math.abs(ddx) >= Math.abs(ddy) * 0.6, lf = horiz && ddx < 0;
      var ck = (lf ? 1 : 0) + (!horiz && ddy > 0 ? 2 : 0) + (!horiz && ddy <= 0 ? 4 : 0);
      if (el.__ck !== ck) { el.classList.toggle('is-left', lf); el.classList.toggle('is-below', !horiz && ddy > 0); el.classList.toggle('is-above', !horiz && ddy <= 0); el.__ck = ck; }
      var mw = Math.round(Math.max(110, Math.min(240, horiz ? (lf ? sx : cw - sx) - 28 : 2 * Math.min(sx, cw - sx) - 16))) + 'px';
      if (el.__mw !== mw) { el.style.setProperty('--mw', mw); el.__mw = mw; }
    }
    if (!reduce && auto === false && !pcount() && performance.now() - lastTouch > 9000 && sel < 0) auto = true;
    raf = requestAnimationFrame(frameLoop);
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frameLoop); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; root.classList.toggle('is-off', !visible); if (visible) { resize(); kick(); } }, { threshold: 0.05 }).observe(root); else { visible = true; kick(); }
  if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); }).observe(root); else window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', kick);
  resize();
  window.__cv = { cur: cur, tgt: tgt, select: select };
})();
