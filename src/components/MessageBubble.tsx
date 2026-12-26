import { StyleSheet, Text, View } from 'react-native';

import type { Message } from '@/lib/ai';

export default function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';

  return (
    <View style={[styles.bubble, isUser ? styles.user : styles.assistant]}>
      <Text style={isUser ? styles.userLabel : styles.assistantLabel}>
        {isUser ? 'YOU' : 'STUDY BUDDY'}
      </Text>
      {message.flashcards ? (
        <View style={styles.flashcards}>
          {message.flashcards.map((card, index) => (
            <View key={`${message.id}-${index}`} style={styles.flashcard}>
              <Text style={styles.cardLabel}>Question</Text>
              <Text style={styles.assistantText}>{card.question}</Text>
              <Text style={styles.cardLabel}>Answer</Text>
              <Text style={styles.assistantText}>{card.answer}</Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={isUser ? styles.userText : styles.assistantText}>
          {message.content}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: {
    maxWidth: '90%',
    borderRadius: 17,
    paddingVertical: 11,
    paddingHorizontal: 13,
    marginBottom: 10,
  },
  user: {
    alignSelf: 'flex-end',
    backgroundColor: '#1d4ed8',
    borderTopRightRadius: 5,
  },
  assistant: {
    alignSelf: 'flex-start',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e8edf4',
    borderTopLeftRadius: 5,
  },
  userLabel: {
    color: '#bfdbfe',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  assistantLabel: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
    marginBottom: 5,
  },
  userText: {
    color: '#ffffff',
    fontSize: 15,
    lineHeight: 22,
  },
  assistantText: {
    color: '#111827',
    fontSize: 15,
    lineHeight: 22,
  },
  flashcards: {
    gap: 8,
  },
  flashcard: {
    gap: 4,
    padding: 11,
    borderRadius: 10,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  cardLabel: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '600',
  },
});
