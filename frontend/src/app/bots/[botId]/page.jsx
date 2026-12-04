
'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Shell from '../../../components/Shell';
import { bots } from '../../../lib/bots';
import { api } from '../../../lib/api';

export default function BotChat() {
  const params = useParams();
  const botId = params.botId;
  const bot = bots.find((b) => b.id === botId);

  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!bot) return;

    let cancelled = false;

    async function loadChat() {
      setChatLoading(true);
      setError('');

      try {
        // First, get existing conversations.
        const data = await api('/conversations');
        const conversations = data.conversations || [];

        // Find the latest conversation for this bot.
        const existing = conversations.find(
          (item) => item.botId === botId
        );

        let conversation;

        if (existing) {
          // Load the existing conversation.
          const result = await api(
            `/conversations/${existing._id}`
          );

          conversation = result.conversation;
        } else {
          // Create a conversation only if none exists.
          const result = await api('/conversations', {
            method: 'POST',
            body: JSON.stringify({ botId })
          });

          conversation = result.conversation;
        }

        if (!cancelled) {
          setConversationId(conversation._id);
          setMessages(conversation.messages || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not load conversation.');
        }
      } finally {
        if (!cancelled) {
          setChatLoading(false);
        }
      }
    }

    loadChat();

    return () => {
      cancelled = true;
    };
  }, [botId]);

  async function sendMessage(e) {
    e.preventDefault();

    const text = message.trim();

    if (!text || !conversationId || loading) return;

    setMessage('');
    setLoading(true);
    setError('');

    const temporaryMessage = {
      role: 'user',
      content: text
    };

    setMessages((old) => [...old, temporaryMessage]);

    try {
      const data = await api('/chat', {
        method: 'POST',
        body: JSON.stringify({
          conversationId,
          message: text
        })
      });

      setMessages((old) => [
        ...old.slice(0, -1),
        data.userMessage,
        data.assistantMessage
      ]);
    } catch (err) {
      setError(err.message || 'Message failed.');

      // Remove the unsaved temporary message.
      setMessages((old) => old.slice(0, -1));
      setMessage(text);
    } finally {
      setLoading(false);
    }
  }

  if (!bot) {
    return (
      <Shell>
        <p>Bot not found.</p>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="mb-2 text-3xl font-bold">
        {bot.icon} {bot.name}
      </h1>

      <p className="mb-6 text-slate-400">
        {bot.description}
      </p>

      <div className="mb-4 h-[55vh] space-y-3 overflow-y-auto rounded-2xl border border-white/10 bg-[#101827] p-5">
        {chatLoading ? (
          <p className="text-slate-400">
            Loading conversation...
          </p>
        ) : (
          <>
            {messages.map((item, index) => (
              <div
                key={item._id || index}
                className={`max-w-[80%] rounded-xl p-3 ${
                  item.role === 'user'
                    ? 'ml-auto bg-violet-600'
                    : 'bg-slate-700'
                }`}
              >
                {item.content}
              </div>
            ))}

            {messages.length === 0 && (
              <p className="text-slate-400">
                Start a conversation with {bot.name}.
              </p>
            )}

            {loading && (
              <p className="text-slate-400">
                Thinking...
              </p>
            )}
          </>
        )}
      </div>

      {error && (
        <p className="mb-3 text-red-400">{error}</p>
      )}

      <form onSubmit={sendMessage} className="flex gap-3">
        <input
          className="min-w-0 flex-1 rounded-xl bg-slate-800 p-3"
          placeholder="Ask a question..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          disabled={chatLoading || !conversationId}
        />

        <button
          type="submit"
          disabled={loading || chatLoading || !conversationId}
          className="rounded-xl bg-violet-600 px-6 disabled:opacity-50"
        >
          Send
        </button>
      </form>
    </Shell>
  );
}
