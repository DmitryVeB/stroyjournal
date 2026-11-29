const prospects=Array.isArray(window.AUTO_PROSPECTS)?window.AUTO_PROSPECTS:[];
const storageKey="autoservice.outreach.statuses";
let statuses={};try{const saved=JSON.parse(localStorage.getItem(storageKey)||"{}");if(saved&&typeof saved==="object"&&!Array.isArray(saved))statuses=saved}catch{localStorage.removeItem(storageKey)}
const $=selector=>document.querySelector(selector);
const escapeHtml=value=>String(value??"").replace(/[&<>'"]/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"})[char]);
const message=item=>`Здравствуйте! Посмотрел, что ${item.name} занимается направлением «${item.focus}». Сделал короткое демо для автосервиса: мастер показывает клиенту неисправность, цену и срок по одной ссылке, а клиент отдельно согласовывает каждую работу. Для Вас особенно может быть полезно ${item.note}. Вот готовый пример: https://dmitryveb.github.io/stroyjournal/autoservice.html Если формат пригодится, могу бесплатно настроить пилот на одном заказе. Ничего подключать и оплачивать не нужно.`;
function toast(text){const node=$("#toast");node.textContent=text;node.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>node.classList.remove("show"),2200)}
function current(item){return statuses[item.contact]||"new"}
function save(){localStorage.setItem(storageKey,JSON.stringify(statuses))}
function render(){
 const city=$("#city").value,status=$("#status").value;
 const filtered=prospects.filter(item=>(city==="all"||item.city===city)&&(status==="all"||current(item)===status));
 $("#list").innerHTML=filtered.map(item=>`<article class="card"><div><h2>${escapeHtml(item.name)}</h2><div class="city">${escapeHtml(item.city)}</div><p class="focus">${escapeHtml(item.focus)}</p><a class="source" href="${escapeHtml(item.contact)}" target="_blank" rel="noopener">Публичный Telegram-контакт ↗</a></div><div class="message"><p>${escapeHtml(message(item))}</p></div><div class="actions"><button class="copy" data-copy="${escapeHtml(item.contact)}">Скопировать сообщение</button><a class="contact" href="${escapeHtml(item.contact)}" target="_blank" rel="noopener">Открыть Telegram</a><div class="status-buttons"><button data-status="sent" data-contact="${escapeHtml(item.contact)}" class="${current(item)==="sent"?"active":""}">Отправлено</button><button data-status="reply" data-contact="${escapeHtml(item.contact)}" class="${current(item)==="reply"?"active":""}">Ответили</button></div></div></article>`).join("");
 $("#empty").hidden=filtered.length>0;$("#total").textContent=prospects.length;$("#sent").textContent=prospects.filter(item=>["sent","reply"].includes(current(item))).length;$("#replies").textContent=prospects.filter(item=>current(item)==="reply").length;
}
const cities=[...new Set(prospects.map(item=>item.city))].sort();$("#city").insertAdjacentHTML("beforeend",cities.map(city=>`<option>${escapeHtml(city)}</option>`).join(""));
$("#city").addEventListener("change",render);$("#status").addEventListener("change",render);
$("#list").addEventListener("click",async event=>{const copy=event.target.closest("[data-copy]");if(copy){const item=prospects.find(row=>row.contact===copy.dataset.copy);try{await navigator.clipboard.writeText(message(item));toast("Сообщение скопировано")}catch{toast("Не удалось скопировать — выделите текст вручную")}return}const button=event.target.closest("[data-status]");if(!button)return;const next=button.dataset.status;statuses[button.dataset.contact]=current({contact:button.dataset.contact})===next?"new":next;save();render()});
$("#reset").addEventListener("click",()=>{statuses={};localStorage.removeItem(storageKey);render();toast("Отметки сброшены")});render();
