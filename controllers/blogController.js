import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const generateBlog = async (req, res) => {
    try {
        const { topic } = req.body;

        if (!topic || !topic.trim()) {
            return res.status(400).json({ message: 'Topic is required' });
        }

        const prompt = `Write a well-structured blog post about: "${topic}".
Include a title, an introduction, 3-4 sections with headings, and a conclusion.
Keep the tone professional but engaging. Plain text only, no markdown symbols.`;

        const response = await ai.models.generateContent({
            model: 'gemini-3.5-flash',
            contents: prompt,
        });

        const blog = response.text;

        res.json({ blog });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

export { generateBlog };
