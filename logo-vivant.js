// Logo Destino vivant : le D et le point en or liquide (métal poli qui ondule).
// Shader "liquid metal" de Paper (https://github.com/paper-design/liquid-logo), même réglages que Ride with Yan.
// Required Notice: Copyright Paper (https://paper.design). Licence PolyForm Shield 1.0.0 :
// https://polyformproject.org/licenses/shield/1.0.0
//
// Utilisation : <canvas class="logo-vivant" width="512" height="512"></canvas> puis ce script.
// Sans WebGL 2, ou avec « réduire les animations », le canvas est remplacé par le SVG fixe (data-repli).

const D = 'M66 152V54H122A74 74 0 0 1 122 202H116'

const VERT = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`

const FRAG = `#version 300 es
precision mediump float;
uniform vec2 uSize; uniform float u_time; uniform float u_patternScale; uniform float u_refraction;
uniform float u_edge; uniform float u_patternBlur; uniform float u_liquid; uniform sampler2D u_image_texture;
out vec4 fragColor;
#define PI 3.14159265358979323846
vec3 mod289(vec3 x){return x-floor(x*(1./289.))*289.;} vec2 mod289(vec2 x){return x-floor(x*(1./289.))*289.;}
vec3 permute(vec3 x){return mod289(((x*34.)+1.)*x);}
float snoise(vec2 v){const vec4 C=vec4(0.211324865405187,0.366025403784439,-0.577350269189626,0.024390243902439);
 vec2 i=floor(v+dot(v,C.yy)); vec2 x0=v-i+dot(i,C.xx); vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);
 vec4 x12=x0.xyxy+C.xxzz; x12.xy-=i1; i=mod289(i);
 vec3 p=permute(permute(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));
 vec3 m=max(0.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.); m=m*m; m=m*m;
 vec3 x=2.*fract(p*C.www)-1.; vec3 h=abs(x)-0.5; vec3 ox=floor(x+0.5); vec3 a0=x-ox;
 m*=1.79284291400159-0.85373472095314*(a0*a0+h*h); vec3 g; g.x=a0.x*x0.x+h.x*x0.y; g.yz=a0.yz*x12.xz+h.yz*x12.yw;
 return 130.*dot(m,g);}
vec2 rotate(vec2 uv,float th){return mat2(cos(th),sin(th),-sin(th),cos(th))*uv;}
float chan(float c1,float c2,float sp,vec3 w,float eb,float b){float ch=c2; float blur=u_patternBlur+eb;
 ch=mix(ch,c1,smoothstep(.0,blur,sp)); float bo=w[0]; ch=mix(ch,c2,smoothstep(bo-blur,bo+blur,sp));
 b=smoothstep(.2,.8,b); bo=w[0]+.4*(1.-b)*w[1]; ch=mix(ch,c1,smoothstep(bo-blur,bo+blur,sp));
 bo=w[0]+.5*(1.-b)*w[1]; ch=mix(ch,c2,smoothstep(bo-blur,bo+blur,sp));
 bo=w[0]+w[1]; ch=mix(ch,c1,smoothstep(bo-blur,bo+blur,sp));
 float gt=(sp-w[0]-w[1])/w[2]; float gr=mix(c1,c2,smoothstep(0.,1.,gt)); ch=mix(ch,gr,smoothstep(bo-blur,bo+blur,sp)); return ch;}
