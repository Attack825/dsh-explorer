# dsh-explorer：单文件下载

日期：2026-11-28
状态：已批准（方案 A）
规模：小改动

## 意图

在手机端打开 DSH 内置文件预览后，不再依赖右键菜单，直接点一个可见的「下载」按钮，把原文件下载到手机。

## 已确认的事实

- DSH 已提供 `ctx.fileActions`（`dsh-client-ui-file-actions`），Web 端会触发浏览器下载，Desktop 端走原生下载。
- 预览页提供 `sidebar.right.tab.document.actions`（标题栏按钮）和 `sidebar.right.tab.document.unpreviewable`（无法预览时的空状态按钮）两个扩展位，owner props 都带 `absolutePath`。
- 读取文件用 `ctx.remote.workspaceFiles.readBytes(sessionId, absolutePath, {}, signal)`，受内置单文件读取上限约束（当前约 32 MiB），不支持 Range/断点续传。
- 不引入第三方插件，不新增 Host 下载路由，不做文件夹 ZIP。

## 方案

### A. 预览标题栏 + 无法预览空状态（已选）

- 任何文件打开预览后，标题栏出现紧凑的「下载」按钮：图标 + 文字，24px 高。
- 压缩包、二进制、超大文件等无法预览时，空状态出现更醒目的「下载原文件」按钮。
- 点击后通过 `ctx.fileActions.save(source, 'download')` 触发下载；`source.read` 用 `workspaceFiles.readBytes` 读取原始字节。
- 下载中禁用按钮并显示忙碌状态；完成后用 `contextMenus.notify` 提示「已开始下载」；失败提示原因。
- 无 `absolutePath` 时不渲染按钮。

### B. 只加标题栏按钮

更简单，但无法打开的文件（压缩包、二进制）恰好是手机下载需求最强的场景，所以不选。

### C. 文件树每行加下载图标

需要进入 `sidebar.files.tree` 的 Factory 局部 accessory 席位；公开扩展路径不明确，且会改变内置树的每行布局。工作量大、风险高，不选。

## 实现设计

- 继续在 `dsh-explorer` 客户端模块中扩展，不新建 bundle。
- 在 `ctx.inject(['fileActions', 'remote'], ...)` 中注册两个下载 action；服务缺失时启动器仍可正常使用。
- 下载组件接收 `absolutePath`、`sessionId`、`t`，以及注入的 `save` / `readBytes` / `notify`。
- 读取回调把 `readBytes` 的失败转成明确错误；成功后用 `Blob` 交给 `fileActions.save`。
- 按钮样式只使用宿主主题 token，沿用现有下载图标的线条语言。
- 版本升到 `1.1.0`，更新 locale 的 meta description、README 和插件详情说明。

## 非目标

- 不做文件夹 ZIP 下载。
- 不做大文件流式下载、Range 或断点续传。
- 不新增 Host 路由，不下载到 DSH 服务器之外的任意路径。
- 不替换内置预览器的下载能力。

## 验证

1. JS 语法、JSON 清单校验。
2. 安装后确认 `sidebar.right.tab.document.actions` 和 `sidebar.right.tab.document.unpreviewable` 中出现下载 action。
3. 用渲染桩验证：有 `absolutePath` 时渲染按钮、点击调用下载、无路径时不渲染。
4. 真实页面检查下载小文件、中文文件名、失败提示；无浏览器控制时报告视觉验证限制。
5. 更新 README，提交并推送到 `Attack825/dsh-explorer`。
