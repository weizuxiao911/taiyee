---
name: writing-daily-report
version: 0.1.0
description: Use when user wants to generate a structured daily work report from today's Git commits and manual notes. Examples: "写日报", "今天做了什么", "汇总今天的工作"
license: MIT
---

# Writing Daily Report

> 把今天的工作聚合成结构化日报，写入指定目录。

## When to Use

适用：

- 用户说"写日报"、"今天做了什么"、"汇总今天的工作"
- 用户刚完成一天的工作，需要快速产出日报
- 团队要求每天提交日报，但工作内容零散

**不适用**：

- 周报/月报（用 `writing-weekly-report` skill）
- 不在 Git 仓库的项目（无法自动汇总 commits）
- 需要深度复盘/反思的工作记录（用 reflection 类工具）

## Input

### 必需

- `repo_path`: Git 仓库路径。默认: `process.cwd()`
- `output_dir`: 日报写入目录。默认: `.日报/{YYYY-MM}/`

### 可选

- `note_path`: 用户手动补充的要点文件路径（粘贴今天的关键事件）。默认: `<output_dir>/today-notes.md`
- `template_path`: 自定义日报模板路径。默认: 使用内置模板
- `git_author`: 只汇总指定作者的 commits。默认: 当前 git config user.email

### 前置条件

- 工作目录是 Git 仓库（`git status` 不报错）
- 用户已有今天的 commits 或手动 notes
- `output_dir` 可写

## Workflow

### Step 1: 获取今天的 commits

**输入**: `repo_path`、`git_author`
**操作**:

```bash
git -C <repo_path> log --author=<author> --since="midnight" --pretty=format:"%h %s"
```

**输出**: commits 列表（含 hash + 提交说明）
**判定**: 命令返回 0 且至少有一条 commit（或允许空 list）

### Step 2: 分类 commits

**输入**: Step 1 的 commits 列表
**操作**: 按 Conventional Commits 前缀分类：
- `feat:` / `fix:` / `refactor:` → 本周完成（实际是"今日完成"）
- `WIP:` / `wip:` → 进行中
- `chore:` / `docs:` / `test:` → 维护工作（合并到完成）
- 无前缀 → 根据提交说明人工判断（默认归到"完成"）

**输出**: 三段分类后的 commit 列表
**判定**: 每条 commit 都被分到至少一个段

### Step 3: 合并手动 notes

**输入**: `note_path`（如果存在）
**操作**: 读取 notes 文件，按行追加到对应段落（用户在 notes 里写 `[完成]`、`[进行中]`、`[阻塞]` 前缀决定归类）

**输出**: 合并后的日报草稿
**判定**: 所有 note 行都被处理

### Step 4: 渲染 markdown

**输入**: Step 3 的草稿
**操作**: 按模板填充：

```markdown
# 日报 · YYYY-MM-DD

## 今日完成
- <commit hash> <说明>
- <人工补充>

## 进行中
- <WIP commit 或人工补充>

## 阻塞 / 待协调
- <人工补充，未填则省略>

## 明日计划
- <人工补充，未填则省略>
```

**输出**: 完整 markdown 字符串
**判定**: 文件 < 5KB（防止 commit 爆炸导致日报失控）

### Step 5: 写入文件

**输入**: Step 4 的 markdown
**操作**: 写入 `<output_dir>/YYYY-MM-DD.md`

**输出**: 写入成功的文件路径
**判定**: 文件存在且非空

## Tools and MCP

- `bash`: 执行 `git log`
- `file`: 读 notes、写日报
- 无 MCP 依赖

## Output

### 格式

markdown 文件，路径: `<output_dir>/YYYY-MM-DD.md`

### 结构

- 今日完成（必须）
- 进行中（必须，可为空）
- 阻塞 / 待协调（可选）
- 明日计划（可选）

### 质量标准

- 每条 commit 都有 hash 简写 + 说明
- 阻塞项必须包含"等谁/等什么"
- 明日计划不超过 5 条
- 文件总长 ≤ 5KB

## Error Handling

### 可恢复

- **无 commits**：今日日报只含人工 notes，提示"今日无 git 提交"
- **不在 git 仓库**：提示"非 git 仓库，已切到 notes-only 模式"
- **notes 文件不存在**：跳过 Step 3，仅汇总 commits
- **output_dir 不存在**：自动创建
- **文件已存在（同名日期）**：追加时间戳后缀（如 `2024-01-15-2.md`）

### 不可恢复

- **git 命令失败**：抛回用户，附 git 错误信息
- **output_dir 不可写**：抛回用户，建议换目录
- **模板文件损坏**：抛回用户，提示"使用内置 fallback 模板"

## Standards

- [ ] 日报路径遵循 `output_dir/YYYY-MM-DD.md`
- [ ] 每条 commit 都归类
- [ ] 阻塞项有"等谁/等什么"
- [ ] 文件总长 ≤ 5KB
- [ ] frontmatter 通过 validate-frontmatter.js 校验

## Constraints

### 安全

- 不读取 `.git/` 之外的敏感文件
- 不修改 Git 历史
- 日报内容不包含密钥、token

### 性能

- 30s 内完成（Step 1-5 总耗时）
- 不递归扫描子模块

### 兼容性

- Git ≥ 2.0
- macOS / Linux（已测）

### 可移植性

- 所有路径通过参数或环境变量传入
- 不写死 `~` 或 `/Users/foo/...`