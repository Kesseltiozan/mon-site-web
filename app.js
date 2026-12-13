// CreditHistory — JavaScript отвечает только за данные и действия пользователя.
const KEY='creditHistoryDB_html_css_v1', CURRENT='creditHistoryCurrent_html_css_v1';

const initial={
 clients:[
  {id:100245,name:'Иванов Иван Петрович',birth:'1990-03-15',phone:'+7 900 123-45-67',email:'ivanov@mail.ru',registered:'2023-03-12'},
  {id:100246,name:'Петров Алексей Сергеевич',birth:'1988-07-21',phone:'+7 901 222-33-44',email:'petrov@mail.ru',registered:'2024-01-18'},
  {id:100247,name:'Сидорова Мария Андреевна',birth:'1995-11-02',phone:'+7 902 333-44-55',email:'sidorova@mail.ru',registered:'2024-05-06'}
 ],
 credits:[
  {id:1,clientId:100245,type:'Потребительский кредит',amount:500000,balance:320000,term:36,date:'2023-06-15',status:'Активный'},
  {id:2,clientId:100246,type:'Ипотека',amount:2000000,balance:1450000,term:180,date:'2024-02-01',status:'Активный'},
  {id:3,clientId:100247,type:'Автокредит',amount:900000,balance:650000,term:60,date:'2025-01-10',status:'Активный'}
 ],
 payments:[
  {id:1,clientId:100245,creditId:1,date:'2026-12-05',operation:'Платеж',description:'Ежемесячный платеж',amount:18000,status:'Выполнен'},
  {id:2,clientId:100246,creditId:2,date:'2026-12-10',operation:'Платеж',description:'Ежемесячный платеж',amount:25000,status:'Выполнен'},
  {id:3,clientId:100247,creditId:3,date:'2026-12-08',operation:'Просрочка',description:'Задержка платежа',amount:22000,status:'Просрочен'}
 ],
 nextClient:100248,nextCredit:4,nextPayment:4};

function db(){if(!localStorage.getItem(KEY))localStorage.setItem(KEY,JSON.stringify(initial));return JSON.parse(localStorage.getItem(KEY));}
function save(d){localStorage.setItem(KEY,JSON.stringify(d));}
function current(){
  const d=db();let id=Number(localStorage.getItem(CURRENT));
  if(!d.clients.some(c=>c.id===id)){id=d.clients[0]&&d.clients[0].id;localStorage.setItem(CURRENT,id);}
  return d.clients.find(c=>c.id===id);
}
function money(n){return Number(n||0).toLocaleString('ru-RU')+' ₽';}
function date(s){return s?new Date(s+'T00:00:00').toLocaleDateString('ru-RU'):'—';}
function safe(s){return String(s==null?'':s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));}
function badge(s){const m={'Выполнен':'ok','Закрыт':'ok','Активный':'info','Просрочен':'bad','Ожидается':'wait'};
  return '<span class="badge '+(m[s]||'info')+'">'+safe(s)+'</span>';}
function table(head,rows){
  return '<table><thead><tr>'+head.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+
    (rows.length?rows.join(''):'<tr><td colspan="'+head.length+'" style="text-align:center">Нет данных.</td></tr>')+'</tbody></table>';
}
function creditRows(items){
  return table(['Дата выдачи','Тип кредита','Сумма','Остаток','Срок','Статус'],
    items.map(x=>'<tr><td>'+date(x.date)+'</td><td>'+safe(x.type)+'</td><td>'+money(x.amount)+
      '</td><td>'+money(x.balance)+'</td><td>'+x.term+' мес.</td><td>'+badge(x.status)+'</td></tr>'));
}
function setup(){
  const d=db(),sel=document.getElementById('currentClient'),c=current();
  if(!sel||!c)return;
  sel.innerHTML=d.clients.map(x=>'<option value="'+x.id+'"'+(x.id===c.id?' selected':'')+'>'+safe(x.name)+'</option>').join('');
  sel.onchange=()=>{localStorage.setItem(CURRENT,sel.value);render();};
}

