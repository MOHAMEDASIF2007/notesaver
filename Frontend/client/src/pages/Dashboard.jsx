import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import NoteCard from '../components/NoteCard';
import { motion, AnimatePresence } from 'framer-motion';
import { Search } from 'lucide-react';

const Dashboard = () => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [notified, setNotified] = useState(new Set());
    const [toasts, setToasts] = useState([]);
    const notifiedRef = React.useRef(new Set());
    const [notificationPermission, setNotificationPermission] = useState('default');

    useEffect(() => {
        if ('Notification' in window) {
            setNotificationPermission(Notification.permission);
        }
    }, []);

    useEffect(() => {
        fetchNotes();
        if ('Notification' in window && Notification.permission !== 'granted' && Notification.permission !== 'denied') {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        const checkReminders = () => {
            const now = new Date();
            notes.forEach(note => {
                if (note.reminder) {
                    const remDate = new Date(note.reminder);
                    const now = new Date();
                    
                    // Only fire if:
                    // 1. It's past the reminder time
                    // 2. It's within the last 1 minute (so we don't fire old ones)
                    // 3. We haven't notified in this session
                    const oneMinuteAgo = new Date(now.getTime() - 60000);
                    
                    if (now >= remDate && remDate >= oneMinuteAgo && !notifiedRef.current.has(note._id)) {
                        notifiedRef.current.add(note._id);
                        
                        // 1. Browser Notification
                        if ('Notification' in window && Notification.permission === 'granted') {
                            new Notification(`⏰ Reminder: ${note.title}`, { 
                                body: "It's time to check your note!",
                                icon: "/logo192.png" 
                            });
                        }
                        
                        // 2. In-App Toast
                        const newToast = { id: Date.now(), title: note.title, noteId: note._id };
                        setToasts(prev => [...prev, newToast]);
                        
                        // Auto-remove toast after 10 seconds
                        setTimeout(() => {
                            setToasts(prev => prev.filter(t => t.id !== newToast.id));
                        }, 10000);
                    }
                }
            });
        };

        const interval = setInterval(checkReminders, 5000);
        return () => clearInterval(interval);
    }, [notes]);

    const fetchNotes = async () => {
        try {
            const response = await api.get('/notes');
            setNotes(response.data);
        } catch (err) {
            console.error('Failed to fetch notes', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteNote = (id) => {
        setNotes(notes.filter(note => note._id !== id));
    };

    const filteredNotes = notes
        .filter(note => {
            const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                  note.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                  (note.tags && note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase())));
            const matchesCategory = selectedCategory === 'All' || note.category === selectedCategory;
            return matchesSearch && matchesCategory;
        })
        .sort((a, b) => {
            if (a.isPinned === b.isPinned) {
                return new Date(b.createdAt) < new Date(a.createdAt) ? -1 : 1;
            }
            return a.isPinned ? -1 : 1;
        });

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <header className="flex flex-col md:flex-row justify-between items-start mb-12 gap-6 animate-bloom">
                <div>
                    <h1 className="text-5xl font-extrabold text-gray-900 dark:text-white mb-2 font-heading tracking-tight">
                        My <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-pink-500">Notes</span>
                    </h1>
                    <div className="flex items-center gap-4">
                        <p className="text-gray-500 dark:text-gray-400 font-medium">You have {notes.length} thoughts saved</p>
                        <div className="h-4 w-[1px] bg-gray-300 dark:bg-gray-700"></div>
                        <div className="flex items-center gap-2">
                            {notificationPermission === 'granted' ? (
                                <span className="flex items-center gap-1 text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-full">
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                    Reminders Active
                                </span>
                            ) : notificationPermission === 'denied' ? (
                                <span className="flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded-full cursor-help" title="Notifications are blocked by your browser. Please enable them in your site settings.">
                                    Reminders Blocked
                                </span>
                            ) : (
                                <button 
                                    onClick={() => Notification.requestPermission().then(perm => setNotificationPermission(perm))}
                                    className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline"
                                >
                                    Enable Reminders
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                <Link
                    to="/add-note"
                    className="bg-gradient-to-r from-indigo-600 to-pink-500 hover:from-pink-500 hover:to-indigo-600 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-200 dark:shadow-indigo-900/20 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    New Note
                </Link>
            </header>

            <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-10 flex flex-col md:flex-row gap-4 max-w-4xl mx-auto"
            >
                <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pt-2 pointer-events-none pb-2 text-gray-400">
                        <Search className="h-6 w-6" />
                    </div>
                    <input
                        type="text"
                        className="w-full bg-white/60 dark:bg-gray-800/80 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-3xl py-4 pl-14 pr-6 text-lg font-medium text-gray-800 dark:text-gray-100 placeholder-gray-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 dark:focus:ring-pink-500/20 focus:border-indigo-400 dark:focus:border-pink-500 transition-all shadow-sm"
                        placeholder="Search by title, content, or tags..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value)}
                    className="md:w-48 bg-white/60 dark:bg-gray-800/80 backdrop-blur-md border border-gray-200 dark:border-gray-700 rounded-3xl px-6 py-4 text-lg font-medium text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-4 focus:ring-gray-900/10 dark:focus:ring-white/10 transition-all shadow-sm cursor-pointer"
                >
                    <option value="All">All Categories</option>
                    <option value="General">General</option>
                    <option value="Study">Study</option>
                    <option value="Personal">Personal</option>
                    <option value="Work">Work</option>
                    <option value="Ideas">Ideas</option>
                </select>
            </motion.div>

            {filteredNotes.length === 0 ? (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="vibrant-card p-20 text-center bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm border-dashed border-2 border-gray-300 dark:border-gray-700 mx-auto max-w-2xl"
                >
                    <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-pink-100 dark:from-indigo-900/40 dark:to-pink-900/40 rounded-full flex items-center justify-center mx-auto mb-6 text-indigo-500 dark:text-pink-400 shadow-inner">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-2 font-heading">Empty Canvas</h3>
                    <p className="text-gray-500 dark:text-gray-400 mb-8 max-w-sm mx-auto font-medium">Ideas are like stars, you can't touch them but if you follow them they will lead you to your destiny.</p>
                    {notes.length === 0 ? (
                        <Link to="/add-note" className="text-indigo-600 dark:text-indigo-400 font-bold hover:text-pink-500 dark:hover:text-pink-400 text-lg underline decoration-2 underline-offset-8">Start writing now →</Link>
                    ) : (
                        <p className="text-gray-500 dark:text-gray-400 font-bold text-lg">No matching results found.</p>
                    )}
                </motion.div>
            ) : (
                <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    <AnimatePresence>
                        {filteredNotes.map((note) => (
                            <motion.div 
                                layout
                                initial={{ opacity: 0, scale: 0.9 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ duration: 0.2 }}
                                key={note._id}
                            >
                                <NoteCard note={note} onDelete={handleDeleteNote} searchTerm={searchTerm} />
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </motion.div>
            )}
            {/* In-App Toasts Container */}
            <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-3 w-full max-w-md px-4">
                <AnimatePresence>
                    {toasts.map(toast => (
                        <motion.div 
                            key={toast.id}
                            initial={{ opacity: 0, y: -20, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="bg-indigo-600 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-indigo-400"
                        >
                            <div className="flex items-center gap-3">
                                <div className="bg-white/20 p-2 rounded-lg animate-pulse">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-widest opacity-80">Reminder Now</p>
                                    <p className="font-bold">{toast.title}</p>
                                </div>
                            </div>
                            <button 
                                onClick={() => setToasts(prev => prev.filter(t => t.id !== toast.id))}
                                className="p-1 hover:bg-white/10 rounded"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default Dashboard;
