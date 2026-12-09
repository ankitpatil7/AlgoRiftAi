import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import dotenv from "dotenv";
dotenv.config();

let embeddings = null;

if (process.env.GOOGLE_API_KEY && !process.env.GOOGLE_API_KEY.toLowerCase().includes("add ")) {
  try {
    embeddings = new GoogleGenerativeAIEmbeddings({
      model: "gemini-embedding-001",
    });
  } catch (err) {
    console.warn("Embeddings init warning:", err.message);
  }
}

export { embeddings };
