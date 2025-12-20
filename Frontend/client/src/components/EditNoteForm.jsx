import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

const EditNoteForm = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const [formData, setFormData] = useState({
        title: '',
        content: '',
    });

    useEffect(() => {
        const fetchNote = async () => {
            try {
                const response = await api.get(`/notes/${id}`);
                setFormData({
                    title: response.data.title,
                    content: response.data.content,
                });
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

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await api.put(`/notes/${id}`, formData);
            navigate('/dashboard');
        } catch (err) {
            console.error('Failed to update note', err);
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-12">
            <div className="vibrant-card overflow-hidden animate-bloom">
                <div className="h-2 bg-gradient-to-r from-violet-600 via-pink-500 to-cyan-500"></div>
                <div className="p-10">
                    <header className="mb-10 text-center">
                        <h2 className="text-4xl font-extrabold text-gray-900 mb-2 font-heading tracking-tight">Refine <span className="text-gradient">Thought</span></h2>
                        <p className="text-gray-500 font-medium italic">"Ever tried. Ever failed. No matter. Try again. Fail again. Fail better."</p>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-3 ml-1 uppercase tracking-wider">Title</label>
                            <input
                                type="text"
                                name="title"
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-xl font-bold text-gray-900 placeholder-gray-300 focus:outline-none transition-all shadow-sm"
                                placeholder="Give your thought a name..."
                                value={formData.title}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-gray-700 mb-3 ml-1 uppercase tracking-wider">Content</label>
                            <textarea
                                name="content"
                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-6 py-4 text-lg text-gray-700 placeholder-gray-300 focus:outline-none transition-all shadow-sm min-h-[300px] resize-none"
                                placeholder="What's on your mind? Spill the ink..."
                                value={formData.content}
                                onChange={handleChange}
                                required
                            ></textarea>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-4 pt-4">
                            <button
                                type="submit"
                                className="flex-1 bg-gradient-to-r from-violet-600 to-pink-500 hover:from-violet-500 hover:to-pink-400 text-white font-bold py-4 rounded-2xl shadow-xl shadow-violet-100 transition-all hover:-translate-y-1 active:scale-95 text-lg"
                            >
                                Update Thought
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('/dashboard')}
                                className="sm:px-8 py-4 bg-gray-50 text-gray-500 font-bold rounded-2xl hover:bg-gray-100 transition-all active:scale-95"
                            >
                                Go Back
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
};

export default EditNoteForm;
