const COLORS=["#ef6b63","#f08a45","#e5ad37","#75ad58","#36a58d","#3b9ec2","#5585d5","#8a70c9","#c461a6"];
const READINGS=[
  ["いんいちが いち","いんにが に","いんさんが さん","いんしが し","いんごが ご","いんろくが ろく","いんしちが しち","いんはちが はち","いんくが く","いち かける じゅう は じゅう"],
  ["にいちが に","ににんが し","にさんが ろく","にしが はち","にご じゅう","にろく じゅうに","にしち じゅうし","にはち じゅうろく","にく じゅうはち","に かける じゅう は にじゅう"],
  ["さんいちが さん","さんにが ろく","さざんが く","さんし じゅうに","さんご じゅうご","さぶろく じゅうはち","さんしち にじゅういち","さんぱ にじゅうし","さんく にじゅうしち","さん かける じゅう は さんじゅう"],
  ["しいちが し","しにが はち","しさん じゅうに","しし じゅうろく","しご にじゅう","しろく にじゅうし","ししち にじゅうはち","しは さんじゅうに","しく さんじゅうろく","よん かける じゅう は よんじゅう"],
  ["ごいちが ご","ごに じゅう","ごさん じゅうご","ごし にじゅう","ごご にじゅうご","ごろく さんじゅう","ごしち さんじゅうご","ごは しじゅう","ごっく しじゅうご","ご かける じゅう は ごじゅう"],
  ["ろくいちが ろく","ろくに じゅうに","ろくさん じゅうはち","ろくし にじゅうし","ろくご さんじゅう","ろくろく さんじゅうろく","ろくしち しじゅうに","ろくは しじゅうはち","ろっく ごじゅうし","ろく かける じゅう は ろくじゅう"],
  ["しちいちが しち","しちに じゅうし","しちさん にじゅういち","しちし にじゅうはち","しちご さんじゅうご","しちろく しじゅうに","しちしち しじゅうく","しちは ごじゅうろく","しちく ろくじゅうさん","なな かける じゅう は ななじゅう"],
  ["はちいちが はち","はちに じゅうろく","はっさん にじゅうし","はちし さんじゅうに","はちご しじゅう","はちろく しじゅうはち","はちしち ごじゅうろく","はっぱ ろくじゅうし","はっく しちじゅうに","はち かける じゅう は はちじゅう"],
  ["くいちが く","くに じゅうはち","くさん にじゅうしち","くし さんじゅうろく","くご しじゅうご","くろく ごじゅうし","くしち ろくじゅうさん","くは しちじゅうに","くく はちじゅういち","きゅう かける じゅう は きゅうじゅう"]
];
const SPEEDS={slow:{label:"ゆっくり",rate:.64,pause:320},normal:{label:"ふつう",rate:1.02,pause:120},fast:{label:"はやく",rate:1.28,pause:70}};
const $=id=>document.getElementById(id);
const ns="http://www.w3.org/2000/svg";
const points=Array.from({length:10},(_,n)=>{const angle=-Math.PI/2+n*Math.PI*2/10;return{x:50+Math.cos(angle)*40,y:50+Math.sin(angle)*40}});
let dan=2,step=0,playing=false,speed=localStorage.getItem("kuku-speed")||"slow",runId=0;

function svg(tag,attrs={}){
  const element=document.createElementNS(ns,tag);
  Object.entries(attrs).forEach(([key,value])=>element.setAttribute(key,value));
  return element;
}

