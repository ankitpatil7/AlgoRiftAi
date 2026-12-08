import { getModel } from "../config/llmModels.js"
import axios from "axios"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
export const visionAgent = async (state) => {
    try {
        if (state.userId) {
            try {
                await checkAgentLimit(state.userId, "image")
            } catch (limitErr) {
                return {
                    ...state,
                    aiResponse: limitErr?.data?.message || limitErr.message
                }
            }
        }

        let prompt = state.prompt
        try {
            const llm = await getModel("image")
            if (llm) {
                const res = await llm.invoke(`Convert the user request into a concise, highly detailed image generation prompt: ${state.prompt}`)
                prompt = res.content.trim()
            }
        } catch (llmErr) {
            console.log("Using direct user prompt for image:", state.prompt)
        }

        const imageUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}`

        let downloadUrl = imageUrl
        const hasS3 = Boolean(process.env.AWS_ACCESS_KEY_ID && !process.env.AWS_ACCESS_KEY_ID.includes("add") && process.env.AWS_BUCKET_NAME && !process.env.AWS_BUCKET_NAME.includes("add"))

        if (hasS3) {
            try {
                const imageRes = await axios.get(imageUrl, { responseType: "arraybuffer", timeout: 10000 })
                const buffer = Buffer.from(imageRes.data)
                const filename = `image-${Date.now()}.png`
                await uploadToS3(filename, buffer, "image/png")
                downloadUrl = await getFromS3(filename, 24 * 60)
            } catch (s3Err) {
                console.warn("S3 upload skipped, using direct pollinations URL:", s3Err.message)
                downloadUrl = imageUrl
            }
        }

        if (state.userId) {
            try {
                await deductCredits(state.userId, "vision")
            } catch (creditErr) {
                console.error("Credit deduction error:", creditErr.message)
            }
        }

        return {
            ...state,
            images: [downloadUrl],
            aiResponse: `### 🎨 Image Generated

![Generated Image](${downloadUrl})

📥 [Open Full Image](${downloadUrl})`
        }
    } catch (error) {
        console.error("Vision agent error:", error)
        return {
            ...state,
            aiResponse: error?.data?.message || error?.message || "Failed to generate image"
        }
    }
}