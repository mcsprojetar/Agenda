(function(){
var KEY="agenda-contas-v1",items=[],filter="open",editId=null,armed=null;
function load(){try{var r=localStorage.getItem(KEY);if(r)items=JSON.parse(r)||[]}catch(e){items=[]}}
function persist(){var nw=[];items.forEach(function(i){if(i.paid&&i.rep&&!i.par&&!i.spawned){i.spawned=true;var c=Object.assign({},i);c.id=String(Date.now())+"-r"+nw.length;c.paid=false;c.paidAt=null;c.spawned=false;c.date=addStep(i.date,i.rep,1);nw.push(c)}});items=items.concat(nw);try{localStorage.setItem(KEY,JSON.stringify(items))}catch(e){}}
var $=function(id){return document.getElementById(id)};
function brl(n){return n.toLocaleString("pt-BR",{style:"currency",currency:"BRL"})}
function parseVal(s){s=String(s).trim().replace(/[R$\s]/g,"");if(s.indexOf(",")>-1)s=s.replace(/\./g,"").replace(",",".");var n=parseFloat(s);return isNaN(n)?0:n}
function today(){var d=new Date();return new Date(d.getFullYear(),d.getMonth(),d.getDate())}
function days(ds){var p=ds.split("-");var d=new Date(+p[0],+p[1]-1,+p[2]);return Math.round((d-today())/864e5)}
function fmtDate(ds){var p=ds.split("-");return p[2]+"/"+p[1]+"/"+p[0]}
function status(it){if(it.paid)return{c:"paid",t:"Pago ✓"};var d=days(it.date);
 if(d<0)return{c:"late",t:"Atrasado há "+(-d)+(d===-1?" dia":" dias")};
 if(d===0)return{c:"soon",t:"Vence hoje"};
 if(d<=it.remind)return{c:"soon",t:"Vence em "+d+(d===1?" dia":" dias")};
 return{c:"",t:"Em "+d+" dias"}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

function render(){
 var open=items.filter(function(i){return!i.paid});
 var late=open.filter(function(i){return days(i.date)<0});
 var soon=open.filter(function(i){var d=days(i.date);return d>=0&&d<=i.remind});
 var sum=function(a){return a.reduce(function(t,i){return t+i.value},0)};
 $("sOpen").textContent=brl(sum(open));
 $("sLate").textContent=brl(sum(late));
 $("sWeek").textContent=brl(sum(open.filter(function(i){var d=days(i.date);return d>=0&&d<=7})));
 var a="";
 if(late.length)a+='<div class="alert red"><b>⚠️ '+late.length+(late.length>1?" contas atrasadas":" conta atrasada")+'</b>'+late.map(function(i){return esc(i.name)+" ("+brl(i.value)+")"}).join(", ")+'</div>';
 if(soon.length)a+='<div class="alert amb"><b>🔔 Lembrete: '+soon.length+(soon.length>1?" contas para pagar em breve":" conta para pagar em breve")+'</b>'+soon.map(function(i){var d=days(i.date);return esc(i.name)+" — "+(d===0?"hoje":d===1?"amanhã":"em "+d+" dias")}).join("; ")+'</div>';
 $("alerts").innerHTML=a;
 var vc=open.filter(function(i){return days(i.date)>=0}).sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:0});
 $("vencer").innerHTML=vc.length?'<b>🔔 Contas a vencer</b><span>'+vc.length+(vc.length>1?' contas':' conta')+' · '+brl(sum(vc))+'</span><small>Próxima: '+esc(vc[0].name)+' — '+(days(vc[0].date)===0?'hoje':days(vc[0].date)===1?'amanhã':'em '+days(vc[0].date)+' dias')+'</small>':'';
 var gs=[["Atrasadas","late",function(d){return d<0}],["Hoje","soon",function(d){return d===0}],["Próximos 7 dias","",function(d){return d>0&&d<=7}],["Mais para frente","",function(d){return d>7}]];
 var srt=open.slice().sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:0}),h="";
 gs.forEach(function(g){var l=srt.filter(function(i){return g[2](days(i.date))});if(!l.length)return;
  h+='<div class="gh '+g[1]+'">'+g[0]+' · '+l.length+' · '+brl(sum(l))+'</div>'+l.map(function(i){var s=status(i),p=i.date.split("-"),w=new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString("pt-BR",{weekday:"short"});
   return '<div class="rem '+s.c+'"><div><b>'+esc(i.name)+'</b><div class="meta">'+w+', '+fmtDate(i.date)+(i.note?' · '+esc(i.note):'')+(i.rep?' · 🔁 '+i.rep:'')+'</div>'+(i.info?'<div class="info">📌 '+esc(i.info)+'</div>':'')+'<span class="tag '+s.c+'">'+s.t+'</span></div><div class="rr"><span class="val">'+brl(i.value)+'</span><button class="gray" data-edit="'+i.id+'">Editar</button><button data-pay="'+i.id+'">✓ Pago</button></div></div>'}).join("")});
 $("agenda").innerHTML=h||'<div class="empty">Nenhum lembrete por enquanto.<br>Toque em + Nova conta para programar.</div>';
 var tot=sum(items),pd=sum(items.filter(function(i){return i.paid})),pct=tot?Math.round(pd/tot*100):0;
 $("pbar").style.width=pct+"%";$("ptxt").textContent=pct+"% pago ("+brl(pd)+" de "+brl(tot)+")";
 var nx=open.slice().sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:0}).slice(0,5);
 $("chips").innerHTML=nx.length?nx.map(function(i){var s=status(i);return '<div class="chip '+s.c+'"><b>'+esc(i.name)+'</b><span>'+brl(i.value)+'</span><small>'+s.t+'</small></div>'}).join(""):'<div class="empty" style="padding:6px 0">Tudo em dia 🎉</div>';
 var by={};open.forEach(function(i){by[i.name]=(by[i.name]||0)+i.value});
 var ar=Object.keys(by).map(function(k){return{n:k,v:by[k]}}).sort(function(x,y){return y.v-x.v}).slice(0,5),mx=ar.length?ar[0].v:1;
 $("sup").innerHTML=ar.length?ar.map(function(r){return '<div class="srow"><span>'+esc(r.n)+'</span><div><i style="width:'+Math.max(4,Math.round(r.v/mx*100))+'%"></i></div><em>'+brl(r.v)+'</em></div>'}).join(""):'<div class="empty" style="padding:6px 0">Sem dívidas em aberto.</div>';
 var list=items.filter(function(i){return filter==="all"||(filter==="paid"?i.paid:!i.paid)});
 list.sort(function(x,y){return x.date<y.date?-1:x.date>y.date?1:0});
 if(!list.length){$("list").innerHTML='<div class="empty">Nenhuma conta aqui ainda.</div>';return}
 $("list").innerHTML=list.map(function(i){var s=status(i);
  return '<div class="item '+s.c+'"><div class="top"><b>'+esc(i.name)+'</b><span class="val">'+brl(i.value)+'</span></div>'
  +'<div class="meta">Vence em '+fmtDate(i.date)+(i.note?" · "+esc(i.note):"")+(i.rep?" · 🔁 "+i.rep:"")+'</div>'+(i.info?'<div class="info">📌 '+esc(i.info)+'</div>':'')
  +'<span class="tag '+s.c+'">'+s.t+'</span>'
  +'<div class="act"><button data-a="pay" data-id="'+i.id+'">'+(i.paid?"Reabrir":"Marcar pago")+'</button>'
  +'<button data-a="edit" data-id="'+i.id+'">Editar</button>'
  +'<button class="del'+(armed===i.id?" sure":"")+'" data-a="del" data-id="'+i.id+'">'+(armed===i.id?"Confirmar?":"Excluir")+'</button></div></div>'}).join("")}

