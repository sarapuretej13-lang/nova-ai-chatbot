const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    conversation: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Conversation',
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['user', 'assistant'],
      required: true,
    },
    content: {
      type: String,
      required: [true, 'Message content is required'],
      trim: true,
    },
    // For user personalization: response rating
    rating: {
      type: Number,
      min: 1,
      max: 5,
      default: null,
    },
    // Token usage for AI messages
    tokenUsage: {
      prompt: { type: Number, default: 0 },
      completion: { type: Number, default: 0 },
      total: { type: Number, default: 0 },
    },
    // Uploaded files / images
    attachments: [
      {
        originalName: String,
        filename: String,
        mimetype: String,
        size: Number,
        url: String,
      },
    ],
  },
  { timestamps: true }
);

// Index for efficient conversation history retrieval
messageSchema.index({ conversation: 1, createdAt: 1 });

module.exports = mongoose.model('Message', messageSchema);