function render(){
  document.documentElement.style.setProperty("--dan-color",COLORS[dan-1]);
  $("danNumber").textContent=dan;
  $("stepNumber").textContent=step;
  $("problem").textContent=step?`${dan} × ${step} ＝ ${dan*step}`:`${dan}のだん`;

  $("speedButtons").replaceChildren();
  Object.entries(SPEEDS).forEach(([key,value])=>{
    const button=document.createElement("button");
    button.textContent=value.label;
    button.className=speed===key?"selected":"";
    button.setAttribute("aria-pressed",String(speed===key));
    button.onclick=()=>{stop();step=0;speed=key;localStorage.setItem("kuku-speed",key);render()};
    $("speedButtons").append(button);
  });

  $("danButtons").replaceChildren();
  COLORS.forEach((color,index)=>{
    const number=index+1;
    const button=document.createElement("button");
    button.textContent=`${number}のだん`;
    button.style.setProperty("--button-color",color);
    button.className=number===dan?"active":"";
    button.setAttribute("aria-pressed",String(number===dan));
    button.onclick=()=>playDan(number);
    $("danButtons").append(button);
  });

  const board=$("mandala");
  board.replaceChildren();
  board.setAttribute("aria-label",`${dan}の段の糸かけ`);
  board.append(svg("circle",{class:"board",cx:50,cy:50,r:46}));
  for(let index=0;index<step;index++){
    const from=points[(dan*index)%10];
    const to=points[(dan*(index+1))%10];
    board.append(svg("line",{class:"thread",x1:from.x,y1:from.y,x2:to.x,y2:to.y}));
  }
  points.forEach((point,number)=>{
    const active=playing&&step>0&&number===(dan*step)%10;
    const group=svg("g",{class:active?"pin-group active-pin":"pin-group"});
    group.append(svg("circle",{class:"pin-glow",cx:point.x,cy:point.y,r:6.7}));
    group.append(svg("circle",{class:"pin",cx:point.x,cy:point.y,r:4.1}));
    const text=svg("text",{x:point.x,y:point.y+1.6});
    text.textContent=number;
    group.append(text);
    board.append(group);
  });

  $("kukuList").replaceChildren();
  for(let number=1;number<=10;number++){
    const item=document.createElement("li");
    item.className=number<step?"done":number===step?"current":"";
    item.innerHTML=`<span>${dan} × ${number}</span><strong>${dan*number}</strong>`;
    $("kukuList").append(item);
  }
  $("playButton").disabled=playing;
  $("playLabel").textContent=playing?"よみあげ中…":step===10?"もういちど":"はじめる";
}

function stop(){
  runId+=1;
  playing=false;
  if("speechSynthesis" in window)window.speechSynthesis.cancel();
}
const wait=milliseconds=>new Promise(resolve=>window.setTimeout(resolve,milliseconds));

function speak(text,token,rate){
  return new Promise(resolve=>{
    if(!("speechSynthesis" in window)||token!==runId){window.setTimeout(resolve,1150);return}
    const utterance=new SpeechSynthesisUtterance(text);
    utterance.lang="ja-JP";
    utterance.rate=rate;
    utterance.pitch=1.08;
    const japaneseVoice=window.speechSynthesis.getVoices().find(voice=>voice.lang.toLowerCase().startsWith("ja"));
    if(japaneseVoice)utterance.voice=japaneseVoice;
    let finished=false;
    const done=()=>{if(!finished){finished=true;resolve()}};
    utterance.onend=done;
    utterance.onerror=done;
    window.speechSynthesis.speak(utterance);
    window.setTimeout(done,4200);
  });
}

async function playDan(targetDan){
  stop();
  const token=runId;
  dan=targetDan;
  step=0;
  playing=true;
  render();
  await wait(260);
  for(let number=1;number<=10;number++){
    if(token!==runId)return;
    step=number;
    render();
    await speak(READINGS[dan-1][number-1],token,SPEEDS[speed].rate);
    await wait(SPEEDS[speed].pause);
  }
  if(token===runId){playing=false;render()}
}

$("playButton").onclick=()=>playDan(dan);
$("resetButton").onclick=()=>{stop();step=0;render()};
window.addEventListener("beforeunload",stop);
window.speechSynthesis?.addEventListener?.("voiceschanged",render);
render();
