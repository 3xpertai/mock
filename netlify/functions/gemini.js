exports.handler = async function (event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: JSON.stringify({ error: "Method Not Allowed" }) };
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "Server par GEMINI_API_KEY set nahi hai." })
    };
  }

  try {
    const body = JSON.parse(event.body || "{}");
    const { promptText, imageBase64, imageMime } = body;

    if (!promptText) {
      return { statusCode: 400, body: JSON.stringify({ error: "Prompt missing hai." }) };
    }

    const parts = [{ text: promptText }];
    if (imageBase64 && imageMime) {
      parts.push({
        inline_data: {
          mime_type: imageMime,
          data: imageBase64
        }
      });
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`;

    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: parts }]
      })
    });

    const data = await response.json();

    if (!response.ok) {
      const errMsg = data?.error?.message || `Gemini API Error (${response.status})`;
      return { statusCode: response.status, body: JSON.stringify({ error: errMsg }) };
    }

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    };
  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message || "Server error" })
    };
  }
};
