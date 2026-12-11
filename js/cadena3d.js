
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
    { t: 'Esmeralda', d: 'Piedra verde de corte esmeralda: sus facetas escalonadas atrapan la luz y cambian de brillo al moverla.', spec: [['Corte', 'Esmeralda'], ['Color', 'Verde intenso']] },
    { t: 'Engaste en oro 18K', d: 'Un marco de oro 18K rodea la piedra para sujetarla firme y protegerla de golpes.', spec: [['Oro', '18K'], ['Engaste', 'Bisel']] },
    { t: 'Cadena de eslabones', d: 'Eslabones ovalados entrelazados y soldados uno a uno: la cadena es flexible y se acomoda al cuello.', spec: [['Unión', 'Soldada'], ['Giro', 'Flexible']] },
    { t: 'Broche reforzado', d: 'Cierre seguro que se abre fácil con los dedos y es difícil que se suelte solo.', spec: [['Cierre', 'Seguro'], ['Uso', 'Diario']] }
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
    var o = { p: gl.createBuffer(), n: gl.createBuffer(), i: gl.createBuffer(), c: g.idx.length, raw: g };
    gl.bindBuffer(gl.ARRAY_BUFFER, o.p); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.pos), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, o.n); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(g.nor), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(g.idx), gl.STATIC_DRAW);
    return o;
  }


  var VS = 'attribute vec3 aP;attribute vec3 aN;uniform mat4 uM;uniform mat4 uVP;varying vec3 vN;varying vec3 vW;varying vec3 vL;' +
    'void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vL=aP;vN=mat3(uM)*aN;gl_Position=uVP*w;}';
  var hpf = gl.getShaderPrecisionFormat && gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER, gl.HIGH_FLOAT);
  var PREC = (hpf && hpf.precision > 0) ? 'highp' : 'mediump';
  var FS = 'precision ' + PREC + ' float;varying vec3 vN;varying vec3 vW;varying vec3 vL;uniform sampler2D uTex;uniform vec3 uCam;uniform vec3 uF0;uniform float uR;uniform mat4 uM;uniform float uMat;uniform float uEnv;' +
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
    'void main(){vec3 n=normalize(vN);vec3 v=normalize(uCam-vW);if(dot(n,v)<0.)n=-n;' +
    'float nv=max(dot(n,v),0.);vec3 r=reflect(-v,n);vec3 c;' +
    'if(uMat<.5){' +
    'vec3 F=uF0+(1.-uF0)*pow(1.-nv,5.);' +
    (lowPower ? 'vec3 e=env(r);' : 'vec3 t1=normalize(cross(r,vec3(0.,1.,.001)));vec3 t2=cross(r,t1);float s=uR*.5;vec3 e=(env(r)*2.+env(normalize(r+t1*s))+env(normalize(r-t1*s))+env(normalize(r+t2*s))+env(normalize(r-t2*s)))/6.;') +
    'c=F*e*(.55+.45*smoothstep(0.,.5,nv))+.012;' +
    '}else{' +
    'vec3 ax=normalize(mat3(uM)*vec3(0.,0.,1.));vec3 ins=refract(-v,n,.66);vec3 d2=reflect(ins,ax);' +
    'vec3 e2=min(env(normalize(d2)),vec3(2.5));vec3 L=normalize(vec3(.4,.6,.7));' +
    'float fa=.3+.7*max(dot(n,normalize(vec3(-.3,.5,.8))),0.);' +
    'vec2 uv=vL.xy*vec2(1.25,1.0)+.5+ins.xy*.07;vec3 tx=texture2D(uTex,uv).rgb;tx*=tx;float lm=dot(tx,vec3(.3,.59,.11));' +
    'vec3 body=tx*vec3(.2,.36,.24)*(.4+fa)+vec3(.02,.2,.1)*e2*(.25+lm*.9);' +
    'float Fr=.04+.96*pow(1.-nv,5.);' +
    'c=body+Fr*env(r)*.55+vec3(.9,1.,.95)*pow(max(dot(r,L),0.),60.)*.55+.006;' +
