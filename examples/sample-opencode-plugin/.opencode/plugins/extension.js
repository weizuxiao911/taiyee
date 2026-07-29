// sample-opencode-plugin OpenCode plugin entry.
//
// Dynamically scans src/agents, src/skills, src/tools and registers
// Agents, Skills, and Tools in the OpenCode runtime.

import fs from "node:fs"
import path from "node:path"
import process from "node:process"
import { fileURLToPath, pathToFileURL } from "node:url"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const pluginRoot = path.resolve(__dirname, "../..")
const agentsDir = path.join(pluginRoot, "src", "agents")
const skillsDir = path.join(pluginRoot, "src", "skills")
const toolsDir = path.join(pluginRoot, "src", "tools")

function parseFrontmatter(markdown) {
  const match = markdown.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!match) return { frontmatter: {}, body: markdown.trimStart() }
  const frontmatter = {}
  for (const line of match[1].split("\n")) {
    const trimmed = line.trim()
    if (!trimmed) continue
    const idx = trimmed.indexOf(":")
    if (idx <= 0) continue
    const key = trimmed.slice(0, idx).trim()
    const value = trimmed.slice(idx + 1).trim().replace(/^["']|["']$/g, "")
    frontmatter[key] = value
  }
  return { frontmatter, body: match[2].trimStart() }
}

function registerSkills(config) {
  if (!fs.existsSync(skillsDir)) return
  const entries = fs.readdirSync(skillsDir, { withFileTypes: true })
  if (!entries.some((e) => e.isDirectory())) return
  config.skills ||= {}
  config.skills.paths ||= []
  for (const entry of entries.filter((e) => e.isDirectory())) {
    const p = path.join(skillsDir, entry.name)
    if (!config.skills.paths.includes(p)) config.skills.paths.push(p)
  }
}

function registerAgents(config) {
  if (!fs.existsSync(agentsDir)) return
  config.agent ||= {}
  for (const fileName of fs.readdirSync(agentsDir).filter((n) => n.endsWith(".md"))) {
    const agentName = path.basename(fileName, ".md")
    const markdown = fs.readFileSync(path.join(agentsDir, fileName), "utf8")
    const { frontmatter, body } = parseFrontmatter(markdown)
    config.agent[agentName] = {
      ...config.agent[agentName],
      description: frontmatter.description || agentName,
      mode: frontmatter.mode || "subagent",
      color: frontmatter.color,
      prompt: body,
    }
  }
}

function camelToSnake(value) {
  return value
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1_$2")
    .replace(/([a-z\d])([A-Z])/g, "$1_$2")
    .toLowerCase()
}

async function loadTools() {
  if (!fs.existsSync(toolsDir)) return {}
  const tools = {}
  for (const fileName of fs.readdirSync(toolsDir).filter((n) => n.endsWith(".js") && !n.startsWith("."))) {
    const fullPath = path.join(toolsDir, fileName)
    try {
      const source = fs.readFileSync(fullPath, "utf8")
      if (!/from\s+["']@opencode-ai\/plugin["']/.test(source)) continue
      const module = await import(pathToFileURL(fullPath).href)
      for (const [name, value] of Object.entries(module)) {
        if (!name.endsWith("Tool")) continue
        if (!value || typeof value.execute !== "function" || !value.description) continue
        tools[camelToSnake(name.slice(0, -4))] = value
      }
    } catch (error) {
      process.stderr.write(`[sample-opencode-plugin] failed to load : ${error.message}\n`)
    }
  }
  return tools
}

export const ExtensionPlugin = async () => {
  const tools = await loadTools()
  return {
    config: async (config) => {
      registerSkills(config)
      registerAgents(config)
    },
    tool: tools,
  }
}

export default ExtensionPlugin
