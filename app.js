/* EVENTOS Y ARRANQUE */
window.addEventListener('hashchange',()=>{$('#qv').classList.remove('on');render()});

document.addEventListener('click',e=>{
 const g=a=>e.target.closest('['+a+']');let x;
 if(x=g('data-cmp')){const id=x.dataset.cmp,i=cmp.indexOf(id);keep(()=>{if(i>=0)cmp.splice(i,1);else if(cmp.length<3)cmp.push(id);else alert('Puede comparar hasta 3 productos.')});return}
 if(x=g('data-fav')){const id=x.dataset.fav,i=fav.indexOf(id);keep(()=>{if(i>=0)fav.splice(i,1);else fav.push(id);store.set('fav',fav)});return}
 if(x=g('data-cq')){const id=x.dataset.cq;$('#qv').classList.remove('on');if(location.hash!=='#p-'+id){history.pushState(null,'','#p-'+id);render()}$('[data-tab=t2]').click();$('.tabs').scrollIntoView();return}
 if(x=g('data-var')){const k=x.dataset.var,it=item(k),b=$('[data-withqty]');x.parentElement.querySelectorAll('button').forEach(n=>n.classList.toggle('on',n===x));b.dataset.add=k;$('#vmsg').textContent='';const qf=$('#t2 .qform'),nm=it.name+(it.code?' ['+it.code+']':'');qf.dataset.prod=nm;qf.querySelector('.pill.ro').textContent=nm;$('#pp').textContent=it.price?fm(it.price):'Consultar precio';$('#pc').innerHTML=it.code?'<b>Código:</b> '+esc(it.code):'';if(it.v.img)$('#gm').querySelector('img,svg').outerHTML='<img src="'+esc(it.v.img)+'" alt="">';return}
 if(x=g('data-add')){if(!item(x.dataset.add)){const pid=x.dataset.add.split(':')[0];if(x.hasAttribute('data-withqty')){$('#vmsg').textContent='Primero elija una opción.'}else{$('#qv').classList.remove('on');location.hash='p-'+pid}return}}
 if(x=g('data-add')){const it=item(x.dataset.add),id=it.v?it.p.id+':'+it.v.id:it.p.id,n=x.hasAttribute('data-withqty')?(+$('#qn').textContent||1):1;cart[id]=(cart[id]||0)+n;store.set('cart',cart);badges();x.textContent='✓ Agregado';setTimeout(()=>{if(x.isConnected)x.textContent='Agregar a mi cotización'},1400);return}
 if(x=g('data-qc')){const id=x.dataset.qc;cart[id]=Math.max(1,cart[id]+ +x.dataset.d);store.set('cart',cart);keep(()=>{});return}
 if(x=g('data-rm')){delete cart[x.dataset.rm];store.set('cart',cart);keep(()=>{});return}
 if(x=g('data-q')){const n=$('#qn');n.textContent=Math.max(1,(+n.textContent)+ +x.dataset.q);return}
 if(x=g('data-qv')){qvOpen(x.dataset.qv);return}
 if(g('data-clear')){cmp=[];render();return}
 if(x=g('data-per')){keep(()=>{st.per=+x.dataset.per;st.page=1});return}
 if(x=g('data-cols')){keep(()=>{st.cols=+x.dataset.cols});return}
 if(x=g('data-pg')){st.page=+x.dataset.pg;render();return}
 if(x=g('data-acc')){x.parentElement.classList.toggle('open');return}
 if(x=g('data-th')){$('#gm').querySelector('img,svg').outerHTML='<img src="'+x.dataset.th+'" alt="">';return}
 if(x=g('data-tab')){document.querySelectorAll('.tabs button,.tp').forEach(n=>n.classList.remove('on'));x.classList.add('on');$('#'+x.dataset.tab).classList.add('on');return}
 if(e.target.id==='qv'||e.target.id==='qxx')$('#qv').classList.remove('on');
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')$('#qv').classList.remove('on')});
document.addEventListener('change',e=>{if(e.target.id==='so')keep(()=>{st.sort=e.target.value;st.page=1})});
async function quote(f,b,subject,data){
 let m=f.querySelector('[role=status]');if(!m){m=document.createElement('p');m.className='note';m.setAttribute('role','status');f.appendChild(m)}
 b.disabled=true;m.textContent='Enviando...';
 try{await sendMail(subject,data);m.textContent='✓ Solicitud enviada. Le responderemos a su correo.';f.reset()}
 catch(x){const body=Object.entries(data).map(v=>v[0]+': '+v[1]).join('\n');m.innerHTML='No se pudo enviar automáticamente. <a href="mailto:'+MAIL+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)+'"><b>Enviar desde mi correo</b></a>'}
 b.disabled=false;
}
document.addEventListener('submit',e=>{
 const f=e.target,d=new FormData(f);

 if(f.classList.contains('qform')){e.preventDefault();const via=e.submitter&&e.submitter.dataset.via,pr=f.dataset.prod;
  const data={...(pr?{Producto:pr}:{}),...(d.get('s')?{'Interés':d.get('s')}:{}),Nombre:d.get('n'),Empresa:d.get('e')||'-',email:d.get('c'),'Teléfono':d.get('t'),Mensaje:d.get('m')||'-'};
  if(via==='wa')window.open(wa('Hola, quiero una cotización.\n'+Object.entries(data).map(x=>x[0]+': '+x[1]).join('\n')),'_blank');
  else quote(f,e.submitter||f.querySelector('[data-via=mail]'),'Solicitud de cotización'+(pr?' - '+pr:''),data)}
 if(f.id==='pf'){e.preventDefault();st.min=d.get('min');st.max=d.get('max');st.page=1;render()}
 if(f.id==='cf'){e.preventDefault();const l=Object.keys(cart).filter(item).map(i=>{const x=item(i);return cart[i]+' x '+x.name+(x.code?' ['+x.code+']':'')}).join('\n');quote(f,f.querySelector('button[type=submit]'),'Solicitud de cotización - lista de productos',{Nombre:d.get('n'),'Teléfono':d.get('t'),email:d.get('c'),Productos:l})}
});
$('#sf').addEventListener('submit',e=>{e.preventDefault();st.q=$('#sq').value.trim();st.page=1;if(location.hash==='#catalogo')render();else location.hash='catalogo'});
$('#mb').onclick=()=>document.body.classList.toggle('mo');
$('#lpm').innerHTML=GR.map(g=>'<h4>'+g[0]+'</h4>'+g[1].map(k=>'<a href="#'+k+'">'+CAT[k].n+'</a>').join('')).join('')+'<h4>Servicio técnico</h4><a href="#servicios">Mantenimiento preventivo y correctivo</a><a href="#contacto">Solicitar servicio técnico</a>';
function menuImg(){const mi=D.products.find(p=>p.imgs&&p.imgs[0]);if(mi){$('#mmi').src=mi.imgs[0];$('#mmi').hidden=false}else $('#mmi').hidden=true}
if(!store.get('ck',false)){$('#ck').classList.add('on');document.body.style.setProperty('--ckh',$('#ck').offsetHeight+'px')}
$('#cka').onclick=()=>{store.set('ck',true);$('#ck').classList.remove('on');document.body.style.setProperty('--ckh','0px')};

/* Arranque: si Supabase está configurado se usa el catálogo en línea; si no, el archivo data/products.js */
async function boot(){
 if(sbOn()){try{D.products=await loadProducts()}catch(e){console.warn('Se usa el catálogo local',e)}}
 menuImg();render();
}
boot();
