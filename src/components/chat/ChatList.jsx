import React from 'react';
import { Bot, ShieldCheck, User, Wrench } from 'lucide-react';

export function ChatList({ threads, activeId, onSelect }) {
  const getIcon = (type) => {
    if (type === 'bot') return Bot;
    if (type === 'admin') return ShieldCheck;
    if (type === 'provider') return Wrench;
    return User;
  };

  return (
    <div className="flex flex-col h-full bg-white border-r border-[#EDE9FE]">
      <div className="px-4 py-3.5 border-b border-[#EDE9FE] bg-[#FAF9FF]">
        <h2 className="text-sm font-bold text-[#4C1D95]">Messages</h2>
        <p className="text-[11px] text-slate-500">Live updates every 3s</p>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#EDE9FE]/60">
        {threads.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-500">No conversations yet.</div>
        ) : (
          threads.map((thread) => {
            const Icon = getIcon(thread.kind);
            const active = thread.conversationId === activeId;
            return (
              <button
                key={thread.conversationId}
                type="button"
                onClick={() => onSelect(thread)}
                className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-colors cursor-pointer ${
                  active ? 'bg-[#EDE9FE]/70' : 'hover:bg-[#FAF9FF]'
                }`}
              >
                <div className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4C1D95] truncate">
                      {thread.participantName}
                    </span>
                    {thread.lastMessageAt && (
                      <span className="text-[10px] text-slate-400 shrink-0 tabular-nums">
                        {new Date(thread.lastMessageAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-[11px] text-slate-600 truncate">
                      {thread.lastMessage || 'Start a conversation...'}
                    </p>
                    {thread.unreadCount > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shrink-0 tabular-nums">
                        {thread.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
