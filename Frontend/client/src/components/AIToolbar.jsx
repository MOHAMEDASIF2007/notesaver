import React, { useState } from 'react';
import { Sparkles, FileText, List, Type, CheckCircle, Tag, HelpCircle, MessageSquare } from 'lucide-react';
import api from '../services/api';
import { motion } from 'framer-motion';

const AIToolbar = ({ content, title, setFormData }) => {
    const [isLoading, setIsLoading] = useState(false);
    const [activeTool, setActiveTool] = useState('');

    const handleAITool = async (toolPath, label) => {
        if (!content && toolPath !== '/generate-title') {
            alert("Please write some content first!");
            return;
        }
        
        setIsLoading(true);
        setActiveTool(label);
        try {
            const response = await api.post(`/ai${toolPath}`, { content: content || title });
            const result = response.data.result;
            
            if (toolPath === '/generate-title') {
                setFormData(prev => ({ ...prev, title: result }));
            } else if (toolPath === '/tags') {
                setFormData(prev => ({ ...prev, tags: result }));
            } else {
                // For summarize, points, grammar: append or replace content
                setFormData(prev => ({ ...prev, content: `${prev.content}\n\n--- AI ${label} ---\n${result}` }));
            }
        } catch (error) {
            console.error(error);
            const backendError = error.response?.data?.message || "Unknown error";
            alert(`AI ${label} failed: ${backendError}`);
        } finally {
            setIsLoading(false);
            setActiveTool('');
        }
    };

    return (
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-4 rounded-xl border border-indigo-100 dark:border-indigo-800/30 mb-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                <h4 className="font-bold text-indigo-900 dark:text-indigo-300">AI Magic Tools</h4>
                {isLoading && <span className="text-xs ml-auto text-indigo-500 animate-pulse">Running {activeTool}...</span>}
            </div>
            
            <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => handleAITool('/summarize', 'Summary')} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-300 rounded-lg hover:shadow-md transition-all border border-gray-200 dark:border-gray-700 disabled:opacity-50">
                    <FileText className="w-4 h-4 text-blue-500" /> Summarize
                </button>
                <button type="button" onClick={() => handleAITool('/points', 'Points')} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-300 rounded-lg hover:shadow-md transition-all border border-gray-200 dark:border-gray-700 disabled:opacity-50">
                    <List className="w-4 h-4 text-green-500" /> Make Points
                </button>
                <button type="button" onClick={() => handleAITool('/generate-title', 'Title')} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-300 rounded-lg hover:shadow-md transition-all border border-gray-200 dark:border-gray-700 disabled:opacity-50">
                    <Type className="w-4 h-4 text-purple-500" /> Auto Title
                </button>
                <button type="button" onClick={() => handleAITool('/grammar', 'Grammar')} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-300 rounded-lg hover:shadow-md transition-all border border-gray-200 dark:border-gray-700 disabled:opacity-50">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> Fix Grammar
                </button>
                <button type="button" onClick={() => handleAITool('/tags', 'Tags')} disabled={isLoading} className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-300 rounded-lg hover:shadow-md transition-all border border-gray-200 dark:border-gray-700 disabled:opacity-50">
                    <Tag className="w-4 h-4 text-rose-500" /> Auto Tag
                </button>
            </div>
        </div>
    );
};

export default AIToolbar;
