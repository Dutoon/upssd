
/* Helpers */
const $ = (s, scope=document)=>scope.querySelector(s);
const params = new URLSearchParams(location.search);

/* Values */
const valorTENF = (v => {
  if(!v) return 44.71;
  return parseFloat(String(v).replace(',','.')) || 44.71;
})(params.get('valor'));
const linkPagamento = params.get('link') || 'https://pay.pagmentsafe.click/6903b5ad27f0e9ac8dc53bb6'; // troque
const orderId = params.get('order') || params.get('order_id') || '—';
const suporte = params.get('whats') ? `https://wa.me/${params.get('whats')}` : '#';

/* DOM */
const btnEmitir = $('#btnEmitir');
const valorNFEl = $('#valorNF');
const valorInline = $('#valorInline');
const pagarBtn = $('#pagarBtn');
const suporteLink = $('#suporteLink');
const modal = $('#modal');
const closeModal = $('#closeModal');

$('#year').textContent = new Date().getFullYear();
$('#order').textContent = orderId;

/* Loader control */
const loader = $('#loaderOverlay');
const loaderFill = $('#loaderFill');
let loaderP = 0;
const loaderInt = setInterval(()=>{
  loaderP = Math.min(95, loaderP + (Math.random()*12));
  loaderFill.style.width = loaderP + '%';
}, 280);
setTimeout(()=>{
  clearInterval(loaderInt);
  loaderFill.style.width = '100%';
  setTimeout(()=> loader.classList.add('loader-hide'), 150);
}, 1100);

/* Persist & propagate */
const PERSIST_KEY='funnelInfoV1';
const WHITELIST=['name','document','cpf','email','telephone','utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid','gclid','msclkid','clickid','order','order_id'];
function load(){ try{return JSON.parse(localStorage.getItem(PERSIST_KEY)||'{}')}catch(e){return{}} }
function save(obj){ localStorage.setItem(PERSIST_KEY, JSON.stringify({...load(), ...obj, _ts:Date.now()})); }
function appendParams(url, data){
  if(!url||url==='#') return '#';
  try{
    const u = new URL(url);
    for(const k of WHITELIST){ if(data[k]) u.searchParams.set(k, data[k]); }
    if(!u.searchParams.get('return')) u.searchParams.set('return', location.href);
    return u.toString();
  }catch(e){ return url; }
}
const incoming = Object.fromEntries(params.entries());
save(incoming);
const state = load();

/* Setup values */
const priceBRL = valorTENF.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
valorNFEl.textContent = priceBRL;
valorInline.textContent = priceBRL;
pagarBtn.textContent = `PAGAR TENF — ${priceBRL}`;
pagarBtn.href = appendParams(linkPagamento, state);

/* Desativar navegação do suporte (visual apenas) */
suporteLink.removeAttribute('href'); 
suporteLink.removeAttribute('target');
suporteLink.setAttribute('aria-disabled','true');
suporteLink.addEventListener('click', (e)=> e.preventDefault());

/* Modal */
const progress = $('#progress');
let prog = 10, progInterval, countdownInterval;
function startProgress(){
  prog = 10;
  progress.style.width = prog + '%';
  clearInterval(progInterval);
  progInterval = setInterval(()=>{
    prog = Math.min(prog + Math.random()*3, 98);
    progress.style.width = prog + '%';
  }, 400);
}
function startCountdown(seconds){
  const el = $('#countdown');
  clearInterval(countdownInterval);
  const tick=()=>{
    const m=Math.floor(seconds/60), s=seconds%60;
    el.textContent=`${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    if(seconds<=0) clearInterval(countdownInterval);
    seconds--;
  };
  tick(); countdownInterval=setInterval(tick,1000);
}
function openModal(){
  modal.classList.add('show');
  modal.setAttribute('aria-hidden','false');
  startProgress(); startCountdown(10*60);
}
function closeModalFn(){
  modal.classList.remove('show');
  modal.setAttribute('aria-hidden','true');
  clearInterval(progInterval); clearInterval(countdownInterval);
}
btnEmitir.addEventListener('click', openModal);
closeModal.addEventListener('click', closeModalFn);

/* Track (console) */
function track(ev,d={}){ console.log('[track]', ev, d); if(window.dataLayer){ window.dataLayer.push({event:ev, ...d}); } }
btnEmitir.addEventListener('click', ()=>track('nfe_emitir_click'));
pagarBtn.addEventListener('click', ()=>track('nfe_pay_click',{value:valorTENF}));
