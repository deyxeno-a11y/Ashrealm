/* AshRealm: restore the original nickname cloud account, preserving old season payloads. */
const ACCOUNT_RPC='https://nizbpetjrupbiguovhnn.supabase.co/rest/v1/rpc/';
const ACCOUNT_KEY='sb_publishable_IZyQwP0YNjK74C90I0kx2A_rsrmaORI';
const ACCOUNT_NS='eclipseStoryV1',ACCOUNT_CACHE='ashrealm.eclipse.account.';
const accountGate=document.getElementById('accountGate'),accountCard=document.getElementById('accountCard');
let account=null,accountVersion=null,activeHeroId=null,accountBase='',accountDirty=false,accountSaving=false,accountBusy=false,accountSaveTimer=0,accountBlocked=false,accountNotice='';
const validAccountName=n=>typeof n==='string'&&/^[\p{L}\p{N}_-]{2,18}$/u.test(n);
const validHeroName=n=>typeof n==='string'&&/^[\p{L}\p{N}_-]{2,16}$/u.test(n);
const cloneAccount=x=>JSON.parse(JSON.stringify(x));
function accountRead(key,fallback=null){try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}}
function accountWrite(key,x){try{localStorage.setItem(key,JSON.stringify(x));return true}catch{return false}}
function accountCacheKey(name){return ACCOUNT_CACHE+name.toLowerCase()}
function localStoryHeroes(){
 const found=[];try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(!k.startsWith('wald.v1.'))continue;const name=k.slice(8),state=accountRead(k);if(validHeroName(name)&&state&&typeof state==='object'&&!Array.isArray(state))found.push({name,town:state})}}catch{}
 const current=accountRead('ashrealm.classes.v1')?.heroName;
 if(validHeroName(current)&&!found.some(x=>x.name===current))found.push({name:current,town:{}});
 return found;
}
function normalizedStory(payload){
 const value=payload?.[ACCOUNT_NS];
 if(value&&Array.isArray(value.characters))return value;
 return {characters:[]};
}
function storyHeroes(){return normalizedStory(account).characters}
function currentStoryHero(){return account&&storyHeroes().find(x=>x.id===activeHeroId)}
function cacheAccount(){if(!account)return false;return accountWrite(accountCacheKey(account.name),{progress:account,base:accountBase,version:accountVersion,dirty:accountDirty})}
async function accountRPC(fn,args){const r=await fetch(ACCOUNT_RPC+fn,{method:'POST',headers:{apikey:ACCOUNT_KEY,'Content-Type':'application/json'},body:JSON.stringify(args)});if(!r.ok)throw Error('HTTP '+r.status);return r.json()}
function accountRowValid(row,name){return !!row&&row.progress&&Array.isArray(row.progress.chars)&&validAccountName(row.progress.name)&&row.progress.name.toLowerCase()===name.toLowerCase()&&Number.isInteger(row.version)}
function accountMarkDirty(){accountDirty=true;cacheAccount();clearTimeout(accountSaveTimer);accountSaveTimer=setTimeout(flushAccount,600)}
async function flushAccount(){
 if(!account||!accountDirty||accountSaving||accountBlocked||accountVersion===null)return;
 accountSaving=true;const current=account,nick=current.name.toLowerCase(),pending=cloneAccount(current),raw=JSON.stringify(pending[ACCOUNT_NS]),base=accountBase;
 try{
  let v=await accountRPC('ash_test_write',{nick,payload:pending,expected:accountVersion});
  if(v===null){
   const row=await accountRPC('ash_test_read',{nick});
   if(!accountRowValid(row,nick))throw Error('Сохранение не найдено');
   if(JSON.stringify(normalizedStory(row.progress))!==base){
    accountBlocked=true;accountNotice='Конфликт облачных сохранений. Локальная копия сохранена. Войди заново для выбора версии.';return;
   }
   const merged={...row.progress,[ACCOUNT_NS]:pending[ACCOUNT_NS]};
   v=await accountRPC('ash_test_write',{nick,payload:merged,expected:row.version});
   if(v===null)throw Error('Повторный конфликт сохранений');
   if(account===current){for(const [k,val] of Object.entries(row.progress))if(k!==ACCOUNT_NS)account[k]=val}
  }
  if(account!==current)return;
  accountVersion=v;accountBase=raw;accountDirty=JSON.stringify(account[ACCOUNT_NS])!==raw;accountNotice='';
 }catch(e){if(account===current){accountNotice='Облако временно недоступно. Прогресс сохранён на устройстве.'}}
 finally{accountSaving=false;if(account===current){cacheAccount();if(accountDirty&&!accountBlocked){clearTimeout(accountSaveTimer);accountSaveTimer=setTimeout(flushAccount,5000)}if(!accountGate.hidden&&accountCard.querySelector('.accountNotice'))accountCard.querySelector('.accountNotice').textContent=accountNotice}}
}
function showAccountCard(html){
 if(typeof info!=='undefined'&&info.open)info.close();
 for(const el of document.querySelectorAll('dialog[open]'))el.close();
 accountGate.hidden=false;world.inert=true;document.body.classList.add('account-open');accountCard.innerHTML=html;accountGate.scrollTop=0;
}
function hideAccountCard(){accountGate.hidden=true;world.inert=false;document.body.classList.remove('account-open')}
function accountError(message){const el=accountCard.querySelector('.accountError');if(el)el.textContent=message}
function accountButton(text,fn,cls=''){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=text;b.onclick=fn;return b}
function openAccountLogin(){
 showAccountCard('<div class="accountCrest">ASHREALM</div><h1>Вход в мир</h1><form id="accountLoginForm"><label for="accountNick">Имя аккаунта</label><input id="accountNick" maxlength="18" autocomplete="username" autocapitalize="none" spellcheck="false" required placeholder="Ник аккаунта"><div class="accountError" role="alert"></div><button class="accountPrimary" type="submit">Войти</button><button type="button" id="registerAccount">Регистрация нового аккаунта</button></form><small>Тестовый облачный вход по нику, без пароля. Не используй личные данные.</small>');
 const input=accountCard.querySelector('#accountNick'),form=accountCard.querySelector('#accountLoginForm');
 try{input.value=localStorage.getItem('ashrealm.eclipse.lastAccount')||''}catch{}
 form.onsubmit=e=>{e.preventDefault();openCloudAccount(input.value.trim(),false)};
 accountCard.querySelector('#registerAccount').onclick=()=>openCloudAccount(input.value.trim(),true);
 if(localStoryHeroes().length){const local=accountButton('Продолжить локальным персонажем',showLocalRoster,'accountSecondary');accountCard.append(local)}
}
async function openCloudAccount(name,register){
 if(accountBusy)return;if(!validAccountName(name)){accountError('Введи от 2 до 18 букв или цифр. Допустимы _ и -.');return}
 accountBusy=true;const buttons=[...accountCard.querySelectorAll('button')];buttons.forEach(b=>b.disabled=true);accountError('Подключение…');
 try{
  const nick=name.toLowerCase();let row=await accountRPC('ash_test_read',{nick});
  if(!row){
   if(!register){accountError('Аккаунт не найден. Нажми Регистрация.');return}
   const progress={name,chars:[],welcomeMail:{claimed:false,created:Date.now()},sharedProgress:{bonusPackGiftV1:true,bonusPetPackGiftV1:true},[ACCOUNT_NS]:{characters:[]}};
   const v=await accountRPC('ash_test_write',{nick,payload:progress,expected:0});if(v===null)throw Error('Аккаунт уже существует');row={progress,version:v};
  }else if(register){accountError('Аккаунт уже существует. Нажми Войти.');return}
  if(!accountRowValid(row,name))throw Error('Некорректное сохранение');
  const base=JSON.stringify(normalizedStory(row.progress)),cached=accountRead(accountCacheKey(name));let state=normalizedStory(row.progress),dirty=false;
  if(cached?.dirty&&cached.progress&&cached.base!==undefined){
   const local=normalizedStory(cached.progress);
   if(cached.base===base){state=local;dirty=JSON.stringify(state)!==base}
   else if(JSON.stringify(local)!==base){
    accountWrite(accountCacheKey(name)+'.conflict.'+Date.now(),cached);
    if(confirm('Облачное сохранение изменилось на другом устройстве. Использовать локальную версию нового сюжета? Обе копии останутся в резерве на этом устройстве.')){accountWrite(accountCacheKey(name)+'.cloud-backup.'+Date.now(),row);state=local;dirty=true}
   }
  }
  account={...row.progress,[ACCOUNT_NS]:state};accountVersion=row.version;accountBase=base;accountDirty=dirty;accountBlocked=false;activeHeroId=null;accountNotice='';cacheAccount();
  try{localStorage.setItem('ashrealm.eclipse.lastAccount',account.name)}catch{}
  showAccountRoster();if(dirty)accountMarkDirty();
 }catch(e){
  accountError('Не удалось подключиться к облаку: '+e.message);
  const cached=accountRead(accountCacheKey(name));
  if(!register&&cached?.progress&&validAccountName(cached.progress.name)&&cached.progress.name.toLowerCase()===name.toLowerCase()){
   accountCard.append(accountButton('Открыть сохранение офлайн',()=>{account=cached.progress;account[ACCOUNT_NS]=normalizedStory(account);accountVersion=cached.version;accountBase=cached.base;accountDirty=!!cached.dirty;accountBlocked=false;accountNotice='Офлайн · изменения будут сохранены при восстановлении связи.';activeHeroId=null;showAccountRoster();if(accountDirty)flushAccount()},'accountSecondary'))
  }
 }finally{accountBusy=false;buttons.forEach(b=>b.disabled=false)}
}
function accountHeroLevel(h){return 1+Math.floor(Math.max(0,Number(h.town?.xp)||0)/120)}
function showAccountRoster(){
 if(!account){openAccountLogin();return}
 showAccountCard('<div class="accountCrest">ASHREALM</div><h1 id="accountHeading"></h1><p class="accountNotice" role="status"></p><div id="accountCharacters"></div><div id="accountOptions"></div><div id="legacyHeroes"></div>');
 accountCard.querySelector('#accountHeading').textContent=account.name+' · Персонажи ('+storyHeroes().length+'/4)';
 accountCard.querySelector('.accountNotice').textContent=accountNotice||'Прогресс сохраняется автоматически.';
 const list=accountCard.querySelector('#accountCharacters'),opts=accountCard.querySelector('#accountOptions'),legacy=accountCard.querySelector('#legacyHeroes');
 for(const h of storyHeroes()){if(!validHeroName(h.name))continue;list.append(accountButton(h.name+' · Пробуждённый · Ур. '+accountHeroLevel(h),()=>enterAccountHero(h.id),'accountHero'))}
 if(storyHeroes().length<4)opts.append(accountButton('Создать персонажа',beginAccountHero,'accountPrimary'));
 opts.append(accountButton('Выйти из аккаунта',logoutAccount,'accountSecondary'));
 const linked=accountRead('ashrealm.eclipse.linkedLegacy',{});
 for(const h of localStoryHeroes()){if(storyHeroes().some(x=>x.name.toLowerCase()===h.name.toLowerCase())||linked[h.name]||storyHeroes().length>=4)continue;
  const b=accountButton('Перенести '+h.name+' · Ур. '+accountHeroLevel(h),()=>{if(!confirm('Привязать сохранение '+h.name+' с этого устройства к аккаунту '+account.name+'? Оригинал останется на устройстве.'))return;if(!addAccountHero(h.name,h.town))return;linked[h.name]=account.name.toLowerCase();accountWrite('ashrealm.eclipse.linkedLegacy',linked);showAccountRoster()},'accountHero');legacy.append(b)}
 if(legacy.children.length){const heading=document.createElement('h2');heading.textContent='Персонажи с этого устройства';legacy.prepend(heading)}
 const previous=account.chars.filter(x=>x&&validAccountName(x.name));
 if(previous.length){const heading=document.createElement('h2');heading.textContent='Персонажи первой версии сохранены';legacy.append(heading);for(const h of previous){const row=document.createElement('p');row.textContent=h.name+' · Ур. '+(Number(h.l)||1)+' (первый сезон)';legacy.append(row)}const note=document.createElement('small');note.textContent='Старые предметы и уровни относятся к прежней версии. Они не удалены; новый сюжет хранится отдельно.';legacy.append(note)}
}
function addAccountHero(name,state={}){
 if(!account||!validHeroName(name)||storyHeroes().length>=4||storyHeroes().some(x=>x.name.toLowerCase()===name.toLowerCase()))return null;
 const id=crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
 const h={id,name,mage:true,town:cloneAccount(state)};storyHeroes().push(h);accountMarkDirty();return h;
}
function beginAccountHero(){if(!account||storyHeroes().length>=4)return;activeHeroId=null;heroName='';town=null;draft='';hideAccountCard();opening()}
function enterAccountHero(id){const h=storyHeroes().find(x=>x.id===id);if(!h)return;activeHeroId=h.id;heroName=draft=h.name;setClass(true);town=null;hideAccountCard();home()}
function createAccountHero(name){if(!account)return false;const h=addAccountHero(name);if(!h)return false;activeHeroId=h.id;return true}
function loadAccountTown(){const h=currentStoryHero();if(h)return cloneAccount(h.town||{});return accountRead('wald.v1.'+heroName,{})}
function saveAccountTown(state){const h=currentStoryHero();if(h){h.town=cloneAccount(state);accountMarkDirty();return true}return accountWrite('wald.v1.'+heroName,state)}
function showLocalRoster(){showAccountCard('<div class="accountCrest">ASHREALM</div><h1>Локальные персонажи</h1><p>Сохранения на этом устройстве. Войди в аккаунт для облачного переноса.</p><div id="accountCharacters"></div>');const list=accountCard.querySelector('#accountCharacters');for(const h of localStoryHeroes())list.append(accountButton(h.name+' · Ур. '+accountHeroLevel(h),()=>{account=null;activeHeroId=null;heroName=draft=h.name;setClass(true);hideAccountCard();home()},'accountHero'));accountCard.append(accountButton('Назад',openAccountLogin,'accountSecondary'))}
function exitToRoster(){
 if(town&&heroName)keepTown();sceneTo('dark');town=null;heroName='';activeHeroId=null;miniBossActive=wolfHuntActive=wolfTrailTransition=false;
 if(account){showAccountRoster();flushAccount()}else openAccountLogin();
}
async function logoutAccount(){
 if(accountSaving){accountNotice='Подожди завершения сохранения.';showAccountRoster();return}
 if(accountDirty)await flushAccount();if(accountDirty)cacheAccount();clearTimeout(accountSaveTimer);
 account=null;accountVersion=null;accountBase='';accountDirty=false;accountBlocked=false;activeHeroId=null;openAccountLogin();
}
window.addEventListener('online',()=>flushAccount());
window.addEventListener('pagehide',()=>{if(account&&accountDirty)cacheAccount()});
