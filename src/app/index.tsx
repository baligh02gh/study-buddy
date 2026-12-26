import { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import MessageBubble from '@/components/MessageBubble';
import { askModel } from '@/lib/ai';
import type { Flashcard, Message } from '@/lib/ai';

const MODES = [
  {
    label: 'Explain',
    prompt:
      'You are a patient tutor. Explain simply, with a short example. Answer in 5 sentences maximum.',
  },
  {
    label: 'Quiz me',
    prompt:
      'You are a tutor. Ask the student one short question about the topic, then wait for the answer and correct it kindly.',
  },
  {
    label: 'Fix my code',
    prompt:
      'You are a patient programming tutor. Find the bug in the code the student sends, explain it briefly, and show the corrected code.',
  },
  {
    label: 'Make a revision plan',
    prompt:
      "You are a supportive study coach. When the student provides a deadline, topics, and available study time, immediately create a realistic revision plan without asking more questions. Assume one study session for each available study period unless the student says otherwise. Divide the work into short sessions with a clear goal and a specific active-recall or practice activity, include breaks, and finish with a review. Keep the plan concise: use one short bullet per study day and no extra advice. If any of the deadline, topics, or available study time is missing, ask one short clarifying question.",
  },
  {
    label: 'Flashcards',
    prompt:
      'You are a helpful study tutor. Create 3 to 5 concise flashcards from the topic or notes provided. Return only a valid JSON array with no markdown or extra text. Each item must have exactly two string properties: "question" and "answer". Example: [{"question":"What is...?", "answer":"..."}].',
  },
];

function isFlashcard(value: unknown): value is Flashcard {
  return (
    typeof value === 'object' &&
    value !== null &&
    'question' in value &&
    typeof value.question === 'string' &&
    'answer' in value &&
    typeof value.answer === 'string'
  );
}

function parseFlashcards(content: string): Flashcard[] {
  const trimmed = content.trim();
  const json = trimmed.startsWith('```')
    ? trimmed.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
    : trimmed;
  const parsed: unknown = JSON.parse(json);

  if (!Array.isArray(parsed) || parsed.length === 0 || !parsed.every(isFlashcard)) {
    throw new Error('The model did not return valid flashcards.');
  }

  return parsed;
}

export default function ChatScreen() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [mode, setMode] = useState(MODES[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function send() {
    if (text.trim() === '' || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text.trim(),
    };
    const history = [...messages, userMessage];

    setMessages(history);
    setText('');
    setError('');
    setLoading(true);

    try {
      const answer = await askModel(mode.prompt, history);
      let flashcards: Flashcard[] | undefined;

      if (mode.label === 'Flashcards') {
        try {
          flashcards = parseFlashcards(answer);
        } catch {
          setError('The model returned invalid flashcards. Please try again.');
          return;
        }
      }

      const assistantMessage: Message = {
        id: Date.now().toString() + '-a',
        role: 'assistant',
        content: answer,
        flashcards,
      };
      setMessages([...history, assistantMessage]);
    } catch {
      setError('Cannot reach LM Studio. Is the server started, with a model loaded?');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.screen}>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>YOUR STUDY SPACE</Text>
        <Text style={styles.title}>What are we learning today?</Text>
        <Text style={styles.subtitle}>
          Choose a mode, ask a question, and learn at your own pace.
        </Text>
      </View>
      <View style={styles.modeSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>STUDY MODE</Text>
          <Pressable
            style={[styles.clear, loading && styles.clearDisabled]}
            onPress={() => {
              setMessages([]);
              setError('');
            }}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Clear conversation"
          >
            <Text style={styles.clearText}>Clear chat</Text>
          </Pressable>
        </View>
        <View style={styles.modes}>
          {MODES.map((item) => (
            <Pressable
              key={item.label}
              style={[
                styles.mode,
                item.label === mode.label && styles.modeActive,
              ]}
              onPress={() => setMode(item)}
            >
              <Text
                style={
                  item.label === mode.label
                    ? styles.modeTextActive
                    : styles.modeText
                }
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      <View style={styles.chatCard}>
        <FlatList
          style={styles.list}
          contentContainerStyle={
            messages.length === 0 ? styles.emptyList : styles.messageList
          }
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <Text style={styles.emptyIconText}>✦</Text>
              </View>
              <Text style={styles.emptyTitle}>Ready when you are</Text>
              <Text style={styles.emptyDescription}>
                Ask a question or paste your notes to get started.
              </Text>
            </View>
          }
        />
        {loading && (
          <View style={styles.status}>
            <ActivityIndicator color="#2563eb" />
            <Text style={styles.statusText}>
              Putting together a helpful answer…
            </Text>
          </View>
        )}
        {error !== '' && <Text style={styles.error}>{error}</Text>}
      </View>
      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Type your question"
          value={text}
          onChangeText={setText}
          multiline
        />
        <Pressable
          style={[
            styles.send,
            (loading || text.trim() === '') && styles.sendDisabled,
          ]}
          onPress={send}
          disabled={loading || text.trim() === ''}
        >
          <Text style={styles.sendText}>Send</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 18,
    paddingTop: 18,
    paddingBottom: 14,
    backgroundColor: '#f5f7fb',
  },
  hero: {
    marginBottom: 20,
  },
  eyebrow: {
    color: '#2563eb',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  title: {
    color: '#172554',
    fontSize: 23,
    fontWeight: '700',
    marginTop: 6,
  },
  subtitle: {
    color: '#64748b',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 5,
  },
  modeSection: {
    marginBottom: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  sectionTitle: {
    color: '#64748b',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
  },
  modes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  mode: {
    paddingVertical: 8,
    paddingHorizontal: 13,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  modeActive: {
    backgroundColor: '#1d4ed8',
    borderColor: '#1d4ed8',
  },
  modeText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '600',
  },
  modeTextActive: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  clear: {
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  clearDisabled: {
    opacity: 0.45,
  },
  clearText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  chatCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e7ecf3',
    borderRadius: 20,
    padding: 14,
    marginBottom: 12,
    shadowColor: '#1e293b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  list: {
    flex: 1,
  },
  emptyList: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  messageList: {
    paddingVertical: 4,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  emptyIcon: {
    width: 46,
    height: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 23,
    backgroundColor: '#eff6ff',
    marginBottom: 12,
  },
  emptyIconText: {
    color: '#2563eb',
    fontSize: 24,
    fontWeight: '700',
  },
  emptyTitle: {
    color: '#172554',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 5,
  },
  emptyDescription: {
    color: '#64748b',
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderTopWidth: 1,
    borderTopColor: '#eef2f7',
    paddingTop: 10,
    marginTop: 6,
  },
  statusText: {
    color: '#64748b',
    fontSize: 13,
  },
  error: {
    color: '#b91c1c',
    fontSize: 13,
    paddingHorizontal: 4,
    paddingTop: 8,
  },
  inputRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
    padding: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
  },
  input: {
    flex: 1,
    backgroundColor: 'transparent',
    padding: 12,
    fontSize: 15,
    maxHeight: 110,
  },
  send: {
    backgroundColor: '#2563eb',
    borderRadius: 13,
    paddingVertical: 13,
    paddingHorizontal: 17,
  },
  sendDisabled: {
    opacity: 0.4,
  },
  sendText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
});
