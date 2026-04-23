import React, { useState } from 'react';
import {
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { SERVICES } from '../data/services';

const REVIEWS = [
  { id: '1', name: 'Kunda M.', avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&q=80', text: 'Really great service, very professional and on time!', rating: 5 },
  { id: '2', name: 'Mwansa T.', avatar: 'https://images.unsplash.com/photo-1552058544-f2b08422138a?w=100&q=80', text: 'Good work, will definitely book again.', rating: 4 },
  { id: '3', name: 'Chileshe B.', avatar: 'https://images.unsplash.com/photo-1547425260-76bcadfb4f2c?w=100&q=80', text: 'Fast and affordable. Highly recommend.', rating: 5 },
];

export default function ServiceDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const service = SERVICES.find(s => s.id === id);

  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [express, setExpress] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [booked, setBooked] = useState(false);

  if (!service) return null;

  const days = service.timeSlots ? [...new Set(service.timeSlots.map(s => s.day))] : [];
  const selectedSlotObj = service.timeSlots?.find(s => s.id === selectedSlot);
  const finalPrice = express && service.expressPrice ? service.expressPrice : service.price;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.coverWrap}>
          <Image source={{ uri: service.coverImage }} style={styles.cover} resizeMode="cover" />
          <Pressable style={styles.backBtn} onPress={() => router.back()}>
            <MaterialIcons name="arrow-back" size={22} color="#0B2540" />
          </Pressable>
        </View>

        <View style={styles.providerCard}>
          <Image source={{ uri: service.avatar }} style={styles.avatar} />
          <View style={styles.providerInfo}>
            <Text style={styles.providerName}>{service.name}</Text>
            <Text style={styles.providerRole}>{service.role}</Text>
            <View style={styles.ratingRow}>
              <MaterialIcons name="star" size={14} color="#F5A623" />
              <Text style={styles.ratingText}>{service.rating}</Text>
              <Text style={styles.reviewCount}>({service.reviews} reviews)</Text>
            </View>
          </View>
          <View style={styles.priceTag}>
            <Text style={styles.priceText}>{service.price}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About</Text>
          <Text style={styles.description}>{service.description}</Text>
        </View>

        <View style={styles.infoCard}>
          <View style={styles.infoRow}>
            <MaterialIcons name="location-on" size={18} color="#2A6DB5" />
            <View>
              <Text style={styles.infoLabel}>Location</Text>
              <Text style={styles.infoValue}>{service.location}</Text>
            </View>
          </View>
          <View style={styles.infoDivider} />
          <View style={styles.infoRow}>
            <MaterialIcons name="access-time" size={18} color="#2A6DB5" />
            <View>
              <Text style={styles.infoLabel}>Availability</Text>
              <Text style={styles.infoValue}>{service.availability}</Text>
            </View>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills & Services</Text>
          <View style={styles.tagsWrap}>
            {service.tags.map(tag => (
              <View key={tag} style={styles.tag}>
                <Text style={styles.tagText}>{tag}</Text>
              </View>
            ))}
          </View>
        </View>

        {service.timeSlots && service.timeSlots.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Pick a Time Slot</Text>
            {days.map(day => (
              <View key={day} style={styles.dayGroup}>
                <Text style={styles.dayLabel}>{day}</Text>
                <View style={styles.slotsRow}>
                  {service.timeSlots!.filter(s => s.day === day).map(slot => (
                    <TouchableOpacity
                      key={slot.id}
                      disabled={!slot.available}
                      onPress={() => setSelectedSlot(slot.id)}
                      style={[
                        styles.slotChip,
                        !slot.available && styles.slotUnavailable,
                        selectedSlot === slot.id && styles.slotSelected,
                      ]}
                    >
                      <Text style={[
                        styles.slotText,
                        !slot.available && styles.slotTextUnavailable,
                        selectedSlot === slot.id && styles.slotTextSelected,
                      ]}>
                        {slot.time}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            ))}
          </View>
        )}

        {service.expressPrice && (
          <View style={styles.section}>
            <TouchableOpacity
              style={[styles.expressCard, express && styles.expressCardActive]}
              onPress={() => setExpress(v => !v)}
              activeOpacity={0.85}
            >
              <View style={styles.expressLeft}>
                <MaterialIcons name="bolt" size={22} color={express ? '#FFFFFF' : '#F5A623'} />
                <View>
                  <Text style={[styles.expressTitle, express && styles.expressTextWhite]}>Express Booking</Text>
                  <Text style={[styles.expressSub, express && styles.expressSubWhite]}>Priority slot — skip the queue</Text>
                </View>
              </View>
              <View style={styles.expressRight}>
                <Text style={[styles.expressPrice, express && styles.expressTextWhite]}>{service.expressPrice}</Text>
                <View style={[styles.expressToggle, express && styles.expressToggleOn]}>
                  <View style={[styles.expressThumb, express && styles.expressThumbOn]} />
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Reviews</Text>
          {REVIEWS.map(r => (
            <View key={r.id} style={styles.reviewCard}>
              <Image source={{ uri: r.avatar }} style={styles.reviewAvatar} />
              <View style={styles.reviewBody}>
                <View style={styles.reviewTop}>
                  <Text style={styles.reviewName}>{r.name}</Text>
                  <View style={styles.reviewStars}>
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <MaterialIcons key={i} name="star" size={12} color="#F5A623" />
                    ))}
                  </View>
                </View>
                <Text style={styles.reviewText}>{r.text}</Text>
              </View>
            </View>
          ))}
        </View>
        <View style={{ height: 110 }} />
      </ScrollView>

      <View style={styles.footer}>
        <View>
          <Text style={styles.footerPriceLabel}>{express ? 'Express price' : 'Price'}</Text>
          <Text style={styles.footerPriceValue}>{finalPrice}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [styles.bookBtn, pressed && { opacity: 0.85 }, booked && styles.bookBtnBooked]}
          onPress={() => !booked && setConfirmVisible(true)}
        >
          <MaterialIcons name={booked ? 'check-circle' : 'calendar-today'} size={18} color="#FFFFFF" />
          <Text style={styles.bookBtnText}>{booked ? 'Booked!' : 'Book Now'}</Text>
        </Pressable>
      </View>

      <Modal visible={confirmVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Confirm Booking</Text>
            <View style={styles.modalProviderRow}>
              <Image source={{ uri: service.avatar }} style={styles.modalAvatar} />
              <View>
                <Text style={styles.modalProviderName}>{service.name}</Text>
                <Text style={styles.modalProviderRole}>{service.role}</Text>
              </View>
            </View>
            <View style={styles.modalInfoRow}>
              <MaterialIcons name="access-time" size={16} color="#2A6DB5" />
              <Text style={styles.modalInfoText}>
                {selectedSlotObj ? `${selectedSlotObj.day} at ${selectedSlotObj.time}` : 'No time slot selected'}
              </Text>
            </View>
            <View style={styles.modalInfoRow}>
              <MaterialIcons name="location-on" size={16} color="#2A6DB5" />
              <Text style={styles.modalInfoText}>{service.location}</Text>
            </View>
            {express && (
              <View style={styles.modalExpressBadge}>
                <MaterialIcons name="bolt" size={14} color="#F5A623" />
                <Text style={styles.modalExpressText}>Express Booking — Priority slot</Text>
              </View>
            )}
            <View style={styles.modalDivider} />
            <View style={styles.modalPriceRow}>
              <Text style={styles.modalPriceLabel}>Total</Text>
              <Text style={styles.modalPriceValue}>{finalPrice}</Text>
            </View>
            <Pressable style={styles.modalConfirmBtn} onPress={() => { setConfirmVisible(false); setBooked(true); }}>
              <Text style={styles.modalConfirmText}>Confirm & Book</Text>
            </Pressable>
            <Pressable style={styles.modalCancelBtn} onPress={() => setConfirmVisible(false)}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F8FB' },
  scroll: { paddingBottom: 20 },
  coverWrap: { position: 'relative' },
  cover: { width: '100%', height: 260, backgroundColor: '#E8F0F8' },
  backBtn: { position: 'absolute', top: 52, left: 16, width: 40, height: 40, borderRadius: 10, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.12, shadowRadius: 6, elevation: 4 },
  providerCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', marginHorizontal: 16, marginTop: -32, borderRadius: 20, padding: 16, gap: 12, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 6 },
  avatar: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#E8F0F8', borderWidth: 2, borderColor: '#FFFFFF' },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 16, fontWeight: '800', color: '#0B2540' },
  providerRole: { fontSize: 13, color: '#7A94AD', marginTop: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  ratingText: { fontSize: 13, fontWeight: '700', color: '#0B2540' },
  reviewCount: { fontSize: 12, color: '#A0B4C5' },
  priceTag: { backgroundColor: '#EAF3FF', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  priceText: { fontSize: 15, fontWeight: '800', color: '#0B2540' },
  section: { paddingHorizontal: 20, marginTop: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0B2540', marginBottom: 10 },
  description: { fontSize: 14, color: '#4A6580', lineHeight: 22 },
  infoCard: { backgroundColor: '#FFFFFF', marginHorizontal: 20, marginTop: 20, borderRadius: 16, padding: 16, borderWidth: 1, borderColor: '#EAF0F6' },
  infoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  infoLabel: { fontSize: 12, color: '#A0B4C5', marginBottom: 2 },
  infoValue: { fontSize: 14, fontWeight: '600', color: '#0B2540' },
  infoDivider: { height: 1, backgroundColor: '#F0F5FA', marginVertical: 12 },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: { backgroundColor: '#EAF0F6', borderRadius: 999, paddingHorizontal: 14, paddingVertical: 6 },
  tagText: { fontSize: 13, color: '#0B2540', fontWeight: '600' },
  dayGroup: { marginBottom: 14 },
  dayLabel: { fontSize: 13, fontWeight: '700', color: '#0B2540', marginBottom: 8 },
  slotsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slotChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 10, borderWidth: 1.5, borderColor: '#D0E0EE', backgroundColor: '#FFFFFF' },
  slotUnavailable: { backgroundColor: '#F5F8FB', borderColor: '#EAF0F6' },
  slotSelected: { backgroundColor: '#0B2540', borderColor: '#0B2540' },
  slotText: { fontSize: 13, fontWeight: '600', color: '#0B2540' },
  slotTextUnavailable: { color: '#C0D4E4' },
  slotTextSelected: { color: '#FFFFFF' },
  expressCard: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#FFFBF0', borderRadius: 16, padding: 16, borderWidth: 1.5, borderColor: '#F5E4A0' },
  expressCardActive: { backgroundColor: '#0B2540', borderColor: '#0B2540' },
  expressLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  expressTitle: { fontSize: 14, fontWeight: '700', color: '#0B2540' },
  expressSub: { fontSize: 12, color: '#7A94AD', marginTop: 2 },
  expressRight: { alignItems: 'flex-end', gap: 6 },
  expressPrice: { fontSize: 15, fontWeight: '800', color: '#0B2540' },
  expressTextWhite: { color: '#FFFFFF' },
  expressSubWhite: { color: 'rgba(255,255,255,0.6)' },
  expressToggle: { width: 36, height: 20, borderRadius: 10, backgroundColor: '#D0E0EE', justifyContent: 'center', paddingHorizontal: 2 },
  expressToggleOn: { backgroundColor: '#4FC3F7' },
  expressThumb: { width: 16, height: 16, borderRadius: 8, backgroundColor: '#FFFFFF' },
  expressThumbOn: { alignSelf: 'flex-end' },
  reviewCard: { flexDirection: 'row', gap: 12, marginBottom: 14, backgroundColor: '#FFFFFF', borderRadius: 14, padding: 14, borderWidth: 1, borderColor: '#EAF0F6' },
  reviewAvatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8F0F8' },
  reviewBody: { flex: 1 },
  reviewTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  reviewName: { fontSize: 13, fontWeight: '700', color: '#0B2540' },
  reviewStars: { flexDirection: 'row', gap: 2 },
  reviewText: { fontSize: 13, color: '#4A6580', lineHeight: 19 },
  footer: { position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#FFFFFF', borderTopWidth: 1, borderTopColor: '#EAF0F6', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 30 },
  footerPriceLabel: { fontSize: 12, color: '#A0B4C5' },
  footerPriceValue: { fontSize: 20, fontWeight: '800', color: '#0B2540' },
  bookBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#0B2540', borderRadius: 14, paddingHorizontal: 28, paddingVertical: 14 },
  bookBtnBooked: { backgroundColor: '#1A8A4A' },
  bookBtnText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: '#0B2540', marginBottom: 20 },
  modalProviderRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  modalAvatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#E8F0F8' },
  modalProviderName: { fontSize: 15, fontWeight: '700', color: '#0B2540' },
  modalProviderRole: { fontSize: 13, color: '#7A94AD', marginTop: 2 },
  modalInfoRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  modalInfoText: { fontSize: 14, color: '#4A6580', fontWeight: '500' },
  modalExpressBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#FFFBF0', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 8, marginTop: 4, marginBottom: 4, borderWidth: 1, borderColor: '#F5E4A0' },
  modalExpressText: { fontSize: 13, color: '#0B2540', fontWeight: '600' },
  modalDivider: { height: 1, backgroundColor: '#EAF0F6', marginVertical: 16 },
  modalPriceRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalPriceLabel: { fontSize: 14, color: '#7A94AD' },
  modalPriceValue: { fontSize: 22, fontWeight: '800', color: '#0B2540' },
  modalConfirmBtn: { height: 52, borderRadius: 14, backgroundColor: '#0B2540', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  modalConfirmText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700' },
  modalCancelBtn: { height: 44, alignItems: 'center', justifyContent: 'center' },
  modalCancelText: { fontSize: 14, color: '#A0B4C5', fontWeight: '600' },
});
