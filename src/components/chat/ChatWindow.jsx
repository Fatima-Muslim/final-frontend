import React, { useEffect, useRef, useState } from 'react';
import { Image as ImageIcon, Send, Smile, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  CHAT_EVENT,
  getLocalTyping,
  getMessagesForConversation,
  markConversationAsRead,
  sendChatMessage,
  setLocalTyping,
  syncConversationFromBackend,
} from '../../services/chatService';

const EMOJIS = ['👋', '✅', '🙏', '👍', '🔧', '🩺', '✨', '📅', '❤️'];

export function ChatWindow({ thread }) {
  const { currentUser } = useAuth();
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [attachment, setAttachment] = useState(null);
  const [typingInfo, setTypingInfo] = useState(null);
  const endRef = useRef(null);
  const fileInputRef = useRef(null);

  const convId = thread?.conversationId;

  const refresh = () => {
    if (!convId) return;
    setMessages(getMessagesForConversation(convId));
    markConversationAsRead(convId, currentUser?.email);
    setTypingInfo(getLocalTyping(convId, currentUser?.name));
  };

  useEffect(() => {
    if (!convId) return undefined;
    refresh();
    syncConversationFromBackend(convId).then((remoteTyping) => {
      if (remoteTyping && remoteTyping.userName !== currentUser?.name) {
        setTypingInfo(remoteTyping);
      }
    });

    const onUpdate = () => refresh();
    window.addEventListener(CHAT_EVENT, onUpdate);

    // 3-second polling fallback for live message & typing updates
    const interval = window.setInterval(async () => {
      if (document.visibilityState === 'visible') {
        const remoteTyping = await syncConversationFromBackend(convId);
        refresh();
        if (remoteTyping && remoteTyping.userName !== currentUser?.name) {
          setTypingInfo(remoteTyping);
        }
      }
    }, 3000);

    return () => {
      window.removeEventListener(CHAT_EVENT, onUpdate);
      window.clearInterval(interval);
    };
  }, [convId, currentUser]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, typingInfo]);

  const handleInputChange = (e) => {
    setText(e.target.value);
    if (convId && currentUser) {
      setLocalTyping(convId, currentUser.name, Boolean(e.target.value.trim()));
    }
  };

  const handleFilePick = (e) => {
    const file = e.target.files?.[0];
    if (!file || file.size > 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAttachment(String(reader.result));
    };
    reader.readAsDataURL(file);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!convId || (!text.trim() && !attachment)) return;
    const msgText = text.trim() || 'Sent an image';
    const imgData = attachment;

    setText('');
    setAttachment(null);
    setShowEmoji(false);
    setLocalTyping(convId, currentUser?.name, false);

    await sendChatMessage({
      conversationId: convId,
      sender: currentUser,
      receiverEmail: thread.participantEmail || (currentUser?.role === 'admin' ? '' : 'admin@sahulat.com'),
      receiverRole: currentUser?.role === 'admin' ? 'user' : 'admin',
      participantName: thread.participantName,
      participantEmail: thread.participantEmail,
      message: msgText,
      attachment: imgData,
      type: 'text',
    });
    refresh();
  };

  if (!thread) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#FAF9FF] text-sm text-slate-500 p-8">
        Select a conversation to start messaging.
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#FAF9FF] h-full min-h-[460px]">
      {/* Header */}
      <div className="px-5 py-3.5 bg-white border-b border-[#EDE9FE] flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-9 h-9 rounded-full bg-gradient-to-br from-[#A78BFA] to-[#7C3AED] text-white font-bold text-xs flex items-center justify-center">
            {thread.participantName?.charAt(0).toUpperCase()}
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-white" />
          </div>
          <div>
            <div className="text-sm font-bold text-[#4C1D95]">{thread.participantName}</div>
            <div className="text-[11px] text-emerald-600 font-medium">
              {typingInfo ? `${typingInfo.userName} is typing...` : 'Online · Instant Booking Sync'}
            </div>
          </div>
        </div>
      </div>

      {/* Message Stream */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
        {messages.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-500">
            No messages in this thread yet. Say Assalam-o-Alaikum!
          </div>
        ) : (
          messages.map((m) => {
            const isMine = m.senderEmail?.toLowerCase() === currentUser?.email?.toLowerCase();
            return (
              <div key={m.id} className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}>
                <span className="text-[10px] font-semibold text-slate-400 mb-1 px-1">
                  {isMine ? 'You' : m.senderName}
                </span>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-xs sm:text-sm leading-relaxed shadow-xs whitespace-pre-line ${
                    isMine
                      ? 'bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] text-white rounded-tr-xs'
                      : 'bg-white border border-[#EDE9FE] text-[#4C1D95] rounded-tl-xs'
                  }`}
                >
                  {m.attachment && (
                    <img
                      src={m.attachment}
                      alt="Chat attachment"
                      className="max-h-48 rounded-xl mb-2 object-cover"
                    />
                  )}
                  <p>{m.message}</p>
                </div>
                <span className="text-[10px] text-slate-400 mt-1 px-1 tabular-nums">
                  {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            );
          })
        )}

        {typingInfo && (
          <div className="text-xs text-[#7C3AED] font-medium px-2">
            {typingInfo.userName} is typing...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Attachment Preview */}
      {attachment && (
        <div className="px-4 py-2 bg-white border-t border-[#EDE9FE] flex items-center gap-3">
          <img src={attachment} alt="Preview" className="w-12 h-12 rounded-xl object-cover border border-[#C4B5FD]" />
          <span className="text-xs text-[#4C1D95] font-medium flex-1">Image ready to send</span>
          <button type="button" onClick={() => setAttachment(null)} className="p-1 text-rose-600 cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Emoji Popover */}
      {showEmoji && (
        <div className="px-4 py-2 bg-white border-t border-[#EDE9FE] flex flex-wrap gap-2">
          {EMOJIS.map((em) => (
            <button
              key={em}
              type="button"
              onClick={() => setText((prev) => prev + em)}
              className="text-lg hover:scale-125 transition-transform cursor-pointer"
            >
              {em}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form onSubmit={handleSend} className="p-3 bg-white border-t border-[#EDE9FE] flex items-center gap-2">
        <button
          type="button"
          onClick={() => setShowEmoji((s) => !s)}
          aria-label="Emoji picker"
          className="p-2 rounded-full hover:bg-[#EDE9FE] text-[#4C1D95] cursor-pointer"
        >
          <Smile className="w-4 h-4" />
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFilePick}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach image"
          className="p-2 rounded-full hover:bg-[#EDE9FE] text-[#4C1D95] cursor-pointer"
        >
          <ImageIcon className="w-4 h-4" />
        </button>

        <input
          type="text"
          value={text}
          onChange={handleInputChange}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 text-xs sm:text-sm rounded-full bg-[#FAF9FF] border border-[#EDE9FE] text-[#4C1D95] focus:outline-none focus:border-[#A78BFA]"
        />

        <button
          type="submit"
          aria-label="Send"
          className="px-4 py-2 rounded-full btn-purple-gold inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer"
        >
          <span>Send</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
