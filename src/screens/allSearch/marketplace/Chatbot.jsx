import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Keyboard,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// ─── Bot Logic ────────────────────────────────────────────────────────────────
const getBotReply = text => {
  const msg = text.toLowerCase().trim();

  if (!msg) return "I didn't catch that. Can you rephrase?";

  // Greetings
  if (msg.match(/^(hi|hello|hey|howdy)/))
    return 'Hi there! 👋 How can I help you today?';

  // ─── Film-hook FAQ ─────────────────────────────

  if (msg.includes('film-hook') && msg.includes('what'))
    return 'Film-hook Mediaapps Pvt Ltd is a Bangalore-based company building a social media platform for the film and media industry.';

  if (msg.includes('app do') || msg.includes('what does app'))
    return 'Film-hook connects actors, directors, technicians, and users for networking, collaboration, and content sharing.';

  if (msg.includes('who can use'))
    return 'Anyone interested in the media industry can use Film-hook. Users should be 18+ or under parental guidance.';

  if (msg.includes('account') && msg.includes('need'))
    return 'Yes, you need to create an account to access full features.';

  if (msg.includes('suspend') || msg.includes('ban'))
    return 'Yes, accounts can be suspended for violating rules, posting illegal content, or misuse.';

  if (msg.includes('who owns') || msg.includes('ownership'))
    return 'You retain ownership of your content but grant the platform usage rights.';

  if (msg.includes('delete content'))
    return 'Yes, you can delete your content, though some data may remain temporarily in backups.';

  if (msg.includes('not allowed') || msg.includes('prohibited'))
    return 'Illegal, harmful, copyrighted, or misleading content is strictly prohibited.';

  if (msg.includes('data') || msg.includes('privacy'))
    return 'Your data is used to improve services, provide features, and send notifications.';

  if (msg.includes('responsible') && msg.includes('content'))
    return 'No, Film-hook is not responsible for user content. Users are responsible for their own content.';

  if (msg.includes('job') || msg.includes('guarantee'))
    return 'No, Film-hook does not guarantee employment or collaborations.';

  if (msg.includes('law') || msg.includes('legal'))
    return 'Film-hook is governed by Indian laws, and disputes are handled in Karnataka.';

  // ─── Existing Logic ───────────────────────────

  if (msg.includes('price') || msg.includes('cost') || msg.includes('plan'))
    return 'Please check the pricing section inside the app 📱';

  if (msg.includes('help'))
    return 'Sure! Tell me what you need help with 😊';

  if (msg.includes('bye') || msg.includes('goodbye'))
    return 'Goodbye! Have a great day 👋';

  if (msg.includes('thank'))
    return "You're welcome! Anything else I can help with? 😊";

  if (msg.includes('feature') || msg.includes('what can you do'))
    return 'I can answer questions, help with support, and guide you through the app!';

  return "I'm not sure about that 😅 Try asking something else or contact support.";
};

// ─── Single Message Bubble ────────────────────────────────────────────────────
const MessageBubble = React.memo(({ item }) => {
  const isUser = item.role === 'user';
  return (
    <View style={[styles.row, isUser ? styles.rowRight : styles.rowLeft]}>
      {!isUser && (
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>🤖</Text>
        </View>
      )}
      <View style={[styles.bubble, isUser ? styles.userBubble : styles.botBubble]}>
        <Text style={[styles.bubbleText, isUser ? styles.userText : styles.botText]}>
          {item.text}
        </Text>
        <Text style={styles.timeText}>
          {new Date(item.createdAt).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </View>
    </View>
  );
});

// ─── Typing Indicator ─────────────────────────────────────────────────────────
const TypingIndicator = () => (
  <View style={[styles.row, styles.rowLeft]}>
    <View style={styles.avatar}>
      <Text style={styles.avatarText}>🤖</Text>
    </View>
    <View style={[styles.bubble, styles.botBubble, styles.typingBubble]}>
      <ActivityIndicator size="small" color="#666" />
      <Text style={[styles.botText, { marginLeft: 8, fontSize: 13 }]}>Typing...</Text>
    </View>
  </View>
);

// ─── Constants ────────────────────────────────────────────────────────────────
const STORAGE_KEY = 'chatbot_messages_v1';

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'bot',
  text: 'Hello! 👋 How can I help you today?',
  createdAt: Date.now(),
};

