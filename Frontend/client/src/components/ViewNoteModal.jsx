import React from 'react';
import { X, CalendarClock, Tag, Folder, Paperclip, Edit3, Download, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AIAssistantWidget from './AIAssistantWidget';
import { useNavigate } from 'react-router-dom';

const ViewNoteModal = ({ note, isOpen, onClose }) => {
    const navigate = useNavigate();

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-6">
                {/* Backdrop */}
                <motion.div 
                    initial={{ opacity: 0 }} 
                    animate={{ opacity: 1 }} 
                    exit={{ opacity: 0 }}
                    onClick={onClose}
                    className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
                ></motion.div>

                {/* Modal Container */}
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9, y: 20 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9, y: 20 }}
                    className={`relative w-full max-w-4xl max-h-[90vh] overflow-hidden rounded-3xl shadow-2xl flex flex-col ${note.color && note.color !== 'bg-white' ? note.color : 'bg-white dark:bg-slate-900'}`}
                >
                    {/* Decorative Header Bar */}
                    <div className="h-2 w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500"></div>

                    {/* Header */}
                    <div className="flex items-center justify-between p-6 border-b border-gray-100/20">
                        <div className="flex items-center gap-3">
                             {note.category && note.category !== 'General' && (
                                <span className="flex items-center gap-1 bg-white/40 dark:bg-black/20 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200">
                                    <Folder className="w-3 h-3" /> {note.category}
                                </span>
                            )}
                            {note.reminder && (
                                <span className="flex items-center gap-1 bg-purple-100/50 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-3 py-1 rounded-full text-xs font-bold">
                                    <CalendarClock className="w-3 h-3" /> {new Date(note.reminder).toLocaleString()}
                                </span>
                            )}
                        </div>
                        <button 
                            onClick={onClose}
                            className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors text-gray-500 dark:text-gray-400"
                        >
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex-1 overflow-y-auto p-8 sm:p-10 custom-scrollbar">
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-900 dark:text-white mb-6 font-heading leading-tight">
                            {note.title}
                        </h1>

                        <div className="prose prose-lg dark:prose-invert max-w-none mb-10">
                            <p className="text-gray-800 dark:text-gray-100 whitespace-pre-wrap leading-relaxed text-lg font-medium">
                                {note.content}
                            </p>
                        </div>

                        {/* Attachments Section */}
                        {note.attachments && note.attachments.length > 0 && (
                            <div className="mt-12 pt-8 border-t border-gray-100/20">
                                <h4 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest mb-6 flex items-center gap-2">
                                    <Paperclip className="w-4 h-4" /> Attachments ({note.attachments.length})
                                </h4>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {note.attachments.map((file, idx) => (
                                        <div key={idx} className="flex items-center justify-between p-4 bg-white/40 dark:bg-black/20 backdrop-blur-sm rounded-2xl border border-white/20 shadow-sm group">
                                            <div className="flex items-center gap-3 overflow-hidden">
                                                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/40 rounded-xl flex items-center justify-center text-indigo-600 dark:text-indigo-400 flex-shrink-0">
                                                    <FileIcon filename={file.name} />
                                                </div>
                                                <div className="overflow-hidden">
                                                    <p className="text-sm font-bold text-gray-800 dark:text-gray-200 truncate">{file.name}</p>
                                                    <p className="text-xs text-gray-500">{file.type}</p>
                                                </div>
                                            </div>
                                            <a 
                                                href={`http://localhost:5000/${file.path}`} 
                                                target="_blank" 
                                                rel="noopener noreferrer"
                                                className="p-2 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-all"
                                                title="View Attachment"
                                            >
                                                <ExternalLink className="w-5 h-5" />
                                            </a>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tags Section */}
                        {note.tags && note.tags.length > 0 && (
                            <div className="mt-8 flex flex-wrap gap-2">
                                {note.tags.map((tag, idx) => (
                                    <span key={idx} className="flex items-center gap-1 bg-white/50 dark:bg-black/30 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-full text-xs font-bold border border-white/20">
                                        <Tag className="w-3 h-3" /> {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer Actions */}
                    <div className="p-6 bg-black/5 dark:bg-white/5 border-t border-gray-100/10 flex items-center justify-between">
                        <p className="text-xs font-bold text-gray-500 dark:text-gray-400">
                            Last Updated: {new Date(note.updatedAt).toLocaleDateString()}
                        </p>
                        <div className="flex gap-3">
                            <button 
                                onClick={() => navigate(`/edit-note/${note._id}`)}
                                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg shadow-indigo-500/20 transition-all active:scale-95"
                            >
                                <Edit3 className="w-4 h-4" /> Edit Thought
                            </button>
                        </div>
                    </div>

                    {/* Integrated AI Assistant */}
                    <AIAssistantWidget content={note.content} />
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

const FileIcon = ({ filename }) => {
    const ext = filename.split('.').pop().toLowerCase();
    if (['jpg', 'jpeg', 'png', 'gif'].includes(ext)) return <Download className="w-5 h-5" />;
    if (ext === 'pdf') return <Download className="w-5 h-5" />;
    return <Paperclip className="w-5 h-5" />;
};

export default ViewNoteModal;
