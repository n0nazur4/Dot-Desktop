# 仅在明确授权下操作个人 Dot 网页

## 后台唤醒

submit 返回 send_background 时，使用本次 start 直接进入下列流程，已有待用码与 start.invitationId 一致是正常状态。跳过第 2 步的 Q wake。确认 destination 同 Q route，核对 start.only 与 ids 一致，使用 start.prompt 和 start.invitationId。不得再次创建启动码。浏览器操作通过 Codex 当前会话的 Chrome 扩展 DOM 完成。

此流程优先于手动 connect 和旧网页投递。用户授权后台派工后，在 Codex 内执行以下步骤，不使用桌面控制。

1. 查 Q health、Q route、Q board 本次单号。已有活动或待用码不重复启动。使用 Chrome 扩展的 browser.user.openTabs() 匹配完整 web 地址。没有匹配时可复用闲置的空白后台新标签，通过 claimTab 和 goto 进入绑定地址。不得占用有内容的标签。扩展暂时离线时在发送前重查两次，调用超时给足 120 秒。禁用桌面回退。
2. 通过 tab.playwright.domSnapshot 核对个人 Dot、消息框空白、无附件和重连提示。执行 Q wake 单号 简短任务名 [单号 简短任务名 ...]，最多十张，只给脱敏短标题。确认 only 与授权一致，页面未出现该码。用 getByRole('textbox',{name:'消息',exact:true}).fill(prompt) 填一整行。禁止系统剪贴板。
3. 复核 URL、消息框 innerText 及发送按钮，运行 Q wake-arm invitationId。只有 mayClick 为真且页面仍一致时用 getByRole('button',{name:'发送',exact:true}).click() 一次。调用异常或回显不明只核对，禁止重发。发送前确定未填入且需放弃时用 Q revoke-start invitationId 撤销本次提示。
4. 仅查看本码后的 Dot 回复和 Q health。明确拒绝则核对 invitationId 后 Q decline-start invitationId delegation（其他原因按实际分类）。仅显示回显时报告待确认。没有领取记录不得报执行，交接后立即返回。

派工、配对和启动提示均禁止桌面控制。不得操作原生窗口、抢焦点、切换前台标签、模拟键鼠或使用系统剪贴板。日常派工只入本机队列。明确授权代发后，仅可使用已核实的后台通道。网页代发限已有绑定且无需激活的后台标签页，通过浏览器扩展的 DOM 接口完成。无法保证后台操作时立即停止，保留原单，说明未发送或送达未确认，不自动重试。

本机接单只需在 ChatGPT 个人 Dot 中使用一次 connect 的启动提示。无需网页配对。用户明确授权代发时，仅在已验证的 web 绑定中，用 Q route 核对完整地址。检查现有消息是否已包含相同启动码、检查输入框为空且无附件。只发送一次 connect 返回的原始 prompt。不要发送任务正文，不要额外创建工单。仅本机 health 的实际心跳能说明接单者已启动。发送不明不重发，启动码过期后由用户决定是否重新开启。下文旧流程仅限用户明确指定网页派工或网页配对时使用。

仅发送用户授权交给个人 Dot 的具体任务。使用已登录 Chrome 和受支持的浏览器工具。只在本机保存完整个人地址、配对信息和投递凭据，勿分享给其他会话。不要调用未授权的私有接口、绕过登录或模拟桌面端内部操作。

## 单一输入框

1. 先用 `Q route` 检查绑定，用 `Q board <ID>` 检查原单。已有投递记录时跳到下节。草稿只用 `Q prompt <ID>`。用户请求派工且 web 有绑定时，在操作浏览器前调用 `Q prepare <ID> web 60`。仅当 ready 为 true 才可操作网页，否则按 blockedBy 在本机继续等待，重跑 prepare。不要抢其他对话的标签页或重复建单。
2. 仅使用 Chrome 已有的后台标签页，以唯一标签 ID 和完整绑定地址核实个人 Dot。仅从 DOM 核对本单记录、输入框与附件，不输出无关聊天。发现草稿、附件或匹配不唯一时停止。不得新开窗口、切换标签或覆盖草稿。
3. 只有当前单号在用户消息区不存在且没有其他草稿时才填完整 prompt。确认正文和单号无误、无多余附件。占用有效期六分钟，必要时在填写前用 `Q renew <ID> <nonce>` 续期。点击前运行 `Q arm <ID> <nonce>`，只有当 mayClick 为 true 时才立即复核地址、输入框并点一次发送。登记后不得重复点击。同一窗口只允许一个投递者，已开始执行的单可并行。
4. 核对该单号所在的用户消息及紧随的 Dot 回复。输入框清空和本地消息回显不足以证明送达。看到“尚未确认送达”“请重试发送”、发送失败或类似状态时运行 `Q uncertain <ID> unconfirmed <nonce>`。调用超时、页面不可用、其他草稿分别用 timeout、unavailable、draft。若无法确认，使用 review。不要把其他单的回复算给本单。只有确认发送成功、原单有明确的 Dot 回复或本机已领取时才使用 `Q sent <ID>`。领取本身会更新投递状态。若 Dot 明确拒绝且尚未领取，用 `Q declined <ID> '实际原因'`。默认到此返回单号及当前状态，原会话无需等领取或完工。
5. chat 仅在无 web 且已有验证过的独立 ChatGPT 会话时使用。核对 read_thread 后，`Q prepare <ID> chat`，显式授权下用 send_message_to_thread 传 threadId 和完整 prompt，不传 hostId、model、thinking。个人 Dot 的网页地址不能当作 ChatGPT threadId。

## 恢复原单

- 先查 `Q status <ID>` 和原投递对话。原对话仍在投递、已送达、已领取、已中止或其他人正在重试时禁止补发。通过只读观察确定原消息状态，保持原单号、正文及授权不变。网页明确未送达并有原消息的重试按钮时优先使用原按钮。结果不明时不猜测。
- 锁过期且同一投递会话可以确认还没登记点击时，用 `Q resume <ID> --not-clicked`。旧版 pending 或登记过点击的单需明确授权并确认未送达，才可 `Q retry <ID> --confirmed-unsent 60`。该操作只保留一次补发机会，遵循前述核对和 arm 流程。投递前重新检查任务仍未被领取。原消息不存在时仅在证实原对话未点击或未送达后用完整 prompt 投递一次。
- Dot 明确拒绝的任务记为 declined。Dot 主对话直接回答的内容要标明来源。不要代替 Dot 执行 claim、report 或更换模型。请求快速与持续模式不代表已启用。

## 配对与待命

- `Q pair` 复用已有配对。用户已发过且有 ack 时不重发。只有明确要求更换时才执行 `Q pair renew`。尚无回执时把配对提示交给用户在个人 Dot 发送一次。
- 有 ack 且无目标时，只可在用户已打开的个人 Dot 后台标签页中只读核对完整 pin 和随后 dot 回复的完整 ack，唯一匹配时执行 `Q bind-web <ack> <pin> '<当前个人 Dot 的完整 HTTPS 地址>'`。不可见时保留原单和配对。
- 仅当用户要求限时待命时才使用 `Q online [秒]` 生成启动提示，默认 900 秒，最多 3600 秒。等待者每两秒更新一次，十秒无更新为 stale。忙碌、过期或离线时不能当作在线。明确要求重新开放未曾网页投递的队列单时使用 `Q offer <ID>`。
