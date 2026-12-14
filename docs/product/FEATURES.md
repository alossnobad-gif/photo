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

## 自然观测站（独立设计分支）

- 默认首页为自然观测站，主导航可达图鉴、风光、图库、探索记录、识别队列和识别工具。首页可直接打开最近拍摄的物种档案。
- 交互地球使用本地 Canvas 三维投影，支持拖动、方向键、缩放与重置。海岸线为 [Natural Earth 1:110m 公共领域数据](https://www.naturalearthdata.com/about/terms-of-use/)，不显示、不推断真实拍摄位置。无 WebGL 依赖、自动旋转或地图库网络请求。
- 首屏的解锁数、追加观察数与已记录类别数来自现有物种数据；空数据、加载和读取失败分别显示。图鉴及探索记录使用深色外观，修图工作区保留中性底色。没有修改识别、收藏及文件存储规则。