float frameA(vec2 uv,float f){return smoothstep(0.,f,uv.x)*smoothstep(1.,1.-f,uv.x)*smoothstep(0.,f,uv.y)*smoothstep(1.,1.-f,uv.y);}
void main(){
 vec2 uv=vec2(gl_FragCoord.x, uSize.y-gl_FragCoord.y)/uSize;
 float diagonal=uv.x-uv.y; float t=.001*u_time;
 vec4 img=texture(u_image_texture, uv);
 vec3 color1=vec3(.98,.98,1.); vec3 color2=vec3(.1,.1,.1+.1*smoothstep(.7,1.3,uv.x+uv.y));
 float edge=img.r; vec2 g_uv=uv-.5; float dist=length(g_uv+vec2(0.,.2*diagonal));
 g_uv=rotate(g_uv,(.25-.2*diagonal)*PI);
 float bulge=1.-pow(1.8*dist,1.2); bulge*=pow(uv.y,.3);
 float cw=u_patternScale; float t1=.12/cw*(1.-.4*bulge); float t2=.07/cw*(1.+.4*bulge); float wr=1.-t1-t2;
 float opacity=1.-smoothstep(.9-.5*u_edge,1.-.5*u_edge,edge); opacity*=frameA(uv,0.01);
 float noise=snoise(uv-t); edge+=(1.-edge)*u_liquid*noise;
 float refr=clamp(1.-bulge,0.,1.); float dir=g_uv.x+diagonal;
 dir-=2.*noise*diagonal*(smoothstep(0.,1.,edge)*smoothstep(1.,0.,edge));
 bulge*=clamp(pow(uv.y,.1),.3,1.); dir*=(.1+(1.1-edge)*bulge); dir*=smoothstep(1.,.7,edge);
 dir+=.18*(smoothstep(.1,.2,uv.y)*smoothstep(.4,.2,uv.y)); dir+=.03*(smoothstep(.1,.2,1.-uv.y)*smoothstep(.4,.2,1.-uv.y));
 dir*=(.5+.5*pow(uv.y,2.)); dir*=cw; dir-=t;
 float rr=refr+.03*bulge*noise; float rb=1.3*refr;
 rr+=5.*(smoothstep(-.1,.2,uv.y)*smoothstep(.5,.1,uv.y))*(smoothstep(.4,.6,bulge)*smoothstep(1.,.4,bulge)); rr-=diagonal;
 rb+=(smoothstep(0.,.4,uv.y)*smoothstep(.8,.1,uv.y))*(smoothstep(.4,.6,bulge)*smoothstep(.8,.4,bulge)); rb-=.2*edge;
 rr*=u_refraction; rb*=u_refraction;
 vec3 w=vec3(cw*t1,cw*t2,wr); w[1]-=.02*smoothstep(.0,1.,edge+bulge);
 float r=chan(color1.r,color2.r,mod(dir+rr,1.),w,0.02+.03*u_refraction*bulge,bulge);
 float g=chan(color1.g,color2.g,mod(dir,1.),w,0.01/(1.-diagonal),bulge);
 float b=chan(color1.b,color2.b,mod(dir-rb,1.),w,.01,bulge);
 vec3 c=vec3(r,g,b);
 // Le chrome devient de l'or poli : la luminosité est relue sur une gamme d'or
 // (bronze profond, or de la marque, champagne, reflet presque blanc).
 float l=dot(c,vec3(.299,.587,.114));
 vec3 g0=vec3(.17,.11,.03), g1=vec3(.48,.32,.09), g2=vec3(.80,.60,.24), g3=vec3(.97,.87,.62), g4=vec3(1.,.98,.92);
 c=mix(g0,g1,smoothstep(0.,.3,l)); c=mix(c,g2,smoothstep(.3,.6,l)); c=mix(c,g3,smoothstep(.6,.88,l)); c=mix(c,g4,smoothstep(.9,1.,l));
 fragColor=vec4(c*opacity, opacity);
}`

// Masque : le D et le point en noir, légèrement flous, sur fond blanc (comme y_mask.png).
function masque(taille) {
  const c = document.createElement('canvas')
  c.width = c.height = taille
  const x = c.getContext('2d')
  x.fillStyle = '#fff'
  x.fillRect(0, 0, taille, taille)
  const k = (taille / 256) * 0.82
  x.filter = `blur(${taille / 220}px)`
  x.setTransform(k, 0, 0, k, (taille - 256 * k) / 2 + 3 * k, (taille - 256 * k) / 2)
  x.strokeStyle = x.fillStyle = '#000'
  x.lineWidth = 30
  x.lineCap = 'round'
  x.lineJoin = 'round'
  x.stroke(new Path2D(D))
  x.beginPath()
  x.arc(66, 202, 19, 0, Math.PI * 2)
  x.fill()
  return c
}

function animer(canvas) {
  const gl = canvas.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: true })
  if (!gl) return false
  const prog = gl.createProgram()
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type)
    gl.shaderSource(s, src)
    gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { console.warn(gl.getShaderInfoLog(s)); return false }
    gl.attachShader(prog, s)
  }
  gl.linkProgram(prog)
  gl.useProgram(prog)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p')
  gl.enableVertexAttribArray(loc)
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const tex = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, masque(Math.max(512, canvas.width)))
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  const u = (n) => gl.getUniformLocation(prog, n)
  gl.uniform1f(u('u_patternScale'), 2)
  gl.uniform1f(u('u_refraction'), 0.015)
  gl.uniform1f(u('u_edge'), 0.4)
  gl.uniform1f(u('u_patternBlur'), 0.005)
  gl.uniform1f(u('u_liquid'), 0.07)
  gl.uniform2f(u('uSize'), canvas.width, canvas.height)
  const uTemps = u('u_time')
  const debut = performance.now()
  const dessiner = () => {
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform1f(uTemps, (performance.now() - debut) * 0.3)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  let visible = true
  new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(canvas)
  const boucle = () => { if (visible && !document.hidden) dessiner(); requestAnimationFrame(boucle) }
  boucle()
  return true
}

const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
for (const canvas of document.querySelectorAll('canvas.logo-vivant')) {
  if (reduit || !animer(canvas)) {
    const img = new Image()
    img.src = canvas.dataset.repli
    img.alt = canvas.getAttribute('aria-label') || 'Destino'
    img.className = canvas.className.replace('logo-vivant', 'logo-fixe')
    canvas.replaceWith(img)
  }
}
