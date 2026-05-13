import React, { useState, useRef, useCallback } from 'react';
import { Camera, Mic, MicOff, Image as ImageIcon, Video, FileText, PenTool, X, Upload } from 'lucide-react';
import Webcam from 'react-webcam';
import { ReactSketchCanvas } from 'react-sketch-canvas';
import { motion, AnimatePresence } from 'framer-motion';

const AttachmentsManager = ({ attachments, setAttachments, onUpload }) => {
    const [isRecording, setIsRecording] = useState(false);
    const [mediaRecorder, setMediaRecorder] = useState(null);
    const [showCamera, setShowCamera] = useState(false);
    const [showDrawing, setShowDrawing] = useState(false);
    
    const fileInputRef = useRef(null);
    const webcamRef = useRef(null);
    const canvasRef = useRef(null);
    const audioChunksRef = useRef([]);

    const handleFileUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        await uploadFile(file);
    };

    const uploadFile = async (file, overrideType) => {
        const formData = new FormData();
        formData.append('file', file);
        try {
            const result = await onUpload(formData);
            let type = overrideType || 'document';
            if (result.type.startsWith('image/')) type = 'image';
            else if (result.type.startsWith('video/')) type = 'video';
            else if (result.type.startsWith('audio/')) type = 'audio';
            
            setAttachments(prev => [...prev, { url: result.url, type, name: result.name }]);
        } catch (error) {
            console.error("Upload failed", error);
            alert("Upload failed. Make sure the backend is running and supports this file type.");
        }
    };

    const startRecording = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            const recorder = new MediaRecorder(stream);
            audioChunksRef.current = [];
            recorder.ondataavailable = e => {
                if (e.data.size > 0) audioChunksRef.current.push(e.data);
            };
            recorder.onstop = async () => {
                const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
                const file = new File([audioBlob], `voice_note_${Date.now()}.webm`, { type: 'audio/webm' });
                await uploadFile(file, 'audio');
                stream.getTracks().forEach(track => track.stop());
            };
            recorder.start();
            setMediaRecorder(recorder);
            setIsRecording(true);
        } catch (err) {
            console.error("Failed to start recording", err);
            alert("Could not access microphone.");
        }
    };

    const stopRecording = () => {
        if (mediaRecorder && mediaRecorder.state !== 'inactive') {
            mediaRecorder.stop();
            setIsRecording(false);
        }
    };

    const capturePhoto = useCallback(async () => {
        const imageSrc = webcamRef.current.getScreenshot();
        if (imageSrc) {
            const res = await fetch(imageSrc);
            const blob = await res.blob();
            const file = new File([blob], `scan_${Date.now()}.jpg`, { type: 'image/jpeg' });
            await uploadFile(file, 'image');
            setShowCamera(false);
        }
    }, [webcamRef]);

    const saveDrawing = async () => {
        try {
            const imageSrc = await canvasRef.current.exportImage("png");
            const res = await fetch(imageSrc);
            const blob = await res.blob();
            const file = new File([blob], `drawing_${Date.now()}.png`, { type: 'image/png' });
            await uploadFile(file, 'drawing');
            setShowDrawing(false);
        } catch (err) {
            console.error("Failed to save drawing", err);
        }
    };

    const removeAttachment = (index) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const extractText = async (fileUrl) => {
        try {
            alert("Extracting text... this may take a few seconds.");
            const response = await fetch('http://localhost:5000/api/ai/ocr', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileUrl })
            });
            const data = await response.json();
            if (data.result) {
                alert("Extracted Text:\n\n" + data.result);
                // Also copy to clipboard for convenience
                navigator.clipboard.writeText(data.result);
            } else {
                alert("No text found or extraction failed.");
            }
        } catch (err) {
            console.error("OCR failed", err);
            const backendError = err.response?.data?.message || err.message || "Unknown error";
            alert(`OCR Failed: ${backendError}`);
        }
    };

    return (
        <div className="w-full">
            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 ml-1 uppercase tracking-wider">Multimedia Attachments</label>
            
            <div className="flex flex-wrap gap-3 mb-4">
                <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    onChange={handleFileUpload} 
                    accept="image/*,video/*,audio/*,.pdf,.doc,.docx,.txt"
                />
                
                <button type="button" onClick={() => fileInputRef.current.click()} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm">
                    <Upload className="w-4 h-4" /> Upload File
                </button>
                
                <button type="button" onClick={isRecording ? stopRecording : startRecording} className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-colors shadow-sm ${isRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'}`}>
                    {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                    {isRecording ? 'Stop Recording' : 'Voice Note'}
                </button>

                <button type="button" onClick={() => setShowCamera(true)} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm">
                    <Camera className="w-4 h-4" /> Camera Scan
                </button>

                <button type="button" onClick={() => setShowDrawing(true)} className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors shadow-sm">
                    <PenTool className="w-4 h-4" /> Sketch / Draw
                </button>
            </div>

            {/* Attachments List */}
            {attachments.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                    {attachments.map((att, idx) => (
                        <div key={idx} className="relative group rounded-xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 aspect-square flex flex-col items-center justify-center">
                            <button type="button" onClick={() => removeAttachment(idx)} className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                <X className="w-4 h-4" />
                            </button>
                            {att.type === 'image' || att.type === 'drawing' ? (
                                <>
                                    <img src={`http://localhost:5000${att.url}`} alt={att.name} className="w-full h-full object-cover" />
                                    <button type="button" onClick={() => extractText(att.url)} className="absolute bottom-2 left-2 right-2 p-1 bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-bold rounded-lg opacity-0 group-hover:opacity-100 transition-opacity z-10 backdrop-blur-sm shadow-sm">
                                        Extract Text (OCR)
                                    </button>
                                </>
                            ) : att.type === 'video' ? (
                                <div className="text-center p-2"><Video className="w-8 h-8 mx-auto mb-2 text-blue-500" /><span className="text-xs break-all line-clamp-2">{att.name}</span></div>
                            ) : att.type === 'audio' ? (
                                <div className="text-center p-2"><Mic className="w-8 h-8 mx-auto mb-2 text-green-500" /><span className="text-xs break-all line-clamp-2">{att.name || 'Voice Note'}</span></div>
                            ) : (
                                <div className="text-center p-2"><FileText className="w-8 h-8 mx-auto mb-2 text-purple-500" /><span className="text-xs break-all line-clamp-2">{att.name}</span></div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Modals */}
            <AnimatePresence>
                {showCamera && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 w-full max-w-2xl">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold dark:text-white">Camera Scan</h3>
                                <button type="button" onClick={() => setShowCamera(false)} className="p-2 text-gray-500 hover:text-red-500"><X className="w-6 h-6" /></button>
                            </div>
                            <div className="rounded-xl overflow-hidden bg-black mb-4">
                                <Webcam
                                    audio={false}
                                    ref={webcamRef}
                                    screenshotFormat="image/jpeg"
                                    videoConstraints={{ facingMode: "environment" }}
                                    className="w-full h-auto"
                                />
                            </div>
                            <button type="button" onClick={capturePhoto} className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl flex justify-center items-center gap-2">
                                <Camera className="w-6 h-6" /> Capture Photo
                            </button>
                        </div>
                    </motion.div>
                )}

                {showDrawing && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
                        <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 w-full max-w-4xl h-[80vh] flex flex-col">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-xl font-bold dark:text-white">Sketch Pad / Handwriting</h3>
                                <button type="button" onClick={() => setShowDrawing(false)} className="p-2 text-gray-500 hover:text-red-500"><X className="w-6 h-6" /></button>
                            </div>
                            <div className="flex-grow rounded-xl overflow-hidden border-2 border-gray-200 dark:border-gray-700 bg-white">
                                <ReactSketchCanvas
                                    ref={canvasRef}
                                    strokeWidth={4}
                                    strokeColor="black"
                                    canvasColor="transparent"
                                />
                            </div>
                            <div className="flex gap-4 mt-4">
                                <button type="button" onClick={() => canvasRef.current.clearCanvas()} className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white font-bold rounded-xl">Clear</button>
                                <button type="button" onClick={() => canvasRef.current.undo()} className="px-6 py-3 bg-gray-200 dark:bg-gray-800 text-gray-800 dark:text-white font-bold rounded-xl">Undo</button>
                                <button type="button" onClick={saveDrawing} className="flex-grow py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl flex justify-center items-center gap-2">
                                    <PenTool className="w-5 h-5" /> Save Drawing
                                </button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AttachmentsManager;
