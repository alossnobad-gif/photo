# 功能清单

更新：2026-12-10，初始代码基线 a4c2a92，后续增量见变更台账。已实现表示仓库有实现，不表示已确认当前服务器版本或真实数据全部正确。

| ID | 模块 / 能力 | 状态 | 代码 / 检查依据 |
| --- | --- | --- | --- |
| LIB-01 | 单张/多张导入，中文名，150 MB | 已实现 | server/photo-library.js；photo-library、photo-filename 测试 |
| LIB-02 | RAW / JPG 独立导入，索尼 A7R V | 有限支持 | LibRaw 需安装，docs/photo-library.md；实际相机格式已做过开发验证 |
| LIB-03 | 搜索、类型、提交状态、上传排序 | 已实现 | PhotoLibrary.jsx、library-recognition.js、library-sort.js；相关测试 |
| LIB-04 | 双类型状态，默认未提交，切页缓存 | 已实现，需持续回归 | PhotoLibrary.jsx；library-status 测试；切页浏览器检查 |
| META-01 | EXIF 机身/镜头/光圈/快门/ISO/焦距，缩略图信息水印 | 已实现，取决于原件是否有 EXIF | local-photo.js、camera-equipment.js、photo-equipment.js、CameraWatermark.jsx；camera-equipment 测试及 scripts/check-camera-ui.mjs |
| LIB-05 | 覆盖编辑、原件下载、删除/改名 | 已实现 | server/photo-library.js；photo-library 测试 |
| EDIT-01 | 可移动裁切框，原图比例，旋转翻转 | 已实现 | PhotoCropper.jsx、PhotoLibrary.jsx；浏览器操作检查 |
| EDIT-02 | 基础参数、滤镜、强度、对比重置 | 已实现 | photo-adjustments.js、photo-presets.js；像素测试 |
| EDIT-03 | 电脑宽窗口/手机编辑、竖图预览 | 已实现，需持续回归 | CSS / 浏览器 1440 与 390 宽验证 |
| QUE-01 | 明确物种/风光提交，任务回执 | 已实现 | recognition-queue.js；queue-entry 测试 |
| QUE-06 | 物种/风光批量上传，本地与图库双来源 | 已实现，布局回归已补测 | BatchUpload.jsx、batch-upload.css；scripts/check-batch-upload-ui.mjs 覆盖电脑/手机双来源及任务类型 |
| QUE-02 | 持久化，串行，重试，自动/手动入库 | 已实现 | recognition-queue.js；recognition-queue 测试 |
| QUE-03 | 单任务/全部停止，删除/批量删除 | 已实现 | recognition-queue.js、RecognitionQueue.jsx；相关测试 |
| QUE-04 | 已完成结果跳转、过期收藏保护 | 已实现，2026-10-25 回归通过 | 跳转前读取当前收藏，导航后打开详情；已删收藏不从任务快照恢复 |
| QUE-05 | 队列缓存缩略图及错误回退 | 已实现 | queue-thumbnail.test.js 使用真实 .data 结构 |
| AI-01 | 千问平台/百炼配置及专用提示词 | 已实现 | settings.js、recognition-options.js、recognition-result.js、landscapes.js |
| AI-02 | 图片压缩、关闭支持模型的深度思考 | 已实现 | recognition-image、recognition-options 测试 |
| AI-03 | 文件名辅助，不猜日期，地标依据 | 已实现，准确性依赖模型 | recognition-filename、photo-dates、landscapes 测试 |
| COL-01 | 物种去重、替换、人工编辑 | 已实现 | store.js；store、edit-species 测试 |
| COL-02 | 稀有度 / 保护等级，离线名录匹配 | 已实现，名录需版本维护 | protection-catalogue.js、catalogue 测试；data/catalogue/README.md |
| COL-03 | 分类搜索、拍摄/入库/稀有度/保护排序 | 已实现 | collection-sort.js；collection-sort 测试 |
| COL-04 | 统计、目标、探索记录、分享海报 | 已实现 | Statistics.jsx、collection-stats.js、share-poster.js |
| SHARE-01 | 生成前筛选/排序、物种勾选、自定义封面与标题 | 已实现 | ShareDialog.jsx、share-selection.js、share-image.js；筛选/图片加载测试；scripts/check-share-ui.mjs（原图不可用场景） |
| LAN-01 | 风光识别，标题文案，日期，地点编辑 | 已实现，准确性依赖模型 | Landscapes.jsx、landscapes.js；landscapes 测试 |
| LAN-02 | 城市补省份、题材、筛选、解锁统计 | 已实现 | city-provinces.js、landscape-progress.js；对应测试 |
| LAN-03 | 删除记录，详情底部入口 | 已实现 | Landscapes.jsx、landscapes.js；浏览器检查 |
| LAN-04 | 改为物种修复 / 卡片批量删除入口 | 已撤下 | 后端兼容已有修复任务，不恢复前端入口 |
| PERF-01 | 列表缓存缩略图、JSON 压缩 | 已实现 | photo-preview.js、json-compression.js；photo-preview 测试 |
| PERF-02 | 空闲约 15 秒同步，后台暂停轮询 | 已实现 | main.jsx、PhotoLibrary.jsx、Landscapes.jsx；人工切页检查 |
| SEC-01 | 单账户密码、IP 自签 HTTPS | 已实现，证书有信任限制 | docs/private-https.md；https-proxy 测试 |
| OPS-01 | 手动发布，保留 .data，RAW 安装脚本 | 已实现 | scripts/、docs/photo-library.md |
| ADM-01 | 独立最高权限后台、管理员角色 | 未实现 / 未确认实施范围 | 当前只有个人账户；此前提出方案尚未开发 |
| OPS-02 | 自动异地备份与恢复演练 | 未实现 | 有备份建议，尚无已验证自动任务 |
| OPS-03 | 定时自动代码更新 | 用户取消 | 保持手动更新 |
| PRO-01 | 专业 RAW、图层/蒙版/镜头校正 | 未实现 | 当前基本修图，不作为既有能力宣传 |
| BIZ-01 | 多租户、付费、商业化服务 | 不在当前范围 | 当前先长期本人使用 |

