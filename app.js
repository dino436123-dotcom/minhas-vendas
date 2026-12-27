
{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const BRL=new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const R=v=>BRL.format(Math.round((v||0)*100)/100);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const dkey=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const kdate=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const shift=(k,n)=>{const d=kdate(k);d.setDate(d.getDate()+n);return dkey(d)};
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
const dLong=k=>cap(kdate(k).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}));
const dCurta=k=>kdate(k).toLocaleDateString('pt-BR',{weekday:'short',day:'2-digit',month:'2-digit',year:'numeric'});
const hora=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const num=s=>{s=String(s??'').trim().replace(/\s|R\$/g,'');if(s==='')return NaN;if(s.includes(','))s=s.replace(/\./g,'').replace(',','.');const n=Number(s);return isFinite(n)?n:NaN};
const dec=n=>n==null||isNaN(n)?'':String(n).replace('.',',');
const PAG={pix:'Pix',dinheiro:'Dinheiro',cartao:'Cartão',fiado:'Fiado'};
const COR={pix:'#0b9aa3',dinheiro:'#ff6a3d',cartao:'#5b6bd6',fiado:'#c99a12'};
const ICO={
  pix:'<path d="M12 3 21 12 12 21 3 12z"/><path d="M8 12h8"/>',
  dinheiro:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/>',
  cartao:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
  fiado:'<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
  turno:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  impr:'<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>'};
const ico=(k,c='i')=>`<svg class="${c}" viewBox="0 0 24 24">${ICO[k]||''}</svg>`;
const OK='<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>';
const LS='minhasvendas.v1';
/* ---------- setores: cada setor tem produtos, turnos, vendas e fechamento próprios ---------- */
const SETORES={frios:'Frios',sorvetes:'Sorvetes'};
const SETOR_PAD='frios'; // dados antigos (sem setor) ficam em Frios
const SETK='minhasvendas.setor';
const setorOk=v=>tem(SETORES,v)?v:SETOR_PAD;
const setorNome=v=>SETORES[setorOk(v)];
/* ---------- validação: todo dado lido (aparelho, nuvem ou backup) passa por aqui ---------- */
const ID_OK=/^[A-Za-z0-9_-]{1,64}$/,DIA_OK=/^\d{4}-\d\d-\d\d$/,PROIBIDAS=new Set(['__proto__','constructor','prototype']);
const chaveOk=(k,re=ID_OK)=>typeof k==='string'&&re.test(k)&&!PROIBIDAS.has(k);
const num0=v=>{const x=Number(v);return Number.isFinite(x)?x:0};
const numOuNulo=v=>v==null||v===''?null:(Number.isFinite(Number(v))?Number(v):null);
const txt=(v,max)=>String(v??'').slice(0,max);
const mapa=()=>Object.create(null);
const tem=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const FOTO_OK=/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;
function limpaProd(p,id){
  if(!p||typeof p!=='object')return null;id=String(id??p.id);if(!chaveOk(id))return null;
  const o={id,nome:txt(p.nome,60)||'Sem nome',cat:txt(p.cat,40),setor:setorOk(p.setor),preco:num0(p.preco),custo:numOuNulo(p.custo),estoque:p.estoque==null||p.estoque===''?null:Math.round(num0(p.estoque)),criado:num0(p.criado)};
  if(typeof p.foto==='string'&&chaveOk(p.foto))o.foto=p.foto;
  if(typeof p.fotoData==='string'&&p.fotoData.length<400000&&FOTO_OK.test(p.fotoData))o.fotoData=p.fotoData;
  return o;
}
function limpaVenda(v){
  if(!v||typeof v!=='object')return null;
  if(v.del===true&&v.total==null)return {del:true};
  const itens=Array.isArray(v.itens)?v.itens.slice(0,300).filter(i=>i&&typeof i==='object').map(i=>({p:chaveOk(i.p)?i.p:null,n:txt(i.n,60),q:Math.round(num0(i.q)),pu:num0(i.pu),cu:numOuNulo(i.cu),c:txt(i.c,40)})):[];
  const o={t:num0(v.t),itens,desc:num0(v.desc),total:num0(v.total),pag:tem(PAG,v.pag)?v.pag:'pix',obs:txt(v.obs,80),se:setorOk(v.se)};
  if(chaveOk(v.tu))o.tu=v.tu;
  if(v.vd)o.vd=txt(v.vd,40);
  if(v.del===true)o.del=true;
  return o;
}
function limpaEntrada(e){
  if(!e||typeof e!=='object')return null;
  if(e.del===true&&e.q==null)return {del:true};
  const o={t:num0(e.t),p:chaveOk(e.p)?e.p:null,n:txt(e.n,60),c:txt(e.c,40),q:Math.round(num0(e.q)),cu:numOuNulo(e.cu),obs:txt(e.obs,80),se:setorOk(e.se)};
  if(e.del===true)o.del=true;
  return o;
}
// fechamento: id = dia (Frios, como antes) ou dia + '_' + setor (ex.: 2026-12-27_sorvetes)
const FECH_OK=/^\d{4}-\d\d-\d\d(_[a-z]{1,20})?$/;
const fechId=(k,se)=>setorOk(se)===SETOR_PAD?k:k+'_'+setorOk(se);
function limpaFech(f,k){
  if(!f||typeof f!=='object'||!chaveOk(k,FECH_OK))return null;
  const dia=k.slice(0,10),se=k.length>10?k.slice(11):SETOR_PAD;if(!tem(SETORES,se))return null;
  return {dia,setor:se,fechadoEm:num0(f.fechadoEm),total:num0(f.total),n:Math.round(num0(f.n)),ticket:num0(f.ticket),lucro:num0(f.lucro),desc:num0(f.desc),entN:Math.round(num0(f.entN)),entQ:Math.round(num0(f.entQ)),texto:txt(f.texto,8000),por:txt(f.por,40)};
}
function limpaTurno(t,id){
  if(!t||typeof t!=='object')return null;id=String(id??t.id);if(!chaveOk(id))return null;
  const o={id,nome:txt(t.nome,40).trim()||'Sem nome',setor:setorOk(t.setor),ini:num0(t.ini),fim:numOuNulo(t.fim),fundo:num0(t.fundo),contado:numOuNulo(t.contado),dia:chaveOk(t.dia,DIA_OK)?t.dia:dkey(new Date(num0(t.ini)||Date.now()))};
  if(t.del===true)o.del=true;
  return o;
}
const limpaCfg=c=>({meta:c&&typeof c==='object'?numOuNulo(c.meta):null,metaSorvetes:c&&typeof c==='object'?numOuNulo(c.metaSorvetes):null});
function limpaEstado(o){
  const S2={prods:mapa(),dias:mapa(),cfg:limpaCfg(o&&o.cfg),fech:mapa(),turnos:mapa()};
  if(!o||typeof o!=='object')return S2;
  for(const [id,p] of Object.entries(o.prods||{})){const x=limpaProd(p,id);if(x)S2.prods[x.id]=x}
  for(const [k,d] of Object.entries(o.dias||{})){
    if(!chaveOk(k,DIA_OK)||!d||typeof d!=='object')continue;
    const dd={dia:k,v:mapa(),e:mapa()};
    for(const [id,v] of Object.entries(d.v||{}))if(chaveOk(id)){const x=limpaVenda(v);if(x)dd.v[id]=x}
    for(const [id,v] of Object.entries(d.e||{}))if(chaveOk(id)){const x=limpaEntrada(v);if(x)dd.e[id]=x}
    S2.dias[k]=dd;
  }
  for(const [k,f] of Object.entries(o.fech||{})){const x=limpaFech(f,k);if(x)S2.fech[k]=x}
  for(const [id,t] of Object.entries(o.turnos||{})){const x=limpaTurno(t,id);if(x)S2.turnos[x.id]=x}
  return S2;
}
const corDe=k=>tem(COR,k)?COR[k]:'#888';
const pagDe=k=>tem(PAG,k)?PAG[k]:txt(k,20);
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;

let S={prods:mapa(),dias:mapa(),cfg:{},fech:mapa(),turnos:mapa()};
let ui={tab:'vender',cart:[],q:'',cat:'',qe:'',catE:'',pag:'dinheiro',desc:'',histDia:'',setor:(()=>{try{return setorOk(localStorage.getItem(SETK))}catch(e){return SETOR_PAD}})()};
const SE=()=>setorOk(ui.setor);
const doSetor=x=>setorOk(x&&(x.se||x.setor))===SE();
const fechDe=k=>S.fech[fechId(k,SE())];
const fechDias=()=>Object.values(S.fech).filter(f=>f.setor===SE()).map(f=>f.dia);
const metaDe=()=>Number(SE()===SETOR_PAD?S.cfg.meta:S.cfg.metaSorvetes)||0;
let db=null,base=null,modo='local',carregado=false,assets=null;
let fb=null; // sincronização Firebase (versão hospedada)
const FBK='minhasvendas.fb',FBV='10.14.1';
const noClaude=!(window.claude&&window.claude.use);
const SEMCAT='Sem categoria';
const catDe=p=>(p&&String(p.cat||'').trim())||SEMCAT;
const hue=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))%360;return h};
const fotoSrc=p=>p&&p.foto?'/_blob/'+encodeURIComponent(p.foto):p&&p.fotoData&&/^data:image\/(jpeg|png|webp);base64,/.test(p.fotoData)?p.fotoData:'';
const imgP=(p,cls)=>{const s=fotoSrc(p);return s?`<img class="${cls}" src="${esc(s)}" alt="" loading="lazy">`:`<span class="${cls} semfoto" style="--h:${hue(p.nome||'')}" aria-hidden="true">${esc(String(p.nome||'?').trim().charAt(0).toUpperCase())}</span>`};

/* ---------- armazenamento ---------- */
const lsSave=()=>{if(modo!=='local')return;try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){toast('A memória do aparelho encheu. Baixe um backup e remova fotos.')}};
const lsLoad=()=>{try{const o=JSON.parse(localStorage.getItem(LS)||'null');if(o)S=limpaEstado(o)}catch(e){}};
const Q={};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function fila(k,fn){
  const run=async()=>{try{await fn()}catch(e){if(e&&e.code==='unavailable'){await sleep(600+Math.random()*800);await fn()}else throw e}};
  Q[k]=(Q[k]||Promise.resolve()).then(run).catch(e=>{
    toast(e&&e.code==='quota_exceeded'?'Espaço de armazenamento cheio. Baixe um backup e apague dados antigos.':'Não foi possível salvar agora. Tente de novo.');
  });
  return Q[k];
}
function fbErro(e){toast(e&&e.code==='permission-denied'?'O Firebase recusou a gravação. Confira as regras do Firestore.':'Não foi possível salvar na nuvem: '+(e&&e.code||'erro'))}
function salvarCfg(c){
  S.cfg={...S.cfg,...c};
  if(modo==='fb')fb.F.setDoc(fbRef('config','geral'),{...S.cfg},{merge:true}).catch(fbErro);
  else if(db)fila('cfg',()=>base.set({...S.cfg}));else lsSave();
}
function salvarProd(p,o={}){ // o.comEstoque: grava também o estoque (na nuvem o estoque muda por incremento)
  S.prods=Object.assign(mapa(),S.prods,{[p.id]:p});
  if(modo==='fb'){const d={...p};if(!o.comEstoque)delete d.estoque;fb.F.setDoc(fbRef('produtos',p.id),d,{merge:true}).catch(fbErro)}
  else if(db)fila('p'+p.id,()=>base.collection('produtos').doc(p.id).set(p));else lsSave();
}
function ajustarEstoque(id,delta){
  const p=S.prods[id];if(!p||!delta)return;
  if(!temEst(p))return definirEstoque(id,Math.max(0,delta));
  if(modo==='fb'){S.prods=Object.assign(mapa(),S.prods,{[id]:{...p,estoque:Number(p.estoque)+delta}});fb.F.updateDoc(fbRef('produtos',id),{estoque:fb.F.increment(delta)}).catch(fbErro)}
  else salvarProd({...p,estoque:Number(p.estoque)+delta});
}
function definirEstoque(id,val){
  const p=S.prods[id];if(!p)return;
  salvarProd({...p,estoque:val},{comEstoque:true});
}
function apagarProd(id){
  const velho=S.prods[id];
  const n=Object.assign(mapa(),S.prods);delete n[id];S.prods=n;
  if(velho&&velho.foto)apagarFoto(velho.foto);
  if(modo==='fb')fb.F.deleteDoc(fbRef('produtos',id)).catch(fbErro);
  else if(db)fila('p'+id,()=>base.collection('produtos').doc(id).delete());else lsSave();
}
function apagarFoto(id){if(assets&&id)assets.delete(id).catch(()=>{})}
async function reduzir(file,max){
  let src;
  try{src=await createImageBitmap(file)}catch(e){
    src=await new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=URL.createObjectURL(file)});
  }
  const w=src.width,hh=src.height,k=Math.min(1,max/Math.max(w,hh));
  const c=document.createElement('canvas');c.width=Math.round(w*k);c.height=Math.round(hh*k);
  c.getContext('2d').drawImage(src,0,0,c.width,c.height);
  return c;
}
function gravarItem(k,campo,id,obj){ // campo 'v' = venda, 'e' = entrada; obj completo ou {del:true}
  if(!chaveOk(k,DIA_OK)||!chaveOk(id))return;
  const d=S.dias[k]||{dia:k,v:mapa(),e:mapa()};
  const lista=d[campo]||mapa();
  S.dias=Object.assign(mapa(),S.dias,{[k]:{...d,[campo]:Object.assign(mapa(),lista,{[id]:{...(lista[id]||{}),...obj}})}});
  if(modo==='fb'){const col=campo==='v'?'vendas':'entradas';fb.docs[col][id]={...(fb.docs[col][id]||{}),...obj,dia:k};fb.F.setDoc(fbRef(col,id),{...obj,dia:k},{merge:true}).catch(fbErro)}
  else if(db)fila('d'+k,async()=>{
    const ref=base.collection('dias').doc(k);
    try{await ref.update({[campo]:{[id]:obj}})}
    catch(e){if(e&&e.code==='invalid_argument'&&!obj.del)await ref.set({dia:k,[campo]:{[id]:obj}});else throw e}
  });else lsSave();
}
const gravarVenda=(k,id,v)=>gravarItem(k,'v',id,v);
function salvarFech(id,f){ // id = fechId(dia,setor)
  if(!chaveOk(id,FECH_OK))return;
  S.fech=Object.assign(mapa(),S.fech,{[id]:f});
  if(modo==='fb')fb.F.setDoc(fbRef('fechamentos',id),f).catch(fbErro);
  else if(db)fila('f'+id,()=>base.collection('fechamentos').doc(id).set(f));else lsSave();
}
function salvarTurno(t){
  S.turnos=Object.assign(mapa(),S.turnos,{[t.id]:t});
  if(modo==='fb')fb.F.setDoc(fbRef('turnos',t.id),t,{merge:true}).catch(fbErro);
  else if(db)fila('t'+t.id,()=>base.collection('turnos').doc(t.id).set(t));else lsSave();
}
function mexerEstoque(itens,sinal){
  const soma=mapa();for(const it of itens)if(it.p&&S.prods[it.p]&&temEst(S.prods[it.p]))soma[it.p]=(soma[it.p]||0)+sinal*it.q;
  for(const [id,d] of Object.entries(soma))ajustarEstoque(id,d);
}

