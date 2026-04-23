import React from 'react';
import {
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SERVICES } from '../../data/services';

const CHATS = [
  { id: '1', serviceId: '1', lastMessage: 'See you at 16:00 then!', time: '2m ago', unread: 2 },
  { id: '2', serviceId: '2', lastMessage: 'I can do tomorrow morning, 10am works?', time: '1h ago', unread: 1 },
  { id: '3', serviceId: '3', lastMessage: 'Logo is ready, check your email.', time: '3h ago', unread: 0 },
  { id: '4', serviceId: '4', lastMessage: 'Done! Package delivered to your room.', time: 'Yesterday', unread: 0 },
  { id: '5', serviceId: '5', lastMessage: 'Your laptop should be fine now.', time: 'Mon', unread: 0 },
];

export default function MessagesScreen() {
  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Messages</Text>
        <TouchableOpacity style={styles.composeBtn}>
          <MaterialIcons name="edit" size={20} color="#0B2540" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {CHATS.map(chat => {
          const service = SERVICES.find(s => s.id === chat.serviceId)!;
          return (
          <TouchableOpacity key={chat.id} style={styles.chatRow}>
            <Image source={{ uri: service.avatar }} style={styles.avatar} />
            <View style={styles.chatInfo}>
              <View style={styles.chatTopRow}>
                <Text style={styles.chatName}>{service.name}</Text>
                <Text style={styles.chatTime}>{chat.time}</Text>
              </View>
              <Text style={styles.chatRole}>{service.role}</Text>
              <Text
                style={[styles.chatLast, chat.unread > 0 && styles.chatLastUnread]}
                numberOfLines={1}
              >
                {chat.lastMessage}
              </Text>
            </View>
            {chat.unread > 0 && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{chat.unread}</Text>
              </View>
            )}
          </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F8FB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#0B2540' },
  composeBtn: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#EAF0F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  chatRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#EAF0F6',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#E8F0F8',
  },
  chatInfo: { flex: 1 },
  chatTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chatName: { fontSize: 14, fontWeight: '700', color: '#0B2540' },
  chatTime: { fontSize: 11, color: '#A0B4C5' },
  chatRole: { fontSize: 12, color: '#A0B4C5', marginTop: 1, marginBottom: 3 },
  chatLast: { fontSize: 13, color: '#7A94AD' },
  chatLastUnread: { color: '#0B2540', fontWeight: '600' },
  badge: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#0B2540',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
});
