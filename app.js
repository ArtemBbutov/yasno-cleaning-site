'use strict';
const services = {
  regular: {name:'Поддерживающая',rate:70,min:2800,duration:'Около 2–3 часов',image:'living.jpg',tag:'Для привычного порядка',description:'Когда хочется вернуться в чистый дом. Полы, пыль, кухня и ванная.'},
  deep: {name:'Генеральная',rate:150,min:6000,duration:'Около 4–6 часов',image:'kitchen.jpg',tag:'Чистота в каждой детали',description:'Внимание к плинтусам, дверям и уголкам, до которых редко доходят руки.'},
  renovation: {name:'После ремонта',rate:180,min:7200,duration:'Около 5–8 часов',image:'hero.jpg',tag:'Последний штрих ремонта',description:'Уберём строительную пыль и следы ремонта. Останется только обжиться.'},
  office: {name:'Уборка офиса',rate:60,min:3000,duration:'Время по согласованию',image:'office.jpg',tag:'Для комфортной работы',description:'Чистые рабочие места, переговорные и общие зоны к началу рабочего дня.'},
  retail: {name:'Уборка магазина',rate:65,min:3250,duration:'Время по согласованию',image:'kitchen.jpg',tag:'Порядок перед открытием',description:'Позаботимся о входной группе, полу и доступных поверхностях.'},
  businessdeep: {name:'Генеральная для бизнеса',rate:140,min:7000,duration:'Время по согласованию',image:'office.jpg',tag:'Большая уборка',description:'Тщательная уборка коммерческого помещения после переезда или сезона.'}
};
const rooms = {
  room:['Протираем пыль на доступных поверхностях','Пылесосим ковры и мягкую мебель снаружи','Моем полы и протираем плинтусы','Очищаем зеркала и выносим бытовой мусор'],
  kitchen:['Моем рабочую поверхность и фартук','Очищаем плиту снаружи и кухонную мойку','Протираем фасады в зоне загрязнений','Моем пол и выносим бытовой мусор'],
  bathroom:['Очищаем ванну или душевую кабину','Моем раковину, смесители и унитаз','Протираем зеркала и доступные поверхности','Моем пол и протираем двери снаружи']
};
const $ = s => document.querySelector(s);
const money = n => new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const select = $('#service'), area = $('#area'), range = $('#area-range');
let lastEstimate = null;

function renderServices(audience) {
  const keys = audience === 'business' ? ['office','retail','businessdeep'] : ['regular','deep','renovation'];
  $('#service-grid').innerHTML = keys.map(key => {
    const s = services[key];
    return `<article class="service-card"><div class="service-image"><img src="assets/${s.image}" alt="${key==='office'||key==='businessdeep'?'Светлый офис':'Чистый светлый интерьер'}" width="900" height="600" loading="lazy"><span class="service-tag">${s.tag}</span></div><div class="service-body"><h3>${s.name}</h3><p>${s.description}</p><div class="service-bottom"><span class="service-price"><small>от </small>${money(s.min)}</span><button class="service-choose" data-service="${key}" aria-label="Рассчитать: ${s.name}">Рассчитать</button></div></div></article>`;
  }).join('');
}
document.querySelectorAll('[data-audience]').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('[data-audience]').forEach(b => {b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});
  renderServices(button.dataset.audience);
}));
$('#service-grid').addEventListener('click', e => {
  const button = e.target.closest('[data-service]');
  if (!button) return;
  select.value = button.dataset.service;
  updateEstimate();
  $('#calculator').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
});
function setRoom(button) {
  document.querySelectorAll('[data-room]').forEach(b => {b.setAttribute('aria-selected',String(b===button));b.tabIndex=b===button?0:-1;});
  $('#room-panel').setAttribute('aria-labelledby',button.id);
  $('#room-list').innerHTML = rooms[button.dataset.room].map(text => `<li><svg class="icon" aria-hidden="true"><use href="#check"/></svg>${text}</li>`).join('');
}
document.querySelectorAll('[data-room]').forEach(button => {
  button.addEventListener('click',()=>setRoom(button));
  button.addEventListener('keydown',e=>{
    const tabs=[...document.querySelectorAll('[data-room]')];let index=tabs.indexOf(button);
    if(e.key==='ArrowRight') index=(index+1)%tabs.length;
    else if(e.key==='ArrowLeft') index=(index+tabs.length-1)%tabs.length;
    else if(e.key==='Home') index=0;
    else if(e.key==='End') index=tabs.length-1;
    else return;
    e.preventDefault();tabs[index].focus();setRoom(tabs[index]);
  });
});
function readEstimate() {
  const s = services[select.value];
  const size = Math.max(20,Math.min(300,Math.round(Number(area.value)||20)));
  const extras = [...document.querySelectorAll('.extras input:checked')].map(e=>({name:e.dataset.name,price:Number(e.value)}));
  return {service:s.name,area:size,extras,total:Math.max(s.min,size*s.rate)+extras.reduce((sum,e)=>sum+e.price,0),duration:s.duration};
}
function updateEstimate() {
  const e=readEstimate();
  $('#total').textContent=money(e.total);
  $('#duration').textContent=e.duration;
  range.value=e.area;
}
select.addEventListener('change',updateEstimate);
area.addEventListener('input',updateEstimate);
area.addEventListener('change',()=>{area.value=readEstimate().area;updateEstimate();});
range.addEventListener('input',()=>{area.value=range.value;updateEstimate();});
document.querySelectorAll('.extras input').forEach(e=>e.addEventListener('change',updateEstimate));

