import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Pin, CalendarClock, Tag, Folder, Paperclip, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import ViewNoteModal from './ViewNoteModal';

const highlightText = (text, highlight) => {
    if (!highlight || !highlight.trim()) {
      return text;
    }
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);
    return (
      <span>
        {parts.map((part, i) => 
          regex.test(part) ? <mark key={i} className="bg-yellow-200 dark:bg-yellow-600/50 rounded text-black dark:text-white px-1 font-bold">{part}</mark> : part
        )}
      </span>
    );
};

const NoteCard = ({ note, onDelete, searchTerm = '' }) => {
    const navigate = useNavigate();
    const [isViewOpen, setIsViewOpen] = useState(false);

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this note?')) {
            try {
                await api.delete(`/notes/${note._id}`);
                onDelete(note._id);
            } catch (err) {
                console.error('Failed to delete note', err);
            }
        }
    };

    return (
        <>
            <motion.div 
                whileHover={{ y: -5 }}
                className={`vibrant-card h-full flex flex-col group overflow-hidden relative border border-gray-100 dark:border-gray-800 shadow-md ${note.color && note.color !== 'bg-white' ? note.color : 'bg-white dark:bg-slate-800/90'}`}
            >
                <div className="p-8 flex-grow">
                    <div className="flex justify-between items-start mb-4">
                        <h3 
                            onClick={() => setIsViewOpen(true)}
                            className="text-2xl font-bold text-gray-900 dark:text-white line-clamp-1 font-heading group-hover:text-black dark:group-hover:text-indigo-400 transition-colors cursor-pointer"
                        >
                            {highlightText(note.title, searchTerm)}
                        </h3>
                        {note.isPinned && (
                            <div className="bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white p-2 rounded-full transform rotate-12 flex-shrink-0">
                                <Pin className="w-5 h-5" fill="currentColor" />
                            </div>
                        )}
                    </div>
                    <div 
                        onClick={() => setIsViewOpen(true)}
                        className="cursor-pointer"
                    >
                        <p className="text-gray-700 dark:text-gray-100 leading-relaxed font-medium line-clamp-4 mb-4">
                            {highlightText(note.content, searchTerm)}
                        </p>
                    </div>
                    {note.attachments && note.attachments.length > 0 && (
                        <div className="flex items-center gap-2 mb-4 text-sm font-bold text-gray-500 dark:text-gray-400">
                            <Paperclip className="w-4 h-4" /> {note.attachments.length} Attachment(s)
                        </div>
                    )}
                    <div className="flex flex-wrap gap-2 mb-6 text-xs font-semibold">
                        {note.category && note.category !== 'General' && (
                            <span className="flex items-center gap-1 bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 px-2 py-1 rounded-md">
                                <Folder className="w-3 h-3" /> {note.category}
                            </span>
                        )}
                        {note.tags && note.tags.map((tag, idx) => (
                            <span key={idx} className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-2 py-1 rounded-md">
                                <Tag className="w-3 h-3" /> {highlightText(tag, searchTerm)}
                            </span>
                        ))}
                        {note.reminder && (
                            <span className="flex items-center gap-1 bg-purple-100/50 dark:bg-purple-900/30 text-purple-800 dark:text-purple-300 px-2 py-1 rounded-md">
                                <CalendarClock className="w-3 h-3" /> {new Date(note.reminder).toLocaleString([], { dateStyle: 'short', timeStyle: 'short'})}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-4 mt-auto relative z-10">
                        <button
                            onClick={() => setIsViewOpen(true)}
                            className="flex-1 flex items-center justify-center gap-2 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 text-center py-3 rounded-xl font-bold text-sm hover:bg-indigo-600 hover:text-white transition-all active:scale-95 border border-transparent dark:border-indigo-500/20"
                        >
                            <Eye className="w-4 h-4" /> View
                        </button>
                        <button
                            onClick={() => navigate(`/edit-note/${note._id}`)}
                            className="flex-1 bg-gray-100 dark:bg-slate-700/50 text-gray-900 dark:text-slate-100 text-center py-3 rounded-xl font-bold text-sm hover:bg-gray-900 dark:hover:bg-slate-600 hover:text-white transition-all active:scale-95"
                        >
                            Edit
                        </button>
                        <button
                            onClick={handleDelete}
                            className="p-3 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all active:scale-90 border border-transparent dark:border-red-500/20"
                            title="Delete Note"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                            </svg>
                        </button>
                    </div>
                </div>
                {/* Hover Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-br from-gray-900/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none rounded-2xl"></div>
            </motion.div>

            <ViewNoteModal 
                note={note} 
                isOpen={isViewOpen} 
                onClose={() => setIsViewOpen(false)} 
            />
        </>
    );
};

export default NoteCard;