| CLOUD-01 | 百度网盘 OAuth / 目录分页 / 选片导入 | 用户确认可列目录；预览/实际导入待线上核对 | baidu-drive.js、BaiduDrive.jsx；模拟接口测试及 check-baidu-ui.mjs；目录手动读取、缓存缩略图、宽窗口平铺/列表、独立大图与键盘切换、可拖拽分栏、点击缩放/自定义比例与拖动平移；非后台实时同步 |

## 长期需要保留的检查点

两种类型提交绝不能串线；同一照片状态独立；.85 边界；人工核实信息；首次发现时间；中文名；EXIF；编辑稳定引用；删除不误删；列表缩略图；隐藏目录权限；手机/电脑；切页恢复；服务器数据备份与权限。


重复物种照片对比已接入队列确认：自动识别和手动确认的重复详情持久化，旧待确认任务通过图鉴获取原有照片；新旧预览、暂不替换、明确替换，防止并发覆盖。


2026-10-18 增量：

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| UI-01 | 大屏内容铺满可用宽度 | 已实现，开发验证 | style.css；2560／1440／390 浏览器检查 |
| LAND-DATE | 风光拍摄日期范围筛选 | 已实现 | Landscapes.jsx；起止包含边界、缺失日期、城市组合与清除检查 |
| LIB-SELECT | 全选当前筛选照片，识别只提交可见选中项 | 已实现 | PhotoLibrary.jsx；部分选中、全选／取消、搜索及状态范围验证 |
| LAND-DEDUPE | 风光路径及文件内容去重 | 已实现，精确文件比较 | server/landscapes.js；并发保存、不同路径相同内容、同地不同照片测试；不进行历史数据清理或视觉相似识别 |


LAND-SORT（2026-10-18）：风光拍摄时间正反向排序已实现，控件与图鉴排序一致，默认最新拍摄并在浏览器记忆选择。缺失日期始终靠后；src/landscape-sort.js、server/landscape-sort.test.js、Landscapes.jsx。

