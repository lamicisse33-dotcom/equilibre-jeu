/* Présentation des quatre piliers de Ton Équilibre. Aucun état ni règle de jeu ne change ici. */
const ORB_PILIERS={
  "Spiritualité":{id:"spiritualite",color:"#b53dff",tone:660},
  "Amour":{id:"amour",color:"#ff303b",tone:165},
  "Santé":{id:"sante",color:"#68e52d",tone:494},
  "Argent":{id:"argent",color:"#ffb41b",tone:1047}
};
function pilierSphere(p,opts={}){
  const orb=ORB_PILIERS[p];
  if(!orb)return pilierCard(p,opts);
  const {played=false,disabled=false,onClick="",showCount=null}=opts;
  return `<div class="pilier-card pillar-orb${played?' played':''}" data-info="pilier_${p}" data-orb="${p}" aria-label="${p}" ${disabled?'aria-disabled="true"':''} ${onClick&&!played&&!disabled?'onclick="'+onClick+'"':''} style="--orb-color:${orb.color}">
    <span class="orb-visual"><img class="orb-art" src="pilier-${orb.id}.webp" alt="" draggable="false"><span class="orb-fluid"></span><span class="orb-bubbles">
    ${[[18,19,-.8],[72,44,-2.1],[30,65,-1.3],[82,28,-3],[12,53,-2.6]].map(q=>`<i style="--x:${q[0]}%;--y:${q[1]}%;--d:${q[2]}s"></i>`).join("")}
    </span></span><span class="orb-name">${p}</span>${showCount!==null?'<span class="orb-count">'+showCount+'</span>':''}</div>`;
}
function reagirPilierSphere(el){
  if(!el||el.classList.contains("played")||el.getAttribute("aria-disabled")==="true")return false;
  if(!el.closest("[onclick]"))return false;
  const p=el.dataset.orb, orb=ORB_PILIERS[p]; if(!orb)return false;
  el.classList.remove("orb-react"); void el.offsetWidth; el.classList.add("orb-react");
  setTimeout(()=>el.classList.remove("orb-react"),650);
  if(!matchMedia("(prefers-reduced-motion: reduce)").matches){
    const r=el.querySelector(".orb-visual").getBoundingClientRect(), fx=document.createElement("span");
    fx.className="orb-impact-fx";fx.style.cssText="--orb-color:"+orb.color+";left:"+(r.left+r.width*.06)+"px;top:"+(r.top+r.height*.04)+"px;width:"+(r.width*.88)+"px;height:"+(r.height*.85)+"px";
    document.body.appendChild(fx);setTimeout(()=>fx.remove(),700);
  }
  try{
    AUDIO._dernierClic=Date.now();
    AUDIO.init();
    if(!AUDIO.muted&&AUDIO.ctx){
      const ctx=AUDIO.ctx,t=ctx.currentTime, tone=orb.tone;
      const notes=p==="Amour"?[[tone,0,.15],[tone, .13,.18]]:p==="Argent"?[[tone,0,.24],[tone*1.5,.05,.26]]:p==="Santé"?[[tone,0,.24],[tone*1.25,.08,.25]]:[[tone,0,.32],[tone*1.5,.06,.32]];
      notes.forEach(([f,delay,dur])=>{const o=ctx.createOscillator(),g=ctx.createGain(),a=t+delay;o.type=p==="Argent"?"triangle":"sine";o.frequency.setValueAtTime(f,a);o.frequency.exponentialRampToValueAtTime(f*.86,a+dur);g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(.12,a+.025);g.gain.exponentialRampToValueAtTime(.0001,a+dur);o.connect(g);g.connect(AUDIO.out()||ctx.destination);o.start(a);o.stop(a+dur+.02);});
    }
  }catch(_){}
  return true;
}
