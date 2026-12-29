// Eau claire animée. Sur l'accueil elle monte comme une marée (bord ondulé et lumineux) : data-m = position du rivage.
(()=>{const c=document.getElementById('eau');if(!c)return;const g=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false});if(!g){c.classList.add('still');return}
const sh=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,s);g.compileShader(o);return o},p=g.createProgram();
g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
g.attachShader(p,sh(g.FRAGMENT_SHADER,`precision highp float;uniform vec2 r,m;uniform float t,s,h;
void main(){vec2 u=gl_FragCoord.xy/r.y;float x=u.x,y=1.-u.y;u.y-=s;vec2 d=gl_FragCoord.xy/r.y-m;float l=length(d);
u+=d*exp(-l*7.)*.22*sin(l*34.-t*5.);
vec2 q=mod(u*5.2,6.28318)-250.,i=q;float k=1.;
for(int n=0;n<4;n++){float e=t*.42*(1.-3.5/float(n+1));i=q+vec2(cos(e-i.x)+sin(e+i.y),sin(e-i.y)+cos(e+i.x));k+=1./length(vec2(q.x/(sin(i.x+e)/.005),q.y/(cos(i.y+e)/.005)));}
k=1.17-pow(k/4.,1.4);float v=clamp(pow(abs(k),8.),0.,1.);
vec3 b=mix(vec3(.80,.935,.93),vec3(.90,.972,.955),1.-y);
float w=.030*sin(x*2.6+t*.55)+.018*sin(x*6.1-t*.8)+.008*sin(x*14.+t*1.3);
float q1=(y-h+.56+w)/.52,a=smoothstep(0.,1.,q1);a=clamp(a+v*.34*smoothstep(-.12,.35,q1)*(1.-a),0.,1.);
gl_FragColor=vec4(min(b+vec3(.17,.075,.08)*v,1.)*a,a);}`));
g.bindAttribLocation(p,0,'a');g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS)){c.classList.add('still');return}g.useProgram(p);
g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,2,g.FLOAT,false,0,0);
const U=n=>g.getUniformLocation(p,n),ur=U('r'),um=U('m'),ut=U('t'),us=U('s'),uh=U('h');let mx=-9,my=-9,last=0;
const size=()=>{c.width=innerWidth*.7;c.height=innerHeight*.7;g.viewport(0,0,c.width,c.height)};size();addEventListener('resize',size);
addEventListener('pointermove',e=>{mx=e.clientX/innerHeight;my=1-e.clientY/innerHeight},{passive:true});
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const f=n=>{if(!calm)requestAnimationFrame(f);if(c.dataset.off)return;if(!('m' in c.dataset)&&n-last<28)return;last=n;g.uniform2f(ur,c.width,c.height);g.uniform2f(um,calm?-9:mx,my);g.uniform1f(ut,calm?8:n/1000+8);g.uniform1f(us,scrollY/innerHeight*.35);g.uniform1f(uh,'m' in c.dataset?+c.dataset.m:-3);g.drawArrays(g.TRIANGLES,0,3)};
requestAnimationFrame(f);if(calm)addEventListener('scroll',()=>requestAnimationFrame(()=>{last=-99;f(0)}),{passive:true})})();
