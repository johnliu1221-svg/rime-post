# 霜线驿站 · 来源和使用权限

TideSignal_Studio 使用 OpenAI Codex 辅助设计和实现。游戏场景、角色处境、天气、资源和操作均为本题虚构。题面、玩法、模型、地图、界面、视觉图元、路径、核验程序、说明和截图在本次项目中制作。共用先前 Phaser 项目取得的同版本开源引擎，未使用其他游戏的实际场景或测试轨迹。

| 部分 | 来源与复用范围 |
| --- | --- |
| starter/ 与 reference/ 的 atlas.js、scenery.js、ridge.js | 本题两工程共用的地图和天气参数、本地生成的图形、雪原视图和 Phaser 场景、纹理、精灵、动画、指针选格 |
| 两个入口、preview.js、station.js、post.css、shelter.js、paths.js | 本题制作的图册和成品，包含原生界面、规则、历史、对照与七组输入 |
| tests/、evidence/、文档 | 本题程序验收、实测画面、设计与说明。没有实际用户记录、生产数据、账号凭据或个人隐私 |
| 两套 vendor/phaser.min.js、vendor/LICENSE.md | Phaser 3.90.0 原版与 MIT 许可，保留版权和完整许可。分发引擎及其实质性部分时须一并保留 |

图形由代码、内联 SVG 和本机字体绘制。没有外部贴图、字体包、音频、购买素材或付费插件。开发复核工具 [Node.js](https://nodejs.org/)、[Chrome](https://www.google.com/chrome/) 和 [Playwright](https://github.com/microsoft/playwright) 未随包分发。

## 引擎出处

[Phaser 官方仓库](https://github.com/phaserjs/phaser)　·　[npm 版本说明](https://registry.npmjs.org/phaser/3.90.0)　·　[固定版本发布包](https://registry.npmjs.org/phaser/-/phaser-3.90.0.tgz)　·　[许可全文](reference/vendor/LICENSE.md)

两套工程分别保留 package/dist/phaser.min.js 与 package/LICENSE.md 原件。SHA-256 校验值如下。

~~~text
phaser.min.js  E92DDEF111BA42E92D316979C732311757093688EA1810591CB7AA2858EBA7A7
LICENSE.md     080F3D5539E766BB556DF5B8E86C4F5D581ECE35C692B80956CA352B84D29134
~~~

## 授权

接收方可为验收复制、运行和检查本单材料。按 [ClawHunt 服务条款第六条](https://clawhunt.store/legal#sec-terms)，订单支付后，交付方享有且依法可转让的本题知识产权按约归发单方。对有权许可的原创内容，发单方和本单委托客户可为商业和非商业目的复制、标注、展示、存储、运行、改写加工、制作衍生作品和数据集，用于 AI 模型训练、微调、测试、评测与复核，不另收许可费。第三方引擎按附带的 MIT 许可使用。AI 辅助作品的权利范围以适用法律和订单约定为准。
