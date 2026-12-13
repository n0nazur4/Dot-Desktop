# Dot Desktop 派工台

在 Codex Desktop 里派工，拿到单号即可离开原聊天。接单者在待命期间从本机队列领取任务，进度来自实际回报。

从 [Releases](https://github.com/n0nazur4/Dot-Desktop/releases/latest) 下载一个 Windows 安装包。

| 版本 | 适用场景 |
| --- | --- |
| [Standalone 0.4.2](Dot-Desktop/README.md) | 个人使用，独立安装，无需 PM |
| [PM 0.6.0](Dot-PM/README.md) | 已安装 Schlenk 0.5.1 和 PM 技能，需要同步工单与验收。安装会修改本地 PM 并备份 |

## 开始使用

1. 准备 Node.js 24、Codex Desktop 和有权访问此电脑的个人 Dot。完整解压后双击 `Install.cmd`。
2. 在 Codex 新聊天输入 `$dot 自检`，确认数据库正常。用 `$dot 开始接单` 生成一次性提示，30 分钟内把整行发给自己的 Dot。
3. 用 `$dot 进度` 确认已进入 `listening` 或 `busy`。普通待命会接收当前用户所有开放工单，默认持续一小时。
4. 试用 `$dot 快速 持续 只读核对项目安装说明，派完返回`。用 `$dot 历史 任务号` 查回执。`$dot 关闭待命` 停止接新单，已领取的任务仍可回报。

第三方工具。实际使用可能消耗套餐额度。Fast 和指定模型取决于当次委派。接单者可能中断，心跳丢失时请先核对原单。只分享安装包，请勿分享启动提示、数据库或配对信息。

## 本地验证

在仓库根目录执行 `node queue-test.cjs` 测试独立版队列。用 `./pack.ps1 -Folder Dot-Desktop -Archive Dot-Desktop-Standalone.zip` 打包独立版。PM 版使用目录 `Dot-PM` 和文件名 `Dot-Desktop-PM.zip`。
