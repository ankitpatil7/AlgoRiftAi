import express from "express"
import { deductCredits, login, logOut, updateUserPayment, guestLogin, googleLogin } from "../controllers/auth.controller.js"

const router=express.Router()

router.post("/login",login)
router.post("/google-login", googleLogin)
router.post("/guest-login", guestLogin)
router.get("/logout",logOut)
router.post("/update-plan",updateUserPayment)
router.post("/deduct-credits",deductCredits)
export default router