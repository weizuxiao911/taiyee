# Phase 5 · 产出可安装 skill

> 交付的不只是 SKILL.md，是可被 Agent runtime 加载的完整 skill 包。

## 目的

Phase 4 完成了 SKILL.md 正文。Phase 5 把单个文件变成可安装、可校验、可追溯的 skill 目录，并给用户安装指令。

## 标准产出物

```
<skill-name>/
├── SKILL.md                   # Phase 4 产出
├── references/                # 按需内容（如有）
├── scripts/                   # 辅助脚本（如有）
├── examples/                  # 使用示例（如有）
└── README.md                  # 可选：人读的简要说明（与 SKILL.md 互补）
```

**最低要求**：

- [x] SKILL.md 已通过 Phase 4 自检
- [x] frontmatter 通过 `scripts/validate-frontmatter.js`
- [x] 目录结构通过 `scripts/inspect-skill.js`

**可选产出**：

- [ ] references/ 中有深内容（>500 行的拆出去）
- [ ] scripts/ 中有可被 Skill 调用的辅助脚本
- [ ] examples/ 中有使用示例
- [ ] README.md 提供人读的简介

## 执行步骤

### 1. 调用 `scripts/scaffold-skill.js`

```bash
node scripts/scaffold-skill.js <skill-name> --path <target-dir>
```

自动创建：

- 目录 `<skill-name>/`
- 文件 `SKILL.md`（带最小 frontmatter 占位符）
- 文件 `references/.gitkeep`
- 文件 `examples/.gitkeep`

### 2. 填入 Phase 4 写好的 SKILL.md

把正文内容写到 `<skill-name>/SKILL.md`。

### 3. 调用 `scripts/validate-frontmatter.js`

```bash
node scripts/validate-frontmatter.js <skill-name>/SKILL.md
```

校验项：

- frontmatter 完整（`name`、`version`、`description` 必填）
- `name` 与目录名一致
- `name` 格式正确（kebab-case，`<verb>-<target>` 风格）
- `description` 以 `Use when` 开头
- `description` 含具体场景或例子
- 必填章节都在（10 节检查）

校验失败时，停止交付，修复后重跑。

### 4. 调用 `scripts/inspect-skill.js`

```bash
node scripts/inspect-skill.js <skill-name>
```

输出 skill 结构摘要：

```
skill: writing-weekly-report
  ├─ SKILL.md (342 lines, OK)
  ├─ references/ (empty)
  ├─ scripts/ (empty)
  ├─ examples/ (empty)
  └─ validation: ✓ all checks passed
```

### 5. 给用户安装命令

根据 skill 包的发布状态，给出对应安装方式：

**本地路径（开发中）**：

```bash
# Claude Code
ln -s /path/to/skill ~/.claude/skills/<skill-name>

# 或 git clone
git clone <repo-url> ~/.agents/skills/<skill-name>
```

**已发布到 GitHub**：

```bash
npx skills add <owner>/<repo>
```

**已发布到 npm**：

```bash
npm install -g <skill-name>
```

## 自检清单

交付前必须通过：

- [ ] frontmatter 校验全部通过
- [ ] SKILL.md 行数 ≤ 500（除非要明确超大 skill）
- [ ] 必填 10 节都在
- [ ] 不写死绝对路径
- [ ] 没有提到具体 Agent
- [ ] 有"不适用"边界
- [ ] 有 acceptance_criteria
- [ ] 有 error_handling

## 失败兜底

- **scaffold 创建失败**（目录已存在、权限问题）→ 检查路径，询问用户
- **validate-frontmatter 报错** → 修复 frontmatter，不得绕过校验
- **inspect 报结构异常** → 删除重建或调整后重检
- **安装路径冲突** → 让用户决定是否覆盖

## 反例

❌ 跳过 validate-frontmatter 直接交付（用户装了用不起来）
❌ 把 SKILL.md 写到错误位置（如父目录、references/）
❌ 不给安装命令（用户不知道怎么用）
❌ 把所有文件都装在一个大目录（破坏 Skill 的引用约定）

