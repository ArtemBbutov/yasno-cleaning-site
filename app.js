'use strict';
const {services,calculate}=window.YasnoPricing;
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const money=n=>new Intl.NumberFormat('ru-RU').format(n)+' ₽';
const select=$('#service'),area=$('#area'),range=$('#area-range');
const booking=$('#booking-dialog');
const roomData={
 room:{image:'living.jpg',alt:'Светлая гостиная с деревянной мебелью',caption:'Комнаты и прихожая',items:['Протираем пыль на доступных поверхностях','Пылесосим полы, ковры и мягкую мебель снаружи','Моем полы и протираем плинтусы','Очищаем зеркала и стеклянные поверхности','Выносим бытовой мусор и меняем пакет']},
 kitchen:{image:'kitchen.jpg',alt:'Светлая кухня с чистой рабочей поверхностью',caption:'Кухня и обеденная зона',items:['Моем столешницу и рабочий фартук','Очищаем варочную поверхность снаружи','Моем мойку и протираем смеситель','Убираем локальные следы на внешних фасадах','Моем пол и выносим бытовой мусор']},
 bathroom:{image:'bathroom.jpg',alt:'Светлая ванная комната',caption:'Ванная и туалет',items:['Моем ванну или душевую кабину','Очищаем раковину, смесители и унитаз','Протираем зеркала и доступные полки','Удаляем бытовые загрязнения с поверхностей','Моем пол и выносим мусор']}
};
let lastEstimate=null,bookingDetails=null,selectedService='regular';
const checkIcon='<svg class="icon" aria-hidden="true"><use href="#check"/></svg>';
const scrollToCalc=()=>$('#calculator').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
function renderServices(audience) {
 const keys=audience==='business'?['office','retail','businessdeep']:['regular','deep','renovation'];
 $('#service-grid').innerHTML=keys.map(key=>{const s=services[key];return `<article class="service-card"><div class="service-image"><img src="assets/${s.image}" alt="${key==='office'||key==='retail'?'Интерьер офиса':key==='renovation'?'Уборка оконных ставней':'Светлый интерьер'}" width="900" height="600" loading="lazy"><span class="service-tag">${s.tag}</span></div><div class="service-body"><h3>${s.name}</h3><p>${s.description}</p><ul class="service-list">${s.short.map(item=>`<li>${checkIcon}${item}</li>`).join('')}</ul><div class="service-price-row"><span class="service-price"><small>от </small>${money(s.min)}</span><span class="service-rate">${money(s.rate)} / м²</span></div><div class="service-actions"><button class="btn primary" data-choose="${key}" aria-label="Рассчитать: ${s.name}">Рассчитать</button><button class="text-link" data-details="${key}" aria-label="Подробнее: ${s.name}">Что входит</button></div></div></article>`;}).join('');
}
$$('[data-audience]').forEach(button=>button.addEventListener('click',()=>{
 $$('[data-audience]').forEach(b=>{b.classList.toggle('active',b===button);b.setAttribute('aria-pressed',String(b===button));});renderServices(button.dataset.audience);
}));
function chooseService(key){select.value=Object.hasOwn(services,key)?key:'regular';updateEstimate();scrollToCalc();}
function showService(key){
 selectedService=key;const s=services[key];
 $('#service-dialog-title').textContent=s.name;$('#service-dialog-description').textContent=s.description;
 $('#service-dialog-list').innerHTML=s.full.map(item=>`<li>${checkIcon}${item}</li>`).join('');
 $('#service-dialog-meta').innerHTML=`<strong>от ${money(s.min)}</strong>${money(s.rate)} / м² · ${s.hours?`${s.hours[0]}–${s.hours[1]} часов для 50 м²`:'время зависит от объекта'}`;
 $('#service-dialog').showModal();
}
$('#service-dialog-choose').addEventListener('click',()=>{$('#service-dialog').close();chooseService(selectedService);});
function setRoom(button){
 $$('[data-room]').forEach(b=>{b.setAttribute('aria-selected',String(b===button));b.tabIndex=b===button?0:-1;});
 const data=roomData[button.dataset.room];
 $('#room-panel').setAttribute('aria-labelledby',button.id);
 $('#room-list').innerHTML=data.items.map(text=>`<li>${checkIcon}${text}</li>`).join('');
 $('#room-image').src='assets/'+data.image;$('#room-image').alt=data.alt;$('#room-caption').textContent=data.caption;
}
$$('[data-room]').forEach(button=>{
 button.addEventListener('click',()=>setRoom(button));
 button.addEventListener('keydown',e=>{
  const tabs=$$('[data-room]');let i=tabs.indexOf(button);
  if(e.key==='ArrowRight')i=(i+1)%tabs.length;else if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;
  e.preventDefault();tabs[i].focus();setRoom(tabs[i]);
 });
});
function readEstimate(){return calculate(select.value,area.value,$$('.extras input:checked').map(i=>i.id.replace('extra-','')));}
function updateEstimate(){
 const e=readEstimate();range.value=e.area;
 $('#total').textContent=money(e.total);$('#duration').textContent=e.duration;
 $('#quick-total').textContent=money(e.total);$('#quick-service').value=select.value;
 if(document.activeElement!==$('#quick-area'))$('#quick-area').value=e.area;
 $('#quick-extra-note').textContent=e.extras.length?'С учётом выбранных допуслуг':'Без дополнительных работ';
 $('#base-label').textContent=e.area*e.rate<e.minimum?`Минимальная стоимость (${e.area} м²)`:`${e.area} м² × ${money(e.rate)}`;
 $('#base-price').textContent=money(e.base);$('#extras-price').textContent=money(e.additional);
}
$('#quick-service').addEventListener('change',()=>{select.value=$('#quick-service').value;updateEstimate();});
$('#quick-area').addEventListener('input',()=>{area.value=$('#quick-area').value;updateEstimate();});
$('#quick-area').addEventListener('change',()=>{area.value=readEstimate().area;$('#quick-area').value=area.value;updateEstimate();});
$$('[data-area-step]').forEach(button=>button.addEventListener('click',()=>{area.value=Math.max(20,Math.min(300,readEstimate().area+Number(button.dataset.areaStep)));$('#quick-area').value=area.value;updateEstimate();}));
select.addEventListener('change',updateEstimate);area.addEventListener('input',updateEstimate);
area.addEventListener('change',()=>{area.value=readEstimate().area;updateEstimate();});
range.addEventListener('input',()=>{area.value=range.value;updateEstimate();});
$$('.extras input').forEach(input=>input.addEventListener('change',updateEstimate));
$('#price-rows').innerHTML=['regular','deep','renovation'].map(key=>`<tr><td>${services[key].name}</td>${[40,60,80].map(size=>`<td>${money(calculate(key,size).total)}</td>`).join('')}<td>${money(services[key].rate)} / м²</td></tr>`).join('');