/* ---------- nuvem (Firebase) ---------- */
const fbCfg=()=>{try{return JSON.parse(localStorage.getItem(FBK)||'null')}catch(e){return null}};
const fbRef=(col,id)=>fb.F.doc(fb.fs,'lojas',fb.user.uid,col,id);
const fbCol=col=>fb.F.collection(fb.fs,'lojas',fb.user.uid,col);
function lerConfigFirebase(txt){
  const o={};for(const k of['apiKey','authDomain','projectId','storageBucket','messagingSenderId','appId']){const m=String(txt).match(new RegExp(k+'["\']?\\s*:\\s*["\']([^"\']+)["\']'));if(m)o[k]=m[1].trim()}
  return o.apiKey&&o.projectId&&o.appId?o:null;
}
async function fbIniciar(){
  const cfg=fbCfg();if(!cfg||fb)return;
  try{
    const base='https://www.gstatic.com/firebasejs/'+FBV+'/';
    const [A,U,F]=await Promise.all([import(base+'firebase-app.js'),import(base+'firebase-auth.js'),import(base+'firebase-firestore.js')]);
    const app=A.initializeApp(cfg);
    let fs;try{fs=F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){fs=F.getFirestore(app)}
    const auth=U.getAuth(app);
    fb={F,U,auth,fs,user:null,unsub:[],docs:{vendas:mapa(),entradas:mapa()},carregados:new Set(),desde:shift(dkey(),-35),estado:'',ok:{}};
    U.onAuthStateChanged(auth,u=>{if(u)fbConectar(u);else fbDesconectar()});
  }catch(e){fb=null;nuvemEstado('Não consegui carregar a sincronização. Verifique a internet.')}
}
function fbConectar(u){
  if(fb.user&&fb.user.uid===u.uid&&modo==='fb')return;
  fbParar();fb.user=u;modo='fb';carregado=false;
  S={prods:mapa(),dias:mapa(),cfg:{},fech:mapa(),turnos:mapa()};fb.docs={vendas:mapa(),entradas:mapa()};fb.carregados=new Set();fb.ok={};
  const F=fb.F,opt={includeMetadataChanges:true};
  const pronto=(n,s)=>{if(!s.metadata.fromCache)fb.ok[n]=1;if(fb.ok.p&&fb.ok.v&&fb.ok.e&&!carregado)carregado=true;fbStatus(s);render()};
  const erro=e=>{nuvemEstado(e&&e.code==='permission-denied'?'Sem permissão no Firestore. Confira as regras.':'Erro na sincronização: '+(e&&e.code||''));};
  fb.unsub.push(F.onSnapshot(fbRef('config','geral'),opt,s=>{S.cfg=limpaCfg(s.exists()?s.data():null);render()},erro));
  fb.unsub.push(F.onSnapshot(fbCol('produtos'),opt,s=>{const o=mapa();s.docs.forEach(x=>{const p=limpaProd(x.data(),x.id);if(p)o[p.id]=p});S.prods=o;pronto('p',s)},erro));
  fb.unsub.push(F.onSnapshot(F.query(fbCol('turnos'),F.where('dia','>=',fb.desde)),opt,s=>{const o=mapa();s.docs.forEach(x=>{const t=limpaTurno(x.data(),x.id);if(t)o[t.id]=t});S.turnos=o;render()},erro));
  fb.unsub.push(F.onSnapshot(fbCol('fechamentos'),opt,s=>{const o=mapa();s.docs.forEach(x=>{const f=limpaFech(x.data(),x.id);if(f)o[x.id]=f});S.fech=o;render()},erro));
  for(const [col,n] of [['vendas','v'],['entradas','e']])
    fb.unsub.push(F.onSnapshot(F.query(fbCol(col),F.where('dia','>=',fb.desde)),opt,s=>{
      for(const ch of s.docChanges()){if(ch.type==='removed')delete fb.docs[col][ch.doc.id];else fb.docs[col][ch.doc.id]=ch.doc.data()}
      fbMontarDias();pronto(n,s)},erro));
  nuvemEstado('Conectando à nuvem…');render();
}
function fbMontarDias(){
  const d=mapa();
  for(const [col,c] of [['vendas','v'],['entradas','e']])for(const [id,x] of Object.entries(fb.docs[col])){
    if(!x||!chaveOk(x.dia,DIA_OK)||!chaveOk(id))continue;
    const y=c==='v'?limpaVenda(x):limpaEntrada(x);if(!y)continue;
    const dd=d[x.dia]||(d[x.dia]={dia:x.dia,v:mapa(),e:mapa()});dd[c][id]=y;
  }
  S.dias=d;
}
async function fbCarregarDia(k){
  if(modo!=='fb'||k>=fb.desde||fb.carregados.has(k))return;
  fb.carregados.add(k);
  try{
    for(const col of['vendas','entradas']){const s=await fb.F.getDocs(fb.F.query(fbCol(col),fb.F.where('dia','==',k)));s.forEach(x=>fb.docs[col][x.id]=x.data())}
    fbMontarDias();render();
  }catch(e){fb.carregados.delete(k);toast('Não consegui carregar esse dia da nuvem.')}
}
function fbStatus(s){
  if(!navigator.onLine)return nuvemEstado('Sem internet · as vendas sobem quando a conexão voltar');
  if(s&&s.metadata.hasPendingWrites)return nuvemEstado('Enviando para a nuvem…');
  if(s&&s.metadata.fromCache)return nuvemEstado('Conectando à nuvem…');
  nuvemEstado('');
}
function fbParar(){if(fb){fb.unsub.forEach(f=>{try{f()}catch(e){}});fb.unsub=[]}}
function fbDesconectar(){
  if(!fb)return;fbParar();fb.user=null;
  if(modo==='fb'){modo='local';S={prods:mapa(),dias:mapa(),cfg:{},fech:mapa(),turnos:mapa()};lsLoad();carregado=true}
  nuvemEstado('');render();
}
let estadoNuvem='';
function nuvemEstado(t){estadoNuvem=t;status(t);renderNuvem()}
function renderNuvem(){
  const b=$('#nuvem');if(!b)return;
  const bl=$('#blocoNuvem');if(bl)bl.hidden=!noClaude;
  if(!noClaude){b.hidden=true;return}
  b.hidden=false;
  const on=modo==='fb';
  const bt=bl&&bl.querySelector('button');if(bt)bt.textContent=on?'Ver sincronização':fbCfg()?'Entrar na conta da loja':'Configurar sincronização';
  b.className='nuvem '+(on?(estadoNuvem?'pend':'ok'):'off');
  b.innerHTML=`<svg class="i" viewBox="0 0 24 24"><path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 19.5 10 4 4 0 0 1 18 18z"/>${on&&!estadoNuvem?'<path d="m9.5 13.5 2 2 3.5-4"/>':''}</svg>${on?(estadoNuvem?'Sincronizando':'Sincronizado'):'Sincronizar'}`;
}
const dadosLocais=()=>{try{const o=limpaEstado(JSON.parse(localStorage.getItem(LS)||'null'));return Object.keys(o.prods).length||Object.keys(o.dias).length||Object.keys(o.turnos).length?o:null}catch(e){return null}};
function formNuvem(){
  const cfg=fbCfg();
  if(!cfg){
    abrir(`<h2>Sincronizar aparelhos</h2><p class="muted" style="margin:-4px 0 10px;font-size:15px">Os dados ficam no seu Firebase e aparecem em todos os aparelhos que entrarem na mesma conta.</p>
    <ol class="passos"><li>No <b>console.firebase.google.com</b>, crie um projeto e adicione um app <b>Web</b>.</li><li>Em <b>Authentication</b>, ative <b>E-mail/senha</b>.</li><li>Em <b>Firestore Database</b>, crie o banco e cole as regras abaixo.</li><li>Copie o bloco <b>firebaseConfig</b> do app Web e cole aqui.</li></ol>
    <pre class="txt" id="regras" style="font:12px/1.5 ui-monospace,monospace;overflow-x:auto"></pre><div class="acoes" style="margin:8px 0 4px"><button class="ghost" id="copRegras">Copiar regras</button></div>
    <label class="campo"><span>Configuração do Firebase</span><textarea id="fbTxt" rows="6" placeholder="const firebaseConfig = { apiKey: ..., ... }" style="font:14px ui-monospace,monospace;padding:10px 12px;border:1.5px solid var(--line);border-radius:14px;background:var(--bg);color:inherit;width:100%"></textarea></label>
    <div class="fim"><button class="ghost" data-x>Cancelar</button><button class="btn" id="fbSalvar">Continuar</button></div>`);
    $('#regras').textContent=REGRAS;
    $('#copRegras').onclick=async()=>{try{await navigator.clipboard.writeText(REGRAS);toast('Regras copiadas.')}catch(e){toast('Selecione e copie o texto das regras.')}};
    $('#fbSalvar').onclick=()=>{const c=lerConfigFirebase($('#fbTxt').value);if(!c)return toast('Não encontrei apiKey, projectId e appId nesse texto.');try{localStorage.setItem(FBK,JSON.stringify(c))}catch(e){}formNuvem();fbIniciar()};
    return;
  }
  if(modo!=='fb'){
    abrir(`<h2>Entrar na conta da loja</h2><p class="muted" style="margin:-4px 0 10px;font-size:15px">Use a mesma conta em todos os aparelhos do caixa. Projeto: <b>${esc(cfg.projectId)}</b></p>
    <form id="fl"><label class="campo"><span>E-mail</span><input id="lE" type="email" autocomplete="username" required></label>
    <label class="campo"><span>Senha (mínimo 8 caracteres para criar conta)</span><input id="lS" type="password" autocomplete="current-password" required minlength="6"></label>
    <div class="fim"><button type="button" class="ghost" id="lCriar">Criar conta</button><button class="btn" id="lEntrar">Entrar</button></div></form>
    <div class="acoes" style="margin-top:14px"><button class="ghost danger" id="fbTrocar">Trocar projeto do Firebase</button></div>`);
    const ir=async criar=>{
      if(!fb){toast('Carregando a sincronização…');await fbIniciar();if(!fb)return}
      const e=$('#lE').value.trim(),s=$('#lS').value;if(!e||s.length<6)return toast('Informe e-mail e senha.');if(criar&&s.length<8)return toast('Para criar a conta, use uma senha com 8 caracteres ou mais.');
      try{await (criar?fb.U.createUserWithEmailAndPassword:fb.U.signInWithEmailAndPassword)(fb.auth,e,s);fechar();toast(criar?'Conta criada. Sincronização ligada.':'Sincronização ligada.');setTimeout(oferecerEnvio,1500)}
      catch(err){const c=err&&err.code||'';toast(c.includes('invalid-credential')||c.includes('wrong-password')||c.includes('user-not-found')?'E-mail ou senha incorretos.':c.includes('email-already')?'Já existe conta com esse e-mail. Toque em Entrar.':c.includes('weak-password')?'Senha fraca: use 6 caracteres ou mais.':c.includes('operation-not-allowed')?'Ative E-mail/senha em Authentication no Firebase.':c.includes('network')?'Sem internet.':'Não deu certo: '+c)}
    };
    $('#fl').onsubmit=e=>{e.preventDefault();ir(false)};
    $('#lCriar').onclick=()=>ir(true);
    $('#fbTrocar').onclick=()=>confirmar('Apagar a configuração do Firebase deste aparelho?','Apagar',()=>{try{localStorage.removeItem(FBK)}catch(e){}location.reload()});
    return;
  }
  const loc=dadosLocais();
  abrir(`<h2>Sincronização ligada</h2><p class="muted" style="margin:-4px 0 12px;font-size:15px">Conta <b>${esc(fb.user.email||'')}</b> · projeto ${esc(cfg.projectId)}</p>
  <p style="margin:0 0 12px">${estadoNuvem?esc(estadoNuvem):'Tudo sincronizado. As vendas feitas sem internet sobem sozinhas quando a conexão voltar.'}</p>
  ${loc?`<div class="pend" style="margin:0 0 12px"><b>Dados guardados só neste aparelho</b><p class="muted" style="margin:4px 0 10px;font-size:14px">${Object.keys(loc.prods||{}).length} produtos e ${Object.keys(loc.dias||{}).length} dias de vendas de antes da sincronização.</p><button class="btn coral" id="fbEnviar">Enviar para a nuvem</button></div>`:''}
  <div class="fim"><button class="ghost danger" id="fbSair">Sair da conta</button><button class="btn" data-x>Fechar</button></div>`);
  const env=$('#fbEnviar');if(env)env.onclick=()=>confirmar('Enviar os dados deste aparelho para a nuvem? Itens com o mesmo código serão substituídos.','Enviar',()=>enviarLocal(loc));
  $('#fbSair').onclick=()=>confirmar('Sair da conta neste aparelho? A cópia dos dados da nuvem guardada aqui será apagada. As vendas novas ficarão só neste aparelho até você entrar de novo.','Sair',()=>sairDaConta());
}
async function sairDaConta(){
  try{await fb.U.signOut(fb.auth)}catch(e){}
  try{await fb.F.terminate(fb.fs);await fb.F.clearIndexedDbPersistence(fb.fs)}catch(e){}
  location.reload();
}
function oferecerEnvio(){if(modo==='fb'&&dadosLocais()&&carregado&&!Object.keys(S.prods).length)formNuvem()}
async function enviarLocal(o){
  const F=fb.F,ops=[];
  for(const p of Object.values(o.prods||{}))if(p&&p.id)ops.push([fbRef('produtos',p.id),p]);
  for(const [k,d] of Object.entries(o.dias||{}))if(/^\d{4}-\d\d-\d\d$/.test(k)&&d){for(const [id,v] of Object.entries(d.v||{}))ops.push([fbRef('vendas',id),{...v,dia:k}]);for(const [id,v] of Object.entries(d.e||{}))ops.push([fbRef('entradas',id),{...v,dia:k}])}
  for(const [k,f] of Object.entries(o.fech||{}))if(f)ops.push([fbRef('fechamentos',k),f]);
  for(const t of Object.values(o.turnos||{}))if(t&&t.id)ops.push([fbRef('turnos',t.id),t]);
  if(o.cfg&&o.cfg.meta)ops.push([fbRef('config','geral'),{meta:o.cfg.meta}]);
  try{for(let i=0;i<ops.length;i+=400){const b=F.writeBatch(fb.fs);ops.slice(i,i+400).forEach(([r,d])=>b.set(r,d,{merge:true}));await b.commit()}
    try{localStorage.setItem(LS+'.enviado',localStorage.getItem(LS)||'');localStorage.removeItem(LS)}catch(e){}
    toast(ops.length+' registros enviados para a nuvem.');}
  catch(e){fbErro(e)}
}
const REGRAS=`rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /lojas/{uid}/{doc=**} {
      allow read, write: if request.auth != null && request.auth.uid == uid;
    }
  }
}`;
addEventListener('online',()=>{if(modo==='fb')fbStatus()});
addEventListener('offline',()=>{if(modo==='fb')fbStatus()});

