import api from './api';

export interface Attachment {
  originalName: string;
  filename: string;
  mimetype: string;
  size: number;
  url: string;
}

export interface Conversation {
  _id: string;
  title: string;
  lastMessage: string;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  _id: string;
  conversation: string;
  role: 'user' | 'assistant';
  content: string;
  rating: number | null;
  attachments?: Attachment[];
  createdAt: string;
}

export const chatService = {
  async createConversation(title?: string): Promise<{ conversation: Conversation }> {
    const { data } = await api.post<{ conversation: Conversation }>('/chat/conversations', { title });
    return data;
  },

  async getConversations(): Promise<{ conversations: Conversation[] }> {
    const { data } = await api.get<{ conversations: Conversation[] }>('/chat/conversations');
    return data;
  },

  async deleteConversation(id: string): Promise<void> {
    await api.delete(`/chat/conversations/${id}`);
  },

  async getMessages(conversationId: string): Promise<{ messages: Message[] }> {
    const { data } = await api.get<{ messages: Message[] }>(
      `/chat/conversations/${conversationId}/messages`
    );
    return data;
  },

  async sendMessage(
    conversationId: string,
    content: string,
    files?: File[]
  ): Promise<{ userMessage: Message; aiMessage: Message }> {
    // Use FormData so files can be included
    const form = new FormData();
    if (content.trim()) form.append('content', content.trim());
    if (files && files.length > 0) {
      files.forEach(f => form.append('files', f));
    }

    const { data } = await api.post<{ userMessage: Message; aiMessage: Message }>(
      `/chat/conversations/${conversationId}/messages`,
      form,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return data;
  },

  async rateMessage(messageId: string, rating: number): Promise<{ message: Message }> {
    const { data } = await api.patch<{ message: Message }>(
      `/chat/messages/${messageId}/rate`,
      { rating }
    );
    return data;
  },
};
