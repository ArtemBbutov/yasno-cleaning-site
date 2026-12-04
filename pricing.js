/* Shared pricing data: all illustrative tariffs are edited here. */
(function (root) {
  'use strict';
  const services = {
    regular: {name:'Поддерживающая',rate:70,min:2800,hours:[2,3],image:'living.jpg',tag:'Для регулярного порядка',description:'Освежить квартиру и освободить выходной. Подходит, когда дома в целом чисто.',short:['Пыль и доступные поверхности','Полы, зеркала, кухня снаружи','Ванная, раковина и сантехника'],full:['Удаление пыли с доступных поверхностей','Пылесос и влажная уборка пола','Чистка зеркал без разводов','Уборка кухни: рабочая зона, плита снаружи и мойка','Уборка санузла и вынос бытового мусора']},
    deep: {name:'Генеральная',rate:150,min:6000,hours:[4,6],image:'kitchen.jpg',tag:'Когда нужна большая уборка',description:'Пройтись по деталям и убрать то, до чего обычно не доходят руки.',short:['Всё из поддерживающей уборки','Двери, плинтусы и фасады','Налёт и загрязнения на поверхностях'],full:['Все работы поддерживающей уборки','Тщательное мытьё дверей, наличников и плинтусов','Мытьё доступных фасадов мебели снаружи','Удаление бытового налёта с сантехники и плитки','Обработка доступных мест под лёгкой мебелью']},
    renovation: {name:'После ремонта',rate:180,min:7200,hours:[5,8],image:'cleaning.jpg',tag:'Перед возвращением домой',description:'Подготовить помещение к жизни после отделочных работ или переезда.',short:['Сбор строительной пыли','Следы ремонта на покрытиях','Повторная влажная уборка'],full:['Обеспыливание доступных поверхностей и мебели','Сбор мелкой строительной пыли пылесосом','Удаление локальных следов краски и затирки после оценки покрытия','Очистка дверей, плинтусов и внешних фасадов','Повторная влажная уборка пола; крупный мусор не вывозится']},
    office: {name:'Уборка офиса',rate:60,min:3000,hours:null,image:'office.jpg',tag:'К началу рабочего дня',description:'Порядок на рабочих местах, в переговорных и общих зонах.',short:['Рабочие поверхности без документов','Полы и входная зона','Кухня и санузлы'],full:['Протирка свободных рабочих поверхностей','Уборка переговорных и общих зон','Пылесос и влажная уборка полов','Очистка кухни и санузлов','Сбор мусора; техника и документы не перемещаются']},
    retail: {name:'Коммерческие помещения',rate:65,min:3250,hours:null,image:'office.jpg',tag:'Магазины и студии',description:'Поддерживать чистоту там, где каждый день встречают посетителей.',short:['Полы и доступные поверхности','Входная группа изнутри','Подсобные зоны и санузел'],full:['Сухая и влажная уборка пола','Удаление пыли с доступных поверхностей','Очистка входной группы изнутри','Уборка подсобных зон и санузлов','Состав работ согласовывается с учётом назначения помещения']},
    businessdeep: {name:'Генеральная для бизнеса',rate:140,min:7000,hours:null,image:'kitchen.jpg',tag:'После переезда или сезона',description:'Тщательно очистить помещение перед открытием или после долгой работы.',short:['Детальная уборка общих зон','Двери, плинтусы и мебель снаружи','Сложные участки по согласованию'],full:['Все работы обычной уборки коммерческого помещения','Тщательная обработка дверей, плинтусов и фасадов','Удаление локальных загрязнений после оценки','Детальная уборка кухни и санузлов','Специальное оборудование и сложные работы обсуждаются отдельно']}
  };
  const extras={oven:{name:'Духовка внутри',price:800},fridge:{name:'Холодильник внутри',price:600},windows:{name:'Мытьё двух окон',price:1200}};
  function calculate(serviceKey,rawArea,extraKeys=[]) {
    const service=Object.hasOwn(services,serviceKey)?services[serviceKey]:services.regular;
    const value=Number(rawArea);
    const area=Math.max(20,Math.min(300,Math.round(Number.isFinite(value)&&value>0?value:20)));
    const selected=[...new Set(extraKeys)].filter(key=>Object.hasOwn(extras,key)).map(key=>({key,...extras[key]}));
    const base=Math.max(service.min,area*service.rate);
    const additional=selected.reduce((sum,item)=>sum+item.price,0);
    const scale=Math.max(.7,area/50);
    const duration=service.hours?`Около ${Math.max(1,Math.round(service.hours[0]*scale))}–${Math.max(2,Math.round(service.hours[1]*scale))} ч`:'Время по согласованию';
    return {service:service.name,area,rate:service.rate,minimum:service.min,base,additional,total:base+additional,extras:selected,duration};
  }
  const api={services,extras,calculate};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  else root.YasnoPricing=api;
})(typeof window!=='undefined'?window:globalThis);
