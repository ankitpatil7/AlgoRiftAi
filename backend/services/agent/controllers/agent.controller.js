import axios from "axios"
import { graph } from "../graph/graph.js"
import { addMessage } from "../config/memory.js"
import redis from "../../../shared/redis/redis.js"


export const agent=async (req,res,next) => {
    try {
        const prompt = req.body.prompt || req.body.message || req.body.query || req.body.content || ""
        const agent = req.body.agent || req.body.agentType || "auto"
        const conversationId = req.body.conversationId
        const file=req.file
        console.log("file",file)
        const userId=req.headers["x-user-id"]

        // Non-blocking save of user message
        try {
            if (process.env.CHAT_SERVICE && conversationId) {
                await axios.post(`${process.env.CHAT_SERVICE}/save-message`,{
                    conversationId,role:"user",content:prompt
                })
            }
        } catch (saveErr) {
            console.error("Failed to save user message:", saveErr.message)
        }

        const result=await graph.invoke({
            prompt,conversationId,agent,userId,file
        })
        console.log("result",result)

        // Non-blocking memory update
        try {
            if (conversationId) {
                await addMessage(conversationId,"user",prompt)
                if (result?.aiResponse) {
                    await addMessage(conversationId,"assistant",result.aiResponse)
                }
            }
        } catch (memErr) {
            console.error("Failed to update memory:", memErr.message)
        }

        // Non-blocking save of assistant message
        try {
            if (process.env.CHAT_SERVICE && conversationId) {
                await axios.post(`${process.env.CHAT_SERVICE}/save-message`,{
                    conversationId,role:"assistant",content:result?.aiResponse,images:result?.images,artifacts:result?.artifacts
                })
            }
        } catch (saveErr) {
            console.error("Failed to save assistant message:", saveErr.message)
        }

        return res.status(200).json({
            answer:result?.aiResponse || "No response generated.",
            images:result?.images || [],
            artifacts:result?.artifacts || []
        })
       
    } catch (error) {
       next(error)
    }
}