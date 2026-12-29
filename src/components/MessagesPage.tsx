import { useEffect, useRef, useState } from 'react';
import type { DemoUser } from '../data/listings';
import { formatChatDate, formatChatTime, type ChatThread } from '../data/social';
import EmptyState from './EmptyState';
import { useLang } from '../data/i18n';

interface Props {
  user: DemoUser | null;
  chats: ChatThread[];
  activeThreadId: string | null;
  onSelectThread: (id: string | null) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onLoginClick: () => void;
  onExplore: () => void;
}

export default function MessagesPage({
  user,
  chats,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onLoginClick,
  onExplore,
}: Props) {
  const { t, lang } = useLang();
  const en = lang === 'en';
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  const active = chats.find((c) => c.id === activeThreadId) ?? null;

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [active?.messages.length, activeThreadId]);

  if (!user) {
    return (
      <div className="favorites-page">
        <div className="favorites-container">
          <h1 className="favorites-h1">{t('myMessages')}</h1>
          <div className="favorites-empty">
            <EmptyState kind="bell" />
            <h2 className="favorites-h2">{en ? 'Log in to see your messages' : 'سجّل دخولك عشان تشوف رسايلك'}</h2>
            <p className="favorites-muted">{en ? 'All your conversations with landlords will be here in one place.' : 'كل محادثاتك مع ملاك الأماكن هتلاقيها هنا في مكان واحد.'}</p>
            <button type="button" className="favorites-primary-btn" onClick={onLoginClick}>
              {t('login')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!active) {
    return (
      <div className="favorites-page">
        <div className="chats-container">
          <h1 className="favorites-h1">{t('myMessages')}</h1>
          {chats.length === 0 ? (
            <div className="favorites-empty">
              <EmptyState kind="bell" />
              <h2 className="favorites-h2">{en ? 'No conversations yet' : 'لسه ما بدأتش محادثات'}</h2>
              <p className="favorites-muted">
                {en ? 'Open any place and message the owner, or message from your offers once accepted.' : 'افتح أي مكان وبعتلنا رسالة للمالك، أو راسل المالك من عروضك بعد ما يوافق عليها.'}
              </p>
              <button type="button" className="favorites-primary-btn" onClick={onExplore}>
                {en ? 'Explore places' : 'استكشف الأماكن'}
              </button>
            </div>
          ) : (
            <div className="chat-list">
              {chats.map((thread) => {
                const last = thread.messages[thread.messages.length - 1];
                return (
                  <button
                    key={thread.id}
                    type="button"
                    className="chat-row"
                    onClick={() => onSelectThread(thread.id)}
                  >
                    <span className="chat-avatar" aria-hidden="true">
                      {thread.counterpartName.charAt(0)}
                      {thread.unread && <span className="chat-unread-dot" />}
                    </span>
                    <span className="chat-row-main">
                      <span className="chat-row-title">{thread.listingTitle}</span>
                      <span className={`chat-row-last ${thread.unread ? 'is-unread' : ''}`}>
                        {last ? `${last.from === 'me' ? (en ? 'You: ' : 'أنت: ') : ''}${last.text}` : (en ? 'Start the conversation' : 'ابدأ المحادثة')}
                      </span>
                    </span>
                    {last && <span className="chat-row-time">{formatChatTime(last.ts, lang)}</span>}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    onSendMessage(active.id, text);
    setDraft('');
  };

  return (
    <div className="favorites-page">
      <div className="chat-thread-wrap">
        <div className="chat-thread-head">
          <button type="button" className="chat-back-btn" onClick={() => onSelectThread(null)} aria-label={en ? 'Back to messages' : 'رجوع لرسايلي'}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d={en ? 'M14 5l-7 7 7 7' : 'M14 5l7 7-7 7'} />
            </svg>
          </button>
          <span className="chat-avatar chat-avatar-sm" aria-hidden="true">
            {active.counterpartName.charAt(0)}
          </span>
          <div className="chat-head-main">
            <p className="chat-head-name">{active.counterpartName}</p>
            <p className="chat-head-sub">{active.listingTitle}</p>
          </div>
        </div>

        <p className="chat-safety-note">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="M12 3l7 2.5V11c0 4.8-3 7.8-7 10-4-2.2-7-5.2-7-10V5.5L12 3Z" />
          </svg>
          {en ? 'Stay inside Rentiva — never transfer money outside the platform' : 'خليك جوه رينتيفا، ما تحولش فلوس بره المنصة'}
        </p>

        <div className="chat-messages" ref={scrollRef}>
          {active.messages.map((message) => (
            <div key={message.id} className={`chat-message-row ${message.from === 'me' ? 'is-mine' : ''}`}>
              <div className={`chat-bubble ${message.from === 'me' ? 'is-mine' : ''}`}>
                <p>{message.text}</p>
              </div>
              <span className="chat-message-time">
                {formatChatDate(message.ts)} · {formatChatTime(message.ts, lang)}
              </span>
            </div>
          ))}
        </div>

        <div className="chat-input-row">
          <input
            type="text"
            className="chat-input"
            placeholder={en ? 'Write your message…' : 'اكتب رسالتك…'}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                send();
              }
            }}
            aria-label={en ? 'Write your message' : 'اكتب رسالتك'}
          />
          <button type="button" className="chat-send-btn" onClick={send} aria-label={en ? 'Send message' : 'ابعت الرسالة'}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <path d="M4 12L20 4l-4.5 16-3.8-6.2L4 12Z" />
              <path d="M11.7 13.8L20 4" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
