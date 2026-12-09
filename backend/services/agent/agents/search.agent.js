import { checkAgentLimit } from "../config/agentLimit.js"
import { searchTool } from "../config/tavily.js"
import { deductCredits } from "../utils/deductCredits.js"
export const searchAgent = async (state) => {
    try {
        if (state.userId) {
            try {
                await checkAgentLimit(state.userId, "search")
            } catch (limitErr) {
                console.warn("Search rate limit:", limitErr.message)
            }
        }

        let results = null
        if (searchTool && process.env.TAVILY_API_KEY && !process.env.TAVILY_API_KEY.includes("add your")) {
            try {
                results = await searchTool.invoke({
                    query: state.prompt
                })
            } catch (tavilyErr) {
                console.warn("Tavily search notice:", tavilyErr.message)
            }
        }

        // Live web search fallback
        if (!results || results.length === 0) {
            try {
                const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(state.prompt)}&format=json&utf8=1`
                const res = await fetch(searchUrl, { signal: AbortSignal.timeout(4000) })
                const data = await res.json()
                if (data.query?.search?.length) {
                    results = data.query.search.slice(0, 5).map(item => ({
                        title: item.title,
                        content: item.snippet ? item.snippet.replace(/<[^>]*>?/gm, '') : '',
                        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(item.title)}`
                    }))
                }
            } catch (fallbackSearchErr) {
                console.warn("Fallback search notice:", fallbackSearchErr.message)
            }
        }

        if (state.userId) {
            try {
                await deductCredits(state.userId, "search")
            } catch (creditErr) {
                console.error("Credit deduction error:", creditErr.message)
            }
        }

        return {
            ...state,
            searchResults: results || [],
            images: results?.images || []
        }
    } catch (error) {
        console.warn("Search tool notice:", error.message)
        return {
            ...state,
            searchResults: [],
            images: []
        }
    }
}