function render(){
  setup();
  const p=document.body.dataset.page,d=db(),c=current();
  if(!c)return;
  const cs=d.credits.filter(x=>x.clientId===c.id);
  const ps=d.payments.filter(x=>x.clientId===c.id).sort((a,b)=>b.date.localeCompare(a.date));
  const byId=el=>document.getElementById(el);

  if(p==='home'){
    const active=cs.filter(x=>x.status==='Активный');
    byId('homeName').textContent=c.name;
    byId('homeId').textContent='ID: '+c.id;
    byId('homeActive').textContent=active.length;
    byId('homeDebt').textContent=money(active.reduce((s,x)=>s+x.balance,0));
    byId('homePayments').textContent=ps.length;
    byId('homeDetails').innerHTML=
      '<p><b>ФИО:</b> '+safe(c.name)+'</p>'+
      '<p><b>Дата рождения:</b> '+date(c.birth)+'</p>'+
      '<p><b>Телефон:</b> '+safe(c.phone)+'</p>'+
      '<p><b>Email:</b> '+safe(c.email)+'</p>'+
      '<p><b>Дата регистрации:</b> '+date(c.registered)+'</p>'+
      '<p><b>Идентификатор:</b> '+c.id+'</p>';
    byId('homeCredits').innerHTML=creditRows(cs);
  }

  if(p==='clients'){
    byId('clientsTable').innerHTML=table(['ID','ФИО','Дата рождения','Телефон','Email','Действие'],
      d.clients.map(x=>'<tr><td>'+x.id+'</td><td>'+safe(x.name)+'</td><td>'+date(x.birth)+'</td><td>'+safe(x.phone)+'</td><td>'+safe(x.email)+'</td><td><button class="button small" data-client="'+x.id+'">Выбрать</button></td></tr>'));
    document.querySelectorAll('[data-client]').forEach(b=>b.onclick=()=>{localStorage.setItem(CURRENT,b.dataset.client);render();});
  }

  if(p==='credits'){
    byId('creditsTable').innerHTML=creditRows(cs);
  }

  if(p==='history'){
    const paid=ps.filter(x=>x.status==='Выполнен').length,
          late=ps.filter(x=>x.status==='Просрочен').length,
          pct=ps.length?Math.round(paid/ps.length*100):0;
    byId('historyInfo').innerHTML=
      '<p><b>Клиент:</b> '+safe(c.name)+' (ID: '+c.id+')</p>'+
      '<p><b>Кредитов:</b> '+cs.length+'</p>'+
      '<p><b>Всего платежей:</b> '+ps.length+'</p>'+
      '<p><b>Выполнено:</b> '+paid+' · <b>Просрочено:</b> '+late+'</p>';
    byId('paymentProgress').style.width=pct+'%';
    byId('paymentPercent').textContent=pct+'%';
    byId('paymentSummary').textContent='Выполнено платежей: '+paid+' из '+ps.length+' · Просрочено: '+late;
    byId('paymentCredit').innerHTML=cs.map(x=>'<option value="'+x.id+'">'+safe(x.type)+' — '+money(x.balance)+'</option>').join('');
    byId('paymentsTable').innerHTML=table(['Дата','Операция','Описание','Кредит','Сумма','Статус'],
      ps.map(x=>'<tr><td>'+date(x.date)+'</td><td>'+safe(x.operation)+'</td><td>'+safe(x.description)+'</td><td>'+
        safe((d.credits.find(y=>y.id===x.creditId)||{}).type||'—')+'</td><td>'+money(x.amount)+'</td><td>'+badge(x.status)+'</td></tr>'));
    byId('historyCredits').innerHTML=creditRows(cs);
    const pf=byId('paymentForm');if(pf)pf.querySelector('button').disabled=!cs.length;
  }

  if(p==='statistics'){
    const active=d.credits.filter(x=>x.status==='Активный'),
          closed=d.credits.filter(x=>x.status==='Закрыт'),
          all=d.payments,
          paid=all.filter(x=>x.status==='Выполнен').length;
    byId('statClients').textContent=d.clients.length;
    byId('statActive').textContent=active.length;
    byId('statClosed').textContent=closed.length;
    byId('statAmount').textContent=money(d.credits.reduce((s,x)=>s+x.amount,0));
    const types=[...new Set(d.credits.map(x=>x.type))];
    byId('creditStats').innerHTML=types.map(t=>{
      const n=d.credits.filter(x=>x.type===t).length;
      return '<div class="bar-row"><span>'+safe(t)+'</span><div class="bar-bg"><div style="width:'+(d.credits.length?n/d.credits.length*100:0)+'%"></div></div><b>'+n+'</b></div>';
    }).join('')||'<p class="hint">Нет кредитов.</p>';
    byId('paymentStats').innerHTML=
      '<p>Всего платежей: <b>'+all.length+'</b></p>'+
      '<p>Выполнено: <b>'+paid+'</b></p>'+
      '<p>Просрочено: <b>'+all.filter(x=>x.status==='Просрочен').length+'</b></p>'+
      '<p>Ожидается: <b>'+all.filter(x=>x.status==='Ожидается').length+'</b></p>';
    const pctAll=all.length?Math.round(paid/all.length*100):0;
    byId('allProgress').style.width=pctAll+'%';
    byId('allPercent').textContent=pctAll+'% выполнено';
    byId('recentTable').innerHTML=table(['Дата','Клиент','Операция','Сумма','Статус'],
      all.slice().sort((a,b)=>b.date.localeCompare(a.date)).slice(0,10).map(x=>'<tr><td>'+date(x.date)+'</td><td>'+
        safe((d.clients.find(y=>y.id===x.clientId)||{}).name||'—')+'</td><td>'+safe(x.operation)+'</td><td>'+money(x.amount)+'</td><td>'+badge(x.status)+'</td></tr>'));
  }
}

