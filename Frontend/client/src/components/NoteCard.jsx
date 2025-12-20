import React from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const NoteCard = ({ note, onDelete }) => {
    const navigate = useNavigate();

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
        <div className="vibrant-card h-full flex flex-col group overflow-hidden border-t-4 border-t-violet-500 relative">
            <div className="p-8 flex-grow">
                <div className="flex justify-between items-start mb-4">
                    <h3 className="text-2xl font-bold text-gray-900 line-clamp-1 font-heading group-hover:text-violet-600 transition-colors">
                        {note.title}
                    </h3>
                </div>
                <p className="text-gray-600 leading-relaxed font-medium line-clamp-4 mb-6">
                    {note.content}
                </p>
                <div className="flex items-center gap-4 mt-auto relative z-10">
                    <button
                        onClick={() => navigate(`/edit-note/${note._id}`)}
                        className="flex-1 bg-violet-50 text-violet-600 text-center py-3 rounded-xl font-bold text-sm hover:bg-violet-600 hover:text-white transition-all active:scale-95"
                    >
                        Edit
                    </button>
                    <button
                        onClick={handleDelete}
                        className="p-3 bg-red-50 text-red-500 rounded-xl hover:bg-red-500 hover:text-white transition-all active:scale-90"
                        title="Delete Note"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                    </button>
                </div>
            </div>
            {/* Hover Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-br from-violet-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"></div>
        </div>
    );
};

export default NoteCard;