## 交付报告模板

Phase 5 完成时给用户的回复模板：

```
✅ 太一已完成：「<skill-name>」

📁 位置: <path>/<skill-name>/
📄 行数: SKILL.md <N> 行 (限制 500 行)
✓ frontmatter 校验: 通过
✓ 章节完整性: 通过（10/10）
✓ 路径检查: 无绝对路径

📦 安装命令:
<cmd>

📋 触发场景:
- "<example 1>"
- "<example 2>"

📋 不适用:
- <not for 1>
- <not for 2>

如需调整 workflow / 触发条件 / 验收标准，告诉我具体要改的地方。
```

## 与反馈循环衔接

skill 交付后，太一进入**观察期**：

- 用户使用 skill 后反馈"触发不对 / 工具调用失败 / 输出不符合预期"
- 太一把问题映射回对应阶段：
  - 触发不对 → Phase 1 澄清或 Phase 4 description
  - 工具调用失败 → Phase 4 Tools 章节
  - 输出不符 → Phase 3 outputs 或 Phase 4 Output 章节
- 必要时回到对应 phase 修改，重新走 Phase 5

这是太一的**自迭代闭环**：执行 → 反馈 → 沉淀到 methodology/。

## 自迭代触发

如果发现以下情况之一，立即更新本方法论：

- 用户经常问"装在哪个目录"（说明交付说明不清楚）
- validate-frontmatter 经常误报（说明规则有问题）
- scaffold 创建的结构不符合运行时约定（说明脚本过时）

---

## 交付验收硬规则（沉淀自 taiyee-pptx-skill 弯路）

### A. agent 自看产物 · 无 agent-observable 不交付

**规则**：若 skill 造出的是**二进制产物**（`.pptx / .pdf / .xlsx / .mp4 / ...`），Phase 5 交付前必须**亲自跑一遍完整闭环**：

1. 用 skill 生成一次样例产物
2. 用 skill 的 preview/review tool **自己看** 一次（读 JSON、扫 HTML、看 PNG）
3. 至少发现或确认 1 个 finding，或明确写清"当前 healthScore=100 通过"
4. **绝不**只跑 `npm test` 就报告"通过"—— test runner 是 CI 底线，不能替代 agent 自查

反面教训（本轮 taiyee-pptx-skill）：多次 "smoke 全绿 → 交付 → 用户打开 pptx 说'这是什么鬼'"。原因是 smoke 只判断"页数一致 + zip 合法"，不看视觉，agent 也没有其他能读的诊断。

修法：Phase 3 强制的 `agent_observable` 契约（build + preview + review + memory 四件套）必须在 Phase 5 **实跑一次**再交付。

### B. 版本号不主动 bump · 除非用户明确发布

**规则**：

- 新造的 skill 默认 `version: 0.0.1`
- 每次能力增量记 `CHANGELOG.md` 的 `## Unreleased` 段
- **只在用户明确说"发布 vX.Y.Z" 或 "打个 tag"** 时才 bump，同时更新 `SKILL.md` + `package.json` 且创建 tag / release
- 二次交付时**不 bump**，保持 0.0.1 直到用户明确发版

反面教训：本轮我在无用户指令下把 SKILL.md 无端 bump 到 `0.2.0` / package.json 到 `0.0.2`，被用户直接叫停。

## Memory & Self-critique 文件释放（若骨架含四件套契约）

若 Phase 3 骨架有 `artifact_kind: binary`（详见 methodology/03 的四件套契约），Phase 5 scaffold 阶段**同时创建**：

- `references/self-critique.md` — 强制自查行为脚本（build → preview → review → 决策规则）
- `references/lessons-learned.md` — skill 级通则空模板（可预填几条已知教训）

内容可参考 taiyee-pptx-skill 的对应文件。绝大多数二进制产物 skill 都能复用这两份的骨架，只需替换 tool 名。