// ─── Main Chatbot Screen ──────────────────────────────────────────────────────
export default function Chatbot() {
  const [messages, setMessages] = useState([WELCOME_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const flatListRef = useRef(null);
  const isSendingRef = useRef(false);
  const insets = useSafeAreaInsets();

  // ── Keyboard listeners ──
  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', e => {
      setKeyboardHeight(e.endCoordinates.height);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // ── Load messages from storage on mount ──
  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            setMessages(parsed);
          }
        }
      } catch (e) {
        console.warn('Failed to load messages:', e);
      }
    })();
  }, []);

  // ── Save messages ──
  const saveMessages = useCallback(async msgs => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(msgs));
    } catch (e) {
      console.warn('Failed to save messages:', e);
    }
  }, []);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  // ── Send message ──
  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text || isSendingRef.current) return;

    isSendingRef.current = true;
    setInputText('');

    const userMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      text,
      createdAt: Date.now(),
    };

    setMessages(prev => {
      const updated = [...prev, userMessage];
      saveMessages(updated);
      return updated;
    });

    setIsTyping(true);
    scrollToBottom();

    setTimeout(() => {
      const botMessage = {
        id: `bot_${Date.now()}`,
        role: 'bot',
        text: getBotReply(text),
        createdAt: Date.now(),
      };

      setMessages(prev => {
        const updated = [...prev, botMessage];
        saveMessages(updated);
        return updated;
      });

      setIsTyping(false);
      isSendingRef.current = false;
      scrollToBottom();
    }, 1000);
  }, [inputText, saveMessages, scrollToBottom]);

  // ── Clear chat ──
  const clearChat = useCallback(async () => {
    setMessages([WELCOME_MESSAGE]);
    await AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  const renderItem = useCallback(({ item }) => <MessageBubble item={item} />, []);
  const keyExtractor = useCallback(item => item.id, []);

  return (
    <View style={styles.container}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.headerAvatar}>
            <Text style={{ fontSize: 20 }}>🤖</Text>
          </View>
          <View>
            <Text style={styles.headerTitle}>Support Bot</Text>
            <Text style={styles.headerStatus}>● Online</Text>
          </View>
        </View>
        <TouchableOpacity onPress={clearChat} style={styles.clearBtn}>
          <Text style={styles.clearBtnText}>Clear</Text>
        </TouchableOpacity>
      </View>

      {/* ── Messages ── */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderItem}
        keyExtractor={keyExtractor}
        contentContainerStyle={styles.messageList}
        onContentSizeChange={scrollToBottom}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListFooterComponent={isTyping ? <TypingIndicator /> : null}
      />

      {/* ── Input Bar ── */}
      <View
        style={[
          styles.inputBar,
          {
            marginBottom: keyboardHeight > 0
              ? keyboardHeight - insets.bottom
              : insets.bottom,
          },
        ]}
      >
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="Type a message..."
          placeholderTextColor="#999"
          multiline
          maxLength={500}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim()}
          activeOpacity={0.7}
        >
          <Text style={styles.sendButtonText}>➤</Text>
        </TouchableOpacity>
      </View>

    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f0f2f5',
  },

  // Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#e8f4fd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#1a1a1a',
  },
  headerStatus: {
    fontSize: 12,
    color: '#22c55e',
    marginTop: 1,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fee2e2',
    borderRadius: 20,
  },
  clearBtnText: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '600',
  },

  // Messages
  messageList: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    paddingBottom: 8,
  },
  row: {
    flexDirection: 'row',
    marginVertical: 4,
    alignItems: 'flex-end',
  },
  rowLeft: {
    justifyContent: 'flex-start',
  },
  rowRight: {
    justifyContent: 'flex-end',
  },

  // Avatar
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e8f4fd',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 4,
  },
  avatarText: {
    fontSize: 16,
  },

  // Bubbles
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 2,
  },
  userBubble: {
    backgroundColor: '#007bff',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
  },
  bubbleText: {
    fontSize: 15,
    lineHeight: 20,
  },
  userText: {
    color: '#fff',
  },
  botText: {
    color: '#1a1a1a',
  },
  timeText: {
    fontSize: 10,
    color: '#aaa',
    marginTop: 4,
    alignSelf: 'flex-end',
  },

  // Typing
  typingBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },

  // Input bar
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 40,
    maxHeight: 120,
    backgroundColor: '#f0f2f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1a1a1a',
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#007bff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#b3d4ff',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 18,
    marginLeft: 2,
  },
});