async function conectar(){
  if(noClaude){modo='local';lsLoad();carregado=true;status('');render();renderNuvem();if(fbCfg())fbIniciar();return}
  status('Conectando aos seus dados…');
  const [d,u]=await Promise.all([window.claude.use('db'),window.claude.use('user')]);
  const id=u?await u.id():null;
  if(!d||!id){modo='local';lsLoad();carregado=true;status('Salvando só neste navegador.');render();return}
  db=d;modo='db';
  try{assets=await window.claude.use('assets')}catch(e){assets=null}
  base=db.doc('data/users/'+id+'/conta');
  let ok={p:false,d:false};
  base.collection('turnos').onSnapshot(s=>{const o=mapa();s.docs.forEach(x=>{const t=limpaTurno(x.data(),x.id);if(t)o[t.id]=t});S.turnos=o;render()},()=>{});
  base.collection('fechamentos').onSnapshot(s=>{const o=mapa();s.docs.forEach(x=>{const f=limpaFech(x.data(),x.id);if(f)o[x.id]=f});S.fech=o;render()},()=>{});
  const timer=setTimeout(()=>{if(!carregado)status('Não deu para carregar os dados ainda. Verifique a conexão.')},10000);
  const pronto=()=>{if(ok.p&&ok.d&&!carregado){carregado=true;clearTimeout(timer);status('')}};
  const erro=()=>{clearTimeout(timer);status('A conexão com os dados caiu. Recarregue a página.')};
  base.onSnapshot(s=>{S.cfg=limpaCfg(s.exists?s.data():null);render()},()=>{});
  base.collection('produtos').onSnapshot(s=>{const o=mapa();s.docs.forEach(x=>{const p=limpaProd(x.data(),x.id);if(p)o[p.id]=p});S.prods=o;if(!s.metadata.fromCache)ok.p=true;pronto();render()},erro);
  base.collection('dias').onSnapshot(s=>{const o={};s.docs.forEach(x=>o[x.id]=x.data());S.dias=limpaEstado({dias:o}).dias;if(!s.metadata.fromCache)ok.d=true;pronto();render()},erro);
}

/* ---------- cálculos ---------- */
function entradasDo(k){const d=S.dias[k];return d&&d.e?Object.entries(d.e).map(([id,v])=>({...v,id})).filter(v=>!v.del&&v.q&&doSetor(v)).sort((a,b)=>a.t-b.t):[]}
function vendasDo(k){const d=S.dias[k];return d&&d.v?Object.entries(d.v).map(([id,v])=>({...v,id})).filter(v=>!v.del&&v.total!=null&&doSetor(v)).sort((a,b)=>a.t-b.t):[]}
const listaTurnos=()=>Object.values(S.turnos||{}).filter(t=>!t.del&&doSetor(t)).sort((a,b)=>a.ini-b.ini);
const turnoAberto=()=>{const a=listaTurnos().filter(t=>t.fim==null);return a.length?a[a.length-1]:null};
const quando=t=>dkey(new Date(t))===dkey()?hora(t):new Date(t).toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})+' '+hora(t);
function vendasDoTurno(id){const vs=[];for(const k of Object.keys(S.dias))for(const v of vendasDo(k))if(v.tu===id)vs.push(v);return vs.sort((a,b)=>a.t-b.t)}
function resumoTurno(t,vs){
  vs=vs||vendasDoTurno(t.id);
  const r={t,vs,n:vs.length,total:0,pag:mapa()};
  for(const v of vs){r.total+=v.total;const pg=r.pag[v.pag]||(r.pag[v.pag]={v:0,n:0});pg.v+=v.total;pg.n++}
  r.din=(r.pag.dinheiro?r.pag.dinheiro.v:0);r.gaveta=(t.fundo||0)+r.din;
  return r;
}
function turnosDoDia(k){ // turnos com vendas no dia ou abertos no dia; "Sem turno" se houver vendas soltas e algum turno
  const vs=vendasDo(k),g=mapa();
  for(const v of vs){const id=v.tu&&S.turnos[v.tu]?v.tu:'';(g[id]=g[id]||[]).push(v)}
  const ts=listaTurnos().filter(t=>g[t.id]||t.dia===k);
  const out=ts.map(t=>resumoTurno(t,g[t.id]||[]));
  if(g['']&&ts.length){const r=resumoTurno({id:'',nome:'Sem turno',ini:g[''][0].t,fim:0,fundo:0},g['']);r.solto=true;out.push(r)}
  return out;
}
function textoTurno(r){
  const t=r.t;
  let s=`Turno de ${t.nome} · ${setorNome(t.setor)}\n${quando(t.ini)}${t.fim?' até '+quando(t.fim):' · ainda aberto'}\n\nTotal vendido: ${R(r.total)}\nVendas: ${r.n}`;
  if(r.n)s+=`\n\nPor pagamento:\n`+Object.entries(r.pag).sort((a,b)=>b[1].v-a[1].v).map(([p,v])=>`• ${pagDe(p)}: ${R(v.v)} (${v.n})`).join('\n');
  s+=`\n\nDinheiro na gaveta:\n• Troco inicial: ${R(t.fundo)}\n• Vendas em dinheiro: ${R(r.din)}\n• Deve ter: ${R(r.gaveta)}`;
  if(t.contado!=null){const d=t.contado-r.gaveta;s+=`\n• Contado: ${R(t.contado)}${Math.abs(d)<.005?' (confere)':d>0?' (sobrou '+R(d)+')':' (faltou '+R(-d)+')'}`}
  const fiado=r.vs.filter(v=>v.pag==='fiado');
  if(fiado.length)s+=`\n\nFiado:\n`+fiado.map(v=>`• ${v.obs||'Cliente'}: ${R(v.total)}`).join('\n');
  return s;
}
function resumo(k){
  const vs=vendasDo(k);
  const r={vs,total:0,n:vs.length,custo:0,desc:0,semCusto:0,pag:mapa(),prods:mapa(),cats:mapa(),horas:mapa()};
  for(const v of vs){
    r.total+=v.total;r.desc+=v.desc||0;
    const pg=r.pag[v.pag]||(r.pag[v.pag]={v:0,n:0});pg.v+=v.total;pg.n++;
    const h=new Date(v.t).getHours();r.horas[h]=(r.horas[h]||0)+v.total;
    for(const it of v.itens||[]){
      const p=r.prods[it.n]||(r.prods[it.n]={q:0,v:0,p:it.p});p.q+=it.q;p.v+=it.q*it.pu;
      const cn=it.c||(it.p&&S.prods[it.p]?catDe(S.prods[it.p]):it.p?SEMCAT:'Avulso');const ca=r.cats[cn]||(r.cats[cn]={q:0,v:0});ca.q+=it.q;ca.v+=it.q*it.pu;
      if(it.cu!=null&&it.cu!=='')r.custo+=it.q*it.cu;else r.semCusto+=it.q;
    }
  }
  r.ent=entradasDo(k);r.entQ=r.ent.reduce((a,e)=>a+e.q,0);r.entCusto=r.ent.reduce((a,e)=>a+e.q*(e.cu||0),0);
  r.lucro=r.total-r.custo;r.ticket=r.n?r.total/r.n:0;
  return r;
}
const cartTot=()=>{const s=ui.cart.reduce((a,i)=>a+i.q*i.pu,0);const d=num(ui.desc);return{sub:s,desc:isNaN(d)?0:Math.min(d,s),tot:Math.max(0,s-(isNaN(d)?0:d))}};

/* ---------- animações ---------- */
function contar(el,para){
  const de=Number(el.dataset.v||0);el.dataset.v=para;
  if(calmo||de===para){el.textContent=R(para);return}
  const t0=performance.now(),dur=700;
  const passo=t=>{const k=Math.min(1,(t-t0)/dur),e=1-Math.pow(1-k,3);el.textContent=R(de+(para-de)*e);if(k<1&&el.dataset.v==para)requestAnimationFrame(passo)};
  requestAnimationFrame(passo);
}
function confete(){
  if(calmo)return;
  const cores=['#ff6a3d','#0b9aa3','#ffd166','#ffffff','#5b6bd6'];
  for(let i=0;i<60;i++){const s=document.createElement('i');s.className='confete';s.style.left=Math.random()*100+'vw';s.style.background=cores[i%cores.length];s.style.animationDuration=(1.6+Math.random()*1.6)+'s';s.style.animationDelay=(Math.random()*.4)+'s';document.body.append(s);setTimeout(()=>s.remove(),3800)}
}

