# 霜线驿站 · RIME POST

搜救机只在第五夜掠过。暖房两侧的灯塔已经点亮，最后一场雪却会同时吹断两条电路。手里还有四块木材，一块铁，三份粮，两次行动。你会把雪篱建在哪里？

[原始需求](BRIEF.md)　·　[雪线图册](starter/index.html)　·　[参考游戏](reference/index.html)　·　[试玩单](PLAY.md)　·　[评分表](ACCEPTANCE.md)

![第五夜前的双塔与交叉风口](evidence/09-covered.png)

## 直接试玩

下载整包并解压，使用 Chrome 打开 reference/index.html。游戏无需联网、账号、服务器、打包或外部资源。先选 C4 采伐，再在 D3 取粮并铺栈，去 E4 采矿。第一次入夜后应有 6 木、4 铁、3 粮和满体力。之后选择自己的路线。若要回到几步前，点「撤回」，可跨夜复盘。

| 目标 | 鼠标与触屏 | 键盘 |
| --- | --- | --- |
| 勘察 | 点地块中心，点坐标开关 | 方向键或 WASD、C |
| 采集、建栈、加固、修理、建塔 | 点金色作业按钮 | Enter |
| 雪篱或撤除 | 点对应按钮 | Q、X |
| 结算 | 入夜后确认，也可取消 | N 再 Enter，Esc 取消 |
| 历史与帮助 | 撤回、前进、重开、玩法、夜报 | Z、Y、R、H、L |
| 示例 | 路线对照、上一步、下一步、末步、退出 | V、左右方向键、Esc |

保留完整的 starter/ 或 reference/ 子目录即可独立运行相应工程。页面刷新会清空进度。桌面推荐 1366 × 768，窄屏可点击操作。对话框较长时可向下滚动。触屏演示使用浏览器模拟。

## 复核最后一晚

1. 打开「路线对照」。点左边 E3 的「查看第 5 夜前」，看预估的受护格、断栈数和亮塔数，前进一步。点退出，改试右边 F3。两次选择都使用 2 木，预计体力相同。
2. 再次进入任一对照，点击「上一步」退到第 22 步。点「接手」并确认，能自行选择一到两次操作再入夜。接手会替换本局，单纯查看与退出不会改写本局。
3. 想试不建雪篱的解法，可以从开局浏览「全线加固」。另有抢修、缺粮、错过搜救与体力归零的记录。点「夜报」核对确切的收支、保护、断电和结局。

## 分发和文件

- 给开发者 [BRIEF.md](BRIEF.md) 及 starter/。起点可按 1 至 5 查看风口，选格和查看坐标，未提供生存解法。
- 给试玩者 [PLAY.md](PLAY.md) 及 reference/。首轮独立试玩，之后再看对照。验收者使用 [ACCEPTANCE.md](ACCEPTANCE.md) 与 tests/。改动和试跑边界见 [NOTES.md](NOTES.md)，代码、画面和引擎授权见 [SOURCES.md](SOURCES.md)。
- 起点与成品共用 atlas.js 的地图和天气、scenery.js 的程序化画面、ridge.js 的 Phaser 场景与输入定位。成品 shelter.js 负责生存规则与操作历史，paths.js 保存七条操作，station.js 与 post.css 负责交互和布局。evidence/ 包含 [实测输出](evidence/run.txt) 与 21 张截图。

## 复现环境

Windows 11 x64、Chrome 159、Phaser 3.90.0。完整解压后在本文所在目录运行以下程序。

~~~sh
node tests/rules.cjs
node tests/snow.cjs
node tests/trips.cjs
node tests/browser.cjs
~~~

前三项只用 Node.js 24.22.3 内置模块。浏览器检查另需本机 Chrome 与 Playwright 1.62.1。若缺少测试工具，可在独立空目录执行 npm install --no-save --ignore-scripts playwright@1.62.1，将该目录的 node_modules 绝对路径设为当前终端的 NODE_PATH，再回到解压目录。首次安装测试工具可能需要网络，运行时页面离线。可用 node -p "require('playwright/package.json').version" 检查包版本。

各项以退出码 0 通过，断言失败返回非零。仅在显式传入 node tests/browser.cjs --capture 时覆盖同名检查截图。雪片、烟雾、提示飘字及字体呈现可有差异，核验按操作、数值、地块与事件进行。
