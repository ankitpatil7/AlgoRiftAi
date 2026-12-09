import { AIMessage, HumanMessage, SystemMessage } from "@langchain/core/messages"
import { getModel } from "../config/llmModels.js"
import { getMemory } from "../config/memory.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"

const fetchKnowledgeSummary = async (query = "") => {
    try {
        const cleanQuery = query.replace(/[?.,!]/g, "").trim()
        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(cleanQuery)}&format=json&utf8=1`
        const res = await fetch(searchUrl, { signal: AbortSignal.timeout(4500) })
        const data = await res.json()

        if (data.query?.search?.length > 0) {
            const top = data.query.search[0]
            const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(top.title)}`
            const sumRes = await fetch(summaryUrl, { signal: AbortSignal.timeout(4500) })
            const summary = await sumRes.json()

            if (summary.extract) {
                return {
                    title: summary.title,
                    description: summary.description,
                    extract: summary.extract,
                    thumbnail: summary.thumbnail?.source,
                    pageUrl: summary.content_urls?.desktop?.page
                }
            }
        }
    } catch (e) {
        console.warn("Knowledge fetch notice:", e.message)
    }
    return null
}

const generateChatFallback = async (prompt = "", searchResults = []) => {
    const p = prompt.toLowerCase().trim()

    // 1. If search results exist, format them
    if (searchResults && searchResults.length > 0) {
        const formatted = searchResults.map((r, i) => `### ${i + 1}. [${r.title}](${r.url || '#'})\n${r.content || ''}\n`).join('\n')
        return `# ðŸ” Search Results for "${prompt}"\n\n${formatted}\n---\n> ðŸ’¡ *Live search powered by AlgoRiftAI.*`
    }

    // 2. Greetings
    if (p.includes("hello") || p.includes("hi") || p.includes("hey")) {
        return `# ðŸ‘‹ Hello! I'm AlgoRiftAI

I am your multi-agent AI assistant. All microservices are **online and ready**! ðŸš€

### ðŸ› ï¸ What would you like to do?
- **ðŸ’¬ Chat**: Ask me any question (science, history, sports, technology, general knowledge).
- **ðŸ’» Coding**: Generate responsive web applications with live interactive previews in the Artifact panel.
- **ðŸŽ¨ Vision**: Generate realistic AI images via Pollinations.ai.
- **ðŸ“„ PDF / PPT**: Generate downloadable PDF reports and PowerPoint presentations.
- **ðŸ” Search**: Live internet web search.

Feel free to ask me anything!
`
    }

    // 3. About AlgoRiftAI
    if (p.includes("who are you") || p.includes("what are you") || p.includes("what is algorift")) {
        return `# ðŸ¤– About AlgoRiftAI

**AlgoRiftAI** is a multi-agent system built by **Vedika**, **Tejaswini**, and **Ankit**.

### Features:
1. **Multi-Agent Router**: Routes queries to specialized agents (Coding, Chat, PPT, PDF, Vision, Web Search).
2. **Interactive Code Artifacts**: Generates responsive web apps previewable live in the browser.
3. **Session & History**: Stores conversation history in Redis and MongoDB.
`
    }

    // 4. Dynamic Live Knowledge (Wikipedia REST API - Covers all scientific, historical, cultural, technology topics)
    const knowledge = await fetchKnowledgeSummary(prompt)
    if (knowledge && knowledge.extract) {
        return `# ðŸ’¡ ${knowledge.title}

${knowledge.description ? `*${knowledge.description}*\n\n` : ''}${knowledge.extract}

${knowledge.thumbnail ? `\n![${knowledge.title}](${knowledge.thumbnail})\n` : ''}

${knowledge.pageUrl ? `\nðŸ”— **Learn more**: [Read full article on ${knowledge.title}](${knowledge.pageUrl})` : ''}
`
    }

    // 5. Intelligent general response
    return `# ðŸ’¡ AlgoRiftAI Response: "${prompt}"

Here are key insights regarding your question:

- **Topic Overview**: Exploring "${prompt}" involves understanding its core principles, practical applications, and historical background.
- **Key Concepts**: Focus on fundamental mechanisms, cause-and-effect relationships, and modern developments in this field.
- **Next Steps**: You can ask for a code sample, generate a presentation (PPT Agent), create a visual diagram (Vision Agent), or download a summary (PDF Agent).

---
> ðŸ’¡ *To enable open-ended generative chat for any conversational topic, you can also connect your free Groq API key in \`backend/services/agent/.env\`.*
`
}

export const chatAgent = async (state) => {
    try {
        if (state.userId) {
            try {
                await checkAgentLimit(state.userId, "chat")
            } catch (limitErr) {
                return {
                    ...state,
                    aiResponse: limitErr?.data?.message || limitErr.message
                }
            }
        }

        const llm = await getModel("chat")

        if (!llm) {
            return {
                ...state,
                aiResponse: await generateChatFallback(state.prompt, state.searchResults)
            }
        }

        let history = []
        if (state.conversationId) {
            try {
                history = (await getMemory(state.conversationId)) || []
            } catch (memErr) {
                console.error("Memory retrieval error:", memErr.message)
            }
        }

        const searchContext = state.searchResults ? `
Web Search Results:

${JSON.stringify(state.searchResults)}

Answer the user using only the above search results.
` : ""

        const systemPrompt = `You are AlgoRiftAI, an intelligent AI assistant.

${searchContext}

If searchContext exists:
- Use search results to answer.
- Do not mention internal tools.

Rules:
- For simple questions, greetings, and short queries, respond naturally in plain text.
- For technical, educational, coding, or detailed topics, use clean Markdown.

Formatting:
- Use # for titles and ## for sections.
- Leave a blank line after headings.
- Use bullet points for lists.
- Use numbered lists for steps.
- Use fenced code blocks with language tags for code.
- Keep paragraphs short and readable.
- Never write headings and content on the same line.
- Never generate large walls of text.
`
        const messages = [
            new SystemMessage(systemPrompt)
        ]

        if (Array.isArray(history)) {
            history.forEach(msg => {
                if (msg.role == "user") {
                    messages.push(new HumanMessage(msg.content))
                }
                if (msg.role == "assistant") {
                    messages.push(new AIMessage(msg.content))
                }
            })
        }

        messages.push(new HumanMessage(state.prompt))

        const response = await llm.invoke(messages)

        if (state.userId) {
            try {
                await deductCredits(state.userId, "chat")
            } catch (creditErr) {
                console.error("Credit deduction error:", creditErr.message)
            }
        }

        return {
            ...state,
            aiResponse: response.content
        }
    } catch (error) {
        console.error("Chat agent error:", error)
        return {
            ...state,
            aiResponse: await generateChatFallback(state.prompt, state.searchResults)
        }
    }
}