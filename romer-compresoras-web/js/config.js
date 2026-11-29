/* CONFIGURACIÓN: datos de contacto, categorías y utilidades */
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let D=window.CATALOG;
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const WA='51998982216',wa=m=>'https://wa.me/'+WA+'?text='+encodeURIComponent(m);
const ic=n=>'<svg class="i"><use href="#i-'+n+'"/></svg>';
const CAT={pistones:{n:'Compresora de Pistón',g:'Compresoras'},tornillos:{n:'Compresora de Tornillo',g:'Compresoras'},secadores:{n:'Secadores de aire',g:'Compresoras'},cabezales:{n:'Cabezales',g:'Repuestos'},tanques:{n:'Tanques',g:'Repuestos'},empaquetaduras:{n:'Empaquetaduras',g:'Repuestos'},motores:{n:'Motores',g:'Repuestos'},aceites:{n:'Aceite',g:'Repuestos'},filtros:{n:'Filtros y separadores',g:'Repuestos'},otros:{n:'Repuestos de Compresoras',g:'Repuestos'}};
const GR=[['Compresoras',['pistones','tornillos','secadores']],['Repuestos',['cabezales','tanques','empaquetaduras','motores','aceites','filtros','otros']]];
const SPEC=[['Marca','brand'],['Código (SKU)','code'],['Potencia','hp'],['Tanque','tank'],['Presión máx.','psi'],['Voltaje','volt'],['Caudal','flow']];
const PH='<svg class="ph" viewBox="0 0 300 220" role="img" aria-label="Sin foto"><rect x="30" y="30" width="240" height="140" rx="10" fill="#0092DF"/><rect x="45" y="45" width="130" height="110" rx="6" fill="#0079BA"/><path d="M55 65h110M55 80h110M55 95h110M55 110h110M55 125h110M55 140h110" stroke="#9AD3F2" stroke-width="3"/><circle cx="225" cy="75" r="24" fill="#fff"/><circle cx="225" cy="75" r="18" fill="none" stroke="#0092DF" stroke-width="3"/><path d="M225 75l9-10" stroke="#16212B" stroke-width="3"/><rect x="198" y="112" width="56" height="30" rx="4" fill="#FFD21F"/><rect x="40" y="170" width="220" height="12" rx="4" fill="#06283D"/><circle cx="60" cy="195" r="12" fill="#06283D"/><circle cx="240" cy="195" r="12" fill="#06283D"/></svg>';
const fm=n=>'S/ '+Number(n).toLocaleString('es-PE',{minimumFractionDigits:2});
const priceH=p=>p.price?((p.oldPrice&&p.oldPrice>p.price?'<del>'+fm(p.oldPrice)+'</del>':'')+fm(p.price)):'Consultar precio';
const pimg=p=>p.imgs&&p.imgs[0]?'<img src="'+esc(p.imgs[0])+'" alt="'+esc(p.name)+'" loading="lazy">':PH;
const byId=id=>D.products.find(p=>p.id===id);
const badge=p=>p.price&&p.oldPrice>p.price?'<span class="bg dc">-'+Math.round((1-p.price/p.oldPrice)*100)+'%</span>':(p.featured?'<span class="bg">DESTACADO</span>':'');
const full=p=>(p.brand&&!p.name.toLowerCase().includes(p.brand.toLowerCase())?p.brand+' ':'')+p.name;
let cmp=[],fav=store.get('fav',[]),cart=store.get('cart',{}),st={per:24,cols:4,sort:'',page:1,min:'',max:'',q:''};