2026-10-18 自动／手动增量：

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| REC-METHOD | 图库、单张、批量选择自动／手动，整批一次选择 | 已实现 | RecognitionMethod.jsx、BatchUpload、PhotoLibrary、main、Landscapes；双模式浏览器检查 |
| REC-JSON | 双类型 JSON 填表、中文字段、代码块、白名单校验 | 已实现 | manual-recognition.js；manual-recognition.test.js |
| QUEUE-MANUAL | 不调用模型的持久化草稿、失败转手动、明确改用自动 | 已实现 | recognition-queue.js；0 provider calls、重启、日期及晚到结果测试 |
| HELP-01 | 独立识别帮助、双类型提示词复制与降级选择 | 已实现 | RecognitionHelp.jsx；1440／390 浏览器 |

手动批量共用方式，结果逐张粘贴；不支持 JSON 数组或自动图文匹配。复制权限依浏览器设置，可手动复制展示文字。


| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| LIB-BULK-DELETE | 筛选全选批量删除、确认列表、进度、跳过活动任务、引用保护、释放空间反馈 | 已实现，开发验证 | PhotoLibrary.jsx、photo-library.js、recognition-queue.js；真实 .data API 与电脑／手机操作，保留源文件共享引用及重启删除标记 |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| COL-DELETE | 物种详情底部单条删除、二次确认、统计同步、关联照片保留 | 已实现，开发验证 | collection-delete.js、collection-delete.test.js、main.jsx；1440／390 浏览器实际 API |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| CLOUD-CANCEL | 换目录、分页、关闭取消旧预览；缓存直出、有限并发、放大预览独立通道与重试 | 已实现，开发验证 | preview-pool.js、use-cloud-preview.js、baidu-drive.js；调度／实际 HTTP 中止测试、电脑手机慢上游压力验证 |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| LIB-JPG-WORK | 新导入 4096／Q90 JPG 工作图、原件与 EXIF 保留、既有覆盖清理规则 | 已实现 | photo-working.js、photo-library.js；实际本地／云盘共用导入与识别 1600 像素测试 |
| EDIT-PREVIEW | 2048 编辑预览，保存映射 4096 工作图，切换原图不丢调整 | 已实现，电脑／手机验证 | library-images.js、PhotoCropper.jsx、OriginalPhoto.jsx；完整保存、颜色方向、元数据及缓存测试 |
| EDIT-ORIGINAL | 按需全像素 JPG 查看／100%，RAW 完整显影，可取消 | 已实现，RAW 新路径使用解码替身验证 | 原件存在时完整预览；原件清理后回退当前全尺寸；未新增 A7R V 实机 RAW 验证 |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| CLOUD-LOCATION | 自动恢复上次成功目录、根目录入口、断开连接重置 | 已实现，当前浏览器记忆 | BaiduDrive.jsx；电脑／手机重开三次、刷新、错误目录不覆盖与根目录恢复验证；不恢复选片，不自动导入 |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| CLOUD-ASYNC | 持久化异步导入、继续选片浏览、独立进度与失败重试、重启恢复 | 已实现，隔离验证 | baidu-import-queue.js、CloudImportProgress.jsx；真实 .data／图库管线、慢上游、重复与 EXIF、重启、账号变更、电脑／手机浏览器；实际百度网络待线上验收 |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| OPS-HANDOFF | 无聊天记录接手、非敏感服务器清单、配置位置与固定版本手动发布规范 | 已写入仓库文档 | docs/operations/HANDOFF.md、RELEASES.md，根 README 与 AGENTS 入口；不含凭据，不代表自动备份或已部署 |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| COL-PINYIN | 物种详情带声调读音、本地字库按需加载 | 已实现，电脑／手机验证 | SpeciesPronunciation.jsx、species-pinyin.js、species-pinyin.test.js；生僻鸟名、扩展汉字、多音词纠正；不调用 AI 或改历史数据 |