function clearForm(){editId=null;$("fn").value="";$("vl").value="";$("dt").value="";$("ob").value="";$("inf").value="";$("rpt").value="none";$("npar").value="";$("rm").value="3";$("formTitle").textContent="Nova conta";$("save").textContent="Salvar conta"}
$("save").onclick=function(){
 var name=$("fn").value.trim(),v=parseVal($("vl").value),d=$("dt").value;
 if(!name||!d||v<=0){$("save").textContent="Preencha fornecedor, valor e data";setTimeout(function(){$("save").textContent=editId?"Atualizar conta":"Salvar conta"},1800);return}
 var rec={name:name,value:v,date:d,remind:+$("rm").value,note:$("ob").value.trim(),info:$("inf").value.trim()};
 if(editId){items=items.map(function(i){return i.id===editId?Object.assign({},i,rec):i})}
 else{var rp2=$("rpt").value==="none"?"":$("rpt").value,np=Math.floor(+$("npar").value)||0;rec.rep=rp2;
  if(rp2&&np>1){for(var n=0;n<np;n++){var c=Object.assign({},rec);c.id=String(Date.now())+"-"+n;c.paid=false;c.date=addStep(rec.date,rp2,n);c.name=rec.name+" ("+(n+1)+"/"+np+")";c.par=np;items.push(c)}}
  else{rec.id=String(Date.now());rec.paid=false;items.push(rec)}}
 persist();clearForm();render()};
