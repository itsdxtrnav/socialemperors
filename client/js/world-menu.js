const stages = [
["Mysterious Isle",148],["Unknown Isle",149],["Undiscovered Isle",182],["Arctic Isle",145],["Emergent Isle",183],["Misty Isle",431],["Dune Isle",432],["Desert Isle",144],["Nest Isle",436],["Aztec Isle",294],["Asian Isle",293],["Wild Isle",296],["Conquered Isle",297],["Civilizated Isle",295],["Hero Isle",298],["Mythical Isle",433],["Mineral Isle",284],["Dangerous Isle",435],["Celestial Isle",1384],["Mythological Isle",1385],["Necro Isle",1386],["Dragons Isle",1387],["Monsters Isle",1388],["Pharaohs Isle",1489],["Elven Empire",1490],["God Isle 1",1506],["God Isle 2",1507],["God Isle 3",1511]
];
const coords=[[132,203],[550,246],[130,400],[370,545],[620,435],[893,530],[1053,318],[1311,214],[1303,507],[1726,540],[1586,270],[2046,260],[1896,415],[2066,543],[2412,541],[2779,534],[2519,320],[2771,232],[3044,250],[3500,250],[3030,500],[3250,540],[3510,490],[3770,515],[3955,308],[4496,265],[4898,260],[4623,508]];
const style=document.createElement("style");
style.textContent=`
#world-menu{position:absolute;z-index:30;left:574px;top:-222px;width:174px;padding:8px 8px 10px;background:linear-gradient(#f4dfaa,#c79a55);border:3px solid #70451f;border-radius:12px;box-shadow:0 3px 8px #241507aa;display:grid;grid-template-columns:1fr 1fr;gap:7px}
#world-menu[hidden],#quest-world[hidden]{display:none}
#world-menu button{min-height:65px;border:2px solid #815522;border-radius:8px;background:linear-gradient(#fff0bd,#d7ad68);color:#44250d;font:bold 13px Arial;text-shadow:0 1px #fff;cursor:pointer}
#world-menu button:active{transform:translateY(1px)}
#quest-world{position:fixed;z-index:100;inset:0;background:#17120de8;display:flex;align-items:center;justify-content:center;padding:10px;box-sizing:border-box}
#quest-frame{position:relative;width:min(723px,calc(100vw - 20px));aspect-ratio:723/580;max-height:calc(100vh - 20px);background:#b98c4b center/100% 100% no-repeat;border:5px solid #70451f;box-shadow:0 5px 25px #000;overflow:hidden}
#quest-content{position:absolute;left:0;top:0;width:723px;height:580px;transform-origin:top left}
#quest-islands{position:absolute;inset:0}
.quest-island{position:absolute;transform:translate(-50%,-50%);min-width:70px;max-width:105px;padding:4px 5px;border:2px solid #7a4c20;border-radius:8px;background:#f1d28c;color:#38200d;font:700 10px/1.15 Arial;text-align:center;box-shadow:0 2px 4px #0008;cursor:pointer}
.quest-island.locked{filter:grayscale(.8);opacity:.78}
.quest-island:after{content:"";display:block;margin:3px auto 0;width:12px;height:12px;background:#9b2520;clip-path:polygon(15% 35%,15% 0,85% 0,85% 35%,100% 35%,100% 100%,0 100%,0 35%)}
#quest-close,#quest-prev,#quest-next{position:absolute;z-index:3;border:2px solid #71451d;border-radius:8px;background:#f3d99e;color:#40240d;font:bold 20px Arial;min-width:38px;height:36px}
#quest-close{right:6px;top:6px}#quest-prev{left:6px;bottom:6px}#quest-next{right:6px;bottom:6px}
#quest-page{position:absolute;left:50%;bottom:9px;transform:translateX(-50%);font:bold 13px Arial;color:#fff;text-shadow:0 1px 3px #000}
`;
document.head.append(style);
const lane=document.getElementById("bottom-ui-lane"), worldBtn=document.getElementById("btn-world");
if(!lane||!worldBtn) throw new Error("World dock controls were not found");
worldBtn.disabled=false;worldBtn.removeAttribute("title");worldBtn.setAttribute("aria-label","World");
const menu=document.createElement("div");menu.id="world-menu";menu.hidden=true;menu.setAttribute("aria-label","World options");
const quest=document.createElement("button");quest.textContent="Quests";quest.type="button";
for(const label of ["PvP","Quests","Survival","Tourney"]){const b=label==="Quests"?quest:document.createElement("button");b.type="button";b.textContent=label;if(label!=="Quests"){b.title="Not available in this HTML5 client yet";b.setAttribute("aria-label",label+" (not available yet)");b.addEventListener("click",()=>{menu.hidden=true;});}menu.append(b);}
lane.append(menu);
worldBtn.addEventListener("click",e=>{e.stopPropagation();menu.hidden=!menu.hidden;});
document.addEventListener("click",e=>{if(!menu.contains(e.target)&&e.target!==worldBtn)menu.hidden=true;});
const overlay=document.createElement("div");overlay.id="quest-world";overlay.hidden=true;overlay.setAttribute("role","dialog");overlay.setAttribute("aria-label","Quests island map");
overlay.innerHTML='<div id="quest-frame"><div id="quest-content"><div id="quest-islands"></div></div><button id="quest-close" type="button" aria-label="Close">×</button><button id="quest-prev" type="button" aria-label="Previous map page">‹</button><span id="quest-page">1 / 7</span><button id="quest-next" type="button" aria-label="Next map page">›</button></div>';
document.body.append(overlay);
let page=1;
const frame=overlay.querySelector("#quest-frame"),content=overlay.querySelector("#quest-content"),islands=overlay.querySelector("#quest-islands");
function fit(){const scale=Math.min(frame.clientWidth/723,frame.clientHeight/580);content.style.transform=`scale(${scale})`;content.style.width="723px";content.style.height="580px";}
function render(){frame.style.backgroundImage=`url("assets/ui/world_map_page_${page}.jpg")`;islands.replaceChildren();const offset=(page-1)*723;stages.forEach(([name,id],i)=>{const [x,y]=coords[i];if(x<offset||x>=offset+723)return;const b=document.createElement("button");b.type="button";b.className="quest-island"+(i>0?" locked":"");b.textContent=name;b.style.left=(x-offset)+"px";b.style.top=y+"px";b.title=name;b.addEventListener("click",()=>{if(i===0){b.blur();}else{b.title=name+" — locked until earlier quests are completed";}});islands.append(b);});overlay.querySelector("#quest-page").textContent=page+" / 7";overlay.querySelector("#quest-prev").disabled=page===1;overlay.querySelector("#quest-next").disabled=page===7;fit();}
quest.addEventListener("click",()=>{menu.hidden=true;overlay.hidden=false;page=1;render();});
overlay.querySelector("#quest-close").addEventListener("click",()=>overlay.hidden=true);
overlay.querySelector("#quest-prev").addEventListener("click",()=>{page=Math.max(1,page-1);render();});
overlay.querySelector("#quest-next").addEventListener("click",()=>{page=Math.min(7,page+1);render();});
addEventListener("resize",()=>{if(!overlay.hidden)fit();});
addEventListener("keydown",e=>{if(e.key==="Escape"){overlay.hidden=true;menu.hidden=true;}});
