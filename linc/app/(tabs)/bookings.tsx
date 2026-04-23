import React, { useState } from 'react';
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

const TABS = ['Upcoming', 'Completed', 'Cancelled'];

const BOOKINGS = [
  { id: '1', serviceId: '1', service: 'Haircut', date: 'Today, 16:00', price: 'K30', status: 'Upcoming' },
  { id: '2', serviceId: '2', service: 'Math Tutoring', date: 'Tomorrow, 10:00', price: 'K50', status: 'Upcoming' },
  { id: '3', serviceId: '3', service: 'Logo Design', date: 'Apr 20, 14:00', price: 'K80', status: 'Completed' },
  { id: '4', serviceId: '4', service: 'Errand', date: 'Apr 18, 09:00', price: 'K20', status: 'Completed' },
  { id: '5', serviceId: '6', service: 'Haircut', date: 'Apr 15, 15:00', price: 'K25', status: 'Cancelled' },
];

const STATUS_COLORS: Record<string, { bg: string; text: string }> = {
  Upcoming: { bg: '#EAF3FF', text: '#2A6DB5' },
  Completed: { bg: '#E6F9F0', text: '#1A8A4A' },
  Cancelled: { bg: '#FFF0F0', text: '#D94040' },
};

export default function BookingsScreen() {
  const [activeTab, setActiveTab] = useState('Upcoming');

  const filtered = BOOKINGS.filter(b => b.status === activeTab);

  return (
    <SafeAreaView style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Bookings</Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabRow}>
        {TABS.map(tab => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons name="calendar-today" size={48} color="#D0E0EE" />
            <Text style={styles.emptyText}>No {activeTab.toLowerCase()} bookings</Text>
          </View>
        ) : (
          filtered.map(b => {
            const provider = SERVICES.find(s => s.id === b.serviceId)!;
            return (
            <View key={b.id} style={styles.card}>
              <View style={styles.cardLeft}>
                <Image source={{ uri: provider.avatar }} style={styles.providerAvatar} />
                <View style={styles.cardInfo}>
                  <Text style={styles.cardProvider}>{provider.name}</Text>
                  <Text style={styles.cardService}>{b.service}</Text>
                  <View style={styles.cardDateRow}>
                    <MaterialIcons name="access-time" size={13} color="#A0B4C5" />
                    <Text style={styles.cardDate}>{b.date}</Text>
                  </View>
                </View>
              </View>
              <View style={styles.cardRight}>
                <Text style={styles.cardPrice}>{b.price}</Text>
                <View style={[styles.statusBadge, { backgroundColor: STATUS_COLORS[b.status].bg }]}>
                  <Text style={[styles.statusText, { color: STATUS_COLORS[b.status].text }]}>
                    {b.status}
                  </Text>
                </View>
              </View>
            </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F8FB' },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#0B2540' },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 20,
    backgroundColor: '#EAF0F6',
    borderRadius: 12,
    padding: 4,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabActive: { backgroundColor: '#FFFFFF' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#7A94AD' },
  tabTextActive: { color: '#0B2540' },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  empty: { alignItems: 'center', marginTop: 60, gap: 12 },
  emptyText: { fontSize: 15, color: '#A0B4C5', fontWeight: '500' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#EAF0F6',
  },
  cardLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  providerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F0F8',
  },
  cardInfo: { flex: 1 },
  cardProvider: { fontSize: 14, fontWeight: '700', color: '#0B2540' },
  cardService: { fontSize: 13, color: '#7A94AD', marginTop: 2 },
  cardDateRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  cardDate: { fontSize: 12, color: '#A0B4C5' },
  cardRight: { alignItems: 'flex-end', gap: 8 },
  cardPrice: { fontSize: 15, fontWeight: '800', color: '#0B2540' },
  statusBadge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
});
