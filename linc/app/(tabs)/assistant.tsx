import React, { useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Speech from 'expo-speech';
import { SERVICES } from '../../data/services';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  booking?: BookingDraft;
};

type BookingDraft = {
  serviceId: string;
  slotId: string;
  express: boolean;
};

type Stage =
  | 'idle'
  | 'awaiting_service'
  | 'awaiting_slot'
  | 'awaiting_express'
  | 'awaiting_confirm'
  | 'done';

const WELCOME: Message = {
  id: '0',
  role: 'assistant',
  text: "Hi! I'm Linc AI. I can help you book any campus service by voice or text.\n\nTry saying:\n• \"Book a barber\"\n• \"I need a math tutor\"\n• \"Find tech support\"",
};

function aiReply(
  input: string,
  stage: Stage,
  draft: Partial<BookingDraft>,
): { text: string; nextStage: Stage; updatedDraft: Partial<BookingDraft> } {
  const lower = input.toLowerCase();

  if (stage === 'idle' || stage === 'done') {
    const matched = SERVICES.find(
      s =>
        lower.includes(s.role.toLowerCase()) ||
        lower.includes(s.name.split(' ')[0].toLowerCase()) ||
        lower.includes(s.category.toLowerCase()),
    );
    if (matched) {
      const slots = matched.timeSlots?.filter(s => s.available) ?? [];
      if (slots.length > 0) {
        const slotList = slots
          .slice(0, 5)
          .map((s, i) => `  ${i + 1}. ${s.day} at ${s.time}`)
          .join('\n');
        return {
          text: `Great choice! I found ${matched.name} — ${matched.role} at ${matched.price}.\n\nAvailable slots:\n${slotList}\n\nWhich slot would you like? (say the number or the time)`,
          nextStage: 'awaiting_slot',
          updatedDraft: { serviceId: matched.id },
        };
      } else {
        return {
          text: `I found ${matched.name} — ${matched.role}. They don't have time slots, but you can book directly.\n\nShall I confirm the booking for ${matched.price}? (yes / no)`,
          nextStage: 'awaiting_confirm',
          updatedDraft: { serviceId: matched.id, express: false },
        };
      }
    }
    return {
      text: "I didn't catch that. Try saying something like \"Book a barber\" or \"I need a tutor\".",
      nextStage: 'idle',
      updatedDraft: draft,
    };
  }

  if (stage === 'awaiting_slot') {
    const service = SERVICES.find(s => s.id === draft.serviceId);
    const slots = service?.timeSlots?.filter(s => s.available) ?? [];
    const byNumber = parseInt(lower.trim()) - 1;
    let slot = slots[byNumber];
    if (!slot) {
      slot = slots.find(s => lower.includes(s.time) || lower.includes(s.day.toLowerCase()));
    }
    if (slot) {
      const hasExpress = !!service?.expressPrice;
      if (hasExpress) {
        return {
          text: `Slot locked in: ${slot.day} at ${slot.time}.\n\nWould you like Express Booking for ${service!.expressPrice} (priority slot, skip the queue)? (yes / no)`,
          nextStage: 'awaiting_express',
          updatedDraft: { ...draft, slotId: slot.id },
        };
      }
      return {
        text: `Slot locked in: ${slot.day} at ${slot.time}.\n\nShall I confirm the booking for ${service!.price}? (yes / no)`,
        nextStage: 'awaiting_confirm',
        updatedDraft: { ...draft, slotId: slot.id, express: false },
      };
    }
    return {
      text: "I didn't catch the slot. Please say the number or the time, e.g. \"1\" or \"Monday at 14:00\".",
      nextStage: 'awaiting_slot',
      updatedDraft: draft,
    };
  }

  if (stage === 'awaiting_express') {
    const isYes = lower.includes('yes') || lower.includes('sure') || lower.includes('ok');
    const service = SERVICES.find(s => s.id === draft.serviceId);
    const slot = service?.timeSlots?.find(s => s.id === draft.slotId);
    const price = isYes ? service?.expressPrice : service?.price;
    return {
      text: `${isYes ? 'Express booking selected.' : 'Standard booking selected.'}\n\nSummary:\n• Provider: ${service?.name}\n• Slot: ${slot?.day} at ${slot?.time}\n• Price: ${price}\n\nConfirm? (yes / no)`,
      nextStage: 'awaiting_confirm',
      updatedDraft: { ...draft, express: isYes },
    };
  }

  if (stage === 'awaiting_confirm') {
    const isYes = lower.includes('yes') || lower.includes('confirm') || lower.includes('sure') || lower.includes('ok');
    if (isYes) {
      const service = SERVICES.find(s => s.id === draft.serviceId);
      const slot = service?.timeSlots?.find(s => s.id === draft.slotId);
      const price = draft.express ? service?.expressPrice : service?.price;
      return {
        text: `Booking confirmed!\n\n✓ ${service?.name} — ${service?.role}\n${slot ? `✓ ${slot.day} at ${slot.time}` : ''}\n✓ ${price}\n\nYou'll receive a confirmation shortly. Is there anything else I can help with?`,
        nextStage: 'done',
        updatedDraft: {},
      };
    }
    return {
      text: "No problem, booking cancelled. What else can I help you with?",
      nextStage: 'idle',
      updatedDraft: {},
    };
  }

  return { text: "I'm not sure how to help with that. Try asking to book a service.", nextStage: 'idle', updatedDraft: draft };
}

