import { TavilySearch } from "@langchain/tavily";

let searchTool = null;

if (process.env.TAVILY_API_KEY && !process.env.TAVILY_API_KEY.toLowerCase().includes("add ")) {
  try {
    searchTool = new TavilySearch({
      maxResults: 5,
      topic: "general",
      includeImages: true,
    });
  } catch (err) {
    console.warn("Tavily init warning:", err.message);
  }
}

export { searchTool };