const booking = $('#booking-dialog');
$('#book-button').addEventListener('click',()=>{
  area.value=readEstimate().area;
  lastEstimate=readEstimate();
  const e=lastEstimate;
  $('#booking-summary').textContent='';
  const text=document.createElement('span');text.textContent=`${e.service} · ${e.area} м²${e.extras.length?' · '+e.extras.map(x=>x.name).join(', '):''}`;
  const total=document.createElement('strong');total.textContent=money(e.total);
  $('#booking-summary').append(text,total);
  $('#booking-form').reset();$('#booking-form').hidden=false;$('#booking-success').hidden=true;
  booking.showModal();
});
$('#client-phone').addEventListener('input',()=>$('#client-phone').setCustomValidity(''));
$('#booking-form').addEventListener('submit',e=>{
  e.preventDefault();
  const phone=$('#client-phone');
  const digits=phone.value.replace(/\D/g,'');
  if(digits.length<10||digits.length>15){phone.setCustomValidity('Введите номер от 10 до 15 цифр. Можно использовать вымышленный.');phone.reportValidity();return;}
  if(!$('#client-name').value.trim()){$('#client-name').value='';$('#client-name').reportValidity();return;}
  $('#booking-form').reset();$('#booking-form').hidden=true;$('#booking-success').hidden=false;
});
$('#download-estimate').addEventListener('click',()=>{
  if(!lastEstimate)return;
  const e=lastEstimate;
  const text=`ЯСНО — демонстрационный расчёт\n\nУслуга: ${e.service}\nПлощадь: ${e.area} м²\nДополнительно: ${e.extras.length?e.extras.map(x=>`${x.name} (${money(x.price)})`).join(', '):'без дополнительных услуг'}\nПредварительная стоимость: ${money(e.total)}\n\nЭто пример для портфолио. Цены иллюстративные. Заявка не отправлена.\n`;
  const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));
  const link=document.createElement('a');link.href=url;link.download='yasno-raschet.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
  dialog.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>dialog.close()));
  dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
});
booking.addEventListener('close',()=>$('#booking-form').reset());
$('#about-demo').addEventListener('click',()=>$('#about-dialog').showModal());
const menu=$('.menu-toggle');
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');$('#mobile-menu').hidden=!open;});
$('#mobile-menu').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');$('#mobile-menu').hidden=true;}));
document.addEventListener('keydown',e=>{if(e.key==='Escape'){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');$('#mobile-menu').hidden=true;}});
renderServices('home');setRoom($('#tab-room'));updateEstimate();