/* Calendar uses Moscow's calendar day, regardless of visitor device timezone. */
function todayISO(){return new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Moscow',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());}
function addDays(iso,days){const d=new Date(iso+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+days);return d.toISOString().slice(0,10);}
function displayDate(iso){return new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Moscow'}).format(new Date(iso+'T12:00:00Z'));}
function syncDateButtons(){$$('[data-date]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.date===$('#booking-date').value)));}
function setupDates(){
 const today=todayISO(),input=$('#booking-date');input.min=today;input.max=addDays(today,90);input.value=addDays(today,1);
 $('#date-options').innerHTML=[1,2,3,4].map(offset=>{const iso=addDays(today,offset),d=new Date(iso+'T12:00:00Z');const label=offset===1?'Завтра':new Intl.DateTimeFormat('ru-RU',{weekday:'short',timeZone:'Europe/Moscow'}).format(d);const number=new Intl.DateTimeFormat('ru-RU',{day:'numeric',month:'short',timeZone:'Europe/Moscow'}).format(d);return `<button class="date-option" type="button" data-date="${iso}" aria-pressed="${offset===1}"><small>${label}</small><strong>${number}</strong></button>`;}).join('');
}
$('#date-options').addEventListener('click',e=>{const b=e.target.closest('[data-date]');if(!b)return;$('#booking-date').value=b.dataset.date;$('#booking-date').setCustomValidity('');syncDateButtons();});
$('#booking-date').addEventListener('change',()=>{$('#booking-date').setCustomValidity('');syncDateButtons();});
function openBooking(){
 lastEstimate=readEstimate();bookingDetails=null;const e=lastEstimate;
 $('#booking-form').reset();$('#client-name').setCustomValidity('');$('#client-phone').setCustomValidity('');$('#booking-date').setCustomValidity('');
 $('#booking-summary').replaceChildren();
 const details=document.createElement('span');details.textContent=`${e.service} · ${e.area} м²`;
 const extra=document.createElement('small');extra.textContent=e.extras.length?e.extras.map(x=>x.name).join(', '):'Без дополнительных услуг';details.append(extra);
 const total=document.createElement('strong');total.textContent=money(e.total);$('#booking-summary').append(details,total);
 $('#booking-form').hidden=false;$('#booking-success').hidden=true;$('#booking-title').textContent='Выберите удобный день';
 setupDates();booking.showModal();
}
$('#client-phone').addEventListener('input',()=>$('#client-phone').setCustomValidity(''));
$('#client-name').addEventListener('input',()=>$('#client-name').setCustomValidity(''));
$('#booking-form').addEventListener('submit',e=>{
 e.preventDefault();const phone=$('#client-phone'),name=$('#client-name'),date=$('#booking-date');
 if(!name.value.trim()){name.setCustomValidity('Введите имя. Для демо можно использовать вымышленное.');name.reportValidity();return;}
 const digits=phone.value.replace(/\D/g,'');
 if(digits.length<10||digits.length>15){phone.setCustomValidity('Введите номер от 10 до 15 цифр. Можно использовать вымышленный.');phone.reportValidity();return;}
 if(date.value<todayISO()||date.value>addDays(todayISO(),90)){date.setCustomValidity('Выберите дату в течение ближайших 90 дней, не раньше сегодняшней.');date.reportValidity();return;}
 bookingDetails={date:date.value,time:$('#booking-form input[name="time"]:checked').value,zone:$('#booking-zone').value,channel:$('#reply-channel').value,notes:$('#booking-notes').value.trim()};
 const estimate=lastEstimate;
 $('#success-details').textContent=`${estimate.service} · ${estimate.area} м²\n${displayDate(bookingDetails.date)}, приезд ${bookingDetails.time}\n${bookingDetails.zone}\nСвязь: ${bookingDetails.channel}\nДополнительно: ${estimate.extras.length?estimate.extras.map(x=>x.name).join(', '):'без допуслуг'}\nПредварительно: ${money(estimate.total)}${bookingDetails.notes?'\nПожелания: '+bookingDetails.notes:''}\n\nЖелаемая дата не забронирована.${bookingDetails.zone.startsWith('До')?' Выезд за МКАД согласовывается отдельно и в расчёт не включён.':''}`;
 $('#booking-form').hidden=true;$('#booking-success').hidden=false;$('#booking-title').textContent='Всё собрано в одном месте';
 $('#download-estimate').focus();
});
$('#edit-booking').addEventListener('click',()=>{$('#booking-form').hidden=false;$('#booking-success').hidden=true;$('#booking-title').textContent='Выберите удобный день';$('#booking-date').focus();});
$('#download-estimate').addEventListener('click',()=>{
 if(!lastEstimate||!bookingDetails)return;
 const e=lastEstimate;
 const text=`ЯСНО — демонстрационный расчёт\n\nУслуга: ${e.service}\nПлощадь: ${e.area} м²\nЖелаемая дата: ${displayDate(bookingDetails.date)}\nИнтервал приезда: ${bookingDetails.time}\nЗона: ${bookingDetails.zone}\nОсновная уборка: ${money(e.base)}\nДополнительные работы: ${e.extras.length?e.extras.map(x=>`${x.name} (${money(x.price)})`).join(', '):'нет'}\nПредварительная стоимость: ${money(e.total)}\n\nЦены иллюстративные. Заявка не отправлена, дата не забронирована. Выезд за МКАД согласовывается отдельно.\n`;
 const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='yasno-raschet.txt';document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
booking.addEventListener('close',()=>{$('#booking-form').reset();$('#success-details').textContent='';bookingDetails=null;lastEstimate=null;});
function openContact(channel){
 const data={telegram:['Написать в Telegram','Уточните состав работ, цену или удобную дату. Ниже — текст, с которого можно начать.'],max:['Связаться в MAX','Обсудите уборку в привычном мессенджере. В рабочей версии кнопка откроет чат компании.'],instagram:['Профиль в Instagram','В рабочей версии здесь откроется профиль компании с фотографиями и новостями. В демонстрации реальный аккаунт не указан.'],phone:['Обратный звонок','В рабочей версии здесь будет телефон компании. Пока можно посмотреть форму записи или подготовить запрос.']}[channel];
 const e=readEstimate();$('#contact-title').textContent=data[0];$('#contact-description').textContent=data[1];
 $('#contact-message').textContent=`Здравствуйте! Интересует услуга «${e.service}» для помещения ${e.area} м²${e.extras.length?', дополнительно: '+e.extras.map(x=>x.name.toLowerCase()).join(', '):''}. На сайте получилось ${money(e.total)}. Подскажите, пожалуйста, состав работ и подходящую дату.`;
 $('#copy-status').textContent='';$('#copy-message').textContent='Скопировать текст сообщения';$('#contact-dialog').showModal();
}
$('#copy-message').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText($('#contact-message').textContent);$('#copy-status').textContent='Текст скопирован. Отправки сообщения не было.';$('#copy-message').textContent='Скопировано';}
 catch{$('#copy-status').textContent='Автоматическое копирование недоступно. Выделите текст сообщения выше и скопируйте его вручную.';}
});
$('#contact-book').addEventListener('click',()=>{$('#contact-dialog').close();openBooking();});
function openInfo(kind){
 $('#info-title').textContent=kind==='data'?'Данные остаются у вас':'Концепт сервиса «Ясно»';
 const paragraphs=kind==='data'?['Форма работает только в вашем браузере. Имя, телефон, дата и пожелания не отправляются на сервер, не сохраняются в cookies или локальном хранилище. После закрытия формы введённые данные очищаются.','Кнопка «Скачать расчёт» создаёт текстовый файл на вашем устройстве с параметрами уборки, без имени и телефона. Кнопка копирования сообщения помещает текст в буфер обмена, но никому его не отправляет.','Реальная отправка заявок, бронирование даты и контакты компании пока не подключены.']:['«Ясно» — демонстрационный проект для портфолио, а не действующая клининговая компания. Название, тарифы, расписание и зона выезда иллюстративные.','На сайте можно сравнить услуги, изучить состав работ, рассчитать стоимость, выбрать желаемую дату и пройти демонстрацию записи. Реальные отзывы и клиентские результаты не выдумываются.','Используются фотографии Unsplash. Изображения не являются фотографиями сотрудников или выполненных заказов компании. Генерация изображений не использовалась.'];
 $('#info-content').replaceChildren(...paragraphs.map(text=>{const p=document.createElement('p');p.textContent=text;return p;}));$('#info-dialog').showModal();
}
document.addEventListener('click',e=>{
 const choose=e.target.closest('[data-choose]');if(choose){chooseService(choose.dataset.choose);return;}
 const details=e.target.closest('[data-details]');if(details){showService(details.dataset.details);return;}
 const extra=e.target.closest('[data-extra]');if(extra){$('#extra-'+extra.dataset.extra).checked=true;updateEstimate();scrollToCalc();return;}
 if(e.target.closest('[data-book]')){closeMenu();openBooking();return;}
 const contact=e.target.closest('[data-contact]');if(contact){openContact(contact.dataset.contact);return;}
 const info=e.target.closest('[data-info]');if(info)openInfo(info.dataset.info);
});
$$('dialog').forEach(dialog=>{
 dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
 dialog.querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',()=>dialog.close()));
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
});
const menu=$('.menu-toggle');
function closeMenu(){menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Открыть меню');$('#mobile-menu').hidden=true;}
menu.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Закрыть меню':'Открыть меню');$('#mobile-menu').hidden=!open;});
$('#mobile-menu').querySelectorAll('a').forEach(a=>a.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
renderServices('home');setRoom($('#tab-room'));updateEstimate();
