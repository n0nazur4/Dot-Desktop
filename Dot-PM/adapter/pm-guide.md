## Dot 派工台融合版

仅当用户指定个人 Dot 时使用，保留现有计划、确认、工作包、写入范围和验收规则。Q 指本机 skills/dot/scripts/dot.cjs 的 Node 入口。

1. 先查是否有相同在途票。执行 `team modules dispatch --ids 模块号 --host dot` 或 `team ticket dispatch --host dot`，单票需标题、目标、写集和执行者。可加 `--dot-mode fast|persistent|fast-persistent`。预演不建单。
2. 已配对时新单自动加入本机队列。按 `dot.jobId` 和 `dot.phase` 报告两个单号并立即返回。离线只说明等待 `$dot 开始接单`，忙时排队。不得操作网页、另建单、代领、代报或自行轮询。持续模式只作用于 Dot。
3. 若尚未配对，按本机 $dot 提示启动接单，配对完成后只对未外发的原草稿用 `Q offer 单号`。本地记录丢失时在项目根用 `Q pm-new 票号 本次Schlenk的bin/team.mjs绝对路径` 恢复。旧版已有投递记录只能核对原回执，不能重复入队。
4. `team status --brief --json` 与 `Q board` 查进度。执行者用 report 自动同步，完成对应 PM 待验收。遇到 pm.issue 或 pm.pending 先核对原分派，再用 `Q pm-sync 单号` 补回报。停止用 `Q cancel 单号`，已领取需等执行者确认。不用通用重派、重启或中转。
