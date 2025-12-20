import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import NoteCard from '../components/NoteCard';

const Dashboard = () => {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchNotes();
    }, []);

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

    if (loading) {
        return (
            <div className="flex justify-center items-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6 animate-bloom">
                <div>
                    <h1 className="text-5xl font-extrabold text-gray-900 mb-2 font-heading tracking-tight">
                        My <span className="text-gradient">Notes</span>
                    </h1>
                    <p className="text-gray-500 font-medium">You have {notes.length} thoughts saved</p>
                </div>
                <Link
                    to="/add-note"
                    className="bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-500 hover:to-pink-400 text-white px-8 py-4 rounded-2xl font-bold shadow-xl shadow-violet-100 transition-all hover:-translate-y-1 active:scale-95 flex items-center gap-2"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    New Note
                </Link>
            </header>

            {notes.length === 0 ? (
                <div className="vibrant-card p-20 text-center animate-slide-up bg-white/50 backdrop-blur-sm border-dashed border-2 border-violet-200">
                    <div className="w-24 h-24 bg-violet-50 rounded-full flex items-center justify-center mx-auto mb-6 text-violet-400">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                        </svg>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mb-2 font-heading">Empty Canvas</h3>
                    <p className="text-gray-500 mb-8 max-w-sm mx-auto font-medium">Ideas are like stars, you can't touch them but if you follow them they will lead you to your destiny.</p>
                    <Link to="/add-note" className="text-violet-600 font-bold hover:text-violet-500 text-lg underline decoration-2 underline-offset-8">Start writing now →</Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {notes.map((note, index) => (
                        <div key={note._id} className="animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                            <NoteCard note={note} onDelete={handleDeleteNote} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Dashboard;