/* ---------- interface ---------- */
function status(t){$('#status').textContent=t}
let ultimoTotal=null;
function renderTopo(){
  const k=dkey(),hj=resumo(k),ont=resumo(shift(k,-1)).total;
  const h=new Date().getHours();
  $('#saud').textContent=(h<12?'Bom dia':h<18?'Boa tarde':'Boa noite')+' · '+dLong(k).toLowerCase();
  renderSetor();
  contar($('#hoje'),hj.total);
  let c=`<span>${hj.n} ${hj.n===1?'venda':'vendas'}</span>`;
  if(hj.n)c+=`<span>ticket ${R(hj.ticket)}</span>`;
  if(ont>0){const p=Math.round((hj.total-ont)/ont*100);c+=`<span class="${p>=0?'up':''}">${p>=0?'+':''}${p}% vs ontem</span>`}
  $('#chips').innerHTML=c;
  const meta=metaDe(),m=$('#meta');
  if(meta>0){
    const pc=Math.min(100,hj.total/meta*100);
    m.innerHTML=`<span class="l"><span>Meta do dia ${R(meta)}</span><span>${hj.total>=meta?'Batida!':Math.floor(pc)+'%'}</span></span><span class="tr"><i></i></span>`;
    requestAnimationFrame(()=>{const i=m.querySelector('i');if(i)i.style.width=pc+'%'});
    if(ultimoTotal!==null&&ultimoTotal<meta&&hj.total>=meta){confete();toast('Meta do dia batida!')}
  }else m.innerHTML=`<span class="l"><span>Definir uma meta para hoje</span><span>+</span></span>`;
  ultimoTotal=carregado?hj.total:null;
}
const TABS=['vender','estoque','hoje','historico'];
function render(){
  if(!TABS.includes(ui.tab))ui.tab=ui.tab==='produtos'?'estoque':ui.tab==='resumo'?'hoje':'vender';
  renderTopo();renderNuvem();
  $$('nav button').forEach(b=>{if(b.dataset.tab===ui.tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
  for(const t of TABS)$('#tab-'+t).hidden=ui.tab!==t;
  if(ui.tab!=='hoje')$('#hojeRes').innerHTML='';
  if(ui.tab!=='historico')$('#histRes').innerHTML='';
  if(ui.tab==='vender')renderVender();
  if(ui.tab==='estoque')renderEstoque();
  if(ui.tab==='hoje')renderHoje();
  if(ui.tab==='historico')renderHistorico();
  renderCarrinho();
}
const prodsSetor=()=>Object.values(S.prods).filter(doSetor);
const listaProds=()=>prodsSetor().sort((a,b)=>String(a.nome).localeCompare(String(b.nome),'pt-BR'));
const listaCats=()=>{const s=new Set(prodsSetor().map(catDe));return [...s].sort((a,b)=>a===SEMCAT?1:b===SEMCAT?-1:a.localeCompare(b,'pt-BR'))};
const noCarr=id=>ui.cart.filter(i=>i.p===id).reduce((a,i)=>a+i.q,0);
const cartao=(p,i)=>{
  const n=noCarr(p.id);
  const est=p.estoque!=null&&p.estoque!==''?Number(p.estoque):null;
  return `<button class="prod enter${est!==null&&est<=0?' zero':''}" style="animation-delay:${Math.min(i,12)*30}ms" data-add="${esc(p.id)}" aria-label="${esc(p.nome)}, ${R(p.preco)}${est!==null&&est<=0?', esgotado':''}">${n?`<span class="qt">${n}</span>`:''}<span class="ph">${imgP(p,'foto')}${est!==null&&est<=0?'<span class="fita" aria-hidden="true">Esgotado</span>':''}<span class="preco">${R(p.preco)}</span></span><span class="tx"><b>${esc(p.nome)}</b>${est!==null?`<small class="${est<=5?'baixo':''}">${est<=0?'Sem estoque':est+' em estoque'}</small>`:''}</span></button>`};
const VAZIO='<svg class="i" viewBox="0 0 24 24"><path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';
function renderTurnoBar(){
  const el=$('#turnoBar');if(!el)return;
  if(!carregado){el.innerHTML='';return}
  const t=turnoAberto();
  if(!t){el.className='turnoBar off';el.innerHTML=`<span class="tIco">${ico('turno')}</span><span class="grow"><b>Nenhum turno aberto</b><small>Abra o turno para marcar quem está vendendo.</small></span><button class="btn" data-acao="abrirTurno">Abrir turno</button>`;return}
  const r=resumoTurno(t);
  el.className='turnoBar';
  el.innerHTML=`<span class="tIco av" style="--h:${hue(t.nome)}">${esc(t.nome.charAt(0).toUpperCase())}</span><span class="grow"><b>Turno de ${esc(t.nome)}</b><small>desde ${quando(t.ini)} · ${R(r.total)} em ${r.n} ${r.n===1?'venda':'vendas'}</small></span><button class="ghost" data-encerrar="${esc(t.id)}">Encerrar</button>`;
}
function renderVender(){
  renderTurnoBar();
  const q=ui.q.trim().toLowerCase();
  const cats=listaCats(),todos=listaProds();
  if(ui.cat&&!cats.includes(ui.cat))ui.cat='';
  $('#cats').innerHTML=cats.length>1?[['','Todas',todos.length],...cats.map(c=>[c,c,todos.filter(p=>catDe(p)===c).length])].map(([v,l,n])=>`<button data-cat="${esc(v)}" aria-pressed="${ui.cat===v}">${esc(l)} <small>${n}</small></button>`).join(''):'';
  const ps=todos.filter(p=>(!q||String(p.nome).toLowerCase().includes(q)||catDe(p).toLowerCase().includes(q))&&(!ui.cat||catDe(p)===ui.cat));
  const el=$('#gridProd');
  if(!todos.length){
    const outros=Object.keys(S.prods).length;
    el.innerHTML=carregado?`<div class="vazio" style="grid-column:1/-1">${VAZIO}<p>${outros?`Nenhum produto em ${esc(setorNome(SE()))} ainda. Cadastre aqui, ou na aba Estoque do outro caixa toque em Editar e escolha o setor ${esc(setorNome(SE()))}.`:'Cadastre seus produtos para vender com um toque.'}</p><div class="acoes"><button class="btn" data-acao="novoProd">Cadastrar produto</button><button class="ghost" data-acao="exemplos">Usar exemplos</button></div></div>`:`<div class="vazio" style="grid-column:1/-1"><p>Carregando…</p></div>`;
    return;
  }
  if(!ps.length){el.innerHTML=`<div class="vazio" style="grid-column:1/-1"><p>Nenhum produto encontrado.</p></div>`;return}
  let i=0;
  if(!ui.cat&&!q&&cats.length>1)el.innerHTML=cats.map(c=>{const g=ps.filter(p=>catDe(p)===c);return `<h3 class="grupo">${esc(c)} <small>${g.length}</small></h3>`+g.map(p=>cartao(p,i++)).join('')}).join('');
  else el.innerHTML=ps.map(p=>cartao(p,i++)).join('');
}
function addCarrinho(id,el){
  const p=S.prods[id];if(!p)return;
  const it=ui.cart.find(x=>x.p===p.id);if(it)it.q++;else ui.cart.push({p:p.id,n:p.nome,pu:Number(p.preco)||0,cu:p.custo??null,q:1,k:newId()});
  if(el){
    el.classList.remove('tap','enter');void el.offsetWidth;el.classList.add('tap');
    let b=el.querySelector('.qt');if(!b){b=document.createElement('span');b.className='qt';el.prepend(b)}
    b.textContent=noCarr(id);b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');
    const m=document.createElement('span');m.className='mais1';m.textContent='+1';el.querySelector('.ph').append(m);setTimeout(()=>m.remove(),700);
  }
  if(navigator.vibrate)try{navigator.vibrate(10)}catch(e){}
  renderCarrinho();
}
const temEst=p=>p.estoque!=null&&p.estoque!=='';
const PENC='<svg class="i" viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';
function renderEstoque(){
  const todos=listaProds(),todasCats=listaCats();
  const ctl=todos.filter(temEst),baixo=ctl.filter(p=>Number(p.estoque)<=5);
  // filtro: busca por nome + seletor de categoria
  if(ui.catE&&!todasCats.includes(ui.catE))ui.catE='';
  const sel=$('#catE');
  sel.innerHTML=`<option value="">Categorias</option>`+todasCats.map(c=>`<option value="${esc(c)}">${esc(c)} (${todos.filter(p=>catDe(p)===c).length})</option>`).join('');
  sel.value=ui.catE;
  $('.filtroEst').hidden=!todos.length;
  const q=ui.qe.trim().toLowerCase();
  const ps=todos.filter(p=>(!q||String(p.nome).toLowerCase().includes(q))&&(!ui.catE||catDe(p)===ui.catE));
  const cats=todasCats.filter(c=>ps.some(p=>catDe(p)===c));
  const filtrando=!!(q||ui.catE);
  $('#contE').textContent=filtrando&&todos.length?(ps.length?`${ps.length} de ${todos.length} produtos`:''):'';
  $('#resEst').innerHTML=todos.length?`<span>${todos.length} ${todos.length>1?'produtos':'produto'}</span><span>${ctl.reduce((a,p)=>a+Math.max(0,Number(p.estoque)),0)} unidades em estoque</span>${baixo.length?`<span class="alerta">${baixo.length} acabando</span>`:''}`:'';
  const linha=p=>{
    const e=temEst(p)?Number(p.estoque):null;
    return `<div class="row rowE">${imgP(p,'th')}<div class="grow"><b>${esc(p.nome)}</b><small>${R(p.preco)}${p.custo!=null&&p.custo!==''?' · custo '+R(p.custo):''}</small><div class="mini2"><button class="btnE" data-entrada="${esc(p.id)}" aria-label="Dar entrada em ${esc(p.nome)}">+ Entrada</button><button class="ed" data-edit="${esc(p.id)}" aria-label="Editar ${esc(p.nome)}">${PENC}Editar</button></div></div><div class="estq${e!==null&&e<=5?' baixo':''}">${e===null?'—':e}<small>${e===null?'sem controle':'em estoque'}</small></div></div>`};
  $('#listaProd').innerHTML=filtrando&&!ps.length?`<div class="vazio"><p>Nenhum produto encontrado${q?` para “${esc(ui.qe.trim())}”`:''}${ui.catE?` em ${esc(ui.catE)}`:''}.</p><div class="acoes"><button class="ghost" data-acao="limparFiltroE">Limpar busca</button></div></div>`:ps.length?cats.map(c=>{const g=ps.filter(p=>catDe(p)===c);return (todasCats.length>1?`<div class="grupoL">${esc(c)} <small>${g.length}</small></div>`:'')+g.map(linha).join('')}).join(''):`<div class="vazio">${VAZIO}<p>Nenhum produto ainda.</p><div class="acoes"><button class="btn" data-acao="novoProd">Cadastrar produto</button><button class="ghost" data-acao="exemplos">Usar exemplos</button></div></div>`;
  const reais=todasCats.filter(c=>c!==SEMCAT);
  $('#listaCat').innerHTML=reais.length?reais.map(c=>{const n=todos.filter(p=>catDe(p)===c).length;return `<div class="row"><span class="th semfoto" style="--h:${hue(c)};width:44px;height:44px;border-radius:12px;font-size:18px">${esc(c.charAt(0).toUpperCase())}</span><div class="grow"><b>${esc(c)}</b><small>${n} ${n>1?'produtos':'produto'}</small></div><button class="ghost" data-rencat="${esc(c)}">Renomear</button><button class="ghost" data-movcat="${esc(c)}">Mover</button></div>`}).join(''):`<p class="muted" style="font-size:14px;margin:0">Ao cadastrar um produto, escreva uma categoria (ex.: Doces, Bebidas). Ela aparece aqui e vira filtro na tela de venda.</p>`;
}
function formEntrada(pid){
  const ps=listaProds();
  if(!ps.length)return toast('Cadastre um produto primeiro.');
  const p0=S.prods[pid]||ps[0];
  abrir(`<h2>Entrada de estoque</h2><form id="fe">
  <label class="campo"><span>Produto</span><select id="eP" style="font-size:16px;min-height:48px;padding:10px 14px;border:1.5px solid var(--line);border-radius:14px;background:var(--bg);width:100%">${ps.map(p=>`<option value="${esc(p.id)}"${p.id===p0.id?' selected':''}>${esc(p.nome)}${temEst(p)?' ('+Number(p.estoque)+' em estoque)':''}</option>`).join('')}</select></label>
  <div class="duas">
  <label class="campo"><span>Quantidade que chegou</span><input id="eQ" inputmode="numeric" required placeholder="Ex.: 10"></label>
  <label class="campo"><span>Custo por unidade</span><input id="eC" inputmode="decimal" placeholder="R$ 0,00" value="${esc(dec(p0.custo))}"></label>
  </div>
  <label class="campo"><span>Fornecedor ou observação (opcional)</span><input id="eO" maxlength="80" autocomplete="off"></label>
  <div class="total"><span id="eAntes">Estoque</span><b id="eDepois" class="num"></b></div>
  <div class="fim"><button type="button" class="ghost" data-x>Cancelar</button><button type="button" class="ghost" id="eMais">Confirmar e lançar outra</button><button class="btn coral">Confirmar entrada</button></div>
  </form>`,()=>setTimeout(()=>$('#eQ').focus(),60));
  const prev=()=>{const p=S.prods[$('#eP').value];const q=Math.round(num($('#eQ').value));const a=temEst(p)?Number(p.estoque):0;$('#eAntes').innerHTML=`Estoque<br><small class="muted">${temEst(p)?a+' agora':'ainda sem controle'}${q>0?' + '+q:''}</small>`;$('#eDepois').textContent=(a+(q>0?q:0))+' un'};
  $('#eP').onchange=()=>{const p=S.prods[$('#eP').value];$('#eC').value=dec(p.custo);prev()};
  $('#eQ').oninput=prev;prev();
  const salvar=outra=>{
    const p=S.prods[$('#eP').value];const q=Math.round(num($('#eQ').value));const cu=num($('#eC').value);
    if(!p)return;if(!(q>0))return toast('Informe a quantidade.');
    const k=dkey(),id=newId();
    const ent={t:Date.now(),se:setorOk(p.setor),p:p.id,n:p.nome,c:catDe(p),q,cu:isNaN(cu)?null:cu,obs:$('#eO').value.trim()};
    gravarItem(k,'e',id,ent);
    if(!isNaN(cu)&&cu!==p.custo)salvarProd({...p,custo:cu});
    if(temEst(p))ajustarEstoque(p.id,q);else definirEstoque(p.id,q);
    render();
    toast(`+${q} ${p.nome} no estoque`,'Desfazer',()=>desfazerEntrada(k,id));
    if(outra){$('#eQ').value='';$('#eO').value='';prev();$('#eQ').focus()}else fechar();
  };
  $('#fe').onsubmit=e=>{e.preventDefault();salvar(false)};
  $('#eMais').onclick=()=>salvar(true);
}
function desfazerEntrada(k,id){
  const e=(S.dias[k]?.e||{})[id];if(!e||e.del)return;
  gravarItem(k,'e',id,{del:true});
  const p=S.prods[e.p];if(p&&temEst(p))ajustarEstoque(p.id,-e.q);
  render();toast('Entrada desfeita.');
}
function renomearCat(c){
  abrir(`<h2>Renomear categoria</h2><form id="fc"><label class="campo"><span>Novo nome para “${esc(c)}”</span><input id="cNome" maxlength="40" value="${esc(c)}" autocomplete="off"></label><p class="muted" style="font-size:14px;margin:0">Se o nome já existir, as duas categorias se juntam. Deixe vazio para tirar os produtos da categoria.</p><div class="fim"><button type="button" class="ghost" data-x>Cancelar</button><button class="btn">Salvar</button></div></form>`);
  $('#fc').onsubmit=e=>{e.preventDefault();const novo=$('#cNome').value.trim();for(const p of prodsSetor())if(catDe(p)===c)salvarProd({...p,cat:novo});if(ui.cat===c)ui.cat=novo;fechar();render();toast('Categoria atualizada.')};
}
function bars(obj,fmtV,label,cor){
  const ent=Object.entries(obj);const mx=Math.max(1,...ent.map(([,v])=>v.v));
  return ent.map(([k,v],i)=>`<div class="bar"><span>${esc(label(k))}</span><em>${fmtV(k,v)}</em><i style="width:${(v.v/mx*100).toFixed(1)}%;animation-delay:${i*60}ms;background:${cor?cor(k):'var(--teal)'}"></i></div>`).join('');
}
const foraDaJanela=k=>modo==='fb'&&k<fb.desde&&!fb.carregados.has(k);
function totDia(k){if(foraDaJanela(k)){const f=fechDe(k)||{};return{total:f.total||0,n:f.n||0,lucro:f.lucro||0,entQ:f.entQ||0}}return resumo(k)}
function mudouDesde(k){const f=fechDe(k);if(!f||foraDaJanela(k))return false;const r=resumo(k);return Math.abs((f.total||0)-r.total)>.004||f.n!==r.n||(f.entN||0)!==r.ent.length}
function painelDia(k,modoH){
  const r=resumo(k),f=fechDe(k),hojeD=k===dkey();
  const acao=(f&&!mudouDesde(k)?`<span class="selo">${OK} Finalizado às ${hora(f.fechadoEm)}</span>`:`<button class="btn" data-fechar="${k}">${f?'Atualizar fechamento':'Finalizar o dia'}</button>`)+(f?`<button class="btnImp" data-imprimir="${k}">${ico('impr')}Imprimir</button>`:'');
  let h=`<div class="hero">
    <div class="k big enter"><div><span>${hojeD?'Total vendido hoje':'Total vendido'}</span><b class="num" id="kTot" data-v="0">${R(0)}</b></div><div class="acoes">${acao}</div></div>
    <div class="k enter" style="animation-delay:60ms"><span>Vendas</span><b class="num">${r.n}</b></div>
    <div class="k enter" style="animation-delay:120ms"><span>Ticket médio</span><b class="num">${R(r.ticket)}</b></div>
    <div class="k enter" style="animation-delay:180ms"><span>Lucro</span><b class="num">${R(r.lucro)}</b></div>
  </div>`;
  if(f&&mudouDesde(k))h+=`<div class="aviso"><span>Houve vendas ou entradas depois do fechamento das ${hora(f.fechadoEm)}.</span><button class="ghost" data-fechar="${k}">Atualizar</button></div>`;
  const notas=[];
  if(r.semCusto)notas.push(`${r.semCusto} ${r.semCusto>1?'itens sem custo cadastrado contaram':'item sem custo cadastrado contou'} como lucro total.`);
  if(r.desc)notas.push(`Descontos dados: ${R(r.desc)}.`);
  if(notas.length)h+=`<p class="nota">${notas.join(' ')}</p>`;
  if(hojeD&&modoH){
    const baixo=listaProds().filter(p=>temEst(p)&&Number(p.estoque)<=5);
    if(baixo.length)h+=`<div class="pend"><h3>Estoque acabando</h3>${baixo.map(p=>`<div class="row">${imgP(p,'th')}<div class="grow"><b>${esc(p.nome)}</b><small>${Number(p.estoque)<=0?'Sem estoque':Number(p.estoque)+' em estoque'}</small></div><button class="btnE" data-entrada="${esc(p.id)}">+ Entrada</button></div>`).join('')}</div>`;
  }
  if(!r.n&&!r.ent.length){h+=`<div class="vazio" style="margin-top:12px"><p>${hojeD?'Nenhuma venda ainda hoje.':'Nenhuma venda neste dia.'}</p>${hojeD?'<div class="acoes"><button class="btn" data-tab="vender">Ir para vendas</button></div>':''}</div>`;return h}
  const tds=turnosDoDia(k);
  if(tds.length)h+=`<div class="painel enter turnosP"><h3>Turnos</h3>${tds.map(x=>`<${x.solto?'div':'button'} class="row turnoR"${x.solto?'':` data-verturno="${esc(x.t.id)}"`}><span class="tIco av" style="--h:${hue(x.t.nome)}">${esc(x.t.nome.charAt(0).toUpperCase())}</span><span class="grow"><b>${esc(x.t.nome)}${x.t.fim==null&&!x.solto?' <span class="tAberto">aberto</span>':''}</b><small>${x.solto?'vendas sem turno aberto':quando(x.t.ini)+(x.t.fim?' – '+quando(x.t.fim):' · em andamento')} · ${x.n} ${x.n===1?'venda':'vendas'}${x.solto?'':' · gaveta '+R(x.gaveta)}</small></span><em>${R(x.total)}</em></${x.solto?'div':'button'}>`).join('')}</div>`;
  h+=`<div class="paineis">`;
  if(r.n){
    const pag=Object.entries(r.pag).sort((a,b)=>b[1].v-a[1].v);
    h+=`<div class="painel enter"><h3>Pagamentos</h3><div class="seg">${pag.map(([kk,v],i)=>`<i style="flex:${v.v||.0001};background:${corDe(kk)};animation-delay:${i*80}ms"></i>`).join('')}</div><div class="leg">${pag.map(([kk,v])=>`<div><span class="d" style="background:${corDe(kk)}"></span>${esc(pagDe(kk))} <span class="muted">· ${v.n}</span><em>${R(v.v)}</em></div>`).join('')}</div></div>`;
    const cats=Object.fromEntries(Object.entries(r.cats).sort((a,b)=>b[1].v-a[1].v));
    h+=`<div class="painel enter"><h3>Categorias</h3>${bars(cats,(kk,v)=>R(v.v),kk=>kk,kk=>`hsl(${hue(kk)} 55% 45%)`)}</div>`;
    const top=Object.entries(r.prods).sort((a,b)=>b[1].q-a[1].q).slice(0,5);
    h+=`<div class="painel enter"><h3>Mais vendidos</h3>${top.map(([n,v])=>`<div class="top5">${imgP(S.prods[v.p]||{nome:n},'th')}<div class="grow"><b>${esc(n)}</b><small>${R(v.v)}</small></div><em>${v.q} un</em></div>`).join('')}</div>`;
    const hs=Object.keys(r.horas).map(Number);let h0=Math.max(0,Math.min(...hs)-1),h1=Math.min(23,Math.max(...hs)+1);while(h1-h0<7){if(h0>0)h0--;if(h1-h0<7&&h1<23)h1++}const mx=Math.max(...Object.values(r.horas));
    let cols='';for(let x=h0;x<=h1;x++){const v=r.horas[x]||0;cols+=`<div title="${pad(x)}h: ${R(v)}"><i class="${v===mx?'max':''}" style="height:${(v/mx*100).toFixed(1)}%;animation-delay:${(x-h0)*40}ms"></i><small>${pad(x)}h</small></div>`}
    h+=`<div class="painel enter"><h3>Por horário</h3><div class="cols">${cols}</div></div>`;
  }
  if(r.ent.length)h+=`<div class="painel enter"><h3>Entradas de estoque</h3><p class="nota" style="margin:-6px 0 6px">+${r.entQ} unidades${r.entCusto?' · '+R(r.entCusto)+' em compras':''}</p>${r.ent.slice().reverse().map(e=>`<div class="row ent"><span class="q">+${e.q}</span><div class="grow"><b>${esc(e.n)}</b><small>${hora(e.t)}${e.cu?' · '+R(e.cu)+' cada':''}${e.obs?' · '+esc(e.obs):''}</small></div><button class="estornar" data-desent="${esc(e.id)}" data-k="${k}" aria-label="Desfazer entrada" title="Desfazer entrada"><svg class="i" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg></button></div>`).join('')}</div>`;
  h+=`</div>`;
  if(r.n)h+=`<div class="painel" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0">Vendas do dia</h3><button class="ghost" data-csv="${k}">Baixar planilha</button></div><div class="lista" style="margin-top:6px">`+r.vs.slice().reverse().map(v=>`<div class="row venda"><span class="hora">${hora(v.t)}</span><div class="grow"><b>${R(v.total)}</b><small>${v.vd?esc(v.vd)+' · ':''}${esc((v.itens||[]).map(i=>i.q+'× '+i.n).join(', '))}${v.desc?' · desconto '+R(v.desc):''}${v.obs?' · '+esc(v.obs):''}</small></div><span class="tag" style="background:${corDe(v.pag)}">${esc(pagDe(v.pag))}</span><button class="estornar" data-estorno="${esc(v.id)}" data-k="${k}" aria-label="Estornar venda das ${hora(v.t)}" title="Estornar"><svg class="i" viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/></svg></button></div>`).join('')+`</div></div>`;
  return h;
}
function renderHoje(){
  const k=dkey();
  $('#hojeRes').innerHTML=`<div class="titulo"><h2>Resumo de hoje · ${esc(setorNome(SE()))}</h2><p>${esc(dLong(k))}</p></div>`+painelDia(k,true);
  contar($('#kTot'),resumo(k).total);
}
const diasComMov=()=>Object.keys(S.dias).filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)&&(vendasDo(k).length||entradasDo(k).length));
function renderHistorico(){
  const el=$('#histRes');
  if(ui.histDia){
    const k=ui.histDia,f=fechDe(k);
    if(foraDaJanela(k)){fbCarregarDia(k);el.innerHTML=`<button class="voltar" data-voltar>‹ Histórico</button><div class="vazio" style="margin-top:20px"><p>Carregando ${esc(dLong(k))} da nuvem…</p></div>`;return}
    el.innerHTML=`<button class="voltar" data-voltar>‹ Histórico</button><div class="titulo"><h2>${esc(dLong(k))}</h2><p>${kdate(k).getFullYear()} · ${f?'finalizado em '+esc(dCurta(dkey(new Date(f.fechadoEm))))+' às '+hora(f.fechadoEm):'não finalizado'}</p></div>`+painelDia(k,false)+(f||resumo(k).n?`<div class="acoes" style="margin-top:12px"><button class="ghost" data-texto="${k}">Ver texto do fechamento</button></div>`:'');
    contar($('#kTot'),resumo(k).total);
    return;
  }
  const hoje=dkey();
  const ks=[];for(let i=13;i>=0;i--)ks.push(shift(hoje,-i));
  const tots=ks.map(k=>resumo(k).total);const mx=Math.max(1,...tots);
  let h=`<div class="titulo"><h2>Histórico</h2><p>Cada dia finalizado fica guardado aqui.</p></div>`;
  h+=`<div class="painel"><h3>Últimos 14 dias</h3><div class="hist">${ks.map((k,i)=>`<button data-abrir="${k}" class="${k===hoje?'sel':''}" aria-label="${esc(dLong(k))}: ${R(tots[i])}" title="${esc(dCurta(k))}: ${R(tots[i])}"><i style="height:${(tots[i]/mx*100).toFixed(1)}%;animation-delay:${i*30}ms"></i><small>${kdate(k).getDate()}</small></button>`).join('')}</div><p class="nota">Total em 14 dias: <b style="color:var(--ink)">${R(tots.reduce((a,b)=>a+b,0))}</b> · toque numa barra para abrir o dia.</p></div>`;
  const pend=diasComMov().filter(k=>k<hoje&&!fechDe(k)).sort().reverse();
  if(pend.length)h+=`<div class="pend"><h3>Dias não finalizados</h3>${pend.map(k=>{const r=resumo(k);return `<div class="row"><div class="grow"><b>${esc(dLong(k))}</b><small>${r.n} ${r.n===1?'venda':'vendas'} · ${R(r.total)}</small></div><button class="ghost" data-abrir="${k}">Ver</button><button class="btn" data-fechar="${k}">Finalizar</button></div>`}).join('')}</div>`;
  const fk=fechDias().filter(k=>/^\d{4}-\d\d-\d\d$/.test(k)).sort().reverse();
  if(!fk.length)h+=`<div class="vazio" style="margin-top:12px"><svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg><p>Quando você finalizar o dia na aba Hoje, o fechamento aparece aqui para consultar depois.</p><div class="acoes"><button class="btn" data-tab="hoje">Ir para Hoje</button></div></div>`;
  else{
    const meses=mapa();fk.forEach(k=>(meses[k.slice(0,7)]=meses[k.slice(0,7)]||[]).push(k));
    for(const [m,lista] of Object.entries(meses)){
      const tot=lista.reduce((a,k)=>a+totDia(k).total,0);
      const nome=cap(kdate(m+'-01').toLocaleDateString('pt-BR',{month:'long',year:'numeric'}));
      h+=`<div class="mes"><b>${esc(nome)}</b><span>${lista.length} ${lista.length>1?'dias':'dia'} · ${R(tot)}</span></div>`;
      h+=lista.map(k=>{const r=totDia(k),d=kdate(k);return `<button class="diaH" data-abrir="${k}"><span class="dt"><b>${d.getDate()}</b><small>${esc(d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''))}</small></span><span class="grow"><b>${R(r.total)}</b><small>${r.n} ${r.n===1?'venda':'vendas'} · lucro ${R(r.lucro)}${r.entQ?' · +'+r.entQ+' no estoque':''}${mudouDesde(k)?' · alterado depois':''}</small></span><svg class="i" viewBox="0 0 24 24" style="color:var(--mute)"><path d="m9 6 6 6-6 6"/></svg></button>`}).join('');
    }
  }
  el.innerHTML=h;
}
function renderCarrinho(){
  const n=ui.cart.reduce((a,i)=>a+i.q,0);
  $('#carrinho').classList.toggle('on',n>0&&ui.tab==='vender');
  $('#cQt').textContent=n+(n>1?' itens':' item');
  $('#cTot').textContent=R(cartTot().tot);
  $('#cAv').innerHTML=ui.cart.slice(-4).map(i=>imgP(S.prods[i.p]||{nome:i.n},'')).join('');
}

/* ---------- chave de setor ---------- */
function renderSetor(){
  document.documentElement.dataset.setor=SE();
  const el=$('#setor');if(!el)return;
  el.innerHTML=Object.entries(SETORES).map(([v,l])=>`<button type="button" data-setor="${v}" aria-pressed="${SE()===v}">${esc(l)}</button>`).join('');
  const lb=$('#lblHoje');if(lb)lb.textContent='Vendido hoje · '+setorNome(SE());
}
function trocarSetor(v){
  v=setorOk(v);if(v===SE())return;
  const ir=()=>{
    ui.setor=v;ui.cart=[];ui.desc='';ui.cat='';ui.catE='';ui.histDia='';ultimoTotal=null;
    try{localStorage.setItem(SETK,v)}catch(e){}
    fechar();render();scrollTo({top:0});toast('Caixa '+setorNome(v)+' selecionado.');
  };
  if(ui.cart.length)return confirmar(`Trocar para ${setorNome(v)}? O carrinho de ${setorNome(SE())} será esvaziado.`,'Trocar',ir);
  ir();
}

/* ---------- folha (sheet) ---------- */
function abrir(html,depois){$('#sheet').innerHTML=html;document.body.classList.add('aberto');depois&&depois()}
function fechar(){document.body.classList.remove('aberto');$('#sheet').innerHTML=''}
$('#fundo').addEventListener('click',fechar);
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('aberto'))fechar()});
let tt;
function toast(msg,acao,fn){
  const t=$('#toast');t.classList.remove('on');void t.offsetWidth;
  t.innerHTML=`${OK}<span>${esc(msg)}</span>${acao?`<button>${esc(acao)}</button>`:''}`;t.classList.add('on');
  if(acao)t.querySelector('button').onclick=()=>{t.classList.remove('on');fn()};
  clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),acao?6000:3200);
}
function confirmar(txt,okTxt,fn){
  abrir(`<h2>${esc(txt)}</h2><div class="fim"><button class="ghost" data-x>Cancelar</button><button class="btn" id="okc">${esc(okTxt)}</button></div>`);
  $('#okc').onclick=()=>{fechar();fn()};
}
function formMeta(){
  abrir(`<h2>Meta do dia · ${esc(setorNome(SE()))}</h2><form id="fm"><label class="campo"><span>Quanto você quer vender por dia? (R$)</span><input id="mV" inputmode="decimal" value="${esc(dec(SE()===SETOR_PAD?S.cfg.meta:S.cfg.metaSorvetes))}" placeholder="Ex.: 500"></label><p class="muted" style="font-size:14px;margin:0">A barra no topo enche a cada venda. Deixe vazio para tirar a meta.</p><div class="fim"><button type="button" class="ghost" data-x>Cancelar</button><button class="btn">Salvar meta</button></div></form>`);
  $('#fm').onsubmit=e=>{e.preventDefault();const v=num($('#mV').value);salvarCfg({[SE()===SETOR_PAD?'meta':'metaSorvetes']:isNaN(v)||v<=0?null:v});ultimoTotal=null;fechar();render();toast(isNaN(v)||v<=0?'Meta removida.':'Meta salva.')};
}

