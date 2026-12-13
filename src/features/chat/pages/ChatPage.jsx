
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';

import { useAuth } from '../../../app/contexts/AuthContext.jsx';
import { usePreferences } from '../../../app/contexts/PreferencesContext.jsx';
import { getUserById } from '../../auth/services/authService.js';
import {
    CHAT_UPDATED_EVENT,
    getConversationsForUser,
    getConversationById,
    markConversationAsRead,
    sendMessage,
} from '../services/chatService.js';

function ChatPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const { language } = usePreferences();
    const [searchParams] = useSearchParams();

    const isArabic = language === 'ar';
    const role = user?.role;
    const conversationId = searchParams.get('conversationId');

    const [conversations, setConversations] = useState([]);
    const [messageText, setMessageText] = useState('');
    const activeConversation = conversationId
        ? getConversationById(conversationId, user?.id, role)
        : null;

    const otherUserId = activeConversation
        ? role === 'tourist'
            ? activeConversation.guideId
            : activeConversation.touristId
        : null;

    const otherUser = otherUserId
        ? getUserById(otherUserId)
        : null;

    const otherUserName =
        otherUser?.name || (isArabic ? 'مستخدم' : 'User');

    const handleSendMessage = (event) => {
        event.preventDefault();

        if (!messageText.trim() || !activeConversation || !user?.id) {
            return;
        }

        try {
            sendMessage({
                conversationId: activeConversation.id,
                senderId: user.id,
                text: messageText,
            });

            setMessageText('');

            setConversations(
                getConversationsForUser(user.id, role)
            );
        } catch (error) {
            console.error('Failed to send message:', error);
        }
    };


    useEffect(() => {
        if (!user?.id || !['tourist', 'guide'].includes(role)) return;

        const userConversations = getConversationsForUser(user.id, role);
        setConversations(userConversations);

        if (conversationId) {
            markConversationAsRead(conversationId, user.id, role);
        }
    }, [user?.id, role, conversationId]);


    useEffect(() => {
        if (!user?.id || !['tourist', 'guide'].includes(role)) {
            return;
        }

        const refreshConversations = () => {
            setConversations(
                getConversationsForUser(user.id, role)
            );
        };

        window.addEventListener(
            CHAT_UPDATED_EVENT,
            refreshConversations
        );

        const handleStorageChange = (event) => {
            if (event.key === 'wasla_chat_conversations') {
                refreshConversations();
            }
        };

        window.addEventListener('storage', handleStorageChange);

        return () => {
            window.removeEventListener(
                CHAT_UPDATED_EVENT,
                refreshConversations
            );

            window.removeEventListener(
                'storage',
                handleStorageChange
            );
        };
    }, [user?.id, role]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-[var(--wasla-text)]">
                    {isArabic ? 'الرسائل' : 'Messages'}
                </h1>

                <p className="mt-2 text-sm text-[var(--wasla-muted)]">
                    {isArabic
                        ? 'تواصل مع المرشدين والسياح من خلال محادثاتك.'
                        : 'Connect with guides and tourists through your conversations.'}
                </p>
            </div>

            <div className="grid min-h-[500px] overflow-hidden rounded-2xl border border-[var(--wasla-border)] bg-[var(--wasla-card)] md:grid-cols-[320px_1fr]">
                <aside className="border-b border-[var(--wasla-border)] p-4 md:border-b-0 md:border-r">
                    <h2 className="mb-4 font-semibold text-[var(--wasla-text)]">
                        {isArabic ? 'محادثاتك' : 'Your Conversations'}
                    </h2>

                    {conversations.length === 0 ? (
                        <div className="py-10 text-center">
                            <MessageCircle
                                size={32}
                                className="mx-auto mb-3 text-[var(--wasla-muted)]"
                            />
                            <p className="text-sm text-[var(--wasla-muted)]">
                                {isArabic
                                    ? 'لا توجد محادثات حتى الآن.'
                                    : 'No conversations yet.'}
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-2">
                                {conversations.map((conversation) => {
                                    const participantId =
                                        role === 'tourist'
                                            ? conversation.guideId
                                            : conversation.touristId;

                                    const participant = getUserById(participantId);
                                    const participantName =
                                        participant?.name || (isArabic ? 'مستخدم' : 'User');

                                    return (
                                        <button
                                            key={conversation.id}
                                            type="button"
                                            onClick={() => {
                                                navigate(
                                                    `${window.location.pathname}?conversationId=${conversation.id}`
                                                );
                                            }}
                                            className={`w-full rounded-xl p-3 text-start transition ${conversation.id === conversationId
                                                    ? 'bg-[var(--wasla-primary)]/10'
                                                    : 'hover:bg-[var(--wasla-bg)]'
                                                }`}
                                        >
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--wasla-bg)]">
                                                    {participant?.image ? (
                                                        <img
                                                            src={participant.image}
                                                            alt={participantName}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="font-semibold text-[var(--wasla-primary)]">
                                                            {participantName.charAt(0).toUpperCase()}
                                                        </span>
                                                    )}
                                                </div>

                                                <div className="min-w-0 flex-1">
                                                    <p className="truncate text-sm font-medium text-[var(--wasla-text)]">
                                                        {participantName}
                                                    </p>

                                                    <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                                        {conversation.messages.length}{' '}
                                                        {isArabic ? 'رسالة' : 'messages'}
                                                    </p>
                                                </div>
                                            </div>
                                        </button>
                                    );
                                })}
                        </div>
                    )}
                </aside>

                <section className="flex min-h-[500px] flex-col p-4">
                    {activeConversation ? (
                        <>
                            <div className="flex items-center gap-3 border-b border-[var(--wasla-border)] pb-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[var(--wasla-bg)]">
                                    {otherUser?.image ? (
                                        <img
                                            src={otherUser.image}
                                            alt={otherUserName}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <span className="text-lg font-semibold text-[var(--wasla-primary)]">
                                            {otherUserName.charAt(0).toUpperCase()}
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <h2 className="font-semibold text-[var(--wasla-text)]">
                                        {otherUserName}
                                    </h2>

                                    <p className="mt-1 text-xs text-[var(--wasla-muted)]">
                                        {isArabic
                                            ? role === 'tourist' ? 'مرشد سياحي' : 'سائح'
                                            : role === 'tourist' ? 'Tour Guide' : 'Tourist'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex-1 space-y-4 overflow-y-auto py-5">
                                {activeConversation.messages.length === 0 ? (
                                    <div className="py-12 text-center">
                                        <MessageCircle
                                            size={36}
                                            className="mx-auto mb-3 text-[var(--wasla-muted)]"
                                        />

                                        <p className="text-sm text-[var(--wasla-muted)]">
                                            {isArabic
                                                ? 'ابدأوا المحادثة بإرسال أول رسالة.'
                                                : 'Start the conversation by sending your first message.'}
                                        </p>
                                    </div>
                                ) : (
                                    activeConversation.messages.map((message) => {
                                        const isMine = message.senderId === user.id;

                                        return (
                                            <div
                                                key={message.id}
                                                className={`flex ${isMine ? 'justify-end' : 'justify-start'
                                                    }`}
                                            >
                                                <div
                                                    className={`max-w-[80%] rounded-2xl px-4 py-3 shadow-sm ${isMine
                                                            ? 'bg-[var(--wasla-primary)] text-white'
                                                            : 'border border-[var(--wasla-border)] bg-[var(--wasla-card)] text-[var(--wasla-text)]'
                                                        }`}
                                                >
                                                    <p className="whitespace-pre-wrap break-words text-sm">
                                                        {message.text}
                                                    </p>

                                                    <p className={`mt-2 text-[10px] ${isMine ? 'text-white/70' : 'text-[var(--wasla-muted)]'
                                                        }`}>
                                                        {new Date(message.createdAt).toLocaleString(
                                                            isArabic ? 'ar-EG' : 'en-US',
                                                            {
                                                                hour: '2-digit',
                                                                minute: '2-digit',
                                                            }
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>
                            <form
                                onSubmit={handleSendMessage}
                                className="flex items-center gap-3 border-t border-[var(--wasla-border)] pt-4"
                            >
                                <input
                                    type="text"
                                    value={messageText}
                                    onChange={(event) => setMessageText(event.target.value)}
                                    placeholder={
                                        isArabic ? 'اكتب رسالتك هنا...' : 'Type your message...'
                                    }
                                    className="min-w-0 flex-1 rounded-xl border border-[var(--wasla-border)] bg-[var(--wasla-bg)] px-4 py-3 text-sm text-[var(--wasla-text)] outline-none transition focus:border-[var(--wasla-primary)]"
                                />

                                <button
                                    type="submit"
                                    disabled={!messageText.trim()}
                                    className="shrink-0 rounded-xl bg-[var(--wasla-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    {isArabic ? 'إرسال' : 'Send'}
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className="flex flex-1 items-center justify-center text-center">
                            <div>
                                <MessageCircle
                                    size={44}
                                    className="mx-auto mb-4 text-[var(--wasla-muted)]"
                                />

                                <p className="font-medium text-[var(--wasla-text)]">
                                    {isArabic
                                        ? 'اختار محادثة لعرض الرسائل'
                                        : 'Select a conversation to view messages'}
                                </p>
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

export default ChatPage;
