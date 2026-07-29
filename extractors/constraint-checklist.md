# Extractor C · 约束清单

> Phase 2 的并行子流程之一。负责搞清楚"这个 skill 必须满足的运行约束"。

## 何时使用

Phase 2 开始时与 Extractor A、B 并行执行。

输入：`constraints`（来自 Phase 1）、skill 涉及的运行时
输出：必须满足的约束清单

## 约束维度

### 1. 运行时兼容性

skill 必须能在哪些 runtime 下运行？

```yaml
runtime_compatibility:
  claude_code: ✓
  codex: ✓
  openclaw: ✓
  cursor: ✓
  opencode: ✓
  hermes_agent: ✓
  others:
    - <具体某个 runtime>
unknown:
  - <未验证的 runtime>
```

**最低要求**：覆盖主流 5 个 runtime（Claude Code、Codex、OpenClaw、Cursor、OpenCode）。

### 2. 权限边界

skill 会涉及哪些操作？

```yaml
permissions:
  file_read:
    scope: <路径范围>
    paths: ["~/.agents/skills/", "<具体业务目录>"]
  file_write:
    scope: <路径范围>
    paths: ["<具体输出目录>"]
  network:
    scope: optional | required | forbidden
    endpoints:
      - <域名/IP>
  shell:
    commands:
      - git log
      - <其他>
    dangerous: false  # 是否涉及 rm / chmod / curl 等
  mcp:
    servers:
      - <MCP server 名>
    tools:
      - <MCP 工具名>
```

**原则**：最小权限。只声明实际需要的权限，不预先申请所有。

### 3. 安全约束

```yaml
security:
  input_validation:
    - 所有外部输入必须 schema 校验
    - 不执行未净化的 shell 命令
  secrets_handling:
    - 不读取 token / cookie / private key
    - 不在 metadata / output 中暴露敏感数据
  destructive_ops:
    - <任何写/删操作> 必须有确认或 dry-run
  third_party_deps:
    - <依赖来源 + 许可证>
    - <升级前的检查项>
```

### 4. 性能约束

```yaml
performance:
  latency_budget: <最大耗时，如 "30s">
  resource_limit:
    memory: <MB 上限>
    cpu: <核心数 / 时间>
  rate_limit:
    requests_per_minute: <N>
    concurrent_jobs: <N>
```

### 5. 可移植性约束

```yaml
portability:
  paths:
    - 不写死绝对路径
    - 通过参数传入或 context.directory 解析
  environment:
    - 不假设具体 OS（macOS/Linux 兼容）
    - 不假设特定 Node/Bun 版本，除非已验证
  config:
    - 不假设特定业务目录
    - 依赖通过 package.json 声明
```

### 6. 兼容性约束

```yaml
compatibility:
  node_version: ">=18"
  bun_version: ">=1.0"
  os:
    - darwin
    - linux
  not_tested:
    - windows
  breaking_changes:
    - <已知在某 runtime 下不工作>
```

## 与模板字段的对应

这些约束会原样映射到 SKILL.md 的 "Constraints" 章节：

```yaml
Constraints:
  - security: <对应上面的 security>
  - performance: <对应上面的 performance>
  - portability: <对应上面的 portability>
  - compatibility: <对应上面的 compatibility>
```

## 输出物结构

```markdown
# 约束清单产出 · <skill 名>

## 运行时兼容性
...

## 权限边界
...

## 安全约束
...

## 性能约束
...

## 可移植性约束
...

## 兼容性约束
...

## 已知风险
- <运行时 X 下功能 Y 不工作>
- ...
```

## 常见约束模式

### 模式 1：纯本地工具（最简单）

```yaml
permissions:
  file_read: only skill 自带目录
  file_write: only skill 自带目录
  network: forbidden
  shell: 不用
```

### 模式 2：读 Git 仓库（中等）

```yaml
permissions:
  file_read: 用户指定路径
  shell: [git log, git diff]
  network: forbidden
constraints:
  需要 git 环境
  需要仓库可访问
```

### 模式 3：调用外部 API（复杂）

```yaml
permissions:
  network: required
  secrets: required (API key)
constraints:
  API 限流（如 60 req/min）
  鉴权失败处理
  离线降级方案
```

### 模式 4：调用 MCP 服务（复杂）

```yaml
permissions:
  mcp: [server-name, tool-name]
constraints:
  MCP 配置依赖
  MCP 不可用时的降级
```

## 反例

❌ 漏掉权限边界（运行时可能拒绝执行）
❌ 不考虑网络不可用（必须设计离线降级）
❌ 写死路径（破坏可移植性）
❌ 忽略 API 限流（生产环境会失败）

## 失败兜底

- **权限冲突**（skill 需要 X 权限但运行时拒绝）→ 抛出给用户，让用户授权
- **网络不可用** → 设计 offline mode
- **依赖缺失** → 给出安装命令，不假设已装

## 自迭代触发

如果发现以下情况之一，立即更新本文档：

- 用户多次遇到同样的权限问题 → 沉淀为"权限模式"参考
- 跨 OS 兼容性问题反复出现 → 加强可移植性检查
- 性能问题导致超时 → 增加性能基准测试