function formProd(p){
  p=p||{};
  const podeFoto=modo==='local'||modo==='fb'||!!assets;
  let novaFoto=null,tirarFoto=false;
  const cats=listaCats().filter(c=>c!==SEMCAT);
  abrir(`<h2>${p.id?'Editar produto':'Novo produto'}</h2>
  <form id="fp">
  ${podeFoto?`<div class="fotocampo"><span id="fPrev">${imgP(p.nome?p:{nome:'+'},'prev')}</span><div><label class="ghost">${fotoSrc(p)?'Trocar foto':'Adicionar foto'}<input id="pFoto" type="file" accept="image/*" hidden></label>${fotoSrc(p)?'<button type="button" class="ghost danger" id="pSemFoto">Remover</button>':''}</div></div>`:`<p class="muted" style="font-size:14px">Fotos só podem ser adicionadas por quem pode editar esta página.</p>`}
  <label class="campo"><span>Nome</span><input id="pNome" required maxlength="60" value="${esc(p.nome||'')}" autocomplete="off"></label>
  <div class="campo"><span>Setor</span><div class="papel" role="group" aria-label="Setor do produto" style="margin:0">${Object.entries(SETORES).map(([v,l])=>`<button type="button" data-psetor="${v}" aria-pressed="${setorOk(p.setor||SE())===v}">${esc(l)}</button>`).join('')}</div></div>
  <label class="campo"><span>Categoria</span><input id="pCat" maxlength="40" list="catsList" value="${esc(p.cat||(!p.id&&ui.cat&&ui.cat!==SEMCAT?ui.cat:''))}" placeholder="Ex.: Doces, Bebidas, Salgados" autocomplete="off"><datalist id="catsList">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist></label>
  <div class="duas">
  <label class="campo"><span>Preço de venda</span><input id="pPreco" inputmode="decimal" required value="${esc(dec(p.preco))}" placeholder="R$ 0,00"></label>
  <label class="campo"><span>Custo (opcional)</span><input id="pCusto" inputmode="decimal" value="${esc(dec(p.custo))}" placeholder="R$ 0,00"></label>
  </div>
  <label class="campo"><span>Estoque (opcional, baixa sozinho a cada venda)</span><input id="pEst" inputmode="numeric" value="${esc(p.estoque??'')}" placeholder="Deixe vazio para não controlar"></label>
  <div class="fim">${p.id?`<button type="button" class="ghost danger" id="pDel">Excluir</button>`:''}<button type="button" class="ghost" data-x>Cancelar</button><button class="btn" id="pSalvar">Salvar</button></div>
  </form>`);
  const inp=$('#pFoto');
  if(inp)inp.onchange=async()=>{
    const f=inp.files[0];if(!f)return;
    try{novaFoto=await reduzir(f,modo==='db'?800:320);tirarFoto=false;
      const u=novaFoto.toDataURL('image/jpeg',.7);$('#fPrev').innerHTML=`<img class="prev" alt="Prévia da foto" src="${u}">`}
    catch(e){toast('Não consegui abrir essa imagem.')}
  };
  const sf=$('#pSemFoto');if(sf)sf.onclick=()=>{tirarFoto=true;novaFoto=null;$('#fPrev').innerHTML=imgP({nome:$('#pNome').value||'+'},'prev');sf.remove()};
  $('#fp').onsubmit=async e=>{
    e.preventDefault();
    const nome=$('#pNome').value.trim(),preco=num($('#pPreco').value),custo=num($('#pCusto').value),est=num($('#pEst').value),cat=$('#pCat').value.trim();
    if(!nome)return toast('Informe o nome.');
    if(isNaN(preco)||preco<0)return toast('Preço inválido.');
    const setor=setorOk(($('[data-psetor][aria-pressed=true]')||{}).dataset?.psetor||p.setor||SE());
    const novo={...p,id:p.id||newId(),nome,cat,setor,preco,custo:isNaN(custo)?null:custo,estoque:isNaN(est)?null:Math.round(est),criado:p.criado||Date.now()};
    const fotoVelha=p.foto||null;
    if(tirarFoto){delete novo.foto;delete novo.fotoData}
    if(novaFoto){
      const bt=$('#pSalvar');bt.disabled=true;bt.textContent='Enviando foto…';
      try{
        if(modo!=='db'){novo.fotoData=novaFoto.toDataURL('image/jpeg',.72);delete novo.foto}
        else{
          const blob=await new Promise(r=>novaFoto.toBlob(r,'image/jpeg',.82));
          let up;try{up=await assets.upload(blob,{type:'image/jpeg'})}catch(err){if(err&&err.code==='store_unavailable'){await sleep(800);up=await assets.upload(blob,{type:'image/jpeg'})}else throw err}
          novo.foto=up.id;delete novo.fotoData;
        }
      }catch(err){bt.disabled=false;bt.textContent='Salvar';return toast(err&&err.code==='quota_or_state'?'Espaço para fotos cheio. Remova fotos antigas.':'Não foi possível enviar a foto. Tente de novo.')}
    }
    const estAntes=p.estoque??null;
    salvarProd(novo,{comEstoque:!p.id||String(estAntes)!==String(novo.estoque)});
    if(fotoVelha&&fotoVelha!==novo.foto)apagarFoto(fotoVelha);
    fechar();render();toast(setor!==SE()?'Produto salvo em '+setorNome(setor)+'.':'Produto salvo.');
  };
  const del=$('#pDel');if(del)del.onclick=()=>confirmar(`Excluir “${p.nome}”?`,'Excluir',()=>{apagarProd(p.id);render();toast('Produto excluído.')});
}
function formAvulsa(){
  abrir(`<h2>Valor avulso</h2><form id="fa">
  <label class="campo"><span>Descrição</span><input id="aN" value="Avulso" maxlength="60"></label>
  <label class="campo"><span>Valor (R$)</span><input id="aV" inputmode="decimal" required placeholder="0,00"></label>
  <div class="fim"><button type="button" class="ghost" data-x>Cancelar</button><button class="btn">Adicionar</button></div></form>`,()=>setTimeout(()=>$('#aV').focus(),50));
  $('#fa').onsubmit=e=>{e.preventDefault();const v=num($('#aV').value);if(isNaN(v)||v<=0)return toast('Valor inválido.');ui.cart.push({p:null,n:$('#aN').value.trim()||'Avulso',pu:v,cu:null,q:1,k:newId()});fechar();render()};
}
function checkout(){
  const c=cartTot();
  const itens=ui.cart.map((i,ix)=>`<div class="row">${imgP(S.prods[i.p]||{nome:i.n},'th')}<div class="grow"><b>${esc(i.n)}</b><small>${R(i.pu)} cada · ${R(i.pu*i.q)}</small></div><div class="qtd"><button type="button" data-menos="${ix}" aria-label="Menos">−</button><b>${i.q}</b><button type="button" data-mais="${ix}" aria-label="Mais">+</button></div></div>`).join('');
  abrir(`<h2>Finalizar venda</h2><div class="lista">${itens}</div>
  <div class="pags" style="margin-top:14px">${Object.entries(PAG).map(([k,l])=>`<button type="button" data-pag="${k}" aria-pressed="${ui.pag===k}">${ico(k)}${l}</button>`).join('')}</div>
  <div class="duas">
  <label class="campo"><span>Desconto (R$)</span><input id="cDesc" inputmode="decimal" value="${esc(ui.desc)}" placeholder="0,00"></label>
  ${ui.pag==='dinheiro'?`<label class="campo"><span>Valor recebido (R$)</span><input id="cRec" inputmode="decimal" placeholder="0,00"></label>`:`<label class="campo"><span>${ui.pag==='fiado'?'Nome do cliente':'Observação'}</span><input id="cObs" maxlength="80" autocomplete="off"></label>`}
  </div>
  ${ui.pag==='dinheiro'?`<label class="campo"><span>Observação</span><input id="cObs" maxlength="80" autocomplete="off"></label>`:''}
  <div class="total"><span>Total${c.desc?`<br><small class="muted">${R(c.sub)} − ${R(c.desc)}</small>`:''}</span><b id="cTotal" class="num">${R(c.tot)}</b></div>
  <div id="troco" class="troco"></div>
  <div class="fim"><button type="button" class="ghost" data-x>Voltar</button><button class="btn coral" id="conf">Confirmar ${R(c.tot)}</button></div>`);
  const atual=()=>{const t=cartTot();$('#cTotal').textContent=R(t.tot);$('#conf').textContent='Confirmar '+R(t.tot);const rec=$('#cRec');if(rec){const v=num(rec.value);$('#troco').textContent=isNaN(v)?'':v>=t.tot?'Troco: '+R(v-t.tot):'Faltam '+R(t.tot-v)}};
  $('#cDesc').oninput=e=>{ui.desc=e.target.value;atual();renderCarrinho()};
  const rec=$('#cRec');if(rec)rec.oninput=atual;
  $('#conf').onclick=()=>{
    const t=cartTot();if(!ui.cart.length)return;
    const obs=($('#cObs')?.value||'').trim();
    if(ui.pag==='fiado'&&!obs)return toast('Informe o nome do cliente para o fiado.');
    const k=dkey(),id=newId();
    const venda={t:Date.now(),se:SE(),itens:ui.cart.map(i=>({p:i.p,n:i.n,q:i.q,pu:i.pu,cu:i.cu??null,c:i.p&&S.prods[i.p]?catDe(S.prods[i.p]):'Avulso'})),desc:t.desc,total:Math.round(t.tot*100)/100,pag:ui.pag,obs};
    const ta=turnoAberto();if(ta){venda.tu=ta.id;venda.vd=ta.nome}
    gravarVenda(k,id,venda);mexerEstoque(venda.itens,-1);
    ui.cart=[];ui.desc='';fechar();render();
    toast('Venda de '+R(venda.total)+' registrada','Desfazer',()=>estornar(k,id,true));
  };
}
function formAbrirTurno(){
  const ab=turnoAberto();
  if(ab)return confirmar(`O turno de ${ab.nome} ainda está aberto. Encerrar antes de abrir outro?`,'Encerrar turno',()=>formEncerrar(ab.id));
  const nomes=[...new Set(listaTurnos().slice().reverse().map(t=>t.nome))].slice(0,6);
  abrir(`<h2>Abrir turno · ${esc(setorNome(SE()))}</h2><p class="muted" style="margin:-4px 0 12px">As vendas de ${esc(setorNome(SE()))} a partir de agora ficam no nome de quem abriu.</p><form id="ft">
  ${nomes.length?`<div class="chips" style="margin:0 0 10px">${nomes.map(n=>`<button type="button" data-nomet="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:''}
  <label class="campo"><span>Quem está no caixa</span><input id="tN" maxlength="40" required autocomplete="off" placeholder="Seu nome"></label>
  <label class="campo"><span>Troco na gaveta (R$)</span><input id="tF" inputmode="decimal" placeholder="0,00"></label>
  <div class="fim"><button type="button" class="ghost" data-x>Cancelar</button><button class="btn">Abrir turno</button></div></form>`,()=>setTimeout(()=>$('#tN')?.focus(),50));
  $('#ft').onsubmit=e=>{
    e.preventDefault();const nome=$('#tN').value.trim();if(!nome)return toast('Informe o nome.');
    const f=$('#tF').value.trim()?num($('#tF').value):0;if(isNaN(f)||f<0)return toast('Troco inválido.');
    const t={id:newId(),nome:nome.slice(0,40),setor:SE(),ini:Date.now(),fim:null,fundo:Math.round(f*100)/100,contado:null,dia:dkey()};
    salvarTurno(t);fechar();render();toast('Turno de '+t.nome+' aberto.');
  };
}
function formEncerrar(id){
  const t=S.turnos[id];if(!t)return;
  const r=resumoTurno(t);
  abrir(`<h2>Encerrar turno</h2><p class="muted" style="margin:-4px 0 12px">${esc(t.nome)} · desde ${quando(t.ini)}</p>
  <div class="hero tHero"><div class="k big"><div><span>Vendido no turno</span><b class="num">${R(r.total)}</b></div></div><div class="k"><span>Vendas</span><b class="num">${r.n}</b></div><div class="k"><span>Deve ter na gaveta</span><b class="num">${R(r.gaveta)}</b></div></div>
  ${r.n?`<div class="leg" style="margin:12px 0">${Object.entries(r.pag).sort((a,b)=>b[1].v-a[1].v).map(([k,v])=>`<div><span class="d" style="background:${corDe(k)}"></span>${esc(pagDe(k))} <span class="muted">· ${v.n}</span><em>${R(v.v)}</em></div>`).join('')}</div>`:''}
  <p class="nota">Gaveta = troco inicial ${R(t.fundo)} + vendas em dinheiro ${R(r.din)}.</p>
  <label class="campo"><span>Dinheiro contado na gaveta (R$), se quiser conferir</span><input id="tC" inputmode="decimal" placeholder="${esc(dec(r.gaveta.toFixed(2)))}"></label>
  <div id="tDif" class="troco"></div>
  <div class="fim"><button type="button" class="ghost" data-x>Voltar</button><button class="btn coral" id="okT">Encerrar turno</button></div>`);
  const dif=()=>{const v=num($('#tC').value);const d=v-r.gaveta;$('#tDif').textContent=isNaN(v)?'':Math.abs(d)<.005?'Confere com o esperado.':d>0?'Sobrando '+R(d):'Faltando '+R(-d)};
  $('#tC').oninput=dif;
  $('#okT').onclick=()=>{
    const c=$('#tC').value.trim()?num($('#tC').value):null;if(c!=null&&(isNaN(c)||c<0))return toast('Valor contado inválido.');
    const t2={...S.turnos[id],fim:Date.now(),contado:c==null?null:Math.round(c*100)/100};
    salvarTurno(t2);render();
    const txt=textoTurno(resumoTurno(t2));
    abrir(`<h2>Turno encerrado</h2><p class="muted" style="margin:-4px 0 12px">Quer mandar o resumo do turno para alguém?</p><pre class="txt" id="ftxt"></pre><div class="fim"><button class="ghost" data-acao="abrirTurno">Abrir próximo turno</button><button class="btn coral" id="copiar">Copiar resumo</button></div>`);
    $('#ftxt').textContent=txt;$('#copiar').onclick=()=>copiar(txt);
  };
}
function verTurno(id){
  const t=S.turnos[id];if(!t)return;
  const txt=textoTurno(resumoTurno(t));
  abrir(`<h2>Turno de ${esc(t.nome)}</h2><pre class="txt" id="ftxt"></pre><div class="fim">${t.fim==null?`<button class="ghost" data-encerrar="${esc(t.id)}">Encerrar turno</button>`:`<button class="ghost" data-x>Fechar</button>`}<button class="btn coral" id="copiar">Copiar resumo</button></div>`);
  $('#ftxt').textContent=txt;$('#copiar').onclick=()=>copiar(txt);
}
function estornar(k,id,silencioso){
  const v=(S.dias[k]?.v||{})[id];if(!v||v.del)return;
  gravarVenda(k,id,{del:true});mexerEstoque(v.itens||[],+1);render();
  toast(silencioso?'Venda desfeita.':'Venda estornada.');
}
function textoFechamento(k){
  const r=resumo(k);
  let t=`Fechamento ${setorNome(SE())} — ${dCurta(k)}\n\nTotal vendido: ${R(r.total)}\nVendas: ${r.n} · Ticket médio: ${R(r.ticket)}\nLucro estimado: ${R(r.lucro)}`;
  if(k===dkey()&&metaDe()>0)t+=`\nMeta: ${R(metaDe())} (${Math.round(r.total/metaDe()*100)}%)`;
  if(r.desc)t+=`\nDescontos: ${R(r.desc)}`;
  const tds=turnosDoDia(k);
  if(tds.length)t+=`\n\nPor turno:\n`+tds.map(x=>`• ${x.t.nome}${x.solto?'':' ('+hora(x.t.ini)+(x.t.fim?'–'+hora(x.t.fim):', aberto')+')'}: ${R(x.total)} (${x.n})${x.solto?'':' · gaveta '+R(x.gaveta)}`).join('\n');
  if(r.n||r.ent.length){
    if(r.n)t+=`\n\nPor pagamento:\n`+Object.entries(r.pag).sort((a,b)=>b[1].v-a[1].v).map(([p,v])=>`• ${pagDe(p)}: ${R(v.v)} (${v.n})`).join('\n');
    if(r.n)t+=`\n\nPor categoria:\n`+Object.entries(r.cats).sort((a,b)=>b[1].v-a[1].v).map(([n,v])=>`• ${n}: ${R(v.v)}`).join('\n');
    if(r.n)t+=`\n\nMais vendidos:\n`+Object.entries(r.prods).sort((a,b)=>b[1].q-a[1].q).slice(0,5).map(([n,v])=>`• ${n}: ${v.q} un · ${R(v.v)}`).join('\n');
    if(r.ent.length){const ag=mapa();r.ent.forEach(e=>ag[e.n]=(ag[e.n]||0)+e.q);t+=`\n\nEntradas de estoque:\n`+Object.entries(ag).map(([n,q])=>`• ${n}: +${q}`).join('\n')+(r.entCusto?`\nTotal em compras: ${R(r.entCusto)}`:'')}
    const fiado=r.vs.filter(v=>v.pag==='fiado');
    if(fiado.length)t+=`\n\nFiado a receber:\n`+fiado.map(v=>`• ${v.obs||'Cliente'}: ${R(v.total)}`).join('\n');
  }
  return t;
}
function quemEncerra(k){
  const a=turnoAberto();if(a)return a.nome;
  const ts=turnosDoDia(k).filter(x=>!x.solto);if(ts.length)return ts[ts.length-1].t.nome;
  const f=fechDe(k);if(f&&f.por)return f.por;
  const fs=Object.values(S.fech).filter(x=>x.por&&x.setor===SE()).sort((a,b)=>b.fechadoEm-a.fechadoEm);return fs.length?fs[0].por:'';
}
function fecharDia(k){
  const txt=textoFechamento(k),f=fechDe(k),hojeD=k===dkey();
  abrir(`<h2>${f?'Atualizar fechamento':'Finalizar o dia'} · ${esc(setorNome(SE()))}</h2><p class="muted" style="margin:-4px 0 12px">${esc(dLong(k))} · só as vendas de ${esc(setorNome(SE()))}</p>${(()=>{const a=turnoAberto();return hojeD&&a?`<div class="aviso" style="margin:0 0 12px"><span>O turno de ${esc(a.nome)} ainda está aberto.</span><button class="ghost" data-encerrar="${esc(a.id)}">Encerrar turno</button></div>`:''})()}<label class="campo"><span>Quem está encerrando</span><input id="fPor" maxlength="40" autocomplete="off" placeholder="Seu nome" value="${esc(quemEncerra(k))}"></label><pre class="txt" id="ftxt"></pre><p class="muted" style="font-size:14px">${hojeD?'Você ainda pode vender depois de finalizar. Se vender, é só atualizar o fechamento.':'O fechamento fica guardado no Histórico.'}</p><div class="fim"><button class="ghost" data-x>Voltar</button><button class="btn coral" id="okF">${f?'Atualizar e salvar':'Finalizar e salvar no histórico'}</button></div>`);
  $('#ftxt').textContent=txt;
  $('#okF').onclick=()=>{
    const por=$('#fPor').value.trim().slice(0,40);
    if(!por){$('#fPor').focus();return toast('Informe quem está encerrando o dia.')}
    const r=resumo(k),txt2=txt+'\n\nEncerrado por: '+por;
    salvarFech(fechId(k,SE()),{dia:k,setor:SE(),fechadoEm:Date.now(),total:Math.round(r.total*100)/100,n:r.n,ticket:Math.round(r.ticket*100)/100,lucro:Math.round(r.lucro*100)/100,desc:r.desc,entN:r.ent.length,entQ:r.entQ,texto:txt2,por});
    if(!calmo&&!f)confete();
    abrir(`<h2>Dia finalizado</h2><p class="muted" style="margin:-4px 0 12px">Caixa ${esc(setorNome(SE()))} · salvo no Histórico por ${esc(por)}.</p><div class="retirar"><span>Total a retirar da gaveta</span><b>${R(r.total)}</b><small>${r.n} ${r.n===1?'venda':'vendas'} no dia. O troco fica na gaveta.</small></div>${papelSel()}<div class="fim"><button class="ghost" data-vhist="${k}">Ver no histórico</button><button class="ghost" id="copiar">Copiar resumo</button><button class="btn coral" data-imprimir="${k}">${ico('impr')}Imprimir</button></div>`);
    $('#copiar').onclick=()=>copiar(txt2);
    render();
  };
}
const PAPEL='minhasvendas.papel';
const papel=()=>{try{return localStorage.getItem(PAPEL)==='58'?'58':'80'}catch(e){return '80'}};
const papelSel=()=>`<div class="papel" role="group" aria-label="Largura da bobina"><span>Bobina</span>${['58','80'].map(w=>`<button type="button" data-papel="${w}" aria-pressed="${papel()===w}">${w} mm</button>`).join('')}</div>`;
function cupomHtml(k){
  const r=resumo(k),f=fechDe(k)||{};
  const L=(a,b,cl)=>`<div class="l${cl?' '+cl:''}"><span>${a}</span><span>${b}</span></div>`;
  let h=`<div class="c">MINHAS VENDAS</div><div class="c b">FECHAMENTO DO DIA</div><div class="c big2">CAIXA ${esc(setorNome(SE()).toUpperCase())}</div><div class="c">${esc(dCurta(k))}</div>`;
  h+=`<div class="c">${f.fechadoEm?'Encerrado às '+hora(f.fechadoEm):'Não finalizado'}${f.por?' por':''}</div>${f.por?`<div class="c b">${esc(f.por)}</div>`:''}<hr>`;
  h+=`<div class="c">TOTAL A RETIRAR</div><div class="c big">${R(r.total)}</div><div class="c">${r.n} ${r.n===1?'venda':'vendas'}</div>`;
  // turnos lado a lado: uma coluna por pessoa (turnos com o mesmo nome se somam)
  const pess=[],porNome=mapa();
  for(const x of turnosDoDia(k)){if(!x.n)continue;const nome=x.t.nome;let c=porNome[nome];if(!c){c=porNome[nome]={nome,vs:[],total:0,hs:[]};pess.push(c)}c.vs.push(...x.vs);c.total+=x.total;if(!x.solto)c.hs.push(hora(x.t.ini)+(x.t.fim?' às '+hora(x.t.fim):''))}
  const itensDe=vs=>{const ag=mapa();for(const v of vs)for(const it of v.itens||[]){const x=ag[it.n]||(ag[it.n]={q:0});x.q+=it.q}return Object.entries(ag).sort((a,b)=>b[1].q-a[1].q||a[0].localeCompare(b[0],'pt-BR'))};
  const lista=vs=>itensDe(vs).map(([n,x])=>`<div class="cpIt"><b>${x.q}</b><span>${esc(n)}</span></div>`).join('');
  if(pess.length){
    h+=`<hr><div class="c b">${pess.length>1?'VENDAS POR TURNO':'TURNO'}</div><div class="cpCols n${Math.min(pess.length,2)}">`;
    h+=pess.map(c=>`<div class="cpCol"><div class="cpNome">${esc(c.nome)}</div>${c.hs.length?`<div class="p">${c.hs.join(', ')}</div>`:''}${lista(c.vs)}<div class="cpTot"><span>${c.vs.length} ${c.vs.length===1?'venda':'vendas'}</span><b>${R(c.total)}</b></div></div>`).join('');
    h+=`</div>`;
  }else if(r.n){
    h+=`<hr><div class="c b">ITENS VENDIDOS</div><div class="cpCols n1"><div class="cpCol">${lista(r.vs)}</div></div>`;
  }
  if(r.ent.length){const ag=mapa();r.ent.forEach(e=>ag[e.n]=(ag[e.n]||0)+e.q);h+=`<hr><div class="b">ENTRADAS NO ESTOQUE</div>`;for(const [n,q] of Object.entries(ag))h+=L(esc(n),'+'+q)}
  h+=`<hr><div class="ass">Conferido por:</div><div class="linha"></div><div class="c p">Impresso em ${esc(new Date().toLocaleDateString('pt-BR'))} às ${hora(Date.now())}</div>`;
  return h;
}
function imprimir(k){
  const el=$('#cupom');el.innerHTML=cupomHtml(k);el.className='w'+papel();
  document.body.classList.add('imprimindo');
  setTimeout(()=>{try{window.print()}catch(e){toast('Não consegui abrir a impressão neste aparelho.')}},60);
}
addEventListener('afterprint',()=>document.body.classList.remove('imprimindo'));
function verTexto(k){
  const f=fechDe(k),txt=f&&!mudouDesde(k)&&f.texto?f.texto:textoFechamento(k);
  abrir(`<h2>Texto do fechamento</h2><pre class="txt" id="ftxt"></pre>${papelSel()}<div class="fim"><button class="ghost" data-x>Fechar</button><button class="ghost" id="copiar">Copiar resumo</button><button class="btn coral" data-imprimir="${k}">${ico('impr')}Imprimir</button></div>`);
  $('#ftxt').textContent=txt;$('#copiar').onclick=()=>copiar(txt);
}
async function copiar(txt){try{await navigator.clipboard.writeText(txt);toast('Resumo copiado.')}catch(e){const s=getSelection(),r=document.createRange();r.selectNodeContents($('#ftxt'));s.removeAllRanges();s.addRange(r);toast('Texto selecionado — copie pelo menu do aparelho.')}}
async function baixar(nome,conteudo,tipo){
  try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(dl){await dl.save({filename:nome,data:conteudo});return}}catch(e){if(e&&e.code)return toast('Download cancelado.')}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([conteudo],{type:tipo}));a.download=nome;document.body.append(a);a.click();a.remove()}catch(e){toast('Não foi possível baixar aqui.')}
}
function csvDia(k){
  const q=s=>{s=String(s??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
  const linhas=[['Data','Hora','Vendedor','Itens','Desconto','Total','Pagamento','Observação'].join(';')];
  for(const v of vendasDo(k))linhas.push([k.split('-').reverse().join('/'),hora(v.t),q(v.vd||''),q((v.itens||[]).map(i=>i.q+'x '+i.n).join(', ')),dec((v.desc||0).toFixed(2)),dec(v.total.toFixed(2)),q(pagDe(v.pag)),q(v.obs)].join(';'));
  return '\ufeff'+linhas.join('\r\n');
}

/* ---------- eventos ---------- */
document.addEventListener('click',e=>{
  const b=e.target.closest('button,[data-acao]');if(!b)return;
  if(b.hasAttribute('data-x'))return fechar();
  const d=b.dataset;
  if(b.id==='meta')return formMeta();
  if(b.id==='nuvem'||d.acao==='nuvem')return formNuvem();
  if(d.fechar)return fecharDia(d.fechar);
  if(d.imprimir)return imprimir(d.imprimir);
  if(d.papel){try{localStorage.setItem(PAPEL,d.papel)}catch(err){}$$('[data-papel]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.papel===d.papel));return}
  if(d.psetor){$$('[data-psetor]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.psetor===d.psetor));return}
  if(d.setor)return trocarSetor(d.setor);
  if(d.acao==='abrirTurno')return formAbrirTurno();
  if(d.encerrar)return formEncerrar(d.encerrar);
  if(d.verturno)return verTurno(d.verturno);
  if(d.nomet!=null){const i=$('#tN');if(i){i.value=d.nomet;$('#tF').focus()}return}
  if(d.csv)return baixar('vendas-'+SE()+'-'+d.csv+'.csv',csvDia(d.csv),'text/csv');
  if(d.texto)return verTexto(d.texto);
  if(d.entrada!=null)return formEntrada(d.entrada);
  if(d.desent)return confirmar('Desfazer esta entrada de estoque?','Desfazer',()=>desfazerEntrada(d.k,d.desent));
  if(d.abrir){ui.tab='historico';ui.histDia=d.abrir;render();scrollTo({top:0});return}
  if(d.vhist){fechar();ui.tab='historico';ui.histDia=d.vhist;render();scrollTo({top:0});return}
  if(b.hasAttribute('data-voltar')){ui.histDia='';render();scrollTo({top:0});return}
  if(d.tab){if(d.tab==='historico'&&ui.tab==='historico')ui.histDia='';ui.tab=d.tab;render();scrollTo({top:0});return}
  if(d.add)return addCarrinho(d.add,b);
  if(d.cat!=null){ui.cat=d.cat;renderVender();return}
  if(d.rencat)return renomearCat(d.rencat);
  if(d.movcat!=null){const c=d.movcat,dest=Object.keys(SETORES).find(x=>x!==SE()),ps=prodsSetor().filter(p=>catDe(p)===c);
    return confirmar(`Mover os ${ps.length} ${ps.length>1?'produtos':'produto'} de “${c}” para o caixa ${setorNome(dest)}?`,'Mover',()=>{for(const p of ps)salvarProd({...p,setor:dest});if(ui.cat===c)ui.cat='';render();toast(ps.length+(ps.length>1?' produtos movidos':' produto movido')+' para '+setorNome(dest)+'.')})}
  if(d.edit)return formProd(S.prods[d.edit]);
  if(d.acao==='novoProd')return formProd();
  if(d.acao==='limparFiltroE'){ui.qe='';ui.catE='';$('#qe').value='';renderEstoque();return}
  if(d.acao==='exemplos'){[['Bolo de pote',12,5,20,'Doces'],['Brigadeiro gourmet',3.5,1.2,60,'Doces'],['Torta de limão (fatia)',9,3.5,null,'Doces'],['Café 200 ml',4,1,null,'Bebidas'],['Suco natural',7,2.5,null,'Bebidas'],['Salgado assado',6.5,2.2,4,'Salgados']].forEach(([nome,preco,custo,estoque,cat])=>salvarProd({id:newId(),nome,cat,setor:SE(),preco,custo,estoque,criado:Date.now()},{comEstoque:true}));render();toast('Exemplos criados — edite ou exclua em Estoque.');return}
  if(d.mais!=null){ui.cart[+d.mais].q++;checkout();renderCarrinho();return}
  if(d.menos!=null){const i=ui.cart[+d.menos];i.q--;if(i.q<=0)ui.cart.splice(+d.menos,1);if(!ui.cart.length){fechar();render();return}checkout();renderCarrinho();return}
  if(d.pag){ui.pag=d.pag;const desc=$('#cDesc')?.value;if(desc!=null)ui.desc=desc;const s=$('#sheet').scrollTop;checkout();$('#sheet').style.animation='none';$('#sheet').scrollTop=s;requestAnimationFrame(()=>$('#sheet').style.animation='');return}
  if(d.estorno){const v=(S.dias[d.k]?.v||{})[d.estorno];return confirmar(`Estornar a venda de ${R(v?.total)} das ${hora(v?.t)}?`,'Estornar',()=>estornar(d.k,d.estorno))}
});
document.addEventListener('error',e=>{const t=e.target;if(t&&t.tagName==='IMG')t.classList.add('falhou')},true);
$('#q').addEventListener('input',e=>{ui.q=e.target.value;renderVender()});
$('#qe').addEventListener('input',e=>{ui.qe=e.target.value;renderEstoque()});
$('#catE').addEventListener('change',e=>{ui.catE=e.target.value;renderEstoque()});
$('#avulsa').onclick=formAvulsa;
$('#novoProd').onclick=()=>formProd();
$('#finalizar').onclick=checkout;
$('#limpar').onclick=()=>confirmar('Limpar o carrinho?','Limpar',()=>{ui.cart=[];ui.desc='';render()});
$('#bkExp').onclick=()=>baixar('backup-vendas-'+dkey()+'.json',JSON.stringify({app:'minhas-vendas',v:1,prods:S.prods,dias:S.dias,cfg:S.cfg,fech:S.fech,turnos:S.turnos}),'application/json');
$('#bkImp').addEventListener('change',async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  if(f.size>20*1024*1024)return toast('Arquivo grande demais para ser um backup.');
  let o;try{o=JSON.parse(await f.text())}catch(err){return toast('Arquivo inválido.')}
  if(!o||o.app!=='minhas-vendas')return toast('Este arquivo não é um backup do app.');
  o={...limpaEstado(o),app:o.app};
  if(!carregado)return toast('Aguarde os dados carregarem.');
  confirmar(`Restaurar ${Object.keys(o.prods||{}).length} produtos e ${Object.keys(o.dias||{}).length} dias de vendas? Itens com o mesmo código serão substituídos.`,'Restaurar',()=>{
    for(const p of Object.values(o.prods||{}))if(p&&p.id&&p.nome)salvarProd({...p},{comEstoque:true});
    for(const [k,d] of Object.entries(o.dias||{}))if(/^\d{4}-\d\d-\d\d$/.test(k)&&d)for(const c of['v','e'])for(const [id,v] of Object.entries(d[c]||{}))if(v)gravarItem(k,c,id,{...v});
    for(const [k,f] of Object.entries(o.fech||{}))if(f&&f.fechadoEm)salvarFech(k,{...f});
    for(const t of Object.values(o.turnos||{}))if(t&&t.id)salvarTurno({...t});
    if(o.cfg&&o.cfg.meta)salvarCfg({meta:Number(o.cfg.meta)||null});
    render();toast('Backup restaurado.');
  });
});
let hojeK=dkey();setInterval(()=>{if(dkey()!==hojeK){hojeK=dkey();ultimoTotal=null;render()}},60000);

let evInstalar=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();evInstalar=e;$('#instalar').style.display='block'});
$('#instalar').onclick=async()=>{if(!evInstalar)return;evInstalar.prompt();await evInstalar.userChoice;evInstalar=null;$('#instalar').style.display='none'};
if(!window.claude&&'serviceWorker' in navigator){try{navigator.serviceWorker.register('sw.js').catch(()=>{})}catch(e){}}

const hot=window.claude&&window.claude.hot;
if(hot)hot.snapshot(()=>({ui:{setor:ui.setor,tab:ui.tab,cart:ui.cart,pag:ui.pag,desc:ui.desc,q:ui.q,cat:ui.cat,qe:ui.qe,catE:ui.catE,histDia:ui.histDia}}));
const start=d=>{if(d&&d.ui)Object.assign(ui,d.ui);$('#q').value=ui.q||'';$('#qe').value=ui.qe||'';render();conectar()};
if(hot&&hot.ready)hot.ready(start);else start(hot&&hot.data||{});
}
