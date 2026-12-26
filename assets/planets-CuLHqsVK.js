import{Cn as e,Q as l,W as n,Yt as r,an as i,k as a,ln as o,nn as s,rn as c}from"./three-core-soqRRgsd.js";import{t}from"./three.module-CATA8mF1.js";var u=`/assets/rings-Uee5GQV2.png`,d=`
  varying vec2 tex;
  varying vec3 surface;
  void main() {
    surface = normalMatrix * normal;
    tex = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`,f=`
  varying vec2 tex;
  varying vec3 surface;
  uniform sampler2D terrain;
  uniform vec3 sunlight, rimColor;
  uniform float opacity, relief;
  void main() {
    vec3 rock = texture2D(terrain,tex).rgb;
    vec3 n = normalize(surface);
    float day = dot(n,sunlight);
    float horizon = pow(1.-max(n.z,0.), 3.);
    // Directional relief from the high-frequency detail in the surface maps.
    float slope = (texture2D(terrain,tex + vec2(.0006,-.001)).r - rock.r) * relief;
    float diffuse = sqrt(clamp(day + slope * smoothstep(-.18,.12,day),0.,1.));
    vec3 color = rock * (diffuse * 1.22 + vec3(.04,.05,.08));
    color += rimColor * horizon * (.10 + max(day,0.));
    gl_FragColor = vec4(color, opacity);
  }
`,p={moon:{map:`/assets/moon-TjXavtSu.webp`,light:[-.82,.7,.23],rim:[.24,.41,.75],relief:2.6,spin:-1.28,tilt:.21},mars:{map:`/assets/mars-CZhhvyBy.webp`,light:[-.9,.7,-.28],rim:[1,.31,.1],relief:1,spin:1.4,tilt:-.25},saturn:{map:`/assets/saturn-B7xQqoYF.webp`,light:[-.95,.62,.3],rim:[.52,.36,.21],relief:0,spin:0,tilt:.32}};function m(m,h,g,_){let v=m.getContext(`webgl2`,{alpha:!0,antialias:!0});if(!v)return null;let y=new t({canvas:m,context:v,alpha:!0}),b=new s,x=new l(0,1,0,-1,1,2e4);x.position.z=1e4;let S=new i(1,128,88),C=new o,w=[];function T(e,l=()=>{}){let n=C.load(e,()=>{l(),g()});return w.push(n),n}let E=h.map((l,i)=>{let o=p[l],s=new a,t={value:1},m=new n(S,new c({uniforms:{terrain:{value:T(o.map,()=>{m.visible=!0,_(i)})},sunlight:{value:new e(...o.light).normalize()},rimColor:{value:o.rim},relief:{value:o.relief},opacity:t},vertexShader:d,fragmentShader:f,transparent:!0}));if(m.visible=!1,s.add(m),s.rotation.z=o.tilt,l===`saturn`){s.rotation.x=.32,s.rotation.order=`ZXY`,m.scale.y=.92;let e=new r(1.15,2.32,256,2),{position:l,uv:i}=e.attributes;for(let e=0;e<l.count;e++){let n=Math.hypot(l.getX(e),l.getY(e));i.setXY(e,(n-1.15)/1.17,.5)}let a=new n(e,new c({uniforms:{terrain:{value:T(u)},opacity:t},vertexShader:`
          varying vec2 tex, local;
          void main() {
            tex=uv; local=position.xy;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
          }`,fragmentShader:`
          varying vec2 tex, local;
          uniform sampler2D terrain;
          uniform float opacity;
          void main() {
            vec4 ring=texture2D(terrain, tex);
            float shade = smoothstep(-.65,.35,local.y) * smoothstep(.6,1.5,local.x);
            gl_FragColor = vec4(ring.rgb * (1.-.89*shade), ring.a * opacity);
          }`,transparent:!0,side:2,depthWrite:!1}));a.rotation.x=-Math.PI/2,a.renderOrder=1,s.add(a)}return b.add(s),{group:s,surface:m,opacity:t,config:o}});return{resize(e,l,n){y.setPixelRatio(n),y.setSize(e,l,!1),x.right=e,x.bottom=-l,x.updateProjectionMatrix()},paint(e){E.forEach(({group:l,surface:n,opacity:r,config:i},a)=>{let{x:o,y:s,r:c,angle:t,alpha:u}=e[a];l.visible=u>.001,l.visible&&(l.position.set(o,-s,0),l.scale.setScalar(c),n.rotation.y=i.spin+t,r.value=u)}),y.render(b,x)},dispose(){w.forEach(e=>e.dispose()),b.traverse(e=>{e.material?.dispose(),e.geometry!==S&&e.geometry?.dispose()}),S.dispose(),y.dispose()}}}export{m as createPlanets};