$("list").onclick=function(e){var b=e.target.closest("button");if(!b)return;var id=b.dataset.id,a=b.dataset.a;
 if(a==="pay"){items=items.map(function(i){if(i.id===id){i.paid=!i.paid;i.paidAt=i.paid?Date.now():null}return i});armed=null;persist()}
 else if(a==="edit"){var i=items.filter(function(x){return x.id===id})[0];editId=id;$("fn").value=i.name;$("vl").value=String(i.value).replace(".",",");$("dt").value=i.date;$("rm").value=String(i.remind);$("ob").value=i.note||"";$("inf").value=i.info||"";$("formTitle").textContent="Editando conta";$("save").textContent="Atualizar conta";window.scrollTo({top:0,behavior:"smooth"})}
 else if(a==="del"){if(armed===id){items=items.filter(function(x){return x.id!==id});armed=null;persist()}else{armed=id;setTimeout(function(){if(armed===id){armed=null;render()}},3000)}}
 render()};
document.querySelector(".tabs").onclick=function(e){var b=e.target.closest("button");if(!b)return;filter=b.dataset.f;document.querySelectorAll(".tabs button").forEach(function(x){x.classList.toggle("on",x===b)});render()};
function show(v){$("v-home").hidden=v!=="home";$("v-contas").hidden=v!=="contas";$("v-lemb").hidden=v!=="lemb";$("v-hist").hidden=v!=="hist";$("v-rel").hidden=v!=="rel";if(v==="hist")renderH();if(v==="rel")renderR();document.querySelectorAll("#nav button").forEach(function(b){b.classList.toggle("on",b.dataset.v===v)});window.scrollTo(0,0)}
$("nav").onclick=function(e){var b=e.target.closest("button");if(b)show(b.dataset.v)};
$("goNew").onclick=function(){show("contas");$("fn").focus()};
$("agenda").onclick=function(e){var b=e.target.closest("button");if(!b)return;if(b.dataset.edit){editBill(b.dataset.edit);return}if(!b.dataset.pay)return;items=items.map(function(i){if(i.id===b.dataset.pay){i.paid=true;i.paidAt=Date.now()}return i});persist();render()};
var LK="agenda-lembretes-v1",rem=[],lEdit=null,lArm=null;
function loadL(){try{var r=localStorage.getItem(LK);if(r)rem=JSON.parse(r)||[]}catch(e){rem=[]}}
function persistL(){try{localStorage.setItem(LK,JSON.stringify(rem))}catch(e){}}
function lst(r){var d=days(r.date),t=r.time?" às "+r.time:"";
 if(r.done)return{c:"paid",t:"Feito ✓"};
 if(d<0)return{c:"late",t:"Atrasado há "+(-d)+(d===-1?" dia":" dias")};
 if(d===0)return{c:"soon",t:"Hoje"+t};
 if(d===1)return{c:"soon",t:"Amanhã"+t};
 return{c:"",t:"Em "+d+" dias"+t}}
