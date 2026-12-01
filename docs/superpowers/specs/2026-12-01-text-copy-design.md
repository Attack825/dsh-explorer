# dsh-explorer：文本文件复制

日期：2026-12-01
状态：已批准（方案 A）
规模：小改动

## 意图

在手机端打开 Markdown、纯文本或代码文件预览后，可以直接点「复制」把完整原文放进剪贴板，不依赖选中文本或长按菜单。

## 决策

复制**原始文件文本**，不是渲染后的纯文本：

- Markdown 标题、加粗、代码围栏、换行和缩进都原样保留。
- 复制出来仍可直接编辑或再次交给模型。
- 不额外实现 Markdown 转纯文本，也不会因为渲染器差异丢内容。

## 方案

### A. 预览标题栏加「复制」按钮（已选）

- 在 `sidebar.right.tab.document.actions` 中、现有「下载」按钮之前，加一个紧凑的「复制」按钮。
- 只对文本类文件显示；图片、PDF、Office、压缩包、音视频不显示。
- 点击后通过 `workspaceFiles.readBytes` 读取完整文件，按 UTF-8 解码，再写入剪贴板。
- 优先用 `navigator.clipboard.writeText`；HTTP/非安全上下文下回退到临时 textarea + `document.execCommand('copy')`。
- 成功/失败用 `contextMenus.notify` 提示。
- 复制中禁用按钮，避免重复触发。

### B. 只给 Markdown 加复制

更窄，但用户通常也想复制 txt、代码和配置文件；不选。

### C. 复制渲染后的纯文本

需要额外做 Markdown 转纯文本，且会丢格式；与本次选择不符，不选。

## 文本文件判定

按扩展名和常见无扩展名文件名判断，覆盖：

- 文档：`md`、`markdown`、`mdx`、`txt`、`text`、`rst`、`adoc`、`org`、`tex`、`log`
- 数据/配置：`json`、`jsonc`、`json5`、`yaml`、`yml`、`toml`、`ini`、`cfg`、`conf`、`env`、`properties`、`csv`、`tsv`、`xml`
- 代码/脚本：常见 Web、Python、Java/Kotlin、Go、Rust、C/C++、C#、Ruby、PHP、Shell、PowerShell、SQL、GraphQL、Protobuf、Terraform 等扩展名
- 无扩展名：`Dockerfile`、`Makefile`、`Gemfile`、`Rakefile`、`Procfile`、`LICENSE`、`README`、`.gitignore`、`.editorconfig` 等

判定只影响按钮是否显示；点击后按实际字节解码，解码失败会提示而不是写入乱码。

## 实现设计

- 继续在 `dsh-explorer` 的客户端模块中扩展，不新增 bundle、Host 路由或第三方依赖。
- 复用现有 `fileActions` 读取服务和 `contextMenus.notify`。
- 把现有下载组件扩展为「复制 + 下载」动作组；无法预览的空状态仍只显示下载。
- 复制和下载都使用同一套 24px 紧凑按钮样式和主题 token。
- 复制走一个独立的忙碌状态，按钮文案在复制中显示「复制中…」。
- 版本升到 `1.2.0`，更新 locale 的 meta description、README 和设计文档。

## 非目标

- 不做渲染后纯文本复制。
- 不做选中片段复制、富文本/HTML 剪贴板写入。
- 不做超过 32 MiB 的流式复制。
- 不改变下载按钮的现有行为。

## 限制

- 单文件仍受 `workspaceFiles.readBytes` 的约 32 MiB 上限约束。
- 浏览器剪贴板权限可能受 HTTP/HTTPS 和系统策略影响；回退失败时会给出提示。
- 只按文件类型显示按钮，不对未知扩展名做内容嗅探。

## 验证

1. JS 语法、JSON 清单校验。
2. 安装后确认 `sidebar.right.tab.document.actions` 中的复制 action 注册成功。
3. 渲染桩验证：md 文件显示复制、图片/PDF 不显示、复制调用读取与剪贴板、失败提示。
4. 真实页面检查复制中文 Markdown、代码文件；无浏览器控制时报告视觉与真机验证限制。
5. 更新 README，提交并推送到 `Attack825/dsh-explorer`。
