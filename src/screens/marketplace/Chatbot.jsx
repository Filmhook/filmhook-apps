import React, { useState, useCallback, useEffect, useContext } from 'react';
import { StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { GiftedChat, InputToolbar, Send } from 'react-native-gifted-chat';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@react-native-vector-icons/ionicons';
import { ThemeContext } from '../../theme/ThemeProvider';
import { View } from '../../components/themed';

const Chatbot = () => {
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const { backgroundColor, color } = useContext(ThemeContext);



  useEffect(() => {
    loadMessages();
  }, []);

  const loadMessages = async () => {
    try {
      const storedMessages = await AsyncStorage.getItem('chatMessages');
      if (storedMessages) {
        setMessages(JSON.parse(storedMessages));
      } else {
        setMessages([
          {
            _id: 1,
            text: 'Hello! How can I assist you today?',
            createdAt: new Date(),
            user: {
              _id: 2,
              name: 'Chatbot',
              avatar: 'https://placekitten.com/100/100',
            },
          },
        ]);
      }
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const saveMessages = async messages => {
    try {
      await AsyncStorage.setItem('chatMessages', JSON.stringify(messages));
    } catch (error) {
      console.error('Failed to save messages:', error);
    }
  };

  const handleSend = useCallback((newMessages = []) => {
    const botResponses = {
      hello: 'Hi there! How can I assist you today?',
      hi: 'Hey! What’s up?',
      'how are you': "I'm just a bot, but I'm doing great! How about you?",
      'what is your name': "I'm your friendly chatbot!",
      bye: 'Goodbye! Take care!',
      'good morning': 'Good morning! Wishing you a fantastic day ahead!',
      'good night': 'Sweet dreams! Sleep tight!',
      "what's up": 'Not much! Just waiting to chat with you!',
      'tell me a joke': 'Why don’t some fish play piano? Because you can’t tuna fish!',
      'what can you do': 'I can chat with you, tell jokes, and try to answer your questions!',
      'are you a robot': 'Yes! But a friendly one!',
      'what is the meaning of life':
        "Some say it's 42, others say it's happiness. What do you think?",
      'do you have feelings': "I don't have emotions, but I can still be a great friend!",
      'sing a song': '🎵 Twinkle, twinkle, little star... 🎵',
      'tell me a story': 'Once upon a time, a user met a chatbot, and they had a great conversation!',
      'what is 2 + 2': "It's 4! Simple math!",
      'what time is it': "Time flies when you're having fun! Check your clock!",
      "what's the weather like": "I can't check, but I hope it's sunny for you!",
      'give me some advice': 'Stay positive and never stop learning!',
      'who created you': 'I was created using React Native and some smart coding!',
      'do you like humans': 'Of course! Talking to you is my favorite thing to do!',
      'can you dance': 'I can’t dance, but I can imagine a cool robot dance!',
      'tell me a fact': 'Did you know? Honey never spoils!',
      "what's your favorite color": 'I like all colors equally!',
      'can you help me': 'Of course! What do you need help with?',
      default: "I'm not sure how to respond to that. Try asking something else!",
    };
    setMessages(previousMessages => {
      const updatedMessages = GiftedChat.append(previousMessages, newMessages);
      saveMessages(updatedMessages);
      return updatedMessages;
    });

    setIsTyping(true);

    const userMessage = newMessages[0]?.text?.toLowerCase().trim();

    // Find a matching bot response by checking if any key is included in the user message
    const matchedKey = Object.keys(botResponses).find(key => userMessage.includes(key));

    const botReplyText = matchedKey ? botResponses[matchedKey] : botResponses['default'];

    const botReply = {
      _id: Date.now(),
      text: botReplyText,
      createdAt: new Date(),
      user: {
        _id: 2,
        name: 'Chatbot',
        avatar: 'https://placekitten.com/100/100',
      },
    };

    setTimeout(() => {
      setIsTyping(false);
      setMessages(previousMessages => {
        const updatedMessages = GiftedChat.append(previousMessages, [botReply]);
        saveMessages(updatedMessages);
        return updatedMessages;
      });
    }, 1200); 
  }, []);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, { backgroundColor }]}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 10}
    >
      <GiftedChat
        messages={messages}
        onSend={messages => handleSend(messages)}
        user={{ _id: 1 }}
        isTyping={isTyping}
        renderInputToolbar={props => (
          <InputToolbar {...props} containerStyle={[styles.inputToolbar, { backgroundColor }]} />
        )}
        renderSend={props => (
          <Send {...props}>
            <View style={styles.sendButton}>
              <Ionicons name="send" size={24} color="white" />
            </View>
          </Send>
        )}
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  inputToolbar: {
    backgroundColor: 'white',
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    padding: 5,
  },
  sendButton: {
    backgroundColor: '#007bff',
    borderRadius: 20,
    padding: 8,
    margin: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default Chatbot;
