/* EVENTOS Y ARRANQUE */
window.addEventListener('hashchange',()=>{$('#qv').classList.remove('on');render()});

document.addEventListener('click',e=>{
 const g=a=>e.target.closest('['+a+']');let x;
 if(x=g('data-cmp')){const id=x.dataset.cmp,i=cmp.indexOf(id);keep(()=>{if(i>=0)cmp.splice(i,1);else if(cmp.length<3)cmp.push(id);else alert('Puede comparar hasta 3 productos.')});return}
 if(x=g('data-fav')){const id=x.dataset.fav,i=fav.indexOf(id);keep(()=>{if(i>=0)fav.splice(i,1);else fav.push(id);store.set('fav',fav)});return}
 if(x=g('data-add')){const id=x.dataset.add,n=x.hasAttribute('data-withqty')?(+$('#qn').textContent||1):1;cart[id]=(cart[id]||0)+n;store.set('cart',cart);badges();x.textContent='✓ Agregado';setTimeout(()=>{if(x.isConnected)x.textContent='Agregar a mi cotización'},1400);return}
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
document.addEventListener('submit',e=>{
 const f=e.target,d=new FormData(f);

 if(f.classList.contains('qform')){e.preventDefault();const via=e.submitter&&e.submitter.dataset.via,pr=f.dataset.prod;const body=(pr?'Producto: '+pr+'\n':'')+(d.get('s')?'Interés: '+d.get('s')+'\n':'')+'Nombre: '+d.get('n')+'\nEmpresa: '+(d.get('e')||'-')+'\nCorreo: '+(d.get('c')||'-')+'\nTeléfono: '+d.get('t')+'\nMensaje: '+(d.get('m')||'-');if(via==='mail')window.open('https://outlook.office.com/mail/deeplink/compose?to=ventas@romercompresoras.com&subject='+encodeURIComponent('Solicitud de cotización'+(pr?' - '+pr:''))+'&body='+encodeURIComponent(body),'_blank');else window.open(wa('Hola, quiero una cotización.\n'+body),'_blank')}
 if(f.id==='pf'){e.preventDefault();st.min=d.get('min');st.max=d.get('max');st.page=1;render()}
 if(f.id==='cf'){e.preventDefault();const l=Object.keys(cart).filter(byId).map(i=>'- '+cart[i]+' x '+full(byId(i))).join('\n');window.open(wa('Hola, soy '+d.get('n')+' (tel. '+d.get('t')+'). Quiero cotizar:\n'+l),'_blank')}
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
