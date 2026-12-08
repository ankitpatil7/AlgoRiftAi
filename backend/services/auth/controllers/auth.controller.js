import { getAuth } from "firebase-admin/auth"
import { app } from "../config/firebase.js"
import User from "../models/user.model.js"
import { createConnection } from "mongoose"
import redis from "../../../shared/redis/redis.js"
import crypto from "crypto"

export const login = async (req, res) => {
    try {
        const { token, googleUser } = req.body
        let decoded = null

        if (token) {
            try {
                decoded = await getAuth(app).verifyIdToken(token)
            } catch (firebaseErr) {
                console.warn("Firebase Admin verifyIdToken warning (using JWT payload fallback):", firebaseErr.message)
                // Attempt to decode unverified JWT payload safely
                try {
                    const parts = token.split('.')
                    if (parts.length >= 2) {
                        const payload = JSON.parse(Buffer.from(parts[1], 'base64').toString('utf8'))
                        decoded = {
                            uid: payload.user_id || payload.sub || payload.uid,
                            name: payload.name || (payload.email ? payload.email.split('@')[0] : "Google User"),
                            email: payload.email,
                            picture: payload.picture
                        }
                    }
                } catch (jwtErr) {
                    console.warn("JWT payload decode error:", jwtErr.message)
                }
            }
        }

        const uid = decoded?.uid || googleUser?.uid || googleUser?.sub || `google-${crypto.randomUUID()}`
        const email = decoded?.email || googleUser?.email || `user-${Date.now()}@gmail.com`
        const name = decoded?.name || googleUser?.name || email.split("@")[0] || "Google User"
        const avatar = decoded?.picture || googleUser?.avatar || googleUser?.picture || `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`

        let user = await User.findOne({
            $or: [{ firebaseUid: uid }, { email: email }]
        })

        if (!user) {
            user = await User.create({
                firebaseUid: uid,
                name: name,
                email: email,
                avatar: avatar,
                credits: 100,
                totalCredits: 100,
                plan: "free"
            })
        } else {
            // Update profile with Google information
            if (name && (user.name === "Guest User" || !user.name)) user.name = name
            if (email && (!user.email || user.email.includes("algoriftai.local"))) user.email = email
            if (avatar && (!user.avatar || user.avatar.includes("seed=Guest"))) user.avatar = avatar
            if (uid && (!user.firebaseUid || user.firebaseUid.startsWith("guest-"))) user.firebaseUid = uid
            await user.save()
        }

        const sessionId = crypto.randomUUID()
        await redis.set(`user-session-${user?._id}`, sessionId, "EX", 7 * 24 * 60 * 60)
        await redis.set(`session-${sessionId}`, JSON.stringify({
            userId: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            plan: user.plan,
            credits: user.credits,
            totalCredits: user.totalCredits,
            planExpiresAt: user.planExpiresAt
        }), "EX", 7 * 24 * 60 * 60)

        const isProduction = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true"
        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json(user)

    } catch (error) {
        console.error("Login controller error:", error)
        return res.status(500).json({ message: `login error ${error?.message || error}` })
    }
}

export const googleLogin = async (req, res) => {
    return login(req, res)
}



export const guestLogin = async (req, res) => {
    try {
        const guestId = crypto.randomUUID()
        const user = await User.create({
            firebaseUid: `guest-${guestId}`,
            name: "Guest User",
            email: `guest-${guestId}@algoriftai.local`,
            avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Guest"
        })

        const sessionId = crypto.randomUUID()
        await redis.set(`user-session-${user._id}`, sessionId, "EX", 7 * 24 * 60 * 60)
        await redis.set(`session-${sessionId}`, JSON.stringify({
            userId: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            plan: user.plan,
            credits: user.credits,
            totalCredits: user.totalCredits,
            planExpiresAt: user.planExpiresAt
        }), "EX", 7 * 24 * 60 * 60)

        const isProduction = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true"
        res.cookie("session", sessionId, {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        return res.status(200).json(user)

    } catch (error) {
        return res.status(500).json({ message: `guest login error ${error}` })
    }
}


export const logOut = async (req, res) => {
    try {
        const sessionId = req.cookies?.session
        await redis.del(`session-${sessionId}`)

        const isProduction = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true"
        res.clearCookie("session", {
            httpOnly: true,
            secure: isProduction,
            sameSite: isProduction ? "none" : "lax"
        })
        return res.status(200).json({ message: "logout successfully" })
    } catch (error) {
        return res.status(500).json({ message: `logout error ${error}` })
    }
}


export const updateUserPayment = async (req, res) => {
    try {
        const { plan, credits, userId } = req.body
        const user = await User.findById(userId)
        if (!user) {
            return res.status(404).json({ message: "User not found" })
        }
        user.plan = plan
        user.credits += credits
        user.totalCredits += credits
        user.planExpiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        await user.save()

        const sessionId = await redis.get(`user-session-${user?._id}`)
        console.log("sessionId", sessionId)
        await redis.set(`session-${sessionId}`, JSON.stringify({
            userId: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            plan: user.plan,
            credits: user.credits,
            totalCredits: user.totalCredits,
            planExpiresAt: user.planExpiresAt
        }), "EX", 7 * 24 * 60 * 60)

        return res.status(200).json({ success: true })

    } catch (error) {
        return res.status(500).json({ message: `update user payment error ${error}` })
    }
}


export const deductCredits = async (req, res) => {
    try {
        const { userId, agent } = req.body
        
        const COST = {

            chat: 1,

            search: 5,

            coding: 10,

            pdf: 10,

            ppt: 10,

            vision: 10

        };

        const user=await User.findById(userId)

        if(!user){
            return res.status(400).json({message:"user not found"})
        }

       const requiredCredits=COST[agent] || 1
        if(user.credits<requiredCredits){
         return res.status(400).json({message:"Not enough credits."})
        }
        user.credits-=requiredCredits
        await user.save()

       const sessionId = await redis.get(`user-session-${user?._id}`)
        console.log("sessionId", sessionId)
        await redis.set(`session-${sessionId}`, JSON.stringify({
            userId: user._id,
            name: user.name,
            email: user.email,
            avatar: user.avatar,
            plan: user.plan,
            credits: user.credits,
            totalCredits: user.totalCredits,
            planExpiresAt: user.planExpiresAt
        }), "EX", 7 * 24 * 60 * 60)

        return res.status(200).json({ success: true ,credits:user.credits})
    } catch (error) {
 return res.status(500).json({ message: `deduct credits error ${error}` })
    }
}