'}' +
    'c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(.4545));gl_FragColor=vec4(c,1.);}';
  function sh(t, s) { var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; }
  var prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link'); }
  catch (err) { root.classList.add('cv--nogl'); return; }
  gl.useProgram(prog);
  var aP = gl.getAttribLocation(prog, 'aP'), aN = gl.getAttribLocation(prog, 'aN');
  var uM = gl.getUniformLocation(prog, 'uM'), uVP = gl.getUniformLocation(prog, 'uVP'), uCam = gl.getUniformLocation(prog, 'uCam'), uF0 = gl.getUniformLocation(prog, 'uF0'), uR = gl.getUniformLocation(prog, 'uR'), uMat = gl.getUniformLocation(prog, 'uMat'), uEnv = gl.getUniformLocation(prog, 'uEnv');
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0, 0, 0, 0);
  var tex = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 90, 45, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.uniform1i(gl.getUniformLocation(prog, 'uTex'), 0);
  try {
    var timg = new Image();
    timg.onload = function () {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, timg);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.MIRRORED_REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.MIRRORED_REPEAT);
    };
    timg.src = 'data:image/jpeg;base64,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'; /* incrustada: así funciona también abriendo el archivo en la computadora */
  } catch (e) { }

  /* ===== Geometría: collar de oro con esmeralda (ligero: ~25 mil triángulos) ===== */
  var WR = 0.03, WB = 0.05, OY = 0.56, CY = -0.665, HW = 0.27, HH = 0.38, CH = 0.1;
  function curve(a) { var c = Math.cos(a), s = Math.sin(a); return [0.95 * s * (0.8 + 0.2 * c), 1.2 * c, -0.38 * (1 + c) / 2]; }
  var SM = 1400, cum = [0], cpts = [curve(0)], k;
  for (k = 1; k <= SM; k++) { var q = curve(k / SM * Math.PI * 2), pq = cpts[k - 1]; cpts.push(q); cum.push(cum[k - 1] + Math.hypot(q[0] - pq[0], q[1] - pq[1], q[2] - pq[2])); }
  var LT = cum[SM];
  function at(s) {
    s = ((s % LT) + LT) % LT; var lo = 0, hi = SM, mid;
    while (hi - lo > 1) { mid = (lo + hi) >> 1; if (cum[mid] <= s) lo = mid; else hi = mid; }
    var f = (s - cum[lo]) / ((cum[hi] - cum[lo]) || 1), A = cpts[lo], B = cpts[hi];
    return [A[0] + (B[0] - A[0]) * f, A[1] + (B[1] - A[1]) * f, A[2] + (B[2] - A[2]) * f];
  }
  var N = Math.round(LT / 0.15); if (N % 2) N++;
  var PIT = LT / N, LS = PIT / 2 + WR - WB;
  var gLink = upload(tube3((function (st) { return function (u) { var q = st(u); return [q[0], q[1], 0]; }; })(stadium(LS, WB)), lowPower ? 20 : 28, lowPower ? 8 : 10, WR, [0, 0, 1], true));
  var items = [], j;
  function linkFrame(j) {
    var sp = j * PIT, P = at(sp), A = at(sp + 0.01), B = at(sp - 0.01);
    var Tv = norm([A[0] - B[0], A[1] - B[1], A[2] - B[2]]), N0 = norm(cross(Tv, [0, 0, 1])), B0 = cross(Tv, N0);
    P[1] += OY;
    return j % 2 ? frame(Tv, B0, N0, P) : frame(Tv, N0, B0, P);
  }
  for (j = 0; j < N; j++) items.push({ g: gLink, m: linkFrame(j), mat: 0 });

  /* broche: cilindro pequeño sobre el eslabón 0 (parte de atrás del collar) */
  var gBarrel = upload(tube3(function (u) { return [-0.11 + 0.22 * u, 0, 0]; }, 14, 14, capped(0.055, 0.22), [0, 0, 1], false));
  var bf = linkFrame(0); items.push({ g: gBarrel, m: bf, mat: 0 });

  /* dije: argolla + engaste + esmeralda */
  var MP = frame([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, -1.2 + OY, 0]);
  var MD = frame([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, -1.2 + OY + CY, 0]);
  var gBail = upload(tube3(function (u) { var a = u * Math.PI * 2; return [0, -0.04 + 0.13 * Math.cos(a), 0.13 * Math.sin(a)]; }, 40, 10, 0.03, [1, 0, 0], true));
  var gBead = upload(sphere(0.05, 12, 16));
  function oct(w, h, c) { return [[w, h - c], [w - c, h], [-(w - c), h], [-w, h - c], [-w, -(h - c)], [-(w - c), -h], [w - c, -h], [w, -(h - c)]]; }
  function chaikin(P, n) { while (n--) { var o = [], i, a, c, M = P.length; for (i = 0; i < M; i++) { a = P[i]; c = P[(i + 1) % M]; o.push([.75 * a[0] + .25 * c[0], .75 * a[1] + .25 * c[1]], [.25 * a[0] + .75 * c[0], .25 * a[1] + .75 * c[1]]); } P = o; } return P; }
  var OUT = chaikin(oct(HW + 0.05, HH + 0.05, CH + 0.04), 3);
  var gBezel = upload(tube3(function (u) { u = ((u % 1) + 1) % 1; var M = OUT.length, f = u * M, i = Math.floor(f), t = f - i, a = OUT[i % M], c = OUT[(i + 1) % M]; return [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t, 0.02]; }, 64, 10, 0.045, [0, 0, 1], true));
  function plate(P, z0, z1) {
    var pos = [], nor = [], idx = [], M = P.length, i, a, c, t, l;
    for (i = 0; i <= M; i++) {
      a = P[(i + 1) % M]; c = P[(i + M - 1) % M]; t = [a[0] - c[0], a[1] - c[1]]; l = Math.hypot(t[0], t[1]) || 1;
      var p0 = P[i % M], nx = t[1] / l, ny = -t[0] / l;
      pos.push(p0[0], p0[1], z0, p0[0], p0[1], z1); nor.push(nx, ny, 0, nx, ny, 0);
    }
    for (i = 0; i < M; i++) { var q0 = i * 2; idx.push(q0, q0 + 1, q0 + 2, q0 + 1, q0 + 3, q0 + 2); }
    var base = pos.length / 3; pos.push(0, 0, z0); nor.push(0, 0, -1);
    for (i = 0; i < M; i++) { pos.push(P[i][0], P[i][1], z0); nor.push(0, 0, -1); }
    for (i = 0; i < M; i++) idx.push(base, base + 1 + i, base + 1 + (i + 1) % M);
    return { pos: pos, nor: nor, idx: idx };
  }
  var gPlate = upload(plate(OUT, -0.07, 0));
  function stone() {
    var sc = [1, 0.8, 0.6, 0.42], zs = [0, 0.07, 0.12, 0.15], L = sc.map(function (s) { return oct(HW * s, HH * s, CH * s); });
    var pos = [], nor = [], idx = [], kk, i;
    function face(V) {
      var u = [V[1][0] - V[0][0], V[1][1] - V[0][1], V[1][2] - V[0][2]], w = [V[V.length - 1][0] - V[0][0], V[V.length - 1][1] - V[0][1], V[V.length - 1][2] - V[0][2]];
      var n = norm(cross(u, w)); if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
      var b0 = pos.length / 3; V.forEach(function (p) { pos.push(p[0], p[1], p[2]); nor.push(n[0], n[1], n[2]); });
      for (var t = 1; t < V.length - 1; t++) idx.push(b0, b0 + t, b0 + t + 1);
    }
    for (kk = 0; kk < 3; kk++) for (i = 0; i < 8; i++) {
      var a0 = L[kk][i], a1 = L[kk][(i + 1) % 8], c0 = L[kk + 1][i], c1 = L[kk + 1][(i + 1) % 8];
      face([[a0[0], a0[1], zs[kk]], [a1[0], a1[1], zs[kk]], [c1[0], c1[1], zs[kk + 1]], [c0[0], c0[1], zs[kk + 1]]]);
    }
    face(L[3].map(function (p) { return [p[0], p[1], zs[3]]; }));
    return { pos: pos, nor: nor, idx: idx };
  }
  var gStone = upload(stone());
  items.push({ g: gBail, m: MP, mat: 0 }, { g: gBead, m: mul(MP, frame([1, 0, 0], [0, 1, 0], [0, 0, 1], [0, -0.2, 0])), mat: 0 }, { g: gBezel, m: MD, mat: 0 }, { g: gPlate, m: MD, mat: 0 }, { g: gStone, m: MD, mat: 1 });

  (function () {
    var P = [], Nn = [], I = [], uniq = [], stoneItem = null;
    items.forEach(function (it) {
      if (it.mat === 1) { stoneItem = it; return; }
      var r = it.g.raw, m = it.m, base = P.length / 3, i, q;
      for (i = 0; i < r.pos.length; i += 3) { q = xf(m, [r.pos[i], r.pos[i + 1], r.pos[i + 2]]); P.push(q[0], q[1], q[2]); q = xfn(m, [r.nor[i], r.nor[i + 1], r.nor[i + 2]]); Nn.push(q[0], q[1], q[2]); }
      for (i = 0; i < r.idx.length; i++) I.push(r.idx[i] + base);
      if (uniq.indexOf(it.g) < 0) uniq.push(it.g);
    });
    uniq.forEach(function (g) { gl.deleteBuffer(g.p); gl.deleteBuffer(g.n); gl.deleteBuffer(g.i); g.raw = null; });
    var gold = upload({ pos: P, nor: Nn, idx: I }); gold.raw = null; stoneItem.g.raw = null;
    items = [{ g: gold, m: [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1], mat: 0 }, stoneItem];
  })();

  var evenJ = Math.round(N * 0.33); if (evenJ % 2) evenJ++;
  var lp = linkFrame(evenJ), cp0 = linkFrame(0);
  var HS = [
    { p: [0, -1.2 + OY + CY, 0.17], n: [0, 0, 1] },
    { p: [0.2, -1.2 + OY + CY + HH + 0.05, 0.07], n: norm([0, 0.45, 0.9]) },
    { p: [lp[12], lp[13], lp[14] + WR], n: [0, 0, 1] },
    { p: [cp0[12], cp0[13] + 0.04, cp0[14] - 0.06], n: norm([0, 0.2, -1]) }
  ];
  var FOCUS = [[0, -1.2 + OY + CY, 0.1], [0, -1.2 + OY, 0], [cp0[12], cp0[13], cp0[14]]];
  for (j = 0; j < N; j += 3) { var lf = linkFrame(j); FOCUS.push([lf[12], lf[13], lf[14]]); }

  var HS0 = HS.map(function (h) { return { p: h.p.slice(), n: h.n.slice() }; });
  var hsBox = root.querySelector('.cv__hs');
  var pts = [], sel = -1;
  HS.forEach(function (h, k) {
    var el = document.createElement('button'); el.type = 'button'; el.className = 'cv__pt'; el.setAttribute('aria-label', INFO[k].t);
    el.innerHTML = '<i></i><span class="cv__lb"><b>' + INFO[k].t + '</b><em>' + INFO[k].d + '</em></span>';
    el.addEventListener('click', function (e) { e.stopPropagation(); select(sel === k ? -1 : k); }); hsBox.appendChild(el); pts.push(el);
  });

  var HOME = { yaw: 0.35, pitch: 0.2, zoom: 1, tx: 0, ty: 0, tz: 0 };
  var cur = { yaw: HOME.yaw, pitch: HOME.pitch, zoom: HOME.zoom, tx: 0, ty: 0, tz: 0 }, tgt = { yaw: HOME.yaw, pitch: HOME.pitch, zoom: HOME.zoom, tx: 0, ty: 0, tz: 0 };
  var auto = !reduce, lastTouch = 0, vel = 0, W = 1, H = 1, FOV = 0.62;
  function wrap(a) { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; }
  function select(k) {
    sel = k;
    pts.forEach(function (e, j) { e.classList.toggle('is-on', j === k); });
    lastTouch = performance.now(); hint();
    if (k < 0) { tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; return; }
    var h = HS[k], n = h.n; tgt.yaw = cur.yaw + wrap(Math.atan2(n[0], n[2]) + (k === 3 ? 0.15 : 0.12) - cur.yaw); tgt.pitch = 0.2; tgt.zoom = (k < 2 ? 0.5 : 0.62);
    tgt.tx = h.p[0] * 0.8; tgt.ty = h.p[1] * 0.8; tgt.tz = h.p[2] * 0.8; auto = false; setAutoBtn();
  }
  function hint() { var h = document.getElementById('cv-hint'); if (h) h.classList.add('is-gone'); }
  var autoBtn = document.getElementById('cv-auto');
  function setAutoBtn() { autoBtn.classList.toggle('is-on', auto); autoBtn.setAttribute('aria-pressed', auto); }
  setAutoBtn();
  autoBtn.addEventListener('click', function () { auto = !auto; forceAuto = auto; setAutoBtn(); if (auto) { select(-1); tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; lastTouch = performance.now(); } });
  document.getElementById('cv-reset').addEventListener('click', function () { tgt.yaw = cur.yaw + wrap(HOME.yaw - cur.yaw); tgt.pitch = HOME.pitch; tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; auto = !reduce; setAutoBtn(); });

  var ptrs = {}, pinch0 = 0, zoom0 = 1, mid0 = null, vpLast = null, viewLast = null, distLast = 4, downAt = null, lastTap = { t: 0, x: 0, y: 0 };
  function pcount() { return Object.keys(ptrs).length; }
  function cl(v, a, c) { return Math.max(a, Math.min(c, v)); }
  function pair() { var k = Object.keys(ptrs), a = ptrs[k[0]], c = ptrs[k[1]]; return { d: Math.hypot(a.x - c.x, a.y - c.y), x: (a.x + c.x) / 2, y: (a.y + c.y) / 2 }; }
  /* doble toque / doble clic: acerca suavemente a la zona tocada (otra vez = vuelve) */
  function focusAt(px, py) {
    if (!vpLast || !G) return;
    var rc = canvas.getBoundingClientRect(), best = null, bd = 1e9;
    FOCUS.forEach(function (p0) {
      var q = xf(G, p0);
      var cx = vpLast[0] * q[0] + vpLast[4] * q[1] + vpLast[8] * q[2] + vpLast[12], cy = vpLast[1] * q[0] + vpLast[5] * q[1] + vpLast[9] * q[2] + vpLast[13], cw = vpLast[3] * q[0] + vpLast[7] * q[1] + vpLast[11] * q[2] + vpLast[15];
      var sx = rc.left + (cx / cw * 0.5 + 0.5) * rc.width, sy = rc.top + (1 - (cy / cw * 0.5 + 0.5)) * rc.height, d = Math.hypot(sx - px, sy - py);
      if (d < bd) { bd = d; best = q; }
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
    var dpr = Math.min(window.devicePixelRatio || 1, dprCap) * qS, w = root.clientWidth, h = root.clientHeight;
    W = Math.max(1, Math.round(w * dpr)); H = Math.max(1, Math.round(h * dpr));
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    gl.viewport(0, 0, W, H);
  }
  var M16 = new Float32Array(16), VP16 = new Float32Array(16), EYE3 = new Float32Array(3);
  var hover = false, qS = 1, qAcc = 0, qN = 0;
  var hoverC = false, hoverP = 0, forceAuto = false;
  canvas.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') hoverC = true; });
  canvas.addEventListener('pointerleave', function () { hoverC = false; lastTouch = performance.now(); });
  pts.forEach(function (el) {
    el.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') hoverP++; });
    el.addEventListener('pointerleave', function () { hoverP = Math.max(0, hoverP - 1); lastTouch = performance.now(); });
  });
  var tourK = -1, tourT = 0, tourNext = 0, tourYaw = -9;
  var visible = false, raf = 0, tPrev = 0, T = 0, prevYaw = HOME.yaw, prevPitch = HOME.pitch, G = null;
  var sw = { y: 0, vy: 0, x: 0, vx: 0 };
  var physics = !reduce;
  var targetFrameMs = lowPower ? 1000 / 30 : 0;
  var lastDraw = 0;
  function rotX(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]; }
  function rotY(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]; }
  function frameLoop(t) {
    raf = 0; if (!visible || document.hidden) { tPrev = 0; return; }
    if (!auto) forceAuto = false;
    if (hoverP > 0) hoverP = pts.filter(function (e) { return e.matches(':hover'); }).length;
    hover = (hoverC && !forceAuto) || hoverP > 0;
    var conv = Math.abs(tgt.yaw - cur.yaw) + Math.abs(tgt.pitch - cur.pitch) + Math.abs(tgt.zoom - cur.zoom) + Math.abs(tgt.tx - cur.tx) + Math.abs(tgt.ty - cur.ty) + Math.abs(tgt.tz - cur.tz);
    var busy = pcount() > 0 || (auto && !hover) || Math.abs(vel) > 0.0004 || conv > 0.0005 || Math.abs(sw.vy) + Math.abs(sw.y) + Math.abs(sw.vx) + Math.abs(sw.x) > 0.002;
    var minMs = busy ? targetFrameMs : Math.max(targetFrameMs, physics ? 33 : 66);
    if (minMs && lastDraw && t - lastDraw < minMs - 2) { raf = requestAnimationFrame(frameLoop); return; }
    lastDraw = t;
    var dt = tPrev ? Math.min(0.05, (t - tPrev) / 1000) : 1 / 30; tPrev = t; T += dt;
    if (busy) { qAcc += dt; if (++qN >= 45) { var avg = qAcc / qN; qAcc = 0; qN = 0; if (avg > (targetFrameMs ? targetFrameMs * 1.4 / 1000 : 0.024) && qS > 0.62) { qS = Math.max(0.62, qS * 0.85); resize(); } } } else { qAcc = 0; qN = 0; }
    var k = 1 - Math.exp(-dt * 6.2), f60 = dt * 60;
    if (auto && !pcount() && !hover && tourK < 0) { tgt.yaw += 0.004 * f60 * ((HS[tourNext] && HS[tourNext].f !== undefined && HS[tourNext].f < 0.1) ? 2.2 : 1); }
    else if (!pcount() && Math.abs(vel) > 0.0004) { tgt.yaw += vel * f60; vel *= Math.pow(0.94, f60); }
    cur.yaw += (tgt.yaw - cur.yaw) * k; cur.pitch += (tgt.pitch - cur.pitch) * k; cur.zoom += (tgt.zoom - cur.zoom) * k;
    cur.tx += (tgt.tx - cur.tx) * k; cur.ty += (tgt.ty - cur.ty) * k; cur.tz += (tgt.tz - cur.tz) * k;
    /* balanceo suave del collar al mover */
    var yv = cl((cur.yaw - prevYaw) / dt, -6, 6), pv = cl((cur.pitch - prevPitch) / dt, -4, 4); prevYaw = cur.yaw; prevPitch = cur.pitch;
    if (physics) {
      sw.vy += ((cl(-yv * 0.03, -0.12, 0.12) - sw.y) * 55 - sw.vy * 5.5) * dt; sw.y += sw.vy * dt;
      sw.vx += ((cl(pv * 0.025, -0.1, 0.1) - sw.x) * 55 - sw.vx * 5.5) * dt; sw.x += sw.vx * dt;
    }
    G = mul(rotY(sw.y + (physics ? 0.012 * Math.sin(T * 0.7) : 0)), rotX(sw.x + (physics ? 0.008 * Math.sin(T * 0.53 + 1) : 0)));
    items[0].w = G; items[1].w = mul(G, items[1].m);
    for (var q2 = 0; q2 < HS.length; q2++) { HS[q2].p = xf(G, HS0[q2].p); HS[q2].n = xfn(G, HS0[q2].n); }
    var envRot = physics ? 0.2 * Math.sin(T * 0.15) : 0;
    var asp = W / H, dist = Math.max(2.15, 1.45 / Math.min(1.2, asp)) / Math.tan(FOV / 2) * cur.zoom;
    var cp = Math.cos(cur.pitch), eye = [cur.tx + dist * Math.sin(cur.yaw) * cp, cur.ty + dist * Math.sin(cur.pitch), cur.tz + dist * Math.cos(cur.yaw) * cp];
    var view = lookAt(eye, [cur.tx, cur.ty, cur.tz], [0, 1, 0]), vp = mul(persp(FOV, asp, 1, 80), view);
    viewLast = view; vpLast = vp; distLast = dist;
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    VP16.set(vp); EYE3.set(eye); gl.uniformMatrix4fv(uVP, false, VP16); gl.uniform3fv(uCam, EYE3); gl.uniform3f(uF0, 1.0, 0.67, 0.24); gl.uniform1f(uR, 0.12); gl.uniform1f(uEnv, envRot);
    var last = null, it;
    for (var n = 0; n < items.length; n++) {
      it = items[n];
      if (it.g !== last) { gl.bindBuffer(gl.ARRAY_BUFFER, it.g.p); gl.enableVertexAttribArray(aP); gl.vertexAttribPointer(aP, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, it.g.n); gl.enableVertexAttribArray(aN); gl.vertexAttribPointer(aN, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, it.g.i); last = it.g; }
      gl.uniform1f(uMat, it.mat); M16.set(it.w); gl.uniformMatrix4fv(uM, false, M16); gl.drawElements(gl.TRIANGLES, it.g.c, gl.UNSIGNED_SHORT, 0);
    }
    if (auto && !pcount() && sel < 0) {
      if (!hover) {
        tourT += dt;
        if (tourK < 0) {
          if (tourT > 1.2 && cur.zoom > 0.9 && (tourYaw < -8 || Math.abs(wrap(cur.yaw - tourYaw)) > 0.6)) {
            for (var tq = 0; tq < 1; tq++) {
              var tk = (tourNext + tq) % HS.length;
              if ((HS[tk].f || 0) > 0.55) {
                var th = HS[tk], tn = th.n; tourK = tk; tourT = 0; pts[tk].classList.add('is-on');
                tgt.yaw = cur.yaw + wrap(Math.atan2(tn[0], tn[2]) + 0.12 - cur.yaw); tgt.pitch = 0.2; tgt.zoom = (tk < 2 ? 0.5 : 0.62);
                tgt.tx = th.p[0] * 0.8; tgt.ty = th.p[1] * 0.8; tgt.tz = th.p[2] * 0.8;
                break;
              }
            }
          }
        } else if (tourT > 5.5) {
          pts[tourK].classList.remove('is-on'); tourNext = (tourK + 1) % HS.length; tourK = -1; tourT = 0; tourYaw = cur.yaw;
          tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; tgt.pitch = HOME.pitch;
        }
      }
    } else if (tourK >= 0) { if (tourK !== sel) pts[tourK].classList.remove('is-on'); tourK = -1; tourT = 0; tourYaw = cur.yaw; }
    var cw = root.clientWidth, ch = root.clientHeight;
    var c0w = vp[15], c0x = (vp[12] / c0w * 0.5 + 0.5) * cw, c0y = (1 - (vp[13] / c0w * 0.5 + 0.5)) * ch;
    for (var j = 0; j < HS.length; j++) {
      var h = HS[j], x = h.p[0], y = h.p[1], z = h.p[2];
      var cx = vp[0] * x + vp[4] * y + vp[8] * z + vp[12], cy = vp[1] * x + vp[5] * y + vp[9] * z + vp[13], cw_ = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
      var sx = (cx / cw_ * 0.5 + 0.5) * cw, sy = (1 - (cy / cw_ * 0.5 + 0.5)) * ch;
      var dv = norm([eye[0] - x, eye[1] - y, eye[2] - z]), f = dot(dv, h.n), o = Math.max(0, Math.min(1, (f + 0.2) / 0.3));
      h.f = f; var el = pts[j]; var tr = 'translate(' + sx.toFixed(1) + 'px,' + sy.toFixed(1) + 'px)', op = o.toFixed(2), pe = o > 0.3 ? 'auto' : 'none';
      if (el.__tr !== tr) { el.style.transform = tr; el.__tr = tr; }
      if (el.__op !== op) { el.style.opacity = op; el.__op = op; }
      if (el.__pe !== pe) { el.style.pointerEvents = pe; el.__pe = pe; }
      var ddx = c0x - sx, ddy = c0y - sy, horiz = Math.abs(ddx) >= Math.abs(ddy) * 0.6, lf = horiz && ddx < 0;
      var ck = (lf ? 1 : 0) + (!horiz && ddy > 0 ? 2 : 0) + (!horiz && ddy <= 0 ? 4 : 0);
      if (el.__ck !== ck) { el.classList.toggle('is-left', lf); el.classList.toggle('is-below', !horiz && ddy > 0); el.classList.toggle('is-above', !horiz && ddy <= 0); el.__ck = ck; }
      var mw = Math.round(Math.max(110, Math.min(240, horiz ? (lf ? sx : cw - sx) - 28 : 2 * Math.min(sx, cw - sx) - 16))) + 'px';
      if (el.__mw !== mw) { el.style.setProperty('--mw', mw); el.__mw = mw; }
    }
    if (!reduce && auto === false && !pcount() && performance.now() - lastTouch > 9000 && sel < 0 && !hover) { auto = true; tgt.zoom = 1; tgt.tx = tgt.ty = tgt.tz = 0; }
    raf = requestAnimationFrame(frameLoop);
  }
  function kick() { if (!raf && visible) raf = requestAnimationFrame(frameLoop); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; root.classList.toggle('is-off', !visible); if (visible) { resize(); kick(); } }, { threshold: 0.05 }).observe(root); else { visible = true; kick(); }
  if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); }).observe(root); else window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', kick);
  resize();
  window.__cv = { cur: cur, tgt: tgt, select: select };
})();
