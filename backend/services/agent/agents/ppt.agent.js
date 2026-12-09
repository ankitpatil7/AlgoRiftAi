import { getModel } from "../config/llmModels.js"
import { generatePpt } from "../utils/generatePpt.js"
import { getFromS3 } from "../utils/getFromS3.js"
import { uploadToS3 } from "../utils/uploadToS3.js"
import { deductCredits } from "../utils/deductCredits.js"
import { checkAgentLimit } from "../config/agentLimit.js"
export const pptAgent = async (state) => {
    try {
        if (state.userId) {
            try {
                await checkAgentLimit(state.userId, "ppt")
            } catch (limitErr) {
                return {
                    ...state,
                    aiResponse: limitErr?.data?.message || limitErr.message
                }
            }
        }

        let data = {
            title: state.prompt.slice(0, 40),
            subtitle: "AlgoRiftAI Presentation",
            slides: [
                {
                    title: "Executive Summary",
                    points: [
                        `Topic: ${state.prompt}`,
                        "High-level strategy and overview",
                        "Key objectives for execution",
                        "Expected deliverables and timeline"
                    ]
                },
                {
                    title: "Key Insights & Trends",
                    points: [
                        "Market and technical analysis",
                        "Strategic differentiation points",
                        "Critical success factors",
                        "Risk management approach"
                    ]
                },
                {
                    title: "Action Plan",
                    points: [
                        "Phase 1: Discovery & Planning",
                        "Phase 2: Development & Integration",
                        "Phase 3: Rollout & Monitoring"
                    ]
                }
            ]
        }

        try {
            const llm = await getModel("ppt")
            if (llm) {
                const prompt = `You are a professional presentation designer.
Return ONLY valid JSON.
{
"title":"",
"subtitle":"",
"slides":[
{
"title":"",
"points":["", "", ""]
}
]
}
Topic: ${state.prompt}`
                const res = await llm.invoke(prompt)
                data = JSON.parse(res.content)
            }
        } catch (llmErr) {
            console.log("PPT agent using fallback data:", llmErr.message)
        }

        const ppt = await generatePpt(data)
        const buffer = await ppt.write({ outputType: "nodebuffer" })

        let downloadUrl = ""
        const hasS3 = Boolean(process.env.AWS_ACCESS_KEY_ID && !process.env.AWS_ACCESS_KEY_ID.includes("add") && process.env.AWS_BUCKET_NAME && !process.env.AWS_BUCKET_NAME.includes("add"))

        if (hasS3) {
            try {
                const filename = `ppt-${Date.now()}.pptx`
                await uploadToS3(filename, buffer, "application/vnd.openxmlformats-officedocument.presentationml.presentation")
                downloadUrl = await getFromS3(filename, 24 * 60 * 60)
            } catch (s3Err) {
                downloadUrl = `data:application/vnd.openxmlformats-officedocument.presentationml.presentation;base64,${buffer.toString("base64")}`
            }
        } else {
            downloadUrl = `data:application/vnd.openxmlformats-officedocument.presentationml.presentation;base64,${buffer.toString("base64")}`
        }

        if (state.userId) {
            try {
                await deductCredits(state.userId, "ppt")
            } catch (creditErr) {
                console.error("Credit deduction error:", creditErr.message)
            }
        }

        return {
            ...state,
            aiResponse: `# ðŸ“Š Presentation Generated

**${data.title}**  
*${data.subtitle || "Created with AlgoRiftAI"}*

ðŸ“¥ [Download PPTX Presentation](${downloadUrl})`
        }

    } catch (error) {
        console.error("PPT agent error:", error)
        return {
            ...state,
            aiResponse: error?.data?.message || error?.message || "failed to generate ppt"
        }
    }
}