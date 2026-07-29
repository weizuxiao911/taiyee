# Extractor B · 现有 skill 检索

> Phase 2 的并行子流程之一。负责搞清楚"同类 skill 已经存在哪些、可借鉴什么、要避开什么雷"。

## 何时使用

Phase 2 开始时与 Extractor A、C 并行执行。

输入：`trigger_examples`（来自 Phase 1）
输出：现有 skill 清单与借鉴点

## 强制：先查本地，再查 GitHub

**第一步必须查本地 `~/.agents/skills/` 目录**。原因：

1. 已安装的 skill 优先（用户可能已经在用）
2. 本地 skill 可能与你即将造的 skill 命名冲突或功能重叠
3. 节省网络检索时间

```bash
ls ~/.agents/skills/                          # 列出所有本地 skill
find ~/.agents/skills/ -name "SKILL.md"       # 找到所有 skill 入口
```

## GitHub 检索策略

按以下顺序检索，每步都记下结果：

### Step 1：GitHub Topics 检索

```
https://github.com/topics/agent-skill
https://github.com/topics/anthropic-skills
https://github.com/topics/skills-sh
```

浏览每个 topic 下的高 star 仓库（≥100 stars）。

### Step 2：关键词检索

使用 `trigger_examples` 中的用户语言作为关键词：

```
github.com/search?q="SKILL.md"+<关键词>&type=repositories
```

筛选高 star（≥100）且仍维护的仓库。

### Step 3：作者圈检索

已知元-skill 生态作者的仓库（避免重复造轮子）：

| 作者 | 项目 | 关注点 |
|---|---|---|
| alchaincyf | nuwa-skill | 蒸馏人物思维方式 |
| kangarooking | cangjie-skill | 蒸馏书/视频方法论 |
| tripleyak | SkillForge | Skill 全生命周期治理 |
| atian-create | lingzao-skill | 小红书内容工作流 |

**强制**：检查这些作者的最近作品，确认新 skill 不与已有的重复。

### Step 4：分析借鉴点

对每个相关 skill 提取：

```yaml
skill: <name>
url: <repo>
star_count: <N>
last_commit: <date>
status: [active | archived | stale]
key_features:
  - <做得好的 1>
  - <做得好的 2>
workflow_steps_to_borrow:
  - <可借鉴的步骤 1>
  - <可借鉴的步骤 2>
known_issues:
  - <issue 标题 + 链接>
  - <用户抱怨的常见问题>
why_not_reuse:
  - <为什么不能直接用这个已有的 skill>
  - <本 skill 与它的差异化点>
```

### Step 5：避雷清单

从现有 skill 的 issue / PR / discussion 中总结反复出现的问题：

- 触发条件不准被错误触发？
- 工具调用失败？
- 输出格式不符合预期？
- 性能问题？
- 路径写死导致迁移失败？

每条问题写明"我们如何在新 skill 里避开它"。

## 与太一的边界检查

**同源参考**：检索 nuwa-skill、cangjie-skill、SkillForge、skill-craft 等同源项目，确认新 skill 的定位和借鉴点。

如果重叠：

- **优先复用现有 skill**，不要重新造
- 如果现有 skill 有明显缺陷，可以造一个新 skill 替代，但要在 README 里说明动机

## 输出物结构

```markdown
# 现有 skill 检索产出 · <trigger_examples 一句话>

## 本地已安装的 skill
- [skill-name](path): 简述是否相关
- ...

## GitHub 相关 skill（按 star 排序）
- [skill-name](url): star N, 关键特性 1 / 2, 与本 skill 的关系
- ...

## 可借鉴的 workflow 步骤
1. <来自 X skill 的步骤 1>，为什么适合我们
2. ...

## 避雷清单
1. <X skill 的 issue>，我们的对策是 Y
2. ...

## 差异化定位
一句话说明：本 skill 与现有 skill 的核心差异是什么。
```

## 反例

❌ 只看 star 不看 issue（高 star skill 也可能有反复出问题的地方）
❌ 不查本地 skill（用户已经装的不知道）
❌ 与女娲/仓颉抢地盘（边界必须守住）
❌ 借鉴时只抄形式不抄精神（要理解为什么这么做）

## 失败兜底

- **本地无 skill**：跳过 Step 0，直接进入 GitHub 检索
- **GitHub 检索无结果**：扩大关键词（同义词、英文/中文双语）
- **所有相关 skill 都是archived**：说明这个领域没活跃方案，是造新 skill 的好机会

## 自迭代触发

如果发现以下情况之一，立即更新本文档：

- 关键词总搜不到 → 更新 Step 2 关键词表
- 频繁撞到女娲/仓颉/SkillForge → 加强 Step "与太一的边界检查"
- 现有 skill 的 issue 模式重复 → 沉淀为"通用避雷清单"