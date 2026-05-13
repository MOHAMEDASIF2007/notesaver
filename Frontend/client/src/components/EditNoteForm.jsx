import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';
import { motion } from 'framer-motion';
import { Pin, Check, Palette, Mic, MicOff } from 'lucide-react';
import AttachmentsManager from './AttachmentsManager';
import AIToolbar from './AIToolbar';
import AIAssistantWidget from './AIAssistantWidget';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const mic = SpeechRecognition ? new SpeechRecognition() : null;
if (mic) {
    mic.continuous = true;
    mic.interimResults = true;
    mic.lang = 'en-US';
}

const colors = [
    { name: 'Default', value: 'bg-white' },
    { name: 'Rose', value: 'bg-rose-100' },
    { name: 'Amber', value: 'bg-amber-100' },
    { name: 'Emerald', value: 'bg-emerald-100' },
    { name: 'Sky', value: 'bg-sky-100' },
    { name: 'Violet', value: 'bg-violet-100' },
    { name: 'Fuchsia', value: 'bg-fuchsia-100' },
    { name: 'Indigo', value: 'bg-indigo-100' }
];

const EditNoteForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [formData, setFormData] = useState({
        title: '',
        content: '',
        color: 'bg-white',
        isPinned: false,
        category: 'General',
        tags: '',
        reminder: ''
    });
    const [attachments, setAttachments] = useState([]);
    const [isListening, setIsListening] = useState(false);

    useEffect(() => {
        if (!mic) return;
        const handleResult = (e) => {
            const transcript = Array.from(e.results)
                .map(result => result[0])
                .map(result => result.transcript)
                .join('');
            setFormData(prev => ({ ...prev, content: prev.content + (prev.content ? ' ' : '') + transcript }));
        };
        mic.onresult = handleResult;
        mic.onerror = (e) => console.error(e);
        return () => {
            mic.onresult = null;
            mic.onerror = null;
        };
    }, []);

    const toggleListen = () => {
        if (isListening) {
            mic.stop();
        } else {
            mic.start();
        }
        setIsListening(!isListening);
    };

    useEffect(() => {
        const fetchNote = async () => {
            try {
                const response = await api.get(`/notes/${id}`);
                setFormData({
                    title: response.data.title,
                    content: response.data.content,
                    color: response.data.color || 'bg-white',
                    isPinned: response.data.isPinned || false,
                    category: response.data.category || 'General',
                    tags: Array.isArray(response.data.tags) ? response.data.tags.join(', ') : '',
                    reminder: response.data.reminder ? new Date(new Date(response.data.reminder).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : ''
                });
                if (response.data.attachments) {
                    setAttachments(response.data.attachments);
                }
            } catch (err) {
                console.error('Failed to fetch note', err);
                navigate('/dashboard');
            }
        };
        fetchNote();
    }, [id, navigate]);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleColorChange = (colorValue) => {
        setFormData({ ...formData, color: colorValue });
    };

    const togglePin = () => {
        setFormData({ ...formData, isPinned: !formData.isPinned });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Convert local reminder time to UTC ISO string before saving
            const submissionData = { ...formData };
            if (submissionData.reminder) {
                submissionData.reminder = new Date(submissionData.reminder).toISOString();
            }

            await api.put(`/notes/${id}`, { ...submissionData, attachments });
            navigate('/dashboard');
        } catch (err) {
            console.error('Failed to update note', err);
        }
    };

    const handleUpload = async (uploadFormData) => {
        const response = await api.post('/upload', uploadFormData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    };

    return (
        <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-3xl mx-auto px-4 py-12"
        >
            <div className={`vibrant-card overflow-hidden transition-colors duration-300 ${formData.color && !formData.color.includes('bg-white') ? formData.color : 'bg-white dark:bg-gray-800'} border border-gray-100 dark:border-gray-700 shadow-xl`}>
                <div className="h-2 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>
                <div className="p-10">
                    <header className="mb-10 flex justify-between items-start">
                        <div>
                            <h2 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2 font-heading tracking-tight">Refine <span className="text-gray-700 dark:text-gray-400">Note</span></h2>
                            <p className="text-gray-500 dark:text-gray-400 font-medium italic">"Ever tried. Ever failed. No matter. Try again. Fail again. Fail better."</p>
                        </div>
                        <button
                            type="button"
                            onClick={togglePin}
                            className={`p-3 rounded-full transition-all flex items-center justify-center gap-2 font-bold shadow-sm ${formData.isPinned ? 'bg-gray-900 dark:bg-gray-700 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'} active:scale-95`}
                            title="Pin Note"
                        >
                            <Pin className="w-5 h-5" fill={formData.isPinned ? 'currentColor' : 'none'} />
                        </button>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-3 ml-1 uppercase tracking-wider">Title</label>
                            <input
                                type="text"
                                name="title"
                                className="w-full bg-white/60 backdrop-blur-md border border-gray-200/50 rounded-2xl px-6 py-4 text-xl font-bold text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 transition-all shadow-sm"
                                placeholder="Give your thought a name..."
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        
                        <div>
                            <div className="flex justify-between items-end mb-3">
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 ml-1 uppercase tracking-wider">Content</label>
                                {mic && (
                                    <button 
                                        type="button" 
                                        onClick={toggleListen}
                                        className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-bold transition-all shadow-sm ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'}`}
                                        title={isListening ? 'Stop Listening' : 'Start Listening (Voice to Text)'}
                                    >
                                        {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                                        {isListening ? 'Listening...' : 'Dictate'}
                                    </button>
                                )}
                            </div>
                            <textarea
                                name="content"
                                className="w-full bg-white/60 dark:bg-gray-800/60 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50 rounded-2xl px-6 py-4 text-lg text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-300 dark:focus:ring-gray-500 transition-all shadow-sm min-h-[250px] resize-none"
                                placeholder="What's on your mind? Spill the ink..."
                                value={formData.content}
                                onChange={handleChange}
                                required
                            ></textarea>
                        </div>
                        
                        <AIToolbar content={formData.content} title={formData.title} setFormData={setFormData} />
                        
                        <AttachmentsManager 
                            attachments={attachments} 
                            setAttachments={setAttachments} 
                            onUpload={handleUpload} 
                        />

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 ml-1 uppercase tracking-wider">Category</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className="w-full bg-white/60 dark:bg-gray-800/60 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50 rounded-2xl px-6 py-4 text-lg text-gray-800 dark:text-gray-200 focus:outline-none cursor-pointer"
                                >
                                    <option value="General">General</option>
                                    <option value="Study">Study</option>
                                    <option value="Personal">Personal</option>
                                    <option value="Work">Work</option>
                                    <option value="Ideas">Ideas</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 ml-1 uppercase tracking-wider">Tags</label>
                                <input
                                    type="text"
                                    name="tags"
                                    className="w-full bg-white/60 dark:bg-gray-800/60 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50 rounded-2xl px-6 py-4 text-lg text-gray-800 dark:text-gray-200 placeholder-gray-400 focus:outline-none"
                                    placeholder="e.g. important, exam, urgent"
                                    value={formData.tags}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 ml-1 uppercase tracking-wider">Set Reminder</label>
                            <input
                                type="datetime-local"
                                name="reminder"
                                value={formData.reminder}
                                onChange={handleChange}
                                className="w-full bg-white/60 dark:bg-gray-800/60 backdrop-blur-md border border-gray-200/50 dark:border-gray-700/50 rounded-2xl px-6 py-4 text-lg text-gray-800 dark:text-gray-200 focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-sm font-bold text-gray-700 mb-3 ml-1 uppercase tracking-wider">
                                <Palette className="w-4 h-4" /> Color Theme
                            </label>
                            <div className="flex flex-wrap gap-4">
                                {colors.map(color => (
                                    <button
                                        type="button"
                                        key={color.value}
                                        onClick={() => handleColorChange(color.value)}
                                        className={`w-12 h-12 rounded-full border-2 transition-all flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-gray-900 dark:focus:ring-gray-100 focus:ring-offset-2 dark:focus:ring-offset-gray-900 hover:scale-110 active:scale-95 shadow-sm ${color.value.includes('bg-white') ? 'bg-white border-gray-200 dark:bg-gray-800 dark:border-gray-600' : `${color.value} border-transparent`}`}
                                        title={color.name}
                                    >
                                        {formData.color === color.value && <Check className="w-5 h-5 text-gray-700" />}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-gradient-to-r from-indigo-600 to-pink-500 hover:from-pink-500 hover:to-indigo-600 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20 transition-all hover:-translate-y-1 active:scale-95 text-lg"
                            >
                                Update Thought
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/dashboard')}
                                className="sm:px-8 py-4 bg-white/80 dark:bg-gray-800 dark:text-gray-300 text-gray-600 font-bold border border-gray-200/50 dark:border-gray-700 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-all active:scale-95 shadow-sm hover:shadow"
                            >
                                Go Back
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <AIAssistantWidget content={formData.content} />
        </motion.div>
    );
};

export default EditNoteForm;
