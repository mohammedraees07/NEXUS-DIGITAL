const express = require('express');
const { GoogleGenAI } = require('@google/genai');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) throw new Error("API Key not found");
  return new GoogleGenAI({ apiKey });
};

// Generate Content
router.post('/generate-content', authMiddleware, async (req, res) => {
  try {
    const { type, topic, tone } = req.body;
    const ai = getClient();
    const prompt = `Act as a world-class digital marketer. Write a ${tone} ${type} about "${topic}". Format using Markdown. Keep it engaging and conversion-focused.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    res.json({ result: response.text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'AI Generation failed' });
  }
});

// SEO Analysis
router.post('/seo-analyze', authMiddleware, async (req, res) => {
  try {
    const { content } = req.body;
    const ai = getClient();
    const prompt = `Analyze the SEO potential of the following text/url: "${content}". 
    Provide a JSON-like response (in Markdown code block) with:
    1. SEO Score (0-100)
    2. Suggested Keywords (array)
    3. Meta Description Suggestion
    4. 3 Actionable Improvements`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    res.json({ result: response.text });
  } catch (err) {
    res.status(500).json({ message: 'Analysis failed' });
  }
});

// Chat Bot
router.post('/chat', async (req, res) => {
  // Note: Chat might be public, so authMiddleware is optional depending on business logic
  try {
    const { history, message, systemContext } = req.body;
    const ai = getClient();
    
    const chat = ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: systemContext || "You are a helpful assistant."
      },
      history: history.map(h => ({ role: h.role, parts: [{ text: h.text }] }))
    });

    const result = await chat.sendMessage({ message });
    res.json({ result: result.text });
  } catch (err) {
    res.status(500).json({ message: 'Chat failed' });
  }
});

module.exports = router;