const posts = [
{
 slug:'first-paint',date:'2026.12.20',tags:'Performance / JavaScript',
 title:['先让登录框出现','Let the login form paint first'],
 link:'https://developer.mozilla.org/en-US/docs/Web/API/PerformancePaintTiming',
 body:[
 ['机器人后台有一次用了十秒多才打开。看完网络面板，最值得注意的数字却是 1,669。那是首页 HTML 压缩后的字节数。一个这么小的文件，为什么也要等那么久？',
 'One request for the bot dashboard took over ten seconds. The number that caught my attention was 1,669. That was the size of the compressed HTML in bytes. How could such a small file take so long?'],
 ['#把等待拆开','#Separate the delays'],
 ['那次请求总共用了 10.45 秒，连接建立时已经过去 10.19 秒。压缩几百字节很难改变结果。能动手改的是连接之后的部分。浏览器读到首页，才知道还要找三份样式表、五份脚本和一张背景纹理。','The request finished in 10.45 seconds. By the time the connection was established, 10.19 seconds had already passed. Trimming a few hundred bytes would barely move that number. But the browser still had to discover three stylesheets, five scripts and a background texture. That part was under our control.'],
 ['#先交付可以输入的部分','#Deliver the input first'],
 ['第一版把样式和脚本合进了 HTML。请求少了，但网速慢的时候，排在样式后面的输入框还是迟迟不出现。于是我把登录页的布局、字体和表单移到文档前面，把管理界面留在后面。现在最前面的两千多字节就足以画出登录框。','Bundling the styles and scripts cut requests, but it left the input buried beneath the CSS. I moved the login layout, typography and form to the start of the document. The management interface follows. Just over two kilobytes of compressed data now contain enough to draw the form.'],
 ['加载期间可以输入，提交按钮要等事件处理器就绪才开放。这样即使传输中途卡住，用户也知道页面在等什么。','Typing works during the transfer. The submit button stays disabled until its handler is ready, so a stalled download has a visible state.'],
 ['#两套结果都要保留','#Keep both results'],
 ['在 250 毫秒延迟、每秒 200 KB 的模拟网络里，三次测试的首次内容绘制中位数从 940 毫秒降到 316 毫秒。线上复测却有一次等了 13 秒才看到界面，其中 11 秒在等第一个字节。下一步该测不同地区的连接和首字节时间。','With 250 ms of latency and 200 KB/s of bandwidth, median first contentful paint over three runs fell from 940 ms to 316 ms. One live run still took 13 seconds to paint, including 11 seconds waiting for the first byte. The next measurement belongs at the network edge, across regions.']
 ]},
{
 slug:'desktop-boundaries',date:'2026.12.20',tags:'Kotlin / C / Objective-C',
 title:['一套 Kotlin，两个桌面客户端','One Kotlin core, two desktop clients'],
 link:'https://github.com/bileizhen/CurrentMusicX/pull/424',
 body:[
 ['移植桌面客户端时，一个音量按钮就能把共享逻辑和平台差异分得很清楚。点击展开、滑动调节、切歌后保持音量，这些行为在两端应该完全一致。把声音送到设备的最后一步就不同了。','A volume button makes a useful boundary for a desktop port. Click to expand, drag to adjust, keep the level between tracks. Those interactions should feel identical on both systems. The final step of getting audio to the device is different.'],
 ['#共享状态，分开处理设备','#Share state, separate devices'],
 ['播放队列、音源选择和歌词解析放在共享 Kotlin 目录。macOS 通过 Objective-C 连接 AVFoundation，Windows 由原生代码处理 WASAPI 共享模式。播放页只需要知道当前进度和播放状态，设备切换的细节留给各自的实现。','The queue, provider selection and lyric parsing live in shared Kotlin. Objective-C connects to AVFoundation on macOS. Native code handles WASAPI shared mode on Windows. The playback screen needs progress and state. Device changes belong to each implementation.'],
 ['#文件还没下载完时','#While the file is growing'],
 ['B 站的一次测试里，首段数据在 2.2 秒左右到达。等到文件真正下载完，播放进度已经超过十秒。想要早点开始，播放器得先知道容器里有没有足够的元数据。','In one Bilibili test, the first buffer arrived after about 2.2 seconds. By the time the download finished, playback had advanced more than ten seconds. Starting early requires knowing whether enough container metadata has arrived.'],
 ['对 MP4，先检查文件头附近有没有完整的 moov 盒。如果它还没到，就继续下载。需要平台授权处理的内容也要等处理完成。这些判断放在共享层，两边就不会各自猜一次。','For MP4, the shared layer checks whether a complete moov box is available near the front. Otherwise the download continues. Content requiring an authorized processing step must also wait. Both clients use the same decision.'],
 ['#最后一公里是安装包','#The installer is part of the port'],
 ['在 Mac 上跑通交互之后，还要在 Windows 虚拟机里覆盖安装、模拟文件被占用，再确认回滚后用户数据还在。虚拟机能验证解码和窗口行为，实际出声仍需要带音频设备的机器。','After testing interactions on a Mac, I ran an in-place upgrade on a Windows VM, locked a file and checked that rollback preserved user data. The VM could verify decoding and window behavior. Listening still requires a machine with an audio device.']
 ]},
{
 slug:'language-time',date:'2026.12.20',tags:'Python / GitHub Actions',
 title:['Git 提交能告诉我们多少开发时间？','Can commits tell us how long we coded?'],
 link:'https://github.com/TusanWave/TusanWave/blob/main/scripts/languages.py',
 body:[
 ['整理 GitHub 主页时，桌面端明明写了 C、C# 和 Objective-C，第一版统计却几乎只剩 Kotlin。问题出在一个看起来很合理的筛选条件里。','The first chart on my GitHub profile showed almost nothing but Kotlin, even though the desktop clients used C, C# and Objective-C. The culprit was a perfectly reasonable-looking filter.'],
 ['#作者筛选漏掉了分支上的工作','#Missing work on feature branches'],
 ['按作者请求提交列表时，最近的桌面提交没有出现在结果中。改成先列出分支，再逐条核对作者，最后按提交 ID 去重，桌面端的语言才重新出现。合并提交和机器人生成的更新也要排除，否则统计图会把更新自己的工作算进去。','The author-filtered commit list omitted recent desktop work. Listing branches first, matching authors locally and deduplicating commit IDs brought the languages back. Excluding merges and bots also keeps the chart from counting its own updates.'],
 ['#给估算画一条边界','#Put a boundary on estimates'],
 ['项目没有历史编辑器计时记录。我把新增行和一半的删除行相加，再取平方根，减少大批量导入的影响。单次提交最多计四小时，多种语言按各自改动量的平方根分配。','There was no historical editor timer. I added insertions to half the deletions and took a square root to dampen large imports. Each commit is capped at four hours. Languages share that estimate in proportion to the square root of their changes.'],
 ['这张表适合回答“最近主要在写什么”。一次排查音频断流的下午，最后可能只改了一行。要知道那一行到底花了多久，还是得从编辑器或工作日志里找。','The chart helps answer “What have I been working on?” An afternoon spent tracing an audio dropout might end in a one-line fix. To recover that afternoon, look at editor records or a work log.']
 ]},
{
 slug:'bilingual-posters',date:'2026.12.11',tags:'JavaScript / Electron',
 title:['让同一份项目简报适应两种语言','One project brief, two languages'],
 link:'https://github.com/TusanWave/GitHub-Brief-Kit',
 body:[
 ['一条很短的中文发布标题，翻成英文后可能占满两行。再插入一个没有空格的仓库名，海报底部的链接就容易被挤到画面外。GitHub Brief Kit 的桌面版和自动化任务都要面对这个问题。','A short Chinese release title can take two lines in English. Add an unbroken repository name and the footer link can fall off the poster. Both the desktop and automated versions of GitHub Brief Kit have to deal with this.'],
 ['#先固定读者需要的东西','#Reserve the essentials'],
 ['在海报里先给来源和编号留位置，再给标题分配空间。长标题可以换行，正文可以缩短。仓库名和 PR 编号一旦丢失，读者就很难从群里的截图回到原讨论。','Reserve space for the source and issue number before laying out the title. Headlines can wrap and body copy can shrink. Without a repository name and pull request number, a screenshot in a group chat becomes hard to trace back to its discussion.'],
 ['#让入口共享同一份内容','#Use one content model'],
 ['桌面端、命令行和机器人都有各自的输入方式，底下处理的却是同一个 PR、Issue 或 Release。把数据整理、文案选择和绘制分开，换一种语言时就可以单独检查文字布局，不必重新走一遍发布流程。','The desktop app, CLI and bot take different inputs but describe the same pull request, issue or release. Separating data preparation, copy selection and rendering makes it possible to test a translation without repeating the entire publishing workflow.']
 ]}
]
