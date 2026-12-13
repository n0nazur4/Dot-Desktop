# Dot Desktop 派工台

在 Codex Desktop 里用 `$dot` 把任务交给个人 Dot，随时用 `$dot 进度` 查回执。支持 Windows、Node.js 24。

## 下载

| 安装包 | 适用场景 | 操作指南 |
| --- | --- | --- |
| [独立版 0.5.0](https://github.com/n0nazur4/Dot-Desktop/releases/download/standalone-0.5.0-pm-0.7.0/Dot-Desktop-Standalone-0.5.0.zip) | 个人使用，无需 PM | [独立版说明](Dot-Desktop/README.md) |
| [PM 版 0.7.0](https://github.com/n0nazur4/Dot-Desktop/releases/download/standalone-0.5.0-pm-0.7.0/Dot-Desktop-PM-0.7.0.zip) | 已有 Schlenk 0.5.1 与 PM 技能，安装会备份并修改本地 PM | [PM 接入说明](Dot-PM/README.md) |

[发布说明与校验文件](https://github.com/n0nazur4/Dot-Desktop/releases/latest) · [SHA256](SHA256SUMS.txt)

在 Codex Desktop 的项目聊天里输入一句话，交接后即可离开原聊天。

```text
$dot 只读核对 README 的安装步骤，同时独立检查单元测试遗漏的边界条件
```

## 安装与升级

1. 在 Windows 准备 Node.js 24、Codex Desktop 和已获本机访问权限的个人 Dot。后台发送需要 Codex 能通过 Chrome 扩展访问已登录的个人 Dot 标签页。保留该标签页，发送框留空。
2. 完整解压 ZIP，运行 `Install.cmd`。两个版本共用同一插件入口，选一个安装。升级也按此操作，保留配对和历史。若入口未刷新，重开 Codex。
3. 在 Codex 新聊天输入 `$dot 自检`。数据库应为 `ok`。若 `paired` 与 `webBound` 都为真，可直接派工。
4. 首次使用或缺少绑定时输入 `$dot 配对并绑定当前个人 Dot`。按提示将配对消息发给自己的 Dot 一次，收到配对回执后回到 Codex 说“已配对，请核对并完成网页绑定”。只在本人电脑和本人账号间配对。再次自检，确认两项均为真。

## 日常派工

| 在 Codex 输入 | 作用 |
| --- | --- |
| `$dot 快速 只读检查启动脚本` | 请求 Fast，单项委派可能被 Dot 拒绝 |
| `$dot 快速 持续 核对前端布局，并独立审查后端错误处理` | 同时请求 Fast 和持续模式 |
| `$dot 只生成草稿，不发送。检查项目说明` | 保存草稿 |
| `$dot 进度` 或 `$dot 历史 单号` | 查询领取、进度和结果 |
| `$dot 盯到完成 单号` | 让当前聊天持续查看回执 |
| `$dot 取消 单号` | 撤回未领取任务，已领取时请求停止 |
| `$dot 关闭待命` | 关闭接单窗口，已领取任务仍可回报 |

明确派工后，Codex 通过技能建单，离线时用 Chrome 扩展发送一次限定启动提示。提示包含脱敏标题、单号和本机接单命令。执行者在本机领取正文并逐单回报。无需每单手动复制，后台连接不可用时保留原单，不操控桌面。直接运行 CLI 只会产生交接数据，浏览器发送由 Codex 会话完成。

一次可提交 1 到 10 项独立工作。同一个执行者按顺序处理。自动唤醒限定本批单号，启动码有效 30 分钟，接单窗口从接收起 5 分钟，长任务可能导致下一单未领取。普通开放待命另行启动，默认 1 小时，会包含当前用户下其他开放工单。

## 怎样确认执行

- `offline` 表示排队等待，`queued_busy` 表示前一单还在处理。只有 `claimed` 或 `running` 才说明已领取，`done` 表示收到了完成回报。
- `declined` 表示 Dot 拒绝启动。自动发送后登记拒绝会暂停相应未领取单。`quiet` 表示超过两分钟未见新活动。先核对原单历史，避免重新建单或重复发送。确认取消要看 `cancelled`。
- 2026 年 12 月 14 日双任务实测中，同一执行者依次完成两单并关闭待命。Dot 自报原生 GPT-6.3 Astra Ultra，本机未独立核实模型，Fast 未确认。单项任务曾被拒绝，不要拆单凑数。
- 这是第三方工具，使用可能消耗套餐额度。没有常驻接单服务。队列默认位于 `%LOCALAPPDATA%\CodexDotQueue`，只分享原始安装包，不分享启动码、配对信息或数据库。

## 本地验证

在仓库根目录执行 `node queue-test.cjs` 测试独立版队列。用 `./pack.ps1 -Folder Dot-Desktop -Archive Dot-Desktop-Standalone.zip` 打包独立版。PM 版使用目录 `Dot-PM` 和文件名 `Dot-Desktop-PM.zip`。
