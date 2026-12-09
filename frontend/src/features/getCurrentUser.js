import api from "../../utils/axios";

const getCurrentUser = async () => {
  try {
    const { data } = await api.get("/api/me");
    if (data && typeof data === "object" && !Array.isArray(data)) {
      return data;
    }
    return null;
  } catch (error) {
    try {
      // Establish a real session cookie with the backend
      const { data } = await api.post("/api/auth/guest-login");
      if (data && typeof data === "object" && !Array.isArray(data)) {
        return data;
      }
      return null;
    } catch (guestError) {
      console.error("Auto guest login error:", guestError);
      return null;
    }
  }
};

export default getCurrentUser;
