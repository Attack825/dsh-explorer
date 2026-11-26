# DSH Explorer：侧栏资源管理器入口

日期：2026-11-25
状态：已批准（方案 A）

## 意图

在 DSH Web 左侧栏底部增加一个「资源管理器」入口，让手机端用户不必记快捷键或寻找引导页，也能一键打开工作区文件浏览页并预览文件。

## 关键发现

当前运行的 DSH 已自带并启用了完整的文件能力：

- 右侧栏的 `files` 页：工作区目录树、逐层加载、搜索、隐藏项开关。
- 内置预览器：代码、Markdown、图片、PDF、Office 文档等。
- 窄屏（< 768px）打开右侧栏时自动全屏。
- 左侧栏没有入口，默认要通过引导页或 `Ctrl+Alt+P` 打开。

因此本插件不重复实现文件树或预览器，只负责提供入口。

## 目标

- 在左侧栏底部（Settings 上方）显示「资源管理器」按钮，宽侧栏显示图标 + 文字，窄栏只显示图标并保留可访问名称。
- 点击后打开 DSH 内置 `files` 页；若该页已打开则聚焦/揭示，不重复创建。
- 手机端打开后由内置右侧栏自动全屏，点文件直接进入内置预览。
- 没有当前会话时按钮禁用，并说明原因。
- 英文与简体中文文案、插件图标、插件详情描述齐全。

## 非目标

- 不重写目录树、文件搜索或文件预览。
- 不做文件编辑、重命名、上传、下载、删除。
- 不修改 DSH 自带的 `ui-sidebar-files` 或 `ui-sidebar-documentpreview` 包。
- 不新增 Agent 工具，不改变模型行为。
- 不新增独立页面或主区域面板。

## 方案

### 方案 A：复用内置文件页（已选）

新增一个客户端插件 `dsh-explorer`，向 `sidebar.footer.action` 注册一个按钮。按钮通过 `ctx.sidebarRight.openTab('files')` 打开内置文件页。

- 优点：工作量小、与 DSH 视觉和交互一致、文件预览能力完整、后续 DSH 升级时自动继承改进。
- 限制：预览格式和文件页行为受当前 DSH 版本约束；按钮依赖 `sidebarRight` 服务和 `files` 类型存在。

### 方案 B：自建独立资源管理器

在中间主区域自绘目录树和预览，调用 `workspaceFiles` Remote 读取文件。

- 优点：界面完全可控。
- 不选原因：重复实现目录树、搜索、预览格式与移动端布局；维护成本高，且很难达到内置预览器的格式覆盖。

### 方案 C：左侧栏内嵌目录树

在左侧栏直接展开树，点击文件再打开预览。

- 不选原因：手机屏幕窄，树和预览争夺空间；仍要自己处理预览路由，收益低。

## 实现设计

### 形态

一个本地 bundle，包名 `dsh-explorer`，只包含 Host 空入口和浏览器端模块：

- `index.js`：`export function apply() {}`，让 bundle 可作为 Host 行挂载。
- `client.js`：动态 Client 模块，注册侧栏按钮。
- `cordis.patch.yml`：插入 `dsh-explorer` 行。
- `package.json`：声明 `dsh.bundle.patch` 与 `dsh.client`，导出 `./client`、`./locale/*.json`、`./icon`。
- `locale/en.json`、`locale/zh.json`：插件标题、描述和 UI 文案。
- `icon.svg`：原始文件夹图标。
- `README.md`：安装、使用、限制。

### 按钮行为

- 注册席位：`sidebar.footer.action`，`id: dsh-explorer`，`order: 20`。
- 当前会话：从 `useSessions` 快照中找到 `retainedBy.mainView > 0` 的会话。
- 有会话：点击调用 `ctx.sidebarRight.openTab('files')`；内置右侧栏负责展开、去重、窄屏全屏。
- 无会话：按钮 `disabled`，并在宽栏按钮下方显示「请先打开一个会话」；窄栏保留 `title` 与无障碍名称。
- 调用失败：捕获异常，记录到控制台，并在宽栏显示可朗读的错误说明；不弹出阻塞式对话框。

### 视觉

- 图标：16px（窄栏 18px）文件夹轮廓，`currentColor`。
- 宽栏：按钮高 42px，左侧图标、右侧文字，圆角 12px；hover 使用宿主脚部动作的交互背景 token；无会话或失败时在按钮下方显示 12px 说明。
- 窄栏：36×36 圆形按钮，仅图标，原因保留在 `title` 与无障碍名称中。
- 只使用 `--dsw-alias-*` 主题 token 与继承字体，不引入外部样式表或 DSH Client 包。

### 文案

- 中文标题：`资源管理器`
- 中文描述：`在左侧栏一键打开工作区文件页，点击文件即可预览。`
- 英文标题：`File explorer`
- 英文描述：`Open the workspace file page from the sidebar and preview any file in one tap.`
- 按钮标签：`资源管理器` / `File explorer`

### 可访问性

- 按钮使用原生 `<button>`，可键盘聚焦。
- 始终提供 `aria-label`；宽栏文字只是视觉补充。
- 禁用状态使用真实 `disabled`，并保留原因说明。
- 图标 `aria-hidden="true"`。

## 验证

1. 检查 JavaScript 语法、package 清单、图标尺寸与格式。
2. 安装 bundle，确认 `application: applied`。
3. 用 Inspect 确认 `sidebar.footer.action` 出现 `dsh-explorer`，且 Client 注册未报错。
4. 有会话时点击按钮，确认内置 `files` 页打开；再次点击不重复创建。
5. 无会话时确认按钮禁用。
6. 手机宽度下确认右侧栏全屏；桌面宽度下确认右侧栏正常出现。
7. 在浅色/深色主题下检查按钮可读性与对齐。
8. 运行一次 UI/UX 审查；无浏览器控制时明确报告视觉验证的限制。

## 留给实现者的决定

- 按钮 `order` 的具体值（在 Settings 上方，与其他脚部动作不冲突）。
- hover、焦点环的具体像素值，以宿主现有脚部动作为参照。
- 错误提示的具体呈现是否只保留在 `title`/无障碍文本，还是后续增加轻量 toast。
