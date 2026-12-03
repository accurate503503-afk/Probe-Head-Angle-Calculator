
const h=React.createElement,{useState,useMemo}=React;
const wrap=a=>{const w=(((a+180)%360)+360)%360-180;return w===-180?180:w};
const r2=x=>{const v=Math.round(x*100)/100;return v===0?0:v};
const sg=x=>(x>0?"+":"")+x.toFixed(1);
const TIPS=[{t:2,d:90,n:"X+"},{t:3,d:180,n:"Y+"},{t:4,d:-90,n:"X-"},{t:5,d:0,n:"Y-"}];
function calc(mode,start,n,cw,od,step){
  const rows=[];
  for(let i=0;i<n;i++){
    const ex=wrap(start+(cw?1:-1)*i*step);
    const aim=od?wrap(ex+180):ex;
    if(mode==="single"){
      const b=wrap(Math.round(aim/7.5)*7.5);
      rows.push({i:i+1,ex,aim,b,tip:null,act:b,off:r2(wrap(b-aim))});
    }else{
      let best=null;
      TIPS.forEach(T=>{const rot=wrap(aim-T.d);if(!best||Math.abs(rot)<Math.abs(best.rot)-1e-9)best={T,rot}});
      const b=Math.round(best.rot/7.5)*7.5;
      const act=wrap(best.T.d+b);
      rows.push({i:i+1,ex,aim,b,tip:best.T,act,off:r2(wrap(act-aim))});
    }
  }
  return rows;
}
const P=(deg,r,c=180)=>({x:c+r*Math.sin(deg*Math.PI/180),y:c+r*Math.cos(deg*Math.PI/180)});

function Diagram({rows,mode,sel,setSel,od}){
  const cur=rows[sel]||rows[0];
  const hs=rows.length>40?8:rows.length>20?10:13;
  const els=[];
  els.push(h("circle",{key:"bc",cx:180,cy:180,r:110,fill:"none",stroke:"var(--bd)",strokeWidth:1.5,strokeDasharray:"4 4"}));
  els.push(h("line",{key:"ax",x1:20,y1:180,x2:340,y2:180,stroke:"var(--bd)",strokeWidth:1.5}));
  els.push(h("line",{key:"ay",x1:180,y1:20,x2:180,y2:340,stroke:"var(--bd)",strokeWidth:1.5}));
  [["X+",350,184],["X-",10,184],["Y+",180,14],["Y- (user)",180,356]].forEach(a=>els.push(h("text",{key:a[0],x:a[1],y:a[2],textAnchor:"middle",fontSize:12,fontWeight:700,fill:"var(--mut)"},a[0])));
  rows.forEach((r,k)=>{
    const p=P(r.ex,110),s=k===sel;
    els.push(h("g",{key:"h"+k,onClick:()=>setSel(k),style:{cursor:"pointer"}},
      h("circle",{cx:p.x,cy:p.y,r:s?hs+3:hs,fill:s?"var(--ac)":"var(--card)",stroke:s?"var(--fg)":"var(--ac)",strokeWidth:2}),
      rows.length<=24||s?h("text",{x:p.x,y:p.y+4,textAnchor:"middle",fontSize:s?12:10,fontWeight:700,fill:s?"var(--acfg)":"var(--fg)"},r.i):null));
  });
  const tips=mode==="single"?[{ang:cur.b,on:true,lab:""}]:TIPS.map(T=>({ang:T.d+cur.b,on:cur.tip&&cur.tip.t===T.t,lab:"T"+T.t}));
  const hub=od?(()=>{const a=cur.act*Math.PI/180,T=P(cur.ex,110);return {x:T.x-60*Math.sin(a),y:T.y-60*Math.cos(a)}})():{x:180,y:180};
  tips.forEach((t,k)=>{
    const q=t.ang*Math.PI/180,e={x:hub.x+60*Math.sin(q),y:hub.y+60*Math.cos(q)},l={x:hub.x+76*Math.sin(q),y:hub.y+76*Math.cos(q)};
    els.push(h("g",{key:"t"+k},
      h("line",{x1:hub.x,y1:hub.y,x2:e.x,y2:e.y,stroke:t.on?"var(--red)":"var(--blu)",strokeWidth:t.on?5:3,strokeLinecap:"round",opacity:t.on?1:.55}),
      h("circle",{cx:e.x,cy:e.y,r:t.on?7:5,fill:t.on?"var(--red)":"var(--blu)",opacity:t.on?1:.55}),
      t.lab?h("text",{x:l.x,y:l.y+4,textAnchor:"middle",fontSize:11,fontWeight:700,fill:t.on?"var(--red)":"var(--blu)"},t.lab):null));
  });
  els.push(h("circle",{key:"c",cx:hub.x,cy:hub.y,r:7,fill:"var(--fg)"}));
  return h("svg",{viewBox:"0 0 360 370",className:"w-full max-w-[22rem] mx-auto",role:"img","aria-label":"Top-down CMM view"},els);
}

