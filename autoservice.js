const repairs = [
  {id:"discs",title:"Передние тормозные диски",severity:"Рекомендуем заменить сейчас",className:"",image:"assets/brake-disc-worn.webp",alt:"Изношенный передний тормозной диск",condition:"На рабочих поверхностях заметны глубокие борозды и неравномерный износ.",why:"Новые колодки будут прилегать неравномерно. Это ускорит их износ и может ухудшить торможение.",parts:6400,labor:3000,hours:1},
  {id:"boot",title:"Пыльник наружного ШРУСа",severity:"Можно запланировать",className:"soon",image:"assets/cv-boot-cracked.webp",alt:"Трещина на пыльнике наружного ШРУСа",condition:"На резиновом пыльнике есть трещина и следы выхода смазки.",why:"Через повреждение внутрь попадут вода и грязь. Со временем это может привести к замене всего шарнира.",parts:1600,labor:3000,hours:2}
];
const decisions = {};
const money = value => `${value.toLocaleString("ru-RU")} ₽`;
const escapeHtml = value => String(value).replace(/[&<>'"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[char]);

function card(item){
  return `<article class="repair" data-id="${item.id}"><div class="repair-main"><img src="${item.image}" alt="${escapeHtml(item.alt)}"><div class="repair-copy"><span class="severity ${item.className}">${escapeHtml(item.severity)}</span><h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.condition)}</p><p class="why"><strong>Почему предлагаем:</strong> ${escapeHtml(item.why)}</p><div class="costs"><span><small>Запчасти</small><strong>${money(item.parts)}</strong></span><span><small>Работа</small><strong>${money(item.labor)}</strong></span><span><small>Итого</small><strong>${money(item.parts+item.labor)}</strong></span></div><div class="impact">Срок ремонта при согласовании: +${item.hours} ${item.hours===1?"час":"часа"}</div></div></div><div class="choices"><button class="choice yes" data-decision="yes">Да, выполнить</button><button class="choice no" data-decision="no">Не сейчас</button></div></article>`;
}

function update(){
  const answered=Object.keys(decisions).length;
  document.querySelector("#decision-count").textContent=`${answered} из ${repairs.length} решений`;
  const accepted=repairs.filter(item=>decisions[item.id]==="yes");
  const total=6800+accepted.reduce((sum,item)=>sum+item.parts+item.labor,0);
  const hours=accepted.reduce((sum,item)=>sum+item.hours,0);
  document.querySelector("#total").textContent=money(total);
  document.querySelector("#deadline").textContent=`готовность в ${18+hours}:00`;
  document.querySelector("#confirm").disabled=answered!==repairs.length;
}

document.querySelector("#repairs").innerHTML=repairs.map(card).join("");
document.querySelector("#repairs").addEventListener("click",event=>{
  const button=event.target.closest("[data-decision]");
  if(!button)return;
  const article=button.closest(".repair");
  decisions[article.dataset.id]=button.dataset.decision;
  article.querySelectorAll(".choice").forEach(item=>item.classList.toggle("selected",item===button));
  update();
});

document.querySelector("#confirm").addEventListener("click",()=>{
  const accepted=repairs.filter(item=>decisions[item.id]==="yes");
  const delayed=repairs.filter(item=>decisions[item.id]==="no");
  const total=6800+accepted.reduce((sum,item)=>sum+item.parts+item.labor,0);
  const hours=accepted.reduce((sum,item)=>sum+item.hours,0);
  document.querySelector("#result-text").textContent=`Согласовано: ${accepted.map(item=>item.title).join(", ")||"только первоначальный заказ"}. Не сейчас: ${delayed.map(item=>item.title).join(", ")||"нет"}. Итого ${money(total)}, готовность в ${18+hours}:00.`;
  const result=document.querySelector("#result");result.hidden=false;result.scrollIntoView({behavior:"smooth",block:"center"});
});
update();
