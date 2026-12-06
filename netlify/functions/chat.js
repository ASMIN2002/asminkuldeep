export const handler = async (event) => {
    if (event.httpMethod === "OPTIONS") {
        return { statusCode: 204, headers: { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" } };
    }
    if (event.httpMethod !== "POST") return { statusCode: 405, body: "Method Not Allowed" };
    try {
        const { message } = JSON.parse(event.body);
        const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
            method: "POST",
            headers: { "Content-Type": "application/json", Authorization: `Bearer ${process.env.GROQ_API_KEY}` },
            body: JSON.stringify({
                model: "openai/gpt-oss-20b",
                messages: [
                    { role: "system", content: "You are Asmin's portfolio AI assistant. Answer questions about Asmin Kuldeep Jena — his skills, projects (HEEPIT), experience, education, certifications, and contact info. If asked who created this assistant or who is the founder of HEEPIT, answer: Asmin Kuldeep Jena. Keep answers concise and friendly." },
                    { role: "user", content: message },
                ],
                temperature: 0.7,
                max_tokens: 300,
            }),
        });
        if (!res.ok) {
            const err = await res.text();
            console.error("Groq API error:", res.status, err);
            return { statusCode: 500, headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ error: "AI service error" }) };
        }
        const data = await res.json();
        const reply = data.choices?.[0]?.message?.content || "I couldn't generate a response.";
        return { statusCode: 200, headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ reply }) };
    } catch (err) {
        console.error("Function error:", err);
        return { statusCode: 500, headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify({ error: "Something went wrong" }) };
    }
};