export default function AssistantScreen() {
  const [messages, setMessages] = useState<Message[]>([WELCOME]);
  const [input, setInput] = useState('');
  const [stage, setStage] = useState<Stage>('idle');
  const [draft, setDraft] = useState<Partial<BookingDraft>>({});
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const scrollRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const speakAnim = useRef(new Animated.Value(1)).current;

  const startPulse = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.25, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 600, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  };

  const stopPulse = () => {
    pulseAnim.stopAnimation();
    pulseAnim.setValue(1);
  };

  const startSpeakAnim = () => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(speakAnim, { toValue: 1.15, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(speakAnim, { toValue: 1, duration: 400, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ])
    ).start();
  };

  const stopSpeakAnim = () => {
    speakAnim.stopAnimation();
    speakAnim.setValue(1);
  };

  // Strip bullet/check symbols for cleaner speech
  const cleanForSpeech = (text: string) =>
    text.replace(/[•✓]/g, '').replace(/\n+/g, '. ').replace(/\s{2,}/g, ' ').trim();

  const speak = (text: string) => {
    if (!voiceOn) return;
    Speech.stop();
    setSpeaking(true);
    startSpeakAnim();
    Speech.speak(cleanForSpeech(text), {
      language: 'en',
      pitch: 1.0,
      rate: 0.92,
      onDone: () => { setSpeaking(false); stopSpeakAnim(); },
      onStopped: () => { setSpeaking(false); stopSpeakAnim(); },
      onError: () => { setSpeaking(false); stopSpeakAnim(); },
    });
  };

  const handleVoice = () => {
    if (listening) {
      stopPulse();
      setListening(false);
      const samples = ['Book a barber', 'I need a math tutor', 'Find tech support', 'Book laundry'];
      const picked = samples[Math.floor(Math.random() * samples.length)];
      sendMessage(picked);
    } else {
      Speech.stop();
      setSpeaking(false);
      stopSpeakAnim();
      setListening(true);
      startPulse();
    }
  };

  const sendMessage = (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', text: text.trim() };
    const { text: replyText, nextStage, updatedDraft } = aiReply(text, stage, draft);
    const assistantMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', text: replyText };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setStage(nextStage);
    setDraft(updatedDraft);
    setInput('');
    speak(replyText);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Animated.View style={[styles.aiDotWrap, { transform: [{ scale: speakAnim }] }]}>
            <View style={[styles.aiDot, speaking && styles.aiDotSpeaking]} />
          </Animated.View>
          <View>
            <Text style={styles.headerTitle}>Linc AI</Text>
            <Text style={styles.headerSub}>{speaking ? 'Speaking...' : 'Voice & text booking assistant'}</Text>
          </View>
        </View>
        <View style={styles.headerActions}>
          <Pressable
            style={[styles.iconBtn, !voiceOn && styles.iconBtnMuted]}
            onPress={() => { setVoiceOn(v => { if (v) Speech.stop(); return !v; }); }}
          >
            <MaterialIcons name={voiceOn ? 'volume-up' : 'volume-off'} size={20} color={voiceOn ? '#0B2540' : '#A0B4C5'} />
          </Pressable>
          <Pressable style={styles.iconBtn} onPress={() => { Speech.stop(); setMessages([WELCOME]); setStage('idle'); setDraft({}); setSpeaking(false); }}>
            <MaterialIcons name="refresh" size={20} color="#7A94AD" />
          </Pressable>
        </View>
      </View>

      {/* Messages */}
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          ref={scrollRef}
          contentContainerStyle={styles.chatScroll}
          showsVerticalScrollIndicator={false}
        >
          {messages.map(msg => (
            <View
              key={msg.id}
              style={[styles.bubble, msg.role === 'user' ? styles.bubbleUser : styles.bubbleAI]}
            >
              {msg.role === 'assistant' && (
                <View style={styles.aiAvatar}>
                  <MaterialIcons name="auto-awesome" size={16} color="#FFFFFF" />
                </View>
              )}
              <View style={[styles.bubbleBody, msg.role === 'user' ? styles.bubbleBodyUser : styles.bubbleBodyAI]}>
                <Text style={[styles.bubbleText, msg.role === 'user' && styles.bubbleTextUser]}>
                  {msg.text}
                </Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Input bar */}
        <View style={styles.inputBar}>
          {/* Voice button */}
          <Pressable style={styles.voiceWrap} onPress={handleVoice}>
            <Animated.View style={[styles.voicePulse, { transform: [{ scale: pulseAnim }] }, listening && styles.voicePulseActive]} />
            <View style={[styles.voiceBtn, listening && styles.voiceBtnActive]}>
              <MaterialIcons name={listening ? 'stop' : 'mic'} size={22} color={listening ? '#FFFFFF' : '#0B2540'} />
            </View>
          </Pressable>

          <TextInput
            style={styles.textInput}
            placeholder={listening ? 'Listening...' : 'Type a message...'}
            placeholderTextColor="#A0B4C5"
            value={input}
            onChangeText={setInput}
            onSubmitEditing={() => sendMessage(input)}
            returnKeyType="send"
            editable={!listening}
          />

          <Pressable
            style={[styles.sendBtn, !input.trim() && styles.sendBtnDisabled]}
            onPress={() => sendMessage(input)}
            disabled={!input.trim()}
          >
            <MaterialIcons name="send" size={20} color={input.trim() ? '#FFFFFF' : '#A0B4C5'} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F8FB' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#EAF0F6',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  aiDotWrap: { alignItems: 'center', justifyContent: 'center' },
  aiDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#1A8A4A' },
  aiDotSpeaking: { backgroundColor: '#2A6DB5' },
  headerTitle: { fontSize: 16, fontWeight: '800', color: '#0B2540' },
  headerSub: { fontSize: 12, color: '#7A94AD', marginTop: 1 },
  headerActions: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F0F5FA', alignItems: 'center', justifyContent: 'center' },
  iconBtnMuted: { backgroundColor: '#F5F8FB' },
  clearBtn: { width: 36, height: 36, borderRadius: 10, backgroundColor: '#F0F5FA', alignItems: 'center', justifyContent: 'center' },
  chatScroll: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12 },
  bubble: { flexDirection: 'row', marginBottom: 14, alignItems: 'flex-end', gap: 8 },
  bubbleUser: { flexDirection: 'row-reverse' },
  bubbleAI: { flexDirection: 'row' },
  aiAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#0B2540', alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  bubbleBody: { maxWidth: '78%', borderRadius: 18, padding: 14 },
  bubbleBodyAI: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#EAF0F6', borderBottomLeftRadius: 4 },
  bubbleBodyUser: { backgroundColor: '#0B2540', borderBottomRightRadius: 4 },
  bubbleText: { fontSize: 14, color: '#0B2540', lineHeight: 21 },
  bubbleTextUser: { color: '#FFFFFF' },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#EAF0F6',
    gap: 10,
  },
  voiceWrap: { position: 'relative', width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  voicePulse: { position: 'absolute', width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(11,37,64,0.08)' },
  voicePulseActive: { backgroundColor: 'rgba(217,64,64,0.15)' },
  voiceBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#EAF0F6', alignItems: 'center', justifyContent: 'center' },
  voiceBtnActive: { backgroundColor: '#D94040' },
  textInput: { flex: 1, height: 44, borderRadius: 22, backgroundColor: '#F0F5FA', paddingHorizontal: 16, fontSize: 14, color: '#0B2540' },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#0B2540', alignItems: 'center', justifyContent: 'center' },
  sendBtnDisabled: { backgroundColor: '#EAF0F6' },
});
