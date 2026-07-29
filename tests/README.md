# 太一测试套件

> 太一的自检测试集。覆盖三层：触发层 / 校验层 / 方法论层。

## 测试文件

| 文件 | 覆盖层 | 用途 |
|---|---|---|
| `test-prompts.json` | 触发层 | 验证太一是否正确响应用户输入（触发 / 不触发 / 边界） |
| `test-frontmatter-cases.json` | 校验层 | 验证 `scripts/validate-frontmatter.js` 在各种 frontmatter 格式下的行为 |
| `test-methodology.json` | 方法论层 | 验证五阶段方法论的输入/产出格式与衔接 |

## 触发层 · test-prompts.json

三类用例：

- **should_trigger**（6 个）：明确调用太一或描述具体 skill 需求，应进入 Phase 1
- **should_not_trigger**（6 个）：属于女娲 / 仓颉 / skill-craft / 直接修改 / 单纯运行 skill 的场景，应引导到其他工具
- **boundary_cases**（4 个）：模糊 / 可能已有 / 过于复杂 / 过于简单，需先 Phase 1 澄清

## 校验层 · test-frontmatter-cases.json

四类用例：

- **valid_cases**（3 个）：合法 frontmatter 应通过校验
- **error_cases**（12 个）：各种 frontmatter 错误（缺字段、name 格式、version 格式、description 开头等）
- **warning_cases**（2 个）：warning 而非 error 的场景（过长）

## 方法论层 · test-methodology.json

5 个 phase 各 1-2 个用例 + 2 个端到端用例：

- **phase 1**：澄清需求产出物的标准格式（trigger_examples / problem / success_criteria / inputs / outputs）
- **phase 2**：三个 extractor 的并行产出（domain_research / existing_skill_survey / constraint_checklist）
- **phase 3**：骨架草稿的标准结构（skill_name / description / not_for / inputs / outputs / workflow_steps / tools_needed / error_handling / acceptance_criteria）
- **phase 4**：模板应用与章节完整性（必填章节、frontmatter 必填字段、行数限制）
- **phase 5**：脚手架 + 校验流水线（scaffold-skill.js → validate-frontmatter.js → inspect-skill.js）

## 如何运行

### 触发层（人工 / LLM 评估）

```bash
# 用 LLM 模拟太一，看是否按 test-prompts.json 的预期触发
# 暂无自动化 runner，靠人工或外部 LLM 评估
```

### 校验层（自动化）

```bash
node tests/run-frontmatter-tests.js
```

该 runner 会：
1. 读取 `tests/test-frontmatter-cases.json`
2. 把每个用例的 `frontmatter` 字段写入临时 SKILL.md
3. 调用 `scripts/validate-frontmatter.js` 跑校验
4. 比对实际结果与 `expected_errors` / `expected_warnings`
5. 输出通过/失败明细

### 方法论层（人工 / LLM 评估）

```bash
# 暂无自动化 runner，靠人工或外部 LLM 评估
# 评估方法：让 LLM 模拟太一执行各 phase，看产出是否符合 test-methodology.json 的格式
```

## 何时更新测试

按 [`AGENTS.md`](../AGENTS.md) 的自迭代纪律：

- 发现太一误触发 / 漏触发 → 更新 `test-prompts.json`
- validate-frontmatter.js 行为变化 → 更新 `test-frontmatter-cases.json`
- methodology/ 任一阶段格式调整 → 更新 `test-methodology.json` 对应 phase
- 新增示例 skill → 在 `test-methodology.json` 的 `end_to_end` 加一条用例

## 编写新测试用例的规范

1. **id 必须全局唯一**：用 `<layer>-<scenario>` 命名（如 `phase1-weekly-report`）
2. **rationale 必填**：说明为什么这个用例重要
3. **expected_output 结构化**：避免自然语言，用 JSON 字段
4. **包含正反例**：每个 phase 至少 1 个正例 + 1 个反例
5. **保持可演进**：用例描述抽象到能跨场景复用，不写死具体业务

## 与 CI 集成

当前没有 CI。后续接入 GitHub Actions 时建议：

```yaml
- name: Validate frontmatter cases
  run: node tests/run-frontmatter-tests.js
- name: Validate examples
  run: node scripts/validate-frontmatter.js examples/
```

## 已知未覆盖

- 端到端的 LLM 模拟（需要外部评估）
- 真实网络请求测试（domain-research 的搜索结果验证）
- 性能基准（30s / 100ms 等约束是否真满足）

这些按需补，逐步迭代。