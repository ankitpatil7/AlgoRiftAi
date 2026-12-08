import api from "../../utils/axios"

export const loginWithGoogle = async ({ token, googleUser }) => {
    try {
        const { data } = await api.post("/api/auth/google-login", {
            token,
            googleUser
        })
        return data
    } catch (error) {
        console.error("loginWithGoogle feature error:", error)
        throw error
    }
}

export default loginWithGoogle
