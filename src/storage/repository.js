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
function wrap(c,x,order=0){return {collection:c,id:x.id,order,customer:normalize(x.customer),destination:normalize(x.destination),value:x}}
const ordered=rows=>rows.sort((a,b)=>(a.order??0)-(b.order??0)||a.id.localeCompare(b.id)).map(x=>x.value);
// Insert in primary-key order to reduce random B-tree writes; retain original display order.
function insertOrdered(store,c,rows){const records=rows.map((x,i)=>wrap(c,x,i));records.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);for(const record of records)store.add(record)}
async function bump(meta){const revision=(await req(meta.get('revision'))||0)+1;meta.put(revision,'revision');return revision;}
async function assertRevision(meta,expected){const current=await req(meta.get('revision'))||0;if(expected!==undefined&&current!==expected)throw new Error('Database changed in another tab; reload before saving');}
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
        for(const c of collections){insertOrdered(s,c,source[c]);meta.put(source[c].length,'next:'+c)}
        await bump(meta);
        meta.put({version:1,counts:Object.fromEntries(collections.map(c=>[c,source[c].length]))},'legacyImported');
        return {migrated:true,counts:Object.fromEntries(collections.map(c=>[c,source[c].length]))};
      });
    },
    async list(c){check(c);return transact(['records'],'readonly',async t=>ordered(await req(t.objectStore('records').index('collection').getAll(c))))},
    async count(c){check(c);return transact(['records'],'readonly',t=>req(t.objectStore('records').index('collection').count(c)))},
    async get(c,id){check(c);return transact(['records'],'readonly',async t=>(await req(t.objectStore('records').get([c,id])))?.value)},
    async put(c,x){validate(c,[x]);return transact(['records','meta'],'readwrite',async t=>{const s=t.objectStore('records'),m=t.objectStore('meta'),old=await req(s.get([c,x.id]));let order=old?.order;if(order===undefined){order=await req(m.get('next:'+c))||0;m.put(order+1,'next:'+c)}s.put(wrap(c,x,order));await bump(m)})},
    async remove(c,id){check(c);return transact(['records','meta'],'readwrite',async t=>{t.objectStore('records').delete([c,id]);await bump(t.objectStore('meta'))})},
    async commitChanges(c,{upserts=[],deletes=[],expectedRevision}){validate(c,upserts);return transact(['records','meta'],'readwrite',async t=>{const s=t.objectStore('records'),m=t.objectStore('meta');await assertRevision(m,expectedRevision);let next=await req(m.get('next:'+c))||0;for(const id of deletes)s.delete([c,id]);for(const x of upserts){const old=await req(s.get([c,x.id]));s.put(wrap(c,x,old?.order??next++))}m.put(next,'next:'+c);return bump(m)})},
    async searchExact(field,value,{limit=100}={}){
      if(!['customer','destination'].includes(field)||!Number.isInteger(limit)||limit<1||limit>1000)throw new Error('Invalid search');
      return transact(['records'],'readonly',async t=>(await req(t.objectStore('records').index(field).getAll(IDBKeyRange.only(['enquiries',normalize(value)]),limit))).map(x=>x.value));
    },
    async snapshotWithRevision(){return transact(['records','meta'],'readonly',async t=>{const [rows,revision]=await Promise.all([req(t.objectStore('records').getAll()),req(t.objectStore('meta').get('revision'))]);const grouped=Object.fromEntries(collections.map(c=>[c,[]]));for(const row of rows){if(!Object.hasOwn(grouped,row.collection))throw new Error('Unknown stored collection');grouped[row.collection].push(row)}return {snapshot:{version:1,...Object.fromEntries(collections.map(c=>[c,ordered(grouped[c])]))},revision:revision||0}})},
    async snapshot(){return (await this.snapshotWithRevision()).snapshot},
    async restore(snapshot,{expectedRevision}={}){
      if(!snapshot||snapshot.version!==1)throw new Error('Unsupported backup version');
      for(const c of collections)validate(c,c==='offers'&&snapshot[c]===undefined?[]:snapshot[c]);
      return transact(['records','meta'],'readwrite',async t=>{
        const s=t.objectStore('records'),m=t.objectStore('meta');await assertRevision(m,expectedRevision);s.clear();
        for(const c of collections){const rows=snapshot[c]||[];insertOrdered(s,c,rows);m.put(rows.length,'next:'+c)}
        m.put({version:1,restored:true},'legacyImported');return bump(m);
      });
    }
  };
}
