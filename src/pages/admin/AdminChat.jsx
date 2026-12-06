import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { ChatList } from '../../components/chat/ChatList';
import { ChatWindow } from '../../components/chat/ChatWindow';
import { SahulatLogo } from '../../components/SahulatLogo';
import { CHAT_EVENT, listAdminThreads } from '../../services/chatService';
import { api } from '../../services/api';

export function AdminChat() {
  const [threads, setThreads] = useState([]);
  const [selected, setSelected] = useState(null);

  const loadThreads = async () => {
    const local = listAdminThreads().map((t) => ({ ...t, kind: 'user' }));
    try {
      const { data } = await api.get('/chat/conversations');
      if (data?.success && Array.isArray(data.conversations)) {
        const merged = new Map(local.map((t) => [t.conversationId, t]));
        for (const r of data.conversations) {
          if (r.conversationId.startsWith('admin-') && !merged.has(r.conversationId)) {
            merged.set(r.conversationId, { ...r, kind: 'user' });
          }
        }
        const list = Array.from(merged.values());
        setThreads(list);
        if (!selected && list.length > 0) setSelected(list[0]);
        return;
      }
    } catch {
      // Fallback cleanly to local threads
    }

    if (local.length === 0) {
      local.push({
        conversationId: 'admin-usr_demo_sahulat',
        participantName: 'Demo User',
        participantEmail: 'demo@sahulat.com',
        kind: 'user',
        lastMessage: 'Customer support channel ready.',
        lastMessageAt: new Date().toISOString(),
        unreadCount: 0,
      });
    }
    setThreads(local);
    if (!selected && local.length > 0) setSelected(local[0]);
  };

  useEffect(() => {
    loadThreads();
    window.addEventListener(CHAT_EVENT, loadThreads);
    const id = window.setInterval(() => {
      if (document.visibilityState === 'visible') loadThreads();
    }, 3000);
    return () => {
      window.removeEventListener(CHAT_EVENT, loadThreads);
      window.clearInterval(id);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9FF] flex flex-col">
      <header className="bg-white border-b border-[#EDE9FE] px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/" className="shrink-0">
            <SahulatLogo size={32} />
          </Link>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#EDE9FE] text-[#4C1D95] inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#D6B878]" />
            <span>Admin Customer Inbox</span>
          </span>
        </div>
        <Link
          to="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C1D95] hover:text-[#7C3AED]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Admin Console</span>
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