function Probe3D({rows,mode,row,od}){
  const ref=React.useRef(null),st=React.useRef({});
  const [view,setView]=useState("iso");
  React.useEffect(()=>{
    const el=ref.current;if(!el)return;
    let rd;
    try{rd=new THREE.WebGLRenderer({antialias:true,alpha:true})}catch(e){el.textContent="3D view needs WebGL.";return}
    const W=()=>el.clientWidth||340,Hh=()=>Math.round(W()*(window.innerWidth>=1024?0.62:0.8));
    rd.setPixelRatio(Math.min(window.devicePixelRatio||1,2));rd.setSize(W(),Hh());
    rd.domElement.style.touchAction="none";rd.domElement.style.display="block";
    el.appendChild(rd.domElement);
    const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(40,W()/Hh(),1,3000);
    sc.add(new THREE.AmbientLight(0xffffff,.8));
    const dl=new THREE.DirectionalLight(0xffffff,.7);dl.position.set(200,400,300);sc.add(dl);
    const mat=new THREE.MeshStandardMaterial({color:0x9aa5a0,metalness:.3,roughness:.6,side:THREE.DoubleSide,transparent:true,opacity:.5,depthWrite:false});
    sc.add(new THREE.Mesh(new THREE.CylinderGeometry(120,120,70,72,1,true),mat));
    sc.add(new THREE.Mesh(new THREE.CylinderGeometry(85,85,70,72,1,true),mat));
    [35,-35].forEach(y=>{const m=new THREE.Mesh(new THREE.RingGeometry(85,120,72),mat);m.rotation.x=-Math.PI/2;m.position.y=y;sc.add(m)});
    const gr=new THREE.GridHelper(420,14,0x7a8a80,0xb5beb8);gr.position.y=-36;sc.add(gr);
    const lab=(t,x,z)=>{const c=document.createElement("canvas");c.width=c.height=128;const g=c.getContext("2d");g.font="bold 54px sans-serif";g.textAlign="center";g.textBaseline="middle";g.lineWidth=8;g.strokeStyle="#fff";g.strokeText(t,64,64);g.fillStyle="#0b7a3e";g.fillText(t,64,64);const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),depthTest:false}));sp.position.set(x,-30,z);sp.scale.set(44,44,1);sc.add(sp)};
    lab("X+",175,0);lab("X-",-175,0);lab("Y+",0,-175);lab("Y-",0,175);
    const S=st.current;S.rd=rd;S.sc=sc;S.cam=cam;S.dyn=new THREE.Group();sc.add(S.dyn);S.daz=0;S.del=0;
    S.draw=()=>{const az=S.az0+S.daz,e=Math.max(-.2,Math.min(1.52,S.el0+S.del));
      cam.position.set(S.tgt.x+S.dist*Math.sin(az)*Math.cos(e),S.tgt.y+S.dist*Math.sin(e),S.tgt.z+S.dist*Math.cos(az)*Math.cos(e));
      cam.lookAt(S.tgt);rd.render(sc,cam)};
    let d=null;const c=rd.domElement;
    const dn=e=>{d={x:e.clientX,y:e.clientY};c.setPointerCapture&&c.setPointerCapture(e.pointerId)};
    const mv=e=>{if(!d)return;S.daz-=(e.clientX-d.x)*.01;S.del+=(e.clientY-d.y)*.01;d={x:e.clientX,y:e.clientY};S.az0!==undefined&&S.draw()};
    const up=()=>{d=null};
    c.addEventListener("pointerdown",dn);c.addEventListener("pointermove",mv);c.addEventListener("pointerup",up);c.addEventListener("pointercancel",up);
    const rs=()=>{rd.setSize(W(),Hh());cam.aspect=W()/Hh();cam.updateProjectionMatrix();S.az0!==undefined&&S.draw()};
    window.addEventListener("resize",rs);
    return()=>{window.removeEventListener("resize",rs);rd.dispose();if(c.parentNode)c.parentNode.removeChild(c);st.current={}};
  },[]);
  React.useEffect(()=>{
    const S=st.current;if(!S.sc||!row)return;
    const g=S.dyn;
    while(g.children.length){const c=g.children[0];g.remove(c);if(c.geometry)c.geometry.dispose()}
    const V=a=>new THREE.Vector3(Math.sin(a*Math.PI/180),0,Math.cos(a*Math.PI/180));
    const M=c=>new THREE.MeshStandardMaterial({color:c,roughness:.5});
    const Y=new THREE.Vector3(0,1,0);
    const arm=(from,dir,len,rad,col)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(rad,rad,len,12),M(col));m.position.copy(from).addScaledVector(dir,len/2);m.quaternion.setFromUnitVectors(Y,dir);g.add(m)};
    const ball=(p,r,col)=>{const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),M(col));m.position.copy(p);g.add(m)};
    rows.forEach(r=>{const dir=V(r.ex),on=r===row;
      const m=new THREE.Mesh(new THREE.CylinderGeometry(on?9:6,on?9:6,40,20),on?new THREE.MeshStandardMaterial({color:0x19c45a,emissive:0x0a5a2a}):M(0x1b2420));
      m.position.copy(dir).multiplyScalar(102.5);m.quaternion.setFromUnitVectors(Y,dir);g.add(m)});
    const RED=0xff2a1a,DRED=0xc06a5e,WHT=0xf2f2f2,SIL=0xb9bec2,BLK=0x23282b;
    const hole=V(row.ex),aim=V(row.act),UP=new THREE.Vector3(0,1,0),DN=new THREE.Vector3(0,-1,0);
    const T=hole.clone().multiplyScalar(od?120:85);
    const segs=sty=>[[38,11,SIL],[30,8,BLK],[14,9.5,SIL],[3,10,0xd22222],[sty,1.3,WHT]];
    const chain=(C,ax,sg)=>{let q=C.clone();sg.forEach(x=>{arm(q,ax,x[0],x[1],x[2]);q=q.clone().addScaledVector(ax,x[0])})};
    let C;
    if(mode==="single"){
      C=T.clone().addScaledVector(aim,-115);chain(C,aim,segs(30));ball(T,3.5,RED);
    }else{
      const L=30,hub=T.clone().addScaledVector(aim,-L);C=hub.clone().addScaledVector(UP,105);
      chain(C,DN,segs(20));
      TIPS.forEach(t=>{const dir=V(t.d+row.b),on=row.tip&&row.tip.t===t.t;arm(hub,dir,L,1.3,WHT);ball(hub.clone().addScaledVector(dir,L),on?5:3.5,on?RED:DRED)});
      arm(hub,DN,L,1.3,WHT);ball(hub.clone().addScaledVector(DN,L),3.5,DRED);
    }
    ball(C,26,0x15181a);
    const fl=new THREE.Mesh(new THREE.CylinderGeometry(34,30,6,32),M(0x2b2f31));fl.position.copy(C).add(new THREE.Vector3(0,30,0));g.add(fl);
    const bx=new THREE.Mesh(new THREE.BoxGeometry(44,62,30),M(0x3b4144));bx.position.copy(C).add(new THREE.Vector3(0,64,0));bx.rotation.y=row.act*Math.PI/180;g.add(bx);
    const pr=new THREE.Vector3(Math.cos(row.act*Math.PI/180),0,-Math.sin(row.act*Math.PI/180));
    [1,-1].forEach(k=>ball(C.clone().add(new THREE.Vector3(0,33,0)).addScaledVector(pr,k*26),3,0xe02020));
    if(view==="iso"){S.az0=.6;S.el0=.45;S.dist=700;S.tgt=new THREE.Vector3(0,40,0)}
    else if(view==="top"){S.az0=0;S.el0=1.5;S.dist=700;S.tgt=new THREE.Vector3(0,0,0)}
    else{S.az0=row.ex*Math.PI/180;S.el0=.25;S.dist=420;S.tgt=hole.clone().multiplyScalar(120).add(new THREE.Vector3(0,40,0))}
    S.daz=0;S.del=0;S.draw();
  },[rows,row,mode,od,view]);
  return h("div",null,
    h("div",{ref,className:"rounded-lg overflow-hidden",style:{background:"var(--bg)",minHeight:200}}),
    h("div",{className:"flex gap-2 mt-2"},[["hole","Hole view"],["iso","Isometric"],["top","Top"]].map(v=>h("button",{key:v[0],className:"btn flex-1 "+(view===v[0]?"on":""),onClick:()=>setView(v[0])},v[1]))),
    h("p",{className:"text-sm mt-1",style:{color:"var(--mut)"}},"Hole view looks at the selected hole from outside the OD. Drag to rotate."));
}

