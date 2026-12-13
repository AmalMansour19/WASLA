
const CHAT_STORAGE_KEY = 'wasla_chat_conversations';
export const CHAT_UPDATED_EVENT = 'wasla-chat-updated';
// Get all saved conversations
function getConversations() {
    try {
        const conversations = JSON.parse(
            localStorage.getItem(CHAT_STORAGE_KEY) || '[]'
        );

        return Array.isArray(conversations) ? conversations : [];
    } catch {
        return [];
    }
}

// Save conversations
function saveConversations(conversations) {
    localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(conversations)
    );

    window.dispatchEvent(
        new Event(CHAT_UPDATED_EVENT)
    );
}

// Create a conversation or return the existing one
export function getOrCreateConversation({
    touristId,
    guideId,
    guideProfileId,
}) {
    if (!touristId || !guideId || !guideProfileId) {
        throw new Error('Missing conversation information.');
    }

    const conversations = getConversations();

    const existingConversation = conversations.find(
        (conversation) =>
            conversation.touristId === touristId &&
            conversation.guideId === guideId &&
            conversation.guideProfileId === guideProfileId
    );

    if (existingConversation) {
        return existingConversation;
    }

    const newConversation = {
        id: `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        touristId,
        guideId,
        guideProfileId,
        messages: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        unreadBy: {
            tourist: 0,
            guide: 0,
        },
    };

    conversations.push(newConversation);
    saveConversations(conversations);

    return newConversation;
}

// Send a message in an existing conversation
export function sendMessage({ conversationId, senderId, text }) {
    const messageText = text?.trim();

    if (!conversationId || !senderId || !messageText) {
        throw new Error('Invalid message information.');
    }

    const conversations = getConversations();

    const conversationIndex = conversations.findIndex(
        (conversation) => conversation.id === conversationId
    );

    if (conversationIndex === -1) {
        throw new Error('Conversation not found.');
    }

    const conversation = conversations[conversationIndex];

    let senderRole;

    if (conversation.touristId === senderId) {
        senderRole = 'tourist';
    } else if (conversation.guideId === senderId) {
        senderRole = 'guide';
    } else {
        throw new Error('You are not part of this conversation.');
    }

    const recipientRole = senderRole === 'tourist' ? 'guide' : 'tourist';

    const newMessage = {
        id: `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        senderId,
        text: messageText,
        createdAt: new Date().toISOString(),
    };

    conversation.messages.push(newMessage);
    conversation.updatedAt = newMessage.createdAt;
    conversation.unreadBy[recipientRole] =
        (conversation.unreadBy[recipientRole] || 0) + 1;

    conversations[conversationIndex] = conversation;
    saveConversations(conversations);

    return conversation;
}


// Get conversations for a specific user
export function getConversationsForUser(userId, role) {
    if (!userId || !['tourist', 'guide'].includes(role)) {
        return [];
    }

    return getConversations()
        .filter((conversation) =>
            role === 'tourist'
                ? conversation.touristId === userId
                : conversation.guideId === userId
        )
        .sort(
            (a, b) =>
                new Date(b.updatedAt) - new Date(a.updatedAt)
        );
}


// Mark a conversation as read for the current user

export function markConversationAsRead(conversationId, userId, role) {
    if (!conversationId || !userId || !['tourist', 'guide'].includes(role)) {
        return null;
    }

    const conversations = getConversations();

    const conversationIndex = conversations.findIndex(
        (conversation) => conversation.id === conversationId
    );

    if (conversationIndex === -1) {
        return null;
    }

    const conversation = conversations[conversationIndex];

    const isParticipant =
        role === 'tourist'
            ? conversation.touristId === userId
            : conversation.guideId === userId;

    if (!isParticipant) {
        return null;
    }

    conversation.unreadBy[role] = 0;

    conversations[conversationIndex] = conversation;
    saveConversations(conversations);

    return conversation;
}


// Get a conversation by ID for an authorized participant
export function getConversationById(conversationId, userId, role) {
    if (!conversationId || !userId || !['tourist', 'guide'].includes(role)) {
        return null;
    }

    const conversation = getConversations().find(
        (item) => item.id === conversationId
    );

    if (!conversation) {
        return null;
    }

    const isParticipant =
        role === 'tourist'
            ? conversation.touristId === userId
            : conversation.guideId === userId;

    return isParticipant ? conversation : null;
}
