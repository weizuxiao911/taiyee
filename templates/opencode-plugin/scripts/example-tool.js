import { tool } from "@opencode-ai/plugin"

export const reverseStringTool = tool({
  description: "示例 Tool：返回输入字符串的反转",
  args: {
    input: tool.schema.string().describe("待反转的字符串"),
  },
  async execute(args) {
    return {
      title: "Example Tool Result",
      output: JSON.stringify({
        original: args.input,
        reversed: args.input.split("").reverse().join(""),
      }),
      metadata: { ok: true },
    }
  },
})