function App(){
  const [mode,setMode]=useState("single");
  const [startS,setStartS]=useState("0");
  const [nS,setNS]=useState("15");
  const [cw,setCw]=useState(true);
  const [od,setOd]=useState(false);
  const [byAngle,setByAngle]=useState(false);
  const [stepS,setStepS]=useState("36");
  const [sel,setSel]=useState(0);
  const start=parseFloat(startS),n=parseInt(nS,10),stepV=parseFloat(stepS);
  const N=byAngle?Math.floor(360/stepV+1e-6):n,step=byAngle?stepV:360/n;
  const ok=isFinite(start)&&(byAngle?(stepV>0&&stepV<=360&&N<=720):(Number.isInteger(+nS)&&n>=1&&n<=360));
  const rows=useMemo(()=>ok?calc(mode,start,N,cw,od,step):[],[mode,start,N,cw,od,step,ok]);
  const s=Math.min(sel,Math.max(rows.length-1,0));
  const cur=rows[s];
  const tabBtn=(k,l)=>h("button",{className:"btn flex-1 "+(mode===k?"on":""),onClick:()=>{setMode(k);setSel(0)}},l);
  return h("div",{className:"max-w-[1400px] mx-auto p-3 sm:p-4"},
    h("header",{className:"flex items-center gap-3 mb-3"},
      h("img",{src:"assets/ultra-logo.png",alt:"Ultra Corpotech Pvt. Ltd.",className:"h-14 w-auto bg-white rounded-lg p-1"}),
      h("div",null,h("h1",{className:"text-2xl sm:text-3xl font-bold leading-tight"},"Fixed Bed CMM : Probe Head Angle Calculator"),h("p",{style:{color:"var(--mut)"}},"RationalDMIS · PC-DMIS · Renishaw"))),
    
    h("div",{className:"flex gap-2 mb-3"},tabBtn("single","Single Tip Probe"),tabBtn("star","5-Tip Star Probe")),
    h("div",{className:"grid lg:grid-cols-[21rem_minmax(0,1fr)_minmax(0,1fr)] gap-3 items-start"},
      h("div",{className:"flex flex-col gap-3 lg:col-start-1 lg:row-start-1"},
        h("div",{className:"card p-3 flex flex-col gap-3"},
          h("label",null,h("span",{className:"font-semibold"},"Starting hole angle (°)"),h("input",{type:"number",inputMode:"decimal",step:"any",value:startS,onChange:e=>setStartS(e.target.value)})),
          h("div",{className:"flex gap-2"},h("button",{className:"btn flex-1 "+(!byAngle?"on":""),onClick:()=>setByAngle(false)},"By number of holes"),h("button",{className:"btn flex-1 "+(byAngle?"on":""),onClick:()=>setByAngle(true)},"By angle between holes")),
          byAngle?h("div",{className:"flex flex-col gap-3"},
            h("label",null,h("span",{className:"font-semibold"},"Angle between holes (°)"),h("input",{type:"number",inputMode:"decimal",step:"any",value:stepS,onChange:e=>setStepS(e.target.value)})),
            h("div",{className:"flex flex-wrap gap-2"},[7.5,15,22.5,30,36,45,60,90].map(v=>h("button",{key:v,className:"btn "+(stepV===v?"on":""),style:{minWidth:48},onClick:()=>{setStepS(String(v));setSel(0)}},v))),
            ok?h("p",{className:"font-semibold"},"→ "+N+" holes"+(Math.abs(360/stepV-Math.round(360/stepV))>1e-6?" (360° does not divide evenly)":"")):null)
          :h("div",{className:"flex flex-col gap-3"},
            h("label",null,h("span",{className:"font-semibold"},"Number of holes"),h("input",{type:"number",inputMode:"numeric",min:1,max:360,step:1,value:nS,onChange:e=>setNS(e.target.value)})),
            h("div",{className:"flex flex-wrap gap-2"},[4,6,8,10,12,15,18,24,36].map(v=>h("button",{key:v,className:"btn "+(n===v?"on":""),style:{minWidth:48},onClick:()=>{setNS(String(v));setSel(0)}},v))),
            ok?h("p",{className:"font-semibold"},"→ "+r2(step)+"° between holes"):null),
          h("div",{className:"flex gap-2"},h("button",{className:"btn flex-1 "+(cw?"on":""),onClick:()=>setCw(true)},"Clockwise (CW)"),h("button",{className:"btn flex-1 "+(!cw?"on":""),onClick:()=>setCw(false)},"Counter-clockwise (CCW)")),h("div",null,h("div",{className:"font-semibold mb-1"},"Measurement method"),h("div",{className:"flex gap-2"},h("button",{className:"btn flex-1 "+(!od?"on":""),onClick:()=>setOd(false)},"ID · inside bore"),h("button",{className:"btn flex-1 "+(od?"on":""),onClick:()=>setOd(true)},"OD · outside")),h("p",{className:"text-sm mt-1",style:{color:"var(--mut)"}},od?"Probe outside the part; stylus points inward at the hole (hole angle + 180°).":"Probe inside the bore; stylus points outward at the hole.")),
          !ok?h("p",{style:{color:"var(--red)"},className:"font-semibold"},"Check the start angle and the hole count (1–360) or the angle step."):null),
        ),
      h("div",{className:"flex flex-col gap-3 lg:col-start-3 lg:row-start-1"},
      h("div",{className:"card p-3"},
          h("div",{className:"font-semibold mb-1"},"Top view"),
          ok?h(Diagram,{rows,mode,sel:s,setSel,od}):null),
        h("div",{className:"card p-3"},
          h("div",{className:"font-semibold mb-1"},"3D probe preview (selected hole)"),
          ok?h(Probe3D,{rows,mode,row:cur,od}):null)),
      h("div",{className:"card p-3 lg:col-start-2 lg:row-start-1"},
        cur?h("div",{className:"mb-3 p-3 rounded-lg",style:{background:"var(--hi)"}},
          h("div",{className:"text-sm",style:{color:"var(--mut)"}},"Hole "+cur.i+" at "+r2(cur.ex)+"° · "+(od?"OD":"ID")+" aim "+r2(cur.aim)+"°"+(cur.tip?" · Tip "+cur.tip.t+" ("+cur.tip.n+")":"")),
          h("div",{className:"text-3xl font-bold mono"},"A"+(mode==="single"?"90.0":"0.0")+" B"+sg(cur.b))):null,
        h("div",{className:"overflow-auto max-h-[28rem] lg:max-h-[calc(100vh-18rem)]"},
          h("table",{className:"w-full mono"},
            h("thead",null,h("tr",null,h("th",null,"Hole"),h("th",null,"Exact °"),mode==="star"?h("th",null,"Tip"):null,h("th",null,"Probe head"),h("th",null,"Offset °"))),
            h("tbody",null,rows.map((r,k)=>h("tr",{key:k,className:k===s?"sel":"",onClick:()=>setSel(k)},
              h("td",{className:"font-bold"},r.i),h("td",null,r2(r.ex)),
              mode==="star"?h("td",null,"Tip "+r.tip.t):null,
              h("td",{className:"font-semibold"},"A"+(mode==="single"?"90.0":"0.0")+" B"+sg(r.b)),
              h("td",{style:{color:Math.abs(r.off)>0?"var(--red)":"var(--ac)"}},(r.off>0?"+":"")+r.off)))))))));
}
ReactDOM.createRoot(document.getElementById("root")).render(h(App));
