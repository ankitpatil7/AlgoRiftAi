import { getModel } from "../config/llmModels.js"
import { agent } from "../controllers/agent.controller.js"

export const router = async (state) => {

  if (state.agent && state.agent !== "auto") {
    return {
      ...state,
      agent: state.agent
    }
  }

  if(state.file){
if(state.file.mimetype==="application/pdf"){
    return {
      ...state,
      agent:"pdfRag"
    }
  }

    if(state.file.mimetype.startsWith("image/")){
    return {
      ...state,
      agent:"imageAnalyzer"
    }
  }
  }

  


  const promptLower = (state.prompt || "").toLowerCase()

  const classifyByKeywords = (text) => {
    if (/(create|generate|make|build|write|debug|code|fix|function|react|html|css|javascript|python|component|website|app|todo)\b/i.test(text) && /(code|website|app|program|script|page|html|calculator|game|todo)/i.test(text)) {
      return "coding"
    }
    if (/(presentation|ppt|powerpoint|slide|slides)\b/i.test(text)) {
      return "ppt"
    }
    if (/(pdf|document|invoice|report)\b/i.test(text) && /(generate|create|make|export)/i.test(text)) {
      return "pdf"
    }
    if (/(draw|generate image|create image|picture of|illustration of|artwork|wallpaper|photo of)\b/i.test(text)) {
      return "vision"
    }
    if (/(latest|news|today|current weather|search for|who won|score)\b/i.test(text)) {
      return "search"
    }
    return "chat"
  }

  try {
    const llm = await getModel("router")
    if (!llm) {
      return {
        ...state,
        agent: classifyByKeywords(promptLower)
      }
    }

    const prompt = `You are an agent router.

Available agents:

- chat
- search
- coding
- pdf
- ppt
- vision 

Rules:

chat:
General conversation,
explanations,
learning,
questions.

search:
Current events,
latest information,
news,
recent developments,
internet lookup.

coding:
Generate code,
debug code,
build projects,
architecture,
API design.

pdf:
Questions about generate PDFs
or document context.

ppt:
Questions about generate ppts
or ppt context.

vision:
  Generate image,
  create image

Return ONLY one word:

chat
search
coding
pdf
ppt
vision

User Query:
 ${state.prompt}
`

    const response = await llm.invoke(prompt)
    const routedAgent = response.content.trim().toLowerCase()
    const validAgents = ["chat", "search", "coding", "pdf", "ppt", "vision"]

    return {
      ...state,
      agent: validAgents.includes(routedAgent) ? routedAgent : classifyByKeywords(promptLower)
    }
  } catch (err) {
    console.warn("Router error, falling back to heuristic:", err.message)
    return {
      ...state,
      agent: classifyByKeywords(promptLower)
    }
  }
}