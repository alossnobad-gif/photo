export const wetland=[
 ['fish','小鱼','鱼','动物','小型鱼类是翠鸟的主要食物，水草和芦苇能为幼鱼提供藏身处。','浅水区与水草附近','小鱼|鱼类|鱼|麦穗鱼|白条鱼|鲫鱼|青鳉|鳑鲏|fish|minnow'],
 ['reed','芦苇','Phragmites australis','植物','芦苇的地下茎沿岸蔓延，密集的茎秆为水生动物提供庇护。','河岸、湖滨与湿地','芦苇|苇草|reed'],
 ['lotus','荷花','Nelumbo nucifera','植物','荷叶浮于水面或挺出水面，为浅水区提供阴凉。','池塘与浅水湖湾','荷花|莲花|莲|荷叶|lotus'],
 ['dragonfly','蜻蜓','Anisoptera','昆虫','蜻蜓幼体在水下捕食，羽化后在岸边巡飞，常停在挺水植物上。','水边草丛与浅滩','蜻蜓|红蜻蜓|赤蜻|dragonfly']
].map(([resident,name,latin,category,description,habitat,aliases])=>({resident,name,latin:resident==='fish'?'小型淡水鱼类':latin,category,description,habitat,aliases:aliases.split('|')}))

export const habitats=[
 {name:'初生之塘',needs:[],detail:'林间静水，翠鸟的第一处栖地'},
 {name:'荷风浅湾',needs:['reed','lotus'],detail:'木栈道穿过密集的荷叶与芦苇'},
 {name:'青石溪谷',needs:['fish','dragonfly'],detail:'沿青石水道寻找飞瀑与游鱼'}
]
export const species={fish:'小鱼',reed:'芦苇',lotus:'荷花',dragonfly:'蜻蜓',egret:'白鹭',kingfisher:'普通翠鸟'}
export function recordsByKind(rows){
 const seen={}
 for(const row of rows){
 if(row.land||row.kind==='landscape'||(!row.confirmedAt&&!row.jobId))continue
 if(row.resident&&Object.hasOwn(species,row.resident))seen[row.resident]=row
 }
 return seen
}
export function available(area,seen){return area.needs.every(id=>seen[id])}

// A short deterministic cycle lets the same saved world resume after a reload.
export function ecosystem(seen,now){
 const since=k=>seen[k]?.confirmedAt??seen[k]?.jobId??now
 const age=k=>Math.max(0,(now-since(k))/1000)
 const seconds=seen.fish?age('fish'):0
 const phase=seconds%19
 const capacity=5+(seen.reed?2:0)+(seen.lotus?2:0)
 const recovery=seen.reed?6:seen.lotus?9:13
 const births=Math.floor(seconds/(seen.reed?19:38))
 const caught=phase>=8.5&&phase<8.5+recovery
 const fish=seen.fish?Math.min(capacity,4+births)-(caught?1:0)-(seen.egret&&phase>=13&&phase<17?1:0):0
 const missing=['fish','kingfisher','reed'].filter(k=>!seen[k])
 const nestAge=missing.length?0:Math.min(age('kingfisher'),age('fish'),age('reed'))
 const remaining=Math.max(0,Math.ceil(48-nestAge))
 const chick=!missing.length&&!remaining
 return {fish,capacity,phase,remaining,missing,chick,
 status:!fish?'缺少食物 · 请收录小鱼':phase>=7&&phase<8.5?'收翼俯冲':phase>=8.5&&phase<9.1?'入水衔鱼':phase>=9.1&&phase<12.28?'衔鱼返枝':phase>=12.28&&phase<13.96?'调整鱼头 · 吞咽':chick?'亲鸟育雏':phase>=5&&phase<7?'锁定猎物':'枝头巡视'}
}
