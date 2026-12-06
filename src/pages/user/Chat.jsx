import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ChatList } from '../../components/chat/ChatList';
import { ChatWindow } from '../../components/chat/ChatWindow';
import { SahulatLogo } from '../../components/SahulatLogo';
import { useAuth } from '../../context/AuthContext';
import {
  getChatbotConversationId,
  getUnreadChatCount,
  getUserAdminConversationId,
  readLocalMessages,
} from '../../services/chatService';
import providersData from '../../data/providers.json';

export function Chat() {
  const { currentUser } = useAuth();

  const threads = useMemo(() => {
    const adminConvId = getUserAdminConversationId(currentUser);
    const botConvId = getChatbotConversationId(currentUser);
    const allMsgs = readLocalMessages();

    const makeThread = (conversationId, participantName, participantEmail, kind) => {
      const msgs = allMsgs.filter((m) => m.conversationId === conversationId);
      const last = msgs[msgs.length - 1];
      const unread = msgs.filter(
        (m) => !m.isRead && m.senderEmail?.toLowerCase() !== currentUser?.email?.toLowerCase()
      ).length;

      return {
        conversationId,
        participantName,
        participantEmail,
        kind,
        lastMessage: last?.message || '',
        lastMessageAt: last?.createdAt || null,
        unreadCount: kind === 'admin' ? Math.max(unread, getUnreadChatCount(currentUser)) : unread,
      };
    };

    const base = [
      makeThread(adminConvId, 'Sahulat Admin Support', 'admin@sahulat.com', 'admin'),
      makeThread(botConvId, 'Sahulat Assistant', 'assistant@sahulat.com', 'bot'),
    ];

    const providerThreads = providersData.slice(0, 3).map((p) =>
      makeThread(`provider-${p.id}-${currentUser?.id || 'guest'}`, p.name, `${p.id}@sahulat.com`, 'provider')
    );

    return [...base, ...providerThreads];
  }, [currentUser]);

  const [selected, setSelected] = useState(threads[0]);

  return (
    <div className="min-h-screen bg-[#FAF9FF] flex flex-col">
      <header className="bg-white border-b border-[#EDE9FE] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="shrink-0">
            <SahulatLogo size={32} />
          </Link>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95]">
            Live Booking & Support Chat
          </span>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C1D95] hover:text-[#7C3AED]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </Link>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6">
        <div className="bg-white border border-[#EDE9FE] rounded-2xl shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[600px]">
          <div className="md:col-span-4">
            <ChatList
              threads={threads}
              activeId={selected?.conversationId}
              onSelect={(t) => setSelected(t)}
            />
          </div>
          <div className="md:col-span-8 flex flex-col">
            <ChatWindow thread={selected} />
          </div>
        </div>
      </main>
    </div>
  );
}
