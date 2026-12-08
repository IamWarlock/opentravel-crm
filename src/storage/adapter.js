import {openRepository,LEGACY_KEYS} from './repository.js';
export async function createStorageAdapter(){
 const repo=await openRepository();
 try{await repo.migrateLegacy();let {snapshot,revision}=await repo.snapshotWithRevision();
 const byKey=Object.fromEntries(Object.entries(LEGACY_KEYS).map(([c,k])=>[k,c]));let busy=false;
 return {
  read(k){const c=byKey[k];if(!c)throw Error('Unknown collection');return snapshot[c].slice()},
  async write(k,next){if(busy)throw Error('Another save is in progress');busy=true;try{const c=byKey[k];if(!c)throw Error('Unknown collection');const old=new Map(snapshot[c].map(x=>[x.id,x])),ids=new Set(next.map(x=>x.id));if(ids.size!==next.length)throw Error('Duplicate IDs');const upserts=next.filter(x=>old.get(x.id)!==x),deletes=snapshot[c].filter(x=>!ids.has(x.id)).map(x=>x.id);revision=await repo.commitChanges(c,{upserts,deletes,expectedRevision:revision});snapshot={...snapshot,[c]:next.slice()};return true}finally{busy=false}},
  async restore(next){if(busy)throw Error('Another save is in progress');busy=true;try{revision=await repo.restore(next,{expectedRevision:revision});snapshot={...next,offers:next.offers||[]}}finally{busy=false}},
  async backup(){return repo.snapshot()},
  close(){repo.close()}
 };
 }catch(e){repo.close();throw e}
}
