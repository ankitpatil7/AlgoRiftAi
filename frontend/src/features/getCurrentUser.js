import api from "../../utils/axios"

const getCurrentUser = async () => {
    try {
        const { data } = await api.get("/api/me")
        return data
    } catch (error) {
        try {
            // Establish a real session cookie with the backend
            const { data } = await api.post("/api/auth/guest-login")
            return data
        } catch (guestError) {
            console.error("Auto guest login error:", guestError)
            return null
        }
    }
}

export default getCurrentUser