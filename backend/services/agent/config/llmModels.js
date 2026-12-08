import dotenv from "dotenv"
dotenv.config()
import { ChatGroq } from "@langchain/groq"
import { ChatGoogleGenerativeAI } from "@langchain/google-genai"
import { ChatOpenRouter } from "@langchain/openrouter";
export const isKeyValid = (key) => {
    return Boolean(key && typeof key === "string" && !key.toLowerCase().includes("add your") && !key.toLowerCase().includes("add ") && key.trim().length > 10)
}

export const getGroq = () => {
    if (isKeyValid(process.env.GROQ_API_KEY)) {
        try {
            return new ChatGroq({
                apiKey: process.env.GROQ_API_KEY,
                model: "llama-3.3-70b-versatile"
            })
        } catch (e) {
            console.error("Groq init error:", e.message)
        }
    }
    return null
}

export const getGemini = () => {
    if (isKeyValid(process.env.GOOGLE_API_KEY)) {
        try {
            return new ChatGoogleGenerativeAI({
                apiKey: process.env.GOOGLE_API_KEY,
                model: "gemini-1.5-flash"
            })
        } catch (e) {
            console.error("Gemini init error:", e.message)
        }
    }
    return null
}

export const getOpenRouter = () => {
    if (isKeyValid(process.env.OPENROUTER_API_KEY)) {
        try {
            return new ChatOpenRouter({
                apiKey: process.env.OPENROUTER_API_KEY,
                model: "deepseek/deepseek-chat",
                temperature: 0,
                maxTokens: 2500
            })
        } catch (e) {
            console.error("OpenRouter init error:", e.message)
        }
    }
    return null
}

export const getModel = async (agent) => {
    const groq = getGroq()
    const gemini = getGemini()
    const openrouter = getOpenRouter()

    switch (agent) {
        case "chat":
        case "router":
        case "intent":
            return groq || gemini || openrouter || null
        case "search":
            return groq || gemini || openrouter || null
        case "coding":
            return openrouter || groq || gemini || null
        case "imageAnalyzer":
        case "pdfRag":
            return gemini || groq || openrouter || null
        case "image":
        case "pdf":
        case "ppt":
            return groq || gemini || openrouter || null
        default:
            return groq || gemini || openrouter || null
    }
}

