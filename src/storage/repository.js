// Native IndexedDB repository. Experimental, local-only; no network or paid dependency.
export const LEGACY_KEYS=Object.freeze({enquiries:'opentravel.crm.v1',suppliers:'opentravel.suppliers.v1',proposals:'opentravel.quotes.v1',offers:'opentravel.offers.v1'});
const collections=Object.keys(LEGACY_KEYS);
const normalize=v=>String(v??'').normalize('NFKC').trim().toLowerCase();
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const done=t=>new Promise((resolve,reject)=>{t.oncomplete=()=>resolve();t.onabort=()=>reject(t.error||new Error('Transaction aborted'));t.onerror=()=>{}});
function validate(c,rows){
  if(!collections.includes(c)||!Array.isArray(rows))throw new Error('Invalid collection');
  const ids=new Set();
  for(const x of rows){
    if(!x||typeof x!=='object'||typeof x.id!=='string'||!x.id.trim()||ids.has(x.id))throw new Error('Invalid or duplicate ID in '+c);
    ids.add(x.id);
    if(c==='enquiries'&&(typeof x.customer!=='string'||!x.customer.trim()||typeof x.destination!=='string'||!x.destination.trim()||!['New','Quoted','Negotiation','Confirmed','Lost'].includes(x.stage)||!['number','string'].includes(typeof x.value)||String(x.value).trim()===''||!Number.isFinite(Number(x.value))||Number(x.value)<0))throw new Error('Invalid enquiry');
    if(c==='suppliers'&&(typeof x.name!=='string'||!x.name.trim()||typeof x.service!=='string'||!x.service.trim()))throw new Error('Invalid supplier');
    if(c==='proposals'&&(!x.fields||typeof x.fields.client!=='string'||typeof x.fields.package!=='string'))throw new Error('Invalid proposal');
    if(c==='offers'&&(typeof x.trip!=='string'||!x.trip.trim()||typeof x.supplier!=='string'||!x.supplier.trim()||!['number','string'].includes(typeof x.cost)||String(x.cost).trim()===''||!Number.isFinite(Number(x.cost))||Number(x.cost)<0))throw new Error('Invalid offer');
  }
}
function wrap(c,x){return {collection:c,id:x.id,customer:normalize(x.customer),destination:normalize(x.destination),value:x}}
export async function openRepository({name='opentravel-crm-v2'}={}){
  const opening=indexedDB.open(name,1);
  opening.onupgradeneeded=()=>{const db=opening.result;const s=db.createObjectStore('records',{keyPath:['collection','id']});s.createIndex('collection','collection');s.createIndex('customer',['collection','customer']);s.createIndex('destination',['collection','destination']);db.createObjectStore('meta')};
  const db=await new Promise((resolve,reject)=>{opening.onsuccess=()=>resolve(opening.result);opening.onerror=()=>reject(opening.error);opening.onblocked=()=>reject(new Error('Database upgrade blocked; close other tabs'))});
  db.onversionchange=()=>db.close();
  async function transact(stores,mode,work){
    const t=db.transaction(stores,mode), completion=done(t);
    // Register rejection handler immediately; await completion even after a failed request.
    completion.catch(()=>{});
    try{const value=await work(t);await completion;return value}catch(e){try{t.abort()}catch{}try{await completion}catch{}throw e}
  }
  function check(c){if(!collections.includes(c))throw new Error('Unknown collection')}
  return {
    close:()=>db.close(),
    async migrateLegacy(storage=localStorage){
      return transact(['records','meta'],'readwrite',async t=>{
        const meta=t.objectStore('meta'),s=t.objectStore('records');
        if(await req(meta.get('legacyImported')))return {migrated:false};
        const source={};
        for(const c of collections){const raw=storage.getItem(LEGACY_KEYS[c]);source[c]=raw===null?[]:JSON.parse(raw);validate(c,source[c])}
        if(await req(s.count()))throw new Error('Destination is not empty; refusing to overwrite');
        for(const c of collections)for(const x of source[c])s.add(wrap(c,x));
        meta.put({version:1,counts:Object.fromEntries(collections.map(c=>[c,source[c].length]))},'legacyImported');
        return {migrated:true,counts:Object.fromEntries(collections.map(c=>[c,source[c].length]))};
      });
    },
    async list(c){check(c);return transact(['records'],'readonly',async t=>(await req(t.objectStore('records').index('collection').getAll(c))).map(x=>x.value))},
    async count(c){check(c);return transact(['records'],'readonly',t=>req(t.objectStore('records').index('collection').count(c)))},
    async get(c,id){check(c);return transact(['records'],'readonly',async t=>(await req(t.objectStore('records').get([c,id])))?.value)},
    async put(c,x){validate(c,[x]);return transact(['records'],'readwrite',t=>req(t.objectStore('records').put(wrap(c,x))))},
    async remove(c,id){check(c);return transact(['records'],'readwrite',t=>req(t.objectStore('records').delete([c,id])))},
    async searchExact(field,value,{limit=100}={}){
      if(!['customer','destination'].includes(field)||!Number.isInteger(limit)||limit<1||limit>1000)throw new Error('Invalid search');
      return transact(['records'],'readonly',async t=>(await req(t.objectStore('records').index(field).getAll(IDBKeyRange.only(['enquiries',normalize(value)]),limit))).map(x=>x.value));
    },
    async snapshot(){return transact(['records'],'readonly',async t=>{const s=t.objectStore('records').index('collection');const pairs=await Promise.all(collections.map(async c=>[c,(await req(s.getAll(c))).map(x=>x.value)]));return {version:1,...Object.fromEntries(pairs)}})},
    async restore(snapshot){
      if(!snapshot||snapshot.version!==1)throw new Error('Unsupported backup version');
      for(const c of collections)validate(c,c==='offers'&&snapshot[c]===undefined?[]:snapshot[c]);
      return transact(['records','meta'],'readwrite',t=>{
        const s=t.objectStore('records');s.clear();
        for(const c of collections)for(const x of snapshot[c]||[])s.add(wrap(c,x));
        t.objectStore('meta').put({version:1,restored:true},'legacyImported');
      });
    }
  };
}
