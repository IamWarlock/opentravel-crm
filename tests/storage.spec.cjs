const {test,expect}=require('@playwright/test');
const url='http://127.0.0.1:8765/index.html';
test.beforeEach(async({page})=>{await page.goto(url)});
test('legacy migration preserves all collections and is idempotent',async({page})=>{
 const result=await page.evaluate(async()=>{
  const {openRepository,LEGACY_KEYS}=await import('/src/storage/repository.js');
  const data={enquiries:[{id:'t1',customer:'Fictional family',destination:'Goa',stage:'New',value:100}],suppliers:[{id:'s1',name:'Demo supplier',service:'Goa'}],proposals:[{id:'p1',tripId:'t1',fields:{client:'Fictional family',package:'Goa'}}],offers:[{id:'o1',trip:'t1',supplier:'Demo supplier',cost:100}]};
  for(const [c,k] of Object.entries(LEGACY_KEYS))localStorage.setItem(k,JSON.stringify(data[c]));
  let db=await openRepository();const first=await db.migrateLegacy();const initial=await db.snapshot();await db.put('enquiries',{...data.enquiries[0],destination:'Kerala'});db.close();
  db=await openRepository();const second=await db.migrateLegacy();const current=await db.get('enquiries','t1');const retained=Object.entries(LEGACY_KEYS).every(([c,k])=>localStorage.getItem(k)===JSON.stringify(data[c]));db.close();return {first,second,initial,data,current,retained};
 });expect(result.first.migrated).toBe(true);expect(result.second.migrated).toBe(false);expect(result.initial).toEqual({version:1,...result.data});expect(result.current.destination).toBe('Kerala');expect(result.retained).toBe(true);
});
test('invalid migration is atomic and can be retried',async({page})=>{
 const r=await page.evaluate(async()=>{const {openRepository,LEGACY_KEYS}=await import('/src/storage/repository.js');const db=await openRepository();const e={id:'t1',customer:'Demo',destination:'Goa',stage:'New',value:0};localStorage.setItem(LEGACY_KEYS.enquiries,JSON.stringify([e,e]));let failed=false;try{await db.migrateLegacy()}catch{failed=true}const count=await db.count('enquiries');localStorage.setItem(LEGACY_KEYS.enquiries,JSON.stringify([e]));const retry=await db.migrateLegacy();db.close();return {failed,count,retry}});expect(r.failed).toBe(true);expect(r.count).toBe(0);expect(r.retry.migrated).toBe(true);
});
test('50k realistic records, indexed lookup, edit, delete and backup round trip',async({page,browserName})=>{
 test.setTimeout(120000);
 const r=await page.evaluate(async()=>{const {openRepository}=await import('/src/storage/repository.js');const db=await openRepository();const rows=Array.from({length:50000},(_,i)=>({id:'scale-'+i,customer:'Fictional family '+i,destination:i%2?'Goa':'Kerala',type:'B2C',stage:i%2?'New':'Confirmed',value:45000,adults:2,children:1,source:'Other',travel:'2027-03-01',followup:'2027-01-01',notes:'Family package with transfers and breakfast',contact:'fictional@example.invalid'}));let t=performance.now();await db.restore({version:1,enquiries:rows,suppliers:[],proposals:[],offers:[]});const bulkMs=performance.now()-t;const samples=[];let found;for(let i=0;i<5;i++){t=performance.now();found=await db.searchExact('customer','FICTIONAL FAMILY 49999');samples.push(performance.now()-t)}await db.put('enquiries',{...found[0],destination:'Kashmir'});const edited=await db.get('enquiries','scale-49999');await db.remove('enquiries','scale-0');t=performance.now();const backup=await db.snapshot();const backupMs=performance.now()-t;db.close();const recovered=await openRepository({name:'phase3b-recovery'});await recovered.restore(backup);const count=await recovered.count('enquiries');const restored=await recovered.get('enquiries','scale-49999');recovered.close();return {bulkMs,samples,backupMs,count,edited,restored,deleted:!backup.enquiries.some(x=>x.id==='scale-0'),bytes:new TextEncoder().encode(JSON.stringify(backup)).length};});
 console.log('STORAGE_50K '+JSON.stringify({browserName,...r}));expect(r.count).toBe(49999);expect(r.edited.destination).toBe('Kashmir');expect(r.restored).toEqual(r.edited);expect(r.deleted).toBe(true);
});
test('invalid restore leaves existing records unchanged',async({page})=>{
 const r=await page.evaluate(async()=>{const {openRepository}=await import('/src/storage/repository.js');const db=await openRepository();const row={id:'t1',customer:'Demo',destination:'Goa',stage:'New',value:0};await db.put('enquiries',row);let failed=false;try{await db.restore({version:1,enquiries:[row,row],suppliers:[],proposals:[],offers:[]})}catch{failed=true}const after=await db.get('enquiries','t1');db.close();return {failed,after}});expect(r.failed).toBe(true);expect(r.after.customer).toBe('Demo');
});
