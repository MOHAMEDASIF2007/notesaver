const mongoose = require('mongoose');

const noteSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    title: {
        type: String,
        required: [true, 'Please add a title']
    },
    content: {
        type: String,
        required: [true, 'Please add content']
    },
    color: {
        type: String,
        default: 'bg-white'
    },
    isPinned: {
        type: Boolean,
        default: false
    },
    category: {
        type: String,
        default: 'General'
    },
    tags: {
        type: [String],
        default: []
    },
    reminder: {
        type: Date
    },
    attachments: [{
        url: { type: String, required: true },
        type: { type: String, enum: ['image', 'video', 'audio', 'document', 'drawing'], required: true },
        name: { type: String }
    }]
}, {
    timestamps: true
});

module.exports = mongoose.model('Note', noteSchema);
