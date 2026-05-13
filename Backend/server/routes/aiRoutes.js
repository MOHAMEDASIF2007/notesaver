const express = require('express');
const router = express.Router();
const {
    summarizeNote,
    convertToPoints,
    generateTitle,
    grammarCheck,
    autoTag,
    generateQuiz,
    chatWithNote,
    extractTextFromImage
} = require('../controllers/aiController');

// All AI routes. We don't necessarily need 'protect' here if it's just util functions, but good practice.
router.post('/summarize', summarizeNote);
router.post('/points', convertToPoints);
router.post('/generate-title', generateTitle);
router.post('/grammar', grammarCheck);
router.post('/tags', autoTag);
router.post('/quiz', generateQuiz);
router.post('/chat', chatWithNote);
router.post('/ocr', extractTextFromImage);

module.exports = router;
