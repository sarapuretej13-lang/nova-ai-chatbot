const Conversation = require('../models/Conversation');
const Message = require('../models/Message');
const { getChatCompletion } = require('../services/aiService');

// POST /api/chat/conversations
const createConversation = async (req, res) => {
  try {
    const { title } = req.body;
    const conversation = await Conversation.create({
      user: req.user._id,
      title: title || 'New Conversation',
    });
    res.status(201).json({ conversation });
  } catch (error) {
    res.status(500).json({ message: 'Failed to create conversation', error: error.message });
  }
};

// GET /api/chat/conversations
const getConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ user: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(50);
    res.json({ conversations });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch conversations', error: error.message });
  }
};

// DELETE /api/chat/conversations/:id
const deleteConversation = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }
    await Message.deleteMany({ conversation: conversation._id });
    await conversation.deleteOne();
    res.json({ message: 'Conversation deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete conversation', error: error.message });
  }
};

// GET /api/chat/conversations/:id/messages
const getMessages = async (req, res) => {
  try {
    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    const messages = await Message.find({ conversation: conversation._id })
      .sort({ createdAt: 1 });

    res.json({ messages });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch messages', error: error.message });
  }
};

// POST /api/chat/conversations/:id/messages
const sendMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const files = req.files || [];

    // Must have text OR at least one file
    if ((!content || !content.trim()) && files.length === 0) {
      return res.status(400).json({ message: 'Message content or a file is required' });
    }

    const conversation = await Conversation.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!conversation) {
      return res.status(404).json({ message: 'Conversation not found' });
    }

    // Build attachment metadata
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const attachments = files.map(f => ({
      originalName: f.originalname,
      filename: f.filename,
      mimetype: f.mimetype,
      size: f.size,
      url: `${baseUrl}/uploads/${f.filename}`,
    }));

    // Compose the user-facing content (include filenames if no text given)
    const textContent = content?.trim() ||
      `[Sent ${files.length} file${files.length > 1 ? 's' : ''}: ${files.map(f => f.originalname).join(', ')}]`;

    // Save the user message
    const userMessage = await Message.create({
      conversation: conversation._id,
      user: req.user._id,
      role: 'user',
      content: textContent,
      attachments,
    });

    // Build history for the AI (last 20 messages for context window)
    const history = await Message.find({ conversation: conversation._id })
      .sort({ createdAt: 1 })
      .limit(20)
      .select('role content attachments');

    // Build AI-visible history — append file info so the AI knows what was shared
    const aiHistory = history.map(m => {
      let msgContent = m.content;
      if (m.attachments && m.attachments.length > 0) {
        const fileList = m.attachments.map(a => `${a.originalName} (${a.mimetype})`).join(', ');
        msgContent += `\n[Attached files: ${fileList}]`;
      }
      return { role: m.role, content: msgContent };
    });

    // Get AI response
    const { chatbotName, chatCategory } = req.user.preferences;
    const { content: aiContent, tokenUsage } = await getChatCompletion(
      aiHistory,
      chatbotName,
      chatCategory
    );

    // Save the AI message
    const aiMessage = await Message.create({
      conversation: conversation._id,
      user: req.user._id,
      role: 'assistant',
      content: aiContent,
      tokenUsage,
    });

    // Update conversation's lastMessage and updatedAt
    await Conversation.findByIdAndUpdate(conversation._id, {
      lastMessage: aiContent.slice(0, 100),
      updatedAt: new Date(),
    });

    // Return both messages via HTTP — frontend handles display directly.
    // Do NOT also emit via socket or the frontend will append the message twice.
    res.status(201).json({ userMessage, aiMessage });
  } catch (error) {
    res.status(500).json({ message: 'Failed to send message', error: error.message });
  }
};

// PATCH /api/chat/messages/:id/rate
const rateMessage = async (req, res) => {
  try {
    const { rating } = req.body;
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    const message = await Message.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id, role: 'assistant' },
      { rating },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({ message: 'Message not found' });
    }

    res.json({ message });
  } catch (error) {
    res.status(500).json({ message: 'Failed to rate message', error: error.message });
  }
};

module.exports = {
  createConversation,
  getConversations,
  deleteConversation,
  getMessages,
  sendMessage,
  rateMessage,
};