function lrow(r,full){var s=lst(r);return '<div class="rem '+s.c+'"><div><b>'+esc(r.text)+'</b><div class="meta">'+fmtDate(r.date)+(r.time?" · "+r.time:"")+(r.note?" · "+esc(r.note):"")+'</div><span class="tag '+s.c+'">'+s.t+'</span></div><div class="rr">'+'<button class="gray" data-la="edit" data-id="'+r.id+'">Editar</button>'+'<button data-la="done" data-id="'+r.id+'">'+(r.done?"Reabrir":"✓ Feito")+'</button>'+(full?'<button class="gray" data-la="del" data-id="'+r.id+'">'+(lArm===r.id?"Confirmar?":"Excluir")+'</button>':'')+'</div></div>'}
function lsort(a){return a.slice().sort(function(x,y){var kx=x.date+(x.time||"99:99"),ky=y.date+(y.time||"99:99");return kx<ky?-1:kx>ky?1:0})}
function renderL(){
 var op=lsort(rem.filter(function(r){return!r.done})),dn=lsort(rem.filter(function(r){return r.done})),hm=op.filter(function(r){return days(r.date)<=7});
 $("lhome").innerHTML=hm.length?'<div class="gh">🔔 Lembretes · '+hm.length+'</div>'+hm.map(function(r){return lrow(r,false)}).join(""):"";
 $("llist").innerHTML=(op.length||dn.length)?op.concat(dn).map(function(r){return lrow(r,true)}).join(""):'<div class="empty">Nenhum lembrete cadastrado.</div>'}
function clearL(){lEdit=null;$("lt").value="";$("ld").value="";$("lh").value="";$("ln").value="";$("lTitle").textContent="Novo lembrete";$("lsave").textContent="Salvar lembrete"}
$("lsave").onclick=function(){var t=$("lt").value.trim(),d=$("ld").value;
 if(!t||!d){$("lsave").textContent="Preencha o lembrete e a data";setTimeout(function(){$("lsave").textContent=lEdit?"Atualizar lembrete":"Salvar lembrete"},1800);return}
 var rec={text:t,date:d,time:$("lh").value,note:$("ln").value.trim()};
 if(lEdit){rem=rem.map(function(r){return r.id===lEdit?Object.assign({},r,rec):r})}else{rec.id="l"+Date.now();rec.done=false;rem.push(rec)}
 persistL();clearL();renderL()};
function lact(e){var b=e.target.closest("button");if(!b||!b.dataset.la)return;var id=b.dataset.id,a=b.dataset.la;
 if(a==="done"){rem=rem.map(function(r){if(r.id===id){r.done=!r.done;r.doneAt=r.done?Date.now():null}return r});lArm=null;persistL()}
 else if(a==="edit"){var r=rem.filter(function(x){return x.id===id})[0];show("lemb");lEdit=id;$("lt").value=r.text;$("ld").value=r.date;$("lh").value=r.time||"";$("ln").value=r.note||"";$("lTitle").textContent="Editando lembrete";$("lsave").textContent="Atualizar lembrete";window.scrollTo({top:0,behavior:"smooth"})}
 else if(a==="del"){if(lArm===id){rem=rem.filter(function(x){return x.id!==id});lArm=null;persistL()}else{lArm=id;setTimeout(function(){if(lArm===id){lArm=null;renderL()}},3000)}}
 renderL()}
