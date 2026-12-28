# 重走长征路

[在线体验](https://huanggan52.github.io/longmarch/) · [十二站连播](https://huanggan52.github.io/longmarch/#demo) · [全景导览](https://huanggan52.github.io/longmarch/#tour) · [长征纪事](https://huanggan52.github.io/longmarch/#history)

封面选「互动行军」体验十二站行程，每景由玩家确认后前进。选「快速回顾」可自动讲解十二站和尾声，支持选站与暂停，不改变行军进度。全景导览、行军路线和长征纪事在「展厅」中。

v4.2 重写了十二站的对白、见闻和抉择，移除重复的背景人物。展厅与尾声可查阅各路红军的长征时间线。金沙江和泸定桥两站新增战役回顾，诗词节选仅在展厅和手记中按需展开。

v4.1 新增[湘江渡口](https://huanggan52.github.io/longmarch/#xiangjiang-3d)。在「血战湘江」第二幕可选「随队渡江 · 3D」，也可以直接看点名。右手推杆，左手攻击和跳跃。电脑用 WASD 或方向键移动，J 掩护，空格跳跃。到桥头可掩护担架或靠边停下让路。渡江不计星，独立体验不写主线存档。

v4.0 更新了封面、序章和行军全景。提灯、探路、搀扶等人物动作随全景移动，保留原有的寻迹位置、配音和玩法。

互动行军沿用原互动存档。已写的五章感悟可在行军手记中查看和导出。六盘山和吴起镇完成选择后，可在手记里展开「昌奉的心里话」。这些内容不自动播放，也不影响进度。

十二站和重要过场共配有 18 段原创合成音乐。连播与全景导览的音符按钮可单独开关配乐。旁白播放时自动压低音乐。配乐音频内置于离线版，源程序为 `tools/score.py`。

推送到 `main` 后，GitHub Actions 自动构建并公开发布 `site/`。本地预览请运行 `python3 build.py --web` 和 `python3 -m http.server 8767 --directory site`，然后打开 [预览页面](http://localhost:8767/)。

离线体验请先运行 `python3 build.py`，再打开 `release/index.html`。如需分享离线版，运行 `python3 package.py` 后发送 `重走长征路-离线体验包.zip`。

## 开发与验证

- `src/story.js` 保存十二站的史事、文学化场景、选项和前后呼应的情节。
- `src/panorama.js` 实现全景投影、拖动、体感、头显画面和准星选取。
- `src/progress.js` 负责逐站进度与旧存档兼容。独立的十二站连播由 `src/demo.js` 控制。用 `node tests/quick.cjs` 检查自动连播、选站、暂停及存档隔离。
- `src/app.js` 实现界面、存档、生命值、配乐和手记导出。
- `art/` 存放已生成的全景画与标题等资源。保留了字体的 OFL 许可。
- `python3 build.py` 使用 Python 标准库把资源与程序合并至 `release/index.html`。生成离线分享包另运行 `python3 package.py`。
- `node tests/logic.cjs` 检查每个行动在三种见闻收集数量下的数值与进度变化。
- 安装 Chrome 和 Playwright Core 后，运行 `node tests/smoke.cjs`、`node tests/flow.cjs`、`node tests/immersive.cjs`。可用 `URL` 环境变量让前两项改测 HTTP 地址。最后一项覆盖头显用的全景贴图、准星位置与菜单逻辑，不替代实体设备验证。

## 全景与寻迹

十二站共 39 幅全景。导览的 27 景按行程讲解，每站的寻迹另用一幅近景，回看和头显沿用本站寻迹视角。两处见闻依旧用原来的站号和序号保存。快速回顾从导览中选取十二幅，调整了于都与金沙江的开场。

在仓库根目录运行 `python3 tools/scenes.py g2 g3 g5 g7 g9 g10 g11 t0 t1 t2 t3 t4 t5 t6 t7 t8 t9 t10 t11` 可重绘七幅导览插画、预览及十二幅寻迹全景。脚本使用 Noto Serif CJK 字体，输出至 `art/` 和 `art/trace/`。这些脚本只重绘基础场景，请在副本中运行，以免覆盖已合成人物的发布图。运行 `node tests/trace.cjs` 可检查全景切换和二十四处光点的触控定位。

## 插画源程序

可选重绘使用 Python、Pillow、NumPy 和 OpenCV。在项目根目录执行 `python3 tools/paint.py` 绘制封面，附加单个数字参数 0、4、6 或 8 生成对应全景。用 `python3 tools/title.py` 重绘题字和按钮笔触。日常编辑文字无需重绘，如有新增书法字形，请更新字体子集。游戏不依赖外部图片服务。

## 地图和教学视频

[四渡赤水动态图](https://huanggan52.github.io/longmarch/#chishui) 的「放大地图」按钮仅在「再越娄山关」第四幕[「为什么又过这条河？」](https://huanggan52.github.io/longmarch/#loushan-4)显示。可点小地图，或点渡河说明下方的金色按钮。放大后可暂停、切换渡次、连播。实线表示中央红军行程，蓝灰虚线表示国民党军大致动向，浅线保留此前行程。每段标注渡河日期，动画还包括渡河前后的行军。地形取自 Natural Earth，水系与路线经简化，不能用于测算距离或还原逐日部署。见 `src/chishui.js` 和 `tools/chishui.py`。

`src/atlas.js` 维护代表点、示意线、转场文字、问答和交互。`src/videos.js` 记录每站的央视网节目标题、时长与公开链接，页面不自动请求外部视频。`node tests/map.cjs` 在本机 8767 端口上测试行军地图和转场，覆盖暂停、自动抵达与跳过。

`art/terrain.webp` 使用 Natural Earth 公共领域资料 [Shaded Relief](https://naturalearth.s3.amazonaws.com/10m_raster/SR_HR.zip) 与 [Rivers and Lake Centerlines](https://naturalearth.s3.amazonaws.com/10m_physical/ne_10m_rivers_lake_centerlines.zip) 裁切绘制。路线按主要地点手工连线，用于教学示意。网页提供地图与视频，头显内保留直接前往下一站的操作。

## 长征纪事与战役图解

展厅的「长征纪事」及主线共用 `src/chronicle.js`、`src/chronicle.css`。主线六章记录研读选择，独立入口仅使用内存。网址片段 `#history` 打开六章目录，`#xiangjiang`、`#trial-2` 打开湘江纪念章，`#loushan` 打开四渡赤水与娄山关。浏览器限制自动播放时点右上角开启声音。

四组图解可单独打开。点击图下的阶段，或在图上水平拖动。点「讲解」可跟随旁白逐段观看。快速回顾到达相应站点时，右上角也可打开图解，返回后点继续播放。图解不会增加必答题。
- [湘江人数对照](https://huanggan52.github.io/longmarch/#lamps) 对比中央红军长征出发时和湘江战役后的队伍人数。
- [老山界夜行](https://huanggan52.github.io/longmarch/#trail) 沿火把读栈道、露宿与回望。
- [遵义战役五天](https://huanggan52.github.io/longmarch/#pass) 可在 2 月 24 至 28 日之间切换。
- [六盘山行军](https://huanggan52.github.io/longmarch/#sky) 拖动分界线，根据陈昌奉的回忆了解他掉队、获救和继续赶路的经过。

图解数据和交互在 `src/folio.js`，语音在 `art/folio/`。运行 `node tests/folio.cjs` 可检查触控、键盘、逐段讲解、连播返回及史料问答。新插画可在项目根目录运行 `python3 tools/illustrate.py` 生成，构建时优先使用新湘江画卷、预览及两幅山景。引文与人数口径见《作品说明》。用 `node tests/chronicle.cjs` 检查主线、独立入口、横竖屏、四次渡河、旧存档与语音。可通过 URL 指定 HTTP 入口。

## 分站体验

`src/field.js` 管理挑战界面、计时、输入、成就和通用绘图，`src/trials.js` 实现各站玩法，`src/field.css` 负责自适应布局。浏览器地址末尾加 `#trials` 可直达自由试玩，加 `#trial-7` 可跳到泸定桥。自由试玩不会写入主线进度。继续使用旧存档的键名，旧记录缺少星级时从零开始。

`node tests/challenges.cjs` 验证主线挑战通关、跨站增益、存档和纪念卡。运行 `node tests/demo.cjs` 验证 8767 端口的触控模拟、试玩链接和独立存档。需要更新 0、4、6、8 的插画裁切时在项目目录运行 `python3 tools/previews.py`。

## 有声版、三维挑战及展厅

- `src/living.js` 处理有声序章、行装、人物回忆、展厅和报告。`src/voices.js` 存放合成旁白脚本，`art/sound/` 是预生成的 MP3。用 Qwen3-TTS-12Hz-0.6B-CustomVoice 预生成，构建不依赖语音服务。
- `src/depth.js` 为于都、泸定桥和夹金山提供实时三维视图，模型展示与关卡共用渲染器。Three.js r160 文件及 MIT 声明已内置。
- `#museum` 打开展厅，`#then-now` 直达泸定桥今昔对照，`#artifacts` 进入物件展示，`#class` 进入课堂提问。问答使用本地关键词检索，未接入云端模型。详见作品说明中的图片出处。
- 在项目根目录运行 `node tests/living.cjs` 和 `node tests/objects.cjs` 分别验证离线剧情及展厅交互。后者需要本机 8767 端口提供游戏页面。

## 选择反馈与移动观看

- 手机横屏时，[今昔对照](https://huanggan52.github.io/longmarch/#then-now)、行军物件和课堂讨论并排显示图文。左右拖动分界线对照场景与照片。题目和选项在宽度足够时分栏。布局跟随窗口宽高、方向和安全区自动变化。
- 在本机 8767 端口提供网页后运行 `node tests/landscape.cjs`，也可通过 `URL` 指定网页。测试用 Chrome 模拟 iPhone 16 横屏和浏览器工具栏占用的高度，覆盖触屏拖动、旋转、地图动画、选站及存档隔离。
- 「互动行军」每站逐景确认，点「看完，去寻迹」后点亮两处线索，最后做抉择或写手记。九站情境判断、赤水地图判断和两道史实题要答对才能继续，答错可以重答。湘江纪念和吴起镇家书需任选一项。判断依据位于 `src/story.js` 和 `src/chronicle.js`。
- 全景最后一景及手记终点可进入尾声。单独观看可用 [尾声](https://huanggan52.github.io/longmarch/#ending)。直接打开时点「听尾声」播放。
- 普通手机浏览器可尝试右上角全屏。iPhone 建议使用 Safari 的分享菜单添加到主屏幕，再点图标进入。桌面图标与浏览器窗口的本地存档可能相互独立。
- `node tests/learning.cjs` 验证 36 处选择反馈、史实判断、自动尾声、全屏切换及受限提示。可用 URL 环境变量指定部署页面。
