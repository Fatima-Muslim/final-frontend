import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bot, MessageCircle, Send, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { readLocalBookings } from '../../hooks/useBookings';
import {
  CHAT_EVENT,
  appendLocalMessage,
  getChatbotConversationId,
  getMessagesForConversation,
  getUserAdminConversationId,
  playNotificationSound,
  sendChatMessage,
} from '../../services/chatService';
import catalogServices from '../../data/catalogServices.json';

const QUICK_REPLIES = [
  'Book Cleaning',
  'Book Plumber',
  'Book Nurse',
  'Talk to Admin',
  'Check My Booking',
  'Prices',
];

export function Chatbot() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([]);
  const [pendingService, setPendingService] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const endRef = useRef(null);

  const convId = getChatbotConversationId(currentUser);

  const loadMessages = () => {
    const existing = getMessagesForConversation(convId);
    if (existing.length === 0) {
      const greeting = appendLocalMessage({
        conversationId: convId,
        senderId: 'sahulat-assistant',
        senderEmail: 'assistant@sahulat.com',
        senderName: 'Sahulat Assistant',
        senderRole: 'bot',
        message: 'Assalam-o-Alaikum! Main Sahulat Assistant hoon. Kya help chahiye?',
        isRead: true,
        type: 'bot',
      });
      setMessages([greeting]);
    } else {
      setMessages(existing);
    }
  };

  useEffect(() => {
    loadMessages();
    const handleEvent = () => setMessages(getMessagesForConversation(convId));
    window.addEventListener(CHAT_EVENT, handleEvent);
    return () => window.removeEventListener(CHAT_EVENT, handleEvent);
  }, [convId]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isTyping]);

  const replyWithBot = (payload) => {
    setIsTyping(true);
    window.setTimeout(() => {
      setIsTyping(false);
      appendLocalMessage({
        conversationId: convId,
        senderId: 'sahulat-assistant',
        senderEmail: 'assistant@sahulat.com',
        senderName: 'Sahulat Assistant',
        senderRole: 'bot',
        isRead: true,
        type: 'bot',
        ...payload,
      });
      playNotificationSound();
    }, 350);
  };

  const handleUserMessage = async (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    setInput('');

    await sendChatMessage({
      conversationId: convId,
      sender: currentUser || {
        id: 'guest',
        email: 'guest@sahulat.com',
        name: 'Guest',
        role: 'user',
      },
      receiverEmail: 'assistant@sahulat.com',
      receiverRole: 'bot',
      message: text,
      type: 'text',
    });

    const lower = text.toLowerCase();

    if (lower.includes('admin') || lower.includes('human') || lower.includes('support')) {
      const adminConv = getUserAdminConversationId(currentUser);
      appendLocalMessage({
        conversationId: adminConv,
        senderId: currentUser?.id || 'guest',
        senderEmail: currentUser?.email || 'guest@sahulat.com',
        senderName: currentUser?.name || 'Guest User',
        senderRole: 'user',
        receiverEmail: 'admin@sahulat.com',
        receiverRole: 'admin',
        participantName: currentUser?.name || 'Guest User',
        participantEmail: currentUser?.email || 'guest@sahulat.com',
        message: 'Customer requested live support via Sahulat Assistant.',
        isRead: false,
        type: 'system',
      });
      replyWithBot({
        message:
          'Connecting you to Admin... Hamari support team ko alert bhej diya gaya hai! Click below to open direct live chat.',
        actionLink: currentUser?.role === 'admin' ? '/admin/chat' : currentUser ? '/chat' : '/login',
        actionLabel: currentUser ? 'Open Admin Chat' : 'Sign In to Chat',
      });
      return;
    }

    if (lower.includes('check my booking') || lower.includes('my booking') || lower.includes('status')) {
      const all = readLocalBookings();
      const mine = currentUser
        ? all.filter((b) => b.userEmail?.toLowerCase() === currentUser.email.toLowerCase())
        : all.slice(0, 2);

      if (mine.length === 0) {
        replyWithBot({
          message:
            'Abhi aapki koi booking record nahi mili. Kya aap Cleaning, Plumber ya Nurse book karna chahte hain?',
          actionLink: '/providers',
          actionLabel: 'Browse Services',
        });
      } else {
        const latest = mine[0];
        replyWithBot({
          message: `Latest Booking: ${latest.service} (${latest.providerName}) on ${latest.date} at ${latest.timeSlot}. Current Status: ${latest.status}.`,
          actionLink: '/my-bookings',
          actionLabel: 'View All Bookings',
        });
      }
      return;
    }

    if (lower.includes('price') || lower.includes('rate') || lower.includes('plumber price') || lower.includes('cost')) {
      replyWithBot({
        message:
          'Sahulat PKR Price Guide:\n• House Cleaning: PKR 1,500 – 4,500\n• Plumber Visit: PKR 1,200 – 3,800\n• Electrician / AC: PKR 1,500 – 4,500\n• Nurse at Home: PKR 3,000 – 6,000\n• Physiotherapy: PKR 2,800 – 4,500',
      });
      return;
    }

    if (lower.includes('clean')) {
      setPendingService(catalogServices[0]);
      replyWithBot({
        message: 'Great! Which area do you need House Cleaning in? Karachi / Lahore / Islamabad?',
        cityChoices: ['Karachi', 'Lahore', 'Islamabad'],
      });
      return;
    }

    if (lower.includes('plumber')) {
      setPendingService(catalogServices[1]);
      replyWithBot({
        message: 'Sure! Which area do you need a Plumber in? Karachi / Lahore / Islamabad?',
        cityChoices: ['Karachi', 'Lahore', 'Islamabad'],
      });
      return;
    }

    if (lower.includes('nurse')) {
      setPendingService(catalogServices[4]);
      replyWithBot({
        message: 'Verified PNC Nurses are available 24/7! Select your city: Karachi / Lahore / Islamabad?',
        cityChoices: ['Karachi', 'Lahore', 'Islamabad'],
      });
      return;
    }

    if (lower.includes('karachi') || lower.includes('lahore') || lower.includes('islamabad')) {
      const chosen = pendingService || catalogServices[0];
      replyWithBot({
        message: `Awesome! ${chosen.title} specialists are ready in ${text}. Click Book Now below to schedule:`,
        serviceCard: chosen,
      });
      setPendingService(null);
      return;
    }

    replyWithBot({
      message:
        'Shukriya! Aap neechay quick buttons use kar ke Cleaning, Plumber, Nurse, Prices ya Admin Support select kar sakte hain.',
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="mb-3 w-[350px] max-w-[calc(100vw-24px)] h-[500px] max-h-[calc(100vh-110px)] bg-white border border-[#C4B5FD] rounded-[20px] shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] px-4 py-3.5 text-white flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center relative">
                  <Bot className="w-5 h-5 text-white" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#7C3AED]" />
                </div>
                <div>
                  <div className="text-sm font-bold leading-tight">Sahulat Assistant</div>
                  <div className="text-[11px] text-white/85">Urdu & English · Online</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chatbot"
                className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FAF9FF]">
              {messages.map((m) => {
                const isBot = m.senderRole === 'bot';
                return (
                  <div key={m.id} className={`flex flex-col ${isBot ? 'items-start' : 'items-end'}`}>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-line shadow-xs ${
                        isBot
                          ? 'bg-white border border-[#EDE9FE] text-[#4C1D95] rounded-tl-xs'
                          : 'bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] text-white rounded-tr-xs'
                      }`}
                    >
                      {m.message}
                    </div>

                    {m.cityChoices && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {m.cityChoices.map((city) => (
                          <button
                            key={city}
                            type="button"
                            onClick={() => handleUserMessage(city)}
                            className="px-3 py-1 rounded-full bg-[#EDE9FE] hover:bg-[#C4B5FD] text-[#4C1D95] text-[11px] font-semibold cursor-pointer transition-colors"
                          >
                            {city}
                          </button>
                        ))}
                      </div>
                    )}

                    {m.serviceCard && (
                      <div className="mt-2 w-60 bg-white border border-[#C4B5FD] rounded-2xl overflow-hidden shadow-sm">
                        <img
                          src={m.serviceCard.image}
                          alt={m.serviceCard.title}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = m.serviceCard.fallbackImage;
                          }}
                          className="w-full h-24 object-cover"
                        />
                        <div className="p-3">
                          <div className="text-xs font-bold text-[#4C1D95]">{m.serviceCard.title}</div>
                          <div className="text-[11px] text-slate-600 mt-0.5">{m.serviceCard.pricePKR}</div>
                          <button
                            type="button"
                            onClick={() => {
                              setIsOpen(false);
                              navigate(`/booking/${m.serviceCard.providerId}`);
                            }}
                            className="mt-2 w-full btn-purple-gold py-1.5 text-[11px] font-semibold cursor-pointer"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    )}

                    {m.actionLink && (
                      <Link
                        to={m.actionLink}
                        onClick={() => setIsOpen(false)}
                        className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#4C1D95] text-white text-[11px] font-semibold hover:bg-[#7C3AED]"
                      >
                        <Sparkles className="w-3 h-3 text-[#D6B878]" />
                        <span>{m.actionLabel}</span>
                      </Link>
                    )}

                    <span className="text-[10px] text-slate-400 mt-1 px-1">
                      {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                );
              })}

              {isTyping && (
                <div className="text-[11px] text-[#7C3AED] font-medium px-2">
                  Sahulat Assistant is typing...
                </div>
              )}
              <div ref={endRef} />
            </div>

            {/* Quick Reply Chips */}
            <div className="px-3 py-2 bg-white border-t border-[#EDE9FE] flex gap-1.5 overflow-x-auto no-scrollbar shrink-0">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr}
                  type="button"
                  onClick={() => handleUserMessage(qr)}
                  className="px-2.5 py-1 rounded-full bg-[#EDE9FE] hover:bg-[#C4B5FD] text-[#4C1D95] text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-colors shrink-0"
                >
                  {qr}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleUserMessage(input);
              }}
              className="p-2.5 bg-white border-t border-[#EDE9FE] flex items-center gap-2 shrink-0"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask in Urdu or English..."
                className="flex-1 px-3 py-2 text-xs rounded-full bg-[#FAF9FF] border border-[#EDE9FE] text-[#4C1D95] focus:outline-none focus:border-[#A78BFA]"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="w-9 h-9 rounded-full btn-purple-gold flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((o) => !o)}
        aria-label="Open Sahulat Assistant Chatbot"
        className="group flex items-center gap-2.5 pl-4 pr-3 py-2.5 rounded-full bg-gradient-to-r from-[#A78BFA] to-[#7C3AED] text-white shadow-xl hover:shadow-2xl hover:scale-105 transition-all cursor-pointer"
      >
        <span className="text-xs font-bold tracking-wide">Need Help?</span>
        <span className="relative w-9 h-9 rounded-full bg-white/20 flex items-center justify-center">
          <span className="absolute inset-0 rounded-full bg-white/30 animate-ping" />
          <MessageCircle className="w-5 h-5 relative z-10" />
        </span>
      </button>
    </div>
  );
}