$("llist").onclick=lact;$("lhome").onclick=lact;
$("goLemb").onclick=function(){show("lemb");$("lt").focus()};
function editBill(id){var i=items.filter(function(x){return x.id===id})[0];if(!i)return;show("contas");editId=id;$("fn").value=i.name;$("vl").value=String(i.value).replace(".",",");$("dt").value=i.date;$("rm").value=String(i.remind);$("ob").value=i.note||"";$("inf").value=i.info||"";$("formTitle").textContent="Editando conta";$("save").textContent="Atualizar conta"}
function editRem(id){var r=rem.filter(function(x){return x.id===id})[0];if(!r)return;show("lemb");lEdit=id;$("lt").value=r.text;$("ld").value=r.date;$("lh").value=r.time||"";$("ln").value=r.note||"";$("lTitle").textContent="Editando lembrete";$("lsave").textContent="Atualizar lembrete"}
var hf="all";
function renderH(){
 var h=[],nc=0,nl=0,tot=0;
 items.forEach(function(i){if(i.paid)h.push({k:"c",t:i.paidAt||new Date(i.date+"T12:00:00").getTime(),name:i.name,sub:"Vencia em "+fmtDate(i.date),val:i.value,id:i.id,info:i.info})});
 rem.forEach(function(r){if(r.done)h.push({k:"l",t:r.doneAt||new Date(r.date+"T12:00:00").getTime(),name:r.text,sub:"Para "+fmtDate(r.date),id:r.id})});
 h=h.filter(function(x){return hf==="all"||x.k===hf}).sort(function(x,y){return y.t-x.t});
 h.forEach(function(x){if(x.k==="c"){nc++;tot+=x.val}else nl++});
 $("htot").innerHTML=h.length?'<b>✓ Histórico</b><span>'+brl(tot)+' pagos</span><small>'+nc+(nc===1?' conta paga':' contas pagas')+' · '+nl+(nl===1?' lembrete feito':' lembretes feitos')+'</small>':'';
 $("hlist").innerHTML=h.length?h.map(function(x){return '<div class="rem paid"><div><b>'+esc(x.name)+'</b><div class="meta">'+x.sub+'</div>'+(x.info?'<div class="info">📌 '+esc(x.info)+'</div>':'')+'<span class="tag paid">'+(x.k==="c"?"Pago":"Feito")+' em '+new Date(x.t).toLocaleDateString("pt-BR")+'</span></div><div class="rr">'+(x.k==="c"?'<span class="val">'+brl(x.val)+'</span>':'')+'<button class="gray" data-he="'+x.k+'" data-id="'+x.id+'">Editar</button><button class="gray" data-hk="'+x.k+'" data-id="'+x.id+'">Reabrir</button></div></div>'}).join(""):'<div class="empty">Nada no histórico ainda.<br>Contas pagas e lembretes feitos aparecem aqui.</div>'}
$("hlist").onclick=function(e){var b=e.target.closest("button");if(!b)return;var id=b.dataset.id;if(b.dataset.he){if(b.dataset.he==="c")editBill(id);else editRem(id);return}if(!b.dataset.hk)return;
 if(b.dataset.hk==="c"){items=items.map(function(i){if(i.id===id){i.paid=false;i.paidAt=null}return i});persist();render()}
 else{rem=rem.map(function(r){if(r.id===id){r.done=false;r.doneAt=null}return r});persistL();renderL()}
 renderH()};