| ID | 能力 | 状态 | 依据 |
| --- | --- | --- | --- |
| LAN-PLACE-REVIEW | 风光可先入库，模型地点单独待确认；与手填地点冲突需明确选择，待确认地点不计入相册、进度和海报 | 已实现，线上待用户验收 | 识别队列、风光编辑器、地点候选组件及对应回归 |
| COL-COVER-SAFE | 明确替换封面后，仅更新照片及拍摄日期；保留物种资料、观察记录及保护核实状态 | 已实现，线上待用户验收 | 收藏存储、识别队列、替换回归 |
| COL-OBSERVATIONS | 同种新照片可追加为独立观察；详情回看照片、日期、地点和备注，不影响封面或解锁数 | 已实现，线上待用户验收 | 图鉴详情、重复物种确认及照片引用回归 |

## 初生之塘（本地原型，未发布）

侧栏或 /pond 进入。src/pond/Pond.jsx 只读匹配风光标题与物种名，池塘解锁场景。无匹配池塘或读取失败时进入独立模拟模式。模拟收录仅存浏览器，鱼群数量和时间随会话重置。背景为固定插画，五类互动生物按收录显示。未修改入库、识别及删除流程。

## 初生之塘 3D（本地迭代，取代上版体验）

侧栏或 /pond 加载 Three.js 场景。只使用五类模拟生物，不读写生产照片，不再切换图鉴数据源。拖动旋转、捏合或滚轮缩放，点选物种跟随，再点返回。时间跟随设备，按固定时段过渡昼夜。天气默认晴，主动授权后将一位小数经纬度发往 Open-Meteo，每 15 分钟刷新，不持久化。失败时显示状态并恢复默认，离开即停止。定位依赖浏览器权限和安全上下文。

## 自然图鉴 3D 导航（本地试作，未发布）

首页和 /pond 默认打开初生之塘。点击 3D 器物、场景标签或顶部导航进入图库与修图、图鉴收藏、风光足迹、探索记录、识别队列、帮助和设置。相机过渡和场景环视由 src/pond/stations.js、world.js 驱动。原模块仍提供精修、表单和列表，切换场景时不改变业务接口。3D 生物使用独立模拟数据。可下载的只读演示使用本地模拟接口，不代表在线数据。WebGL 2 不可用时保留顶部导航。

翠鸟使用程序生成的羽纹、分层飞羽、入水和衔鱼动作，鱼群受惊与水花模拟共享时序。程序化枝叶、动态倒影与光影根据性能分级，软件渲染降低细节并禁用实时阴影。

## 立体展厅与手札（模拟体验，未发布）

首页模型、标签或导航进入独立场景。图库为六面摄影展厅，拖动转向、滚轮前进、点击照片靠近。图鉴使用带正反页的 CSS 3D 书，支持拖动、点页、页码和左右键。风光沙盘与足迹星图使用三维标记，识别队列使用可模拟核对的底片卡，帮助和设置提供立体说明卡。会话内保留各展厅的当前位置。

右上角操作按钮进入原业务面板，支持返回展厅或环视场景。场景内为六条示例资料，不提交识别、不改动收藏，模拟核对状态离开展厅后清空。原操作面板仍连接原业务接口。独立演示 HTML 使用只读模拟接口。实现见 src/pond/Rooms.jsx、hall.js、rooms.css。

## 万物生境与场景内收录（本地模拟，未发布）

本次入口和交互以本节为准。万物生境从初生之塘起步，林门连接展馆，点击生物或望远镜跟随观察。收录包含本地上传、点图修图、提交模拟识别。图库和物种详情复用 LibraryEditor 及 EditSpecies 的 preview 分支，修改只在当前页面生效，刷新清空。图鉴收藏可用 WASD、屏幕方向键、拖动和滚轮浏览分馆、阅读科普、编辑和翻阅手札。风光足迹用相册进入基于像素和位置的模拟景深网格，提供原图。探索记录归入识别队列。手工确认模拟候选后按类型收录，重复记录不替换已有内容。