document.addEventListener('DOMContentLoaded',()=>{
  render();
  const t=document.getElementById('navToggle'),nav=document.getElementById('mainNav');
  if(t&&nav)t.onclick=()=>nav.classList.toggle('open');

  const cf=document.getElementById('clientForm');
  if(cf)cf.onsubmit=e=>{
    e.preventDefault();
    const f=new FormData(cf),d=db(),id=d.nextClient++;
    d.clients.push({id,name:f.get('name').trim(),birth:f.get('birth'),phone:f.get('phone').trim(),email:f.get('email').trim(),registered:new Date().toISOString().slice(0,10)});
    save(d);localStorage.setItem(CURRENT,id);render();cf.reset();
  };

  const cr=document.getElementById('creditForm');
  if(cr)cr.onsubmit=e=>{
    e.preventDefault();
    const f=new FormData(cr),d=db(),amount=Number(f.get('amount')),balance=Number(f.get('balance'));
    if(balance>amount)return alert('Остаток не может превышать сумму кредита.');
    d.credits.push({id:d.nextCredit++,clientId:current().id,type:f.get('type'),amount:amount,balance:balance,
      term:Number(f.get('term')),date:f.get('date'),status:balance?'Активный':'Закрыт'});
    save(d);render();cr.reset();
  };

  const pf=document.getElementById('paymentForm');
  if(pf)pf.onsubmit=e=>{
    e.preventDefault();
    const f=new FormData(pf),d=db(),
          credit=d.credits.find(x=>x.id===Number(f.get('creditId'))),
          amount=Number(f.get('amount'));
    if(!credit)return alert('Сначала добавьте кредит клиенту.');
    if(f.get('status')==='Выполнен'&&f.get('operation')!=='Просрочка'&&amount>credit.balance)
      return alert('Платёж превышает остаток долга.');
    d.payments.push({id:d.nextPayment++,clientId:current().id,creditId:credit.id,date:f.get('date'),
      operation:f.get('operation'),description:f.get('description')||f.get('operation'),amount:amount,status:f.get('status')});
    if(f.get('status')==='Выполнен'&&f.get('operation')==='Платеж'){
      credit.balance=Math.max(0,credit.balance-amount);
      if(credit.balance===0)credit.status='Закрыт';
    }
    save(d);render();pf.reset();
  };

  const rb=document.getElementById('resetBtn');
  if(rb)rb.onclick=()=>{
    if(confirm('Сбросить все данные до начального состояния?')){
      localStorage.removeItem(KEY);localStorage.removeItem(CURRENT);location.reload();
    }
  };
});