$("htabs").onclick=function(e){var b=e.target.closest("button");if(!b)return;hf=b.dataset.h;document.querySelectorAll("#htabs button").forEach(function(x){x.classList.toggle("on",x===b)});renderH()};
function dkey(t){var d=new Date(t);return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2)}
function renderR(){
 var f=$("rf").value,t=$("rt").value,b=$("rb").value,rows=[],tot=0,pg=0,ab=0,by={};
 items.forEach(function(i){var k;if(b==="pag"){if(!i.paid)return;k=i.paidAt?dkey(i.paidAt):i.date}else k=i.date;
  if((f&&k<f)||(t&&k>t))return;rows.push({k:k,i:i});tot+=i.value;if(i.paid)pg+=i.value;else ab+=i.value;by[i.name]=(by[i.name]||0)+i.value});
 $("rsum").innerHTML='<div><small>Total</small><strong>'+brl(tot)+'</strong></div><div><small>Pago</small><strong style="color:var(--ok)">'+brl(pg)+'</strong></div><div><small>Em aberto</small><strong style="color:var(--red)">'+brl(ab)+'</strong></div>';
 if(!rows.length){$("rlist").innerHTML='<div class="empty">Nenhuma conta neste período.</div>';return}
 var ar=Object.keys(by).map(function(k){return{n:k,v:by[k]}}).sort(function(x,y){return y.v-x.v}).slice(0,6),mx=ar[0].v;
 var out='<div class="card"><strong>Por fornecedor</strong><div style="margin-top:10px">'+ar.map(function(r){return '<div class="srow"><span>'+esc(r.n)+'</span><div><i style="width:'+Math.max(4,Math.round(r.v/mx*100))+'%"></i></div><em>'+brl(r.v)+'</em></div>'}).join("")+'</div></div>';
 var gp={};rows.forEach(function(r){(gp[r.k]=gp[r.k]||[]).push(r.i)});
 Object.keys(gp).sort().forEach(function(k){var l=gp[k],p=k.split("-"),w=new Date(+p[0],+p[1]-1,+p[2]).toLocaleDateString("pt-BR",{weekday:"short"});
  out+='<div class="gh">'+w+', '+fmtDate(k)+' · '+brl(l.reduce(function(s,i){return s+i.value},0))+'</div>'+l.map(function(i){var s=status(i);return '<div class="rem '+s.c+'"><div><b>'+esc(i.name)+'</b><span class="tag '+s.c+'">'+s.t+'</span></div><div class="rr"><span class="val">'+brl(i.value)+'</span></div></div>'}).join("")});
 $("rlist").innerHTML=out}
function setP(p){var n=new Date(),y=n.getFullYear(),m=n.getMonth(),a,z;
 if(p==="mes"){a=new Date(y,m,1);z=new Date(y,m+1,0)}else if(p==="ant"){a=new Date(y,m-1,1);z=new Date(y,m,0)}else{a=new Date(y,m,n.getDate());z=new Date(y,m,n.getDate()+30)}
 $("rf").value=dkey(a);$("rt").value=dkey(z);renderR()}
$("rp").onclick=function(e){var b=e.target.closest("button");if(b)setP(b.dataset.p)};
$("rf").onchange=renderR;$("rt").onchange=renderR;$("rb").onchange=renderR;
function addStep(ds,rep,n){var p=ds.split("-"),d=new Date(+p[0],+p[1]-1,+p[2]);
 if(rep==="semanal")d.setDate(d.getDate()+7*n);else{var day=d.getDate();d.setDate(1);d.setMonth(d.getMonth()+n);d.setDate(Math.min(day,new Date(d.getFullYear(),d.getMonth()+1,0).getDate()))}
 return dkey(d)}
$("bkGen").onclick=function(){var s=JSON.stringify({v:1,items:items,rem:rem});$("bk").value=s;$("bk").focus();$("bk").select();var ok=false;try{ok=document.execCommand("copy")}catch(e){}$("bkMsg").textContent=ok?"Backup copiado ✓ Cole em um lugar seguro.":"Backup gerado. Segure o texto, selecione tudo e copie."};
$("bkImp").onclick=function(){try{var d=JSON.parse($("bk").value);if(!d||!Array.isArray(d.items))throw 0;items=d.items;rem=Array.isArray(d.rem)?d.rem:[];persist();persistL();render();renderL();renderH();$("bkMsg").textContent="Importado ✓ ("+items.length+" contas, "+rem.length+" lembretes)"}catch(e){$("bkMsg").textContent="Texto inválido. Cole o backup completo."}};
load();loadL();render();renderL();setP("mes");
})();
