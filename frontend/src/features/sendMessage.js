
import api from '../../utils/axios'

async function sendMessage(payload) {
 try {
    const {data}=await api.post("/api/agent/chat",payload)
    return data
 } catch (error) {
    console.error("sendMessage error:", error)
    return {
      answer: error?.response?.data?.message || "Error connecting to agent service. Please check your backend servers.",
      artifacts: [],
      images: []
    }
 }
}

export default sendMessage