- 主模块见 src/pond/Atlas.jsx、hall.js、portal.js、Relief.jsx。示例使用内置六张照片与三幅生成风光，模拟数据不自动进入真实收藏。
- 更多菜单保留原管理组件、批量导入、统计、识别帮助及配置。完整源码中的这些管理组件仍使用原接口，不与本地模拟队列同步，只在独立开发环境测试。不要接入生产数据。独立 HTML 的管理接口只读模拟，未开放云导入或真实识别。
- 实时天气需联网并单独授权。软件渲染下首屏和切换可能较慢，建议使用支持 WebGL 2 的硬件加速浏览器。

## 本地原片、飞羽厅和动态风光（本地模拟，取代仅会话保存的说明）

- 收录时选择图片，支持原有的本地裁切调色。模拟识别先按文件名推荐，也可直接选普通翠鸟。没有调用生产识别服务。确认入馆按文件记录 ID 去重，不按物种名去重。同种不同作品分别展示，未确认不进入生境。
- 作品、原始文件、修图结果、科普和队列保存在当前浏览器的 IndexedDB。等到显示“已保存到本机”再刷新。清理站点存储或无痕窗口关闭会丢失数据。不是备份，也不会跨设备同步。存储不可用或写失败时有明确提醒。处理本地照片请使用可信设备。
- 翠鸟照片归入飞羽厅。进入初生之塘时最多同时出现四只新增翠鸟。点鸟或点原片入口查看、下载、回到展厅。较早记录仍可从缩略图进入。其他物种仍是模拟展品，未配套新增动物模型。
- 点击风光照片播放 6 秒模拟镜头，可暂停、继续、重播或自由浏览。景深由照片像素和位置估计，薄雾与鸟群是合成效果。并非拍摄现场的真实视频。
- 源码涉及 src/pond/archive.js、recognition.js、arrivals.js、landscape-shot.js、Atlas.jsx 和 Relief.jsx。集成版的原管理工具仍调用原接口，独立 HTML 的管理接口为只读模拟。两者的 3D 收录均为本地模拟数据。

### 万物生境 · 收录与生境地图（本地模拟）

首次进入只有常驻翠鸟。左上角地图提供模拟拍摄和上传入口，确认入馆后按浏览器本地记录恢复生态。芦苇与荷花开启荷风浅湾，小鱼与蜻蜓开启青石溪谷。三个地点共享物种和进度。无鱼时翠鸟不捕鱼，有鱼后每 19 秒模拟捕食，白鹭也会捕食，水生植物增加鱼群容量。小鱼、芦苇、翠鸟伙伴集齐 48 秒后出现一只幼鸟。上述时间为演示周期，识别按文件名和人工确认，未连接生产数据。

### 万物生境 · 界面升级（本地模拟）

- 生境首页支持跟随场景的鸟类和林门标记、观景模式、自然音效、移动端横向镜头控制。地图按地点展示场景、缺失的物种、模拟拍摄和原片。
- 统一收录、展厅、风光足迹、队列及确认对话框的视觉和小屏布局。原片弹窗显示所在生境，鸟类可前往飞羽厅，其他物种可前往万物厅。
- 代码见 src/pond/Pond.jsx、FieldMarks.jsx、valley.js、soundscape.js、AtlasMap.jsx、Atlas.jsx 及对应样式。构建和回归说明见 POND-3D.md。

### 万物生境 · 湿地生物观察（本地模拟）

- 点击望远镜「观察生物」选择普通翠鸟。跟拍时林门隐去，起飞时镜头拉远，落枝后靠近。可以手动缩放或返回全景。
- 在「生境地图」选择小鱼，依次点「送入识别队列」「确认入馆」「回到生境」。也可以同样收录白鹭。收录后可以跟拍鱼群、白鹭及翠鸟的捕食。扬声器开启后可听到随动作触发的合成水声。
- 翠鸟使用分区羽纹与可弯曲的飞羽，白鹭具有可展伸的颈部、交替踏步和蓑羽，小鱼具有鳞纹、半透明鳍与连续摆尾。水下浅滩叠加河床纹理和波光。
