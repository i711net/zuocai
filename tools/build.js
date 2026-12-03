// 用法：node tools/build.js
// 读取 recipes/ 里每道菜的文件，检查数据，生成首页用的索引 data/index.js
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.join(__dirname,'..');
const box={window:{}};vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(root,'data/subs.js'),'utf8'),box);
const SUBS=box.window.SUBS;
const SHAPES=new Set('liq cube dot strip ring tri blob egg egg2 noodle leaf roll roll2 disc tree'.split(' '));
const VESSELS=new Set(['board','wok','pot','bowl','plate','grill','steamer','cup']);
const MAINS=['猪肉','牛肉','鸡肉','海鲜','鸡蛋','豆制品','蔬菜','米面','其他'],WAYS=['炒','炖煮','煎炸','凉拌','蒸','烤','主食','甜品饮品'];
const list=[],errs=[];
for(const f of fs.readdirSync(path.join(root,'recipes')).filter(f=>f.endsWith('.js')).sort()){
  let got=null;const ctx={RECIPE:o=>{got=o}};vm.createContext(ctx);
  try{vm.runInContext(fs.readFileSync(path.join(root,'recipes',f),'utf8'),ctx)}catch(e){errs.push(f+': 语法错误 '+e.message);continue}
  const r=got,E=m=>errs.push(f+': '+m);
  if(!r){E('没有调用 RECIPE(...)');continue}
  if(r.id+'.js'!==f)E('文件名要和 id 一样');
  for(const k of ['n','k','main','way','m','lv','sv','tags','pl','ing','st','tip','fail'])if(r[k]==null)E('缺少字段 '+k);
  if(!MAINS.includes(r.main))E('main 只能是 '+MAINS.join('/'));
  if(!WAYS.includes(r.way))E('way 只能是 '+WAYS.join('/'));
  if(r.photo&&!fs.existsSync(path.join(root,r.photo)))E('照片文件不存在：'+r.photo);
  (r.ing||[]).forEach(i=>{if(i[5]&&!SUBS[i[5]])E(`材料「${i[0]}」的替代 key「${i[5]}」在 subs.js 里找不到`)});
  [...(r.pl||[]),...(r.st||[]).flatMap(s=>s.it||[])].forEach(x=>{if(!SHAPES.has(x[1]))E('未知形状 '+x[1])});
  (r.st||[]).forEach((s,i)=>{if(!VESSELS.has(s.v))E(`第${i+1}步 v 只能是 ${[...VESSELS].join('/')}`)});
  list.push(r);
}
const ids=new Set();list.forEach(r=>{if(ids.has(r.id))errs.push('重复 id '+r.id);ids.add(r.id)});
if(errs.length){console.error('有问题，索引没有生成：\n'+errs.join('\n'));process.exit(1)}
list.sort((a,b)=>a.k.localeCompare(b.k,'zh')||a.n.localeCompare(b.n,'zh'));
const idx=list.map(r=>({id:r.id,n:r.n,k:r.k,main:r.main,way:r.way,m:r.m,lv:r.lv,sv:r.sv,tags:r.tags,pl:r.pl,
  ings:r.ing.map(i=>i[0]),mains:r.ing.filter(i=>!i[3]&&!i[4]).map(i=>i[0]),subs:r.ing.filter(i=>i[5]).length,steps:r.st.length,...(r.photo?{photo:r.photo}:{})}));
fs.writeFileSync(path.join(root,'data/index.js'),'/* 自动生成，不要手改。改菜谱后运行：node tools/build.js */\nwindow.INDEX='+JSON.stringify(idx)+';\n');
console.log(`完成：${idx.length} 道菜（中餐 ${idx.filter(r=>r.k==='中餐').length}，韩餐 ${idx.filter(r=>r.k==='韩餐').length}），替代材料 ${Object.keys(SUBS).length} 种`);
