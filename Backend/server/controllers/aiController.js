const Groq = require("groq-sdk");
const fs = require('fs');
const path = require('path');

const getGroqClient = () => {
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey || apiKey === 'your_groq_api_key_here') {
        throw new Error("GROQ_API_KEY is not set. Please add it to your .env file.");
    }
    return new Groq({ apiKey });
};

const MODEL_NAME = "llama-3.3-70b-versatile";
const VISION_MODEL = "llama-3.2-11b-vision-preview";

// @desc    Summarize note content
// @route   POST /api/ai/summarize
const summarizeNote = async (req, res) => {
    try {
        const { content } = req.body;
        if (!content) return res.status(400).json({ message: "Content is required" });

        const groq = getGroqClient();
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Summarize the following notes concisely." },
                { role: "user", content }
            ],
            model: MODEL_NAME,
        });
        
        res.status(200).json({ result: completion.choices[0].message.content });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Convert long notes to points
// @route   POST /api/ai/points
const convertToPoints = async (req, res) => {
    try {
        const { content } = req.body;
        if (!content) return res.status(400).json({ message: "Content is required" });

        const groq = getGroqClient();
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Convert the following text into a structured, easy-to-read list of bullet points. Keep the most important information." },
                { role: "user", content }
            ],
            model: MODEL_NAME,
        });
        
        res.status(200).json({ result: completion.choices[0].message.content });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Generate title
// @route   POST /api/ai/generate-title
const generateTitle = async (req, res) => {
    try {
        const { content } = req.body;
        if (!content) return res.status(400).json({ message: "Content is required" });

        const groq = getGroqClient();
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Generate a short, catchy, and highly relevant title (maximum 6 words) for the following text. Do not include quotes in the output." },
                { role: "user", content }
            ],
            model: MODEL_NAME,
        });
        
        res.status(200).json({ result: completion.choices[0].message.content.trim().replace(/^"|"$/g, '') });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Grammar check
// @route   POST /api/ai/grammar
const grammarCheck = async (req, res) => {
    try {
        const { content } = req.body;
        if (!content) return res.status(400).json({ message: "Content is required" });

        const groq = getGroqClient();
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Correct any spelling, grammar, or punctuation errors in the following text. Return ONLY the corrected text, nothing else." },
                { role: "user", content }
            ],
            model: MODEL_NAME,
        });
        
        res.status(200).json({ result: completion.choices[0].message.content });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Auto tag
// @route   POST /api/ai/tags
const autoTag = async (req, res) => {
    try {
        const { content } = req.body;
        if (!content) return res.status(400).json({ message: "Content is required" });

        const groq = getGroqClient();
        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: "Generate 3 to 5 relevant tags/keywords for the following text. Return them as a comma-separated list ONLY." },
                { role: "user", content }
            ],
            model: MODEL_NAME,
        });
        
        res.status(200).json({ result: completion.choices[0].message.content.trim() });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Generate Quiz
// @route   POST /api/ai/quiz
const generateQuiz = async (req, res) => {
    try {
        const { content } = req.body;
        if (!content) return res.status(400).json({ message: "Content is required" });

        const groq = getGroqClient();
        const completion = await groq.chat.completions.create({
            messages: [
                { 
                    role: "system", 
                    content: `Based on the following notes, generate a 5-question multiple choice quiz. 
                    Format the output as a strict JSON array of objects. Each object must have: 
                    "question" (string), "options" (array of 4 strings), and "correctAnswer" (string matching one of the options).
                    Do NOT wrap the output in markdown blocks like \`\`\`json, just return raw JSON array.` 
                },
                { role: "user", content }
            ],
            model: MODEL_NAME,
            response_format: { type: "json_object" }
        });
        
        let rawText = completion.choices[0].message.content.trim();
        const parsed = JSON.parse(rawText);
        // Groq response_format: "json_object" usually returns a root object. 
        // We might need to extract the array if it's wrapped.
        const quiz = parsed.quiz || (Array.isArray(parsed) ? parsed : Object.values(parsed)[0]);
        
        res.status(200).json({ quiz });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Chatbot interaction
// @route   POST /api/ai/chat
const chatWithNote = async (req, res) => {
    try {
        const { noteContent, userMessage, chatHistory } = req.body;
        if (!userMessage) return res.status(400).json({ message: "User message required" });

        const groq = getGroqClient();
        
        let messages = [
            { 
                role: "system", 
                content: `You are a helpful AI study assistant. Your task is to answer the user's question based on the provided Note Context if available. If the answer is not in the notes, say "I cannot find the answer in your notes, but here is what I know:" and provide a general answer.` 
            }
        ];

        if (noteContent) {
            messages.push({ role: "system", content: `Note Context:\n${noteContent}` });
        } else {
            messages.push({ role: "system", content: "The user has not written any notes yet. Be a general helpful study buddy." });
        }

        if (chatHistory && chatHistory.length > 0) {
            chatHistory.forEach(msg => {
                messages.push({ role: msg.role === "AI" ? "assistant" : "user", content: msg.text });
            });
        }

        messages.push({ role: "user", content: userMessage });

        const completion = await groq.chat.completions.create({
            messages,
            model: MODEL_NAME,
        });

        res.status(200).json({ result: completion.choices[0].message.content.trim() });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    OCR image extraction
// @route   POST /api/ai/ocr
const extractTextFromImage = async (req, res) => {
    try {
        const { fileUrl } = req.body;
        if (!fileUrl) return res.status(400).json({ message: "fileUrl is required" });

        const groq = getGroqClient();

        // Construct absolute path
        const absolutePath = path.join(__dirname, '..', fileUrl);
        if (!fs.existsSync(absolutePath)) {
             return res.status(404).json({ message: "Image file not found on server" });
        }

        const base64Image = Buffer.from(fs.readFileSync(absolutePath)).toString("base64");
        const mimeType = fileUrl.endsWith('.png') ? 'image/png' : 'image/jpeg';

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: "user",
                    content: [
                        { type: "text", text: "Extract all readable text from this image. Return ONLY the text, nothing else. If there is no text, return an empty string." },
                        {
                            type: "image_url",
                            image_url: {
                                url: `data:${mimeType};base64,${base64Image}`,
                            },
                        },
                    ],
                },
            ],
            model: VISION_MODEL,
        });
        
        res.status(200).json({ result: completion.choices[0].message.content });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    summarizeNote,
    convertToPoints,
    generateTitle,
    grammarCheck,
    autoTag,
    generateQuiz,
    chatWithNote,
    extractTextFromImage
};
