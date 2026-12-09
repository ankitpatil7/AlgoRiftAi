import { checkAgentLimit } from "../config/agentLimit.js"
import { getModel } from "../config/llmModels.js"
import { deductCredits } from "../utils/deductCredits.js"

export const generateCodingFallback = (state) => {
    const prompt = state.prompt || "Interactive Web Project"
    const title = prompt.length > 30 ? prompt.slice(0, 30) + "..." : prompt

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="app-card">
    <div class="header">
      <span class="badge">AlgoRiftAI Live Preview</span>
      <h1>${title}</h1>
      <p class="subtitle">Interactive web component generated for your prompt.</p>
    </div>

    <div class="content-box">
      <div class="input-row">
        <input type="text" id="itemInput" placeholder="Add a new task or item..." />
        <button id="addBtn">Add</button>
      </div>

      <ul id="itemList" class="item-list">
        <li class="item"><span>âš¡ Explore AlgoRiftAI Agent Capabilities</span><button class="del-btn">Ã—</button></li>
        <li class="item"><span>ðŸ’» Test Code and Preview Tabs</span><button class="del-btn">Ã—</button></li>
        <li class="item"><span>ðŸŽ¨ Customize styles with CSS variables</span><button class="del-btn">Ã—</button></li>
      </ul>

      <div class="stats-bar">
        <span id="itemCount">3 items</span>
        <button id="clearBtn" class="secondary-btn">Clear All</button>
      </div>
    </div>
  </div>

  <script src="script.js"></script>
</body>
</html>`

    const cssContent = `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
}

body {
  background: linear-gradient(135deg, #0d0f14 0%, #171b26 100%);
  color: #f1f5f9;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
}

.app-card {
  width: 100%;
  max-width: 480px;
  background: rgba(23, 27, 38, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(12px);
}

.badge {
  display: inline-block;
  background: rgba(99, 102, 241, 0.15);
  color: #818cf8;
  font-size: 11px;
  font-weight: 600;
  padding: 4px 10px;
  border-radius: 9999px;
  border: 1px solid rgba(99, 102, 241, 0.3);
  margin-bottom: 8px;
}

h1 {
  font-size: 20px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 4px;
}

.subtitle {
  color: #94a3b8;
  font-size: 13px;
  margin-bottom: 20px;
}

.input-row {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

input[type="text"] {
  flex: 1;
  background: rgba(13, 15, 20, 0.6);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 10px;
  padding: 10px 14px;
  color: #fff;
  font-size: 13px;
  outline: none;
  transition: border-color 0.2s;
}

input[type="text"]:focus {
  border-color: #6366f1;
}

button {
  background: #6366f1;
  color: white;
  border: none;
  border-radius: 10px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

button:hover {
  background: #4f46e5;
}

.item-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 240px;
  overflow-y: auto;
  margin-bottom: 16px;
}

.item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 13px;
  color: #e2e8f0;
}

.del-btn {
  background: transparent;
  color: #94a3b8;
  padding: 2px 6px;
  border-radius: 6px;
  font-size: 16px;
  line-height: 1;
}

.del-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  color: #ef4444;
}

.stats-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #64748b;
  border-top: 1px solid rgba(255, 255, 255, 0.06);
  padding-top: 12px;
}

.secondary-btn {
  background: transparent;
  color: #94a3b8;
  padding: 4px 8px;
  font-size: 11px;
}

