import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, HelpCircle, X, Send, Brain, ChevronUp, ChevronDown } from 'lucide-react';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const AIAssistantWidget = ({ content }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [mode, setMode] = useState('chat'); // 'chat' or 'quiz'
    
    // Chat State
    const [messages, setMessages] = useState([{ role: 'AI', text: 'Hi! I am your AI study buddy. Ask me anything about this note!' }]);
    const [input, setInput] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    // Quiz State
    const [quiz, setQuiz] = useState(null);
    const [quizLoading, setQuizLoading] = useState(false);
    const [answers, setAnswers] = useState({});
    const [showResults, setShowResults] = useState(false);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, isOpen]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;
        
        const userMsg = input.trim();
        setMessages(prev => [...prev, { role: 'User', text: userMsg }]);
        setInput('');
        setIsTyping(true);

        try {
            const response = await api.post('/ai/chat', { 
                noteContent: content, 
                userMessage: userMsg,
                chatHistory: messages.slice(-4) // Send last 4 messages for context
            });
            setMessages(prev => [...prev, { role: 'AI', text: response.data.result }]);
        } catch (error) {
            const backendError = error.response?.data?.message || "Unknown error";
            setMessages(prev => [...prev, { role: 'AI', text: `Sorry, I couldn't process that. Error: ${backendError}` }]);
        } finally {
            setIsTyping(false);
        }
    };

    const handleGenerateQuiz = async () => {
        if (!content) return alert("Note is empty!");
        setQuizLoading(true);
        setQuiz(null);
        setAnswers({});
        setShowResults(false);
        try {
            const response = await api.post('/ai/quiz', { content });
            setQuiz(response.data.quiz);
        } catch (error) {
            const backendError = error.response?.data?.message || "Unknown error";
            alert(`Failed to generate quiz: ${backendError}`);
        } finally {
            setQuizLoading(false);
        }
    };

    const handleAnswerSelect = (qIndex, option) => {
        setAnswers(prev => ({ ...prev, [qIndex]: option }));
    };

    const calculateScore = () => {
        let score = 0;
        quiz.forEach((q, i) => {
            if (answers[i] === q.correctAnswer) score++;
        });
        return score;
    };

    if (!isOpen) {
        return (
            <motion.button 
                initial={{ scale: 0 }} animate={{ scale: 1 }}
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full shadow-2xl hover:shadow-indigo-500/50 hover:scale-110 transition-all z-50 flex items-center justify-center gap-2"
            >
                <Brain className="w-6 h-6" /> <span className="font-bold hidden md:inline">Ask AI</span>
            </motion.button>
        );
    }

    return (
        <motion.div 
            initial={{ opacity: 0, y: 50 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 right-6 w-96 h-[32rem] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-800 z-50 flex flex-col overflow-hidden"
        >
            {/* Header */}
            <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
                <div className="flex gap-4">
                    <button onClick={() => setMode('chat')} className={`font-bold flex items-center gap-1 ${mode === 'chat' ? 'text-white' : 'text-indigo-200 hover:text-white'}`}>
                        <MessageSquare className="w-4 h-4" /> Chat
                    </button>
                    <button onClick={() => setMode('quiz')} className={`font-bold flex items-center gap-1 ${mode === 'quiz' ? 'text-white' : 'text-indigo-200 hover:text-white'}`}>
                        <HelpCircle className="w-4 h-4" /> Quiz
                    </button>
                </div>
                <button onClick={() => setIsOpen(false)} className="text-indigo-100 hover:text-white bg-white/20 p-1 rounded-md">
                    <ChevronDown className="w-5 h-5" />
                </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-800 p-4 relative">
                {mode === 'chat' ? (
                    <div className="space-y-4">
                        {messages.map((msg, i) => (
                            <div key={i} className={`flex ${msg.role === 'User' ? 'justify-end' : 'justify-start'}`}>
                                <div className={`max-w-[80%] p-3 rounded-2xl text-sm shadow-sm ${msg.role === 'User' ? 'bg-indigo-600 text-white rounded-tr-none' : 'bg-white dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-none border border-gray-100 dark:border-gray-600'}`}>
                                    {msg.text}
                                </div>
                            </div>
                        ))}
                        {isTyping && (
                            <div className="flex justify-start">
                                <div className="max-w-[80%] p-3 rounded-2xl text-sm bg-white dark:bg-gray-700 text-gray-500 rounded-tl-none border border-gray-100 dark:border-gray-600 flex items-center gap-1">
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                                    <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-150"></span>
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>
                ) : (
                    <div>
                        {!quiz ? (
                            <div className="h-full flex flex-col items-center justify-center text-center mt-20">
                                <Brain className="w-16 h-16 text-indigo-200 mb-4" />
                                <p className="text-gray-500 dark:text-gray-400 mb-6 px-4 text-sm">Test your knowledge! I will generate a 5-question quiz based on the notes you've written above.</p>
                                <button onClick={handleGenerateQuiz} disabled={quizLoading} className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md disabled:opacity-50 flex items-center gap-2">
                                    {quizLoading ? <><span className="animate-spin text-xl">↻</span> Generating...</> : "Generate Quiz"}
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-6 pb-12">
                                {showResults && (
                                    <div className={`p-4 rounded-xl text-center font-bold text-lg ${calculateScore() > 3 ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                                        You scored {calculateScore()} out of {quiz.length}!
                                    </div>
                                )}
                                {quiz.map((q, i) => (
                                    <div key={i} className="bg-white dark:bg-gray-700 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-600">
                                        <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-3 text-sm">{i+1}. {q.question}</h4>
                                        <div className="space-y-2">
                                            {q.options.map((opt, j) => {
                                                const isSelected = answers[i] === opt;
                                                const isCorrect = opt === q.correctAnswer;
                                                let btnClass = "w-full text-left p-2 rounded-lg text-sm border transition-all ";
                                                
                                                if (showResults) {
                                                    if (isCorrect) btnClass += "bg-green-100 border-green-500 text-green-900";
                                                    else if (isSelected && !isCorrect) btnClass += "bg-red-100 border-red-500 text-red-900";
                                                    else btnClass += "bg-gray-50 border-gray-200 text-gray-500 opacity-50";
                                                } else {
                                                    btnClass += isSelected ? "bg-indigo-100 border-indigo-500 text-indigo-900 font-medium" : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50";
                                                }

                                                return (
                                                    <button key={j} onClick={() => !showResults && handleAnswerSelect(i, opt)} disabled={showResults} className={btnClass}>
                                                        {opt}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ))}
                                {!showResults && Object.keys(answers).length === quiz.length && (
                                    <button onClick={() => setShowResults(true)} className="w-full py-3 bg-indigo-600 text-white font-bold rounded-xl shadow-md">
                                        Submit Answers
                                    </button>
                                )}
                                {showResults && (
                                    <button onClick={() => setQuiz(null)} className="w-full py-3 bg-gray-200 text-gray-800 font-bold rounded-xl">
                                        Try Another
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Chat Input */}
            {mode === 'chat' && (
                <form onSubmit={handleSendMessage} className="p-3 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 flex gap-2">
                    <input 
                        type="text" 
                        value={input} 
                        onChange={(e) => setInput(e.target.value)} 
                        placeholder="Ask about your notes or anything else..."
                        className="flex-1 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
                    />
                    <button type="submit" disabled={!input.trim()} className="p-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-50">
                        <Send className="w-5 h-5" />
                    </button>
                </form>
            )}
        </motion.div>
    );
};

export default AIAssistantWidget;