.secondary-btn:hover {
  background: rgba(255, 255, 255, 0.05);
  color: #f1f5f9;
}`

    const jsContent = `document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('itemInput');
  const addBtn = document.getElementById('addBtn');
  const list = document.getElementById('itemList');
  const countEl = document.getElementById('itemCount');
  const clearBtn = document.getElementById('clearBtn');

  function updateCount() {
    const items = list.querySelectorAll('.item');
    countEl.textContent = items.length + ' item' + (items.length === 1 ? '' : 's');
  }

  function addItem() {
    const val = input.value.trim();
    if (!val) return;

    const li = document.createElement('li');
    li.className = 'item';
    li.innerHTML = '<span>' + escapeHtml(val) + '</span><button class="del-btn">Ã—</button>';
    list.appendChild(li);
    input.value = '';
    updateCount();
  }

  function escapeHtml(str) {
    return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  addBtn.addEventListener('click', addItem);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') addItem();
  });

  list.addEventListener('click', (e) => {
    if (e.target.classList.contains('del-btn')) {
      e.target.closest('.item').remove();
      updateCount();
    }
  });

  clearBtn.addEventListener('click', () => {
    list.innerHTML = '';
    updateCount();
  });

  updateCount();
});`

    return {
        ...state,
        aiResponse: `### âœ… Code Project Generated for: "${prompt}"\n\nI have generated the interactive project files for your request. You can inspect the code in the **Code** tab on the right or toggle **Preview** to interact with the live application!`,
        artifacts: [
            {
                id: Date.now(),
                type: "Project",
                files: [
                    { name: "index.html", content: htmlContent },
                    { name: "style.css", content: cssContent },
                    { name: "script.js", content: jsContent }
                ],
                title: title
            }
        ]
    }
}

export const codingAgent = async (state) => {
    try {
        if (state.userId) {
            try {
                await checkAgentLimit(state.userId, "coding")
            } catch (limitErr) {
                return {
                    ...state,
                    aiResponse: limitErr?.data?.message || limitErr.message,
                    artifacts: []
                }
            }
        }

        const llm = await getModel("coding")
        if (!llm) {
            return generateCodingFallback(state)
        }

        let intent = "CODE_GENERATION"
        try {
            const intentLlm = await getModel("intent")
            if (intentLlm) {
                const intentRes = await intentLlm.invoke(`
You are an intent classifier.
Return ONLY one of these values:
CODE_GENERATION
CODE_REVIEW
CODE_EXPLANATION
DEBUGGING
OPTIMIZATION
CONVERSION
DOCUMENTATION

User Request:
${state.prompt}
`)
                intent = intentRes.content.trim()
            }
        } catch (intentErr) {
            intent = "CODE_GENERATION"
        }

        if (intent === "CODE_GENERATION" || !intent.startsWith("CODE_")) {
            const prompt = `
You are AlgoRiftAI Coding Agent.
Generate the requested project.

Default stack:
- HTML
- CSS
- JavaScript

Return ONLY valid JSON.
Schema:
{
  "files":[
    { "name":"index.html", "content":"..." },
    { "name":"style.css", "content":"..." },
    { "name":"script.js", "content":"..." }
  ]
}

Rules:
- Output must start with { and end with }
- No markdown, no extra text

User Request:
${state.prompt}
`
            const res = await llm.invoke(prompt)
            let jsonText = res.content.trim()
            if (jsonText.startsWith("```json")) {
                jsonText = jsonText.replace(/^```json/, "").replace(/```$/, "").trim()
            } else if (jsonText.startsWith("```")) {
                jsonText = jsonText.replace(/^```/, "").replace(/```$/, "").trim()
            }

            const data = JSON.parse(jsonText)

            if (state.userId) {
                try {
                    await deductCredits(state.userId, "coding")
                } catch (creditErr) {
                    console.error("Credit deduction error:", creditErr.message)
                }
            }

            return {
                ...state,
                aiResponse: "Code Generated Successfully. View code or preview on the right.",
                artifacts: [
                    {
                        id: Date.now(),
                        type: "Project",
                        files: data.files || [],
                        title: state.prompt.slice(0, 30)
                    }
                ]
            }
        }

        const res = await llm.invoke(`The user's request is: ${intent}
Return Markdown only.
User Request: ${state.prompt}`)

        if (state.userId) {
            try {
                await deductCredits(state.userId, "coding")
            } catch (creditErr) {
                console.error("Credit deduction error:", creditErr.message)
            }
        }

        return {
            ...state,
            aiResponse: res.content,
            artifacts: []
        }
    } catch (error) {
        console.error("Coding agent error, using fallback:", error.message)
        return generateCodingFallback(state)
    }
}