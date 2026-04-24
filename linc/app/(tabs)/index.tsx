import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useRouter } from 'expo-router';
import { supabase } from '../../lib/supabase';

const CATEGORIES = [
  { id: '1', label: 'Barber', icon: 'content-cut' },
  { id: '2', label: 'Tutoring', icon: 'menu-book' },
  { id: '3', label: 'Design', icon: 'brush' },
  { id: '4', label: 'Errands', icon: 'directions-run' },
  { id: '5', label: 'Tech', icon: 'laptop' },
  { id: '6', label: 'Laundry', icon: 'local-laundry-service' },
];

type Service = {
  id: string;
  title: string;
  category: string;
  price: string;
  rating: number;
  review_count: number;
  cover_image: string;
  location: string;
  is_active: boolean;
  profiles: { full_name: string; avatar_url: string } | null;
};

export default function HomeScreen() {
  const router = useRouter();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [userName, setUserName] = useState('');

  useEffect(() => {
    fetchServices();
    supabase.auth.getUser().then(({ data }) => {
      setUserName(data.user?.user_metadata?.full_name?.split(' ')[0] || '');
    });
  }, []);

  const fetchServices = async () => {
    const { data, error } = await supabase
      .from('services')
      .select('*, profiles(full_name, avatar_url)')
      .eq('is_active', true)
      .order('rating', { ascending: false });

    if (!error && data) setServices(data as any);
    setLoading(false);
    setRefreshing(false);
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchServices();
  };

  const filtered = services.filter(s => {
    const matchCat = activeCategory === 'All' || s.category === activeCategory;
    const matchSearch =
      (s.profiles?.full_name || '').toLowerCase().includes(search.toLowerCase()) ||
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()}{userName ? `, ${userName}` : ''}</Text>
            <Text style={styles.headerTitle}>Find a service</Text>
          </View>
          <TouchableOpacity onPress={() => router.push('/(tabs)/profile')}>
            <Image
              source={{ uri: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80' }}
              style={styles.avatarCircle}
            />
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View style={styles.searchWrap}>
          <MaterialIcons name="search" size={20} color="#A0B4C5" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search services..."
            placeholderTextColor="#A0B4C5"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Categories */}
        <Text style={styles.sectionTitle}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.catScroll} contentContainerStyle={{ paddingRight: 20 }}>
          {['All', ...CATEGORIES.map(c => c.label)].map(cat => (
            <TouchableOpacity
              key={cat}
              style={[styles.catChip, activeCategory === cat && styles.catChipActive]}
              onPress={() => setActiveCategory(cat)}
            >
              {cat !== 'All' && (
                <MaterialIcons
                  name={CATEGORIES.find(c => c.label === cat)?.icon as any ?? 'star'}
                  size={14}
                  color={activeCategory === cat ? '#FFFFFF' : '#0B2540'}
                />
              )}
              <Text style={[styles.catChipText, activeCategory === cat && styles.catChipTextActive]}>{cat}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Services */}
        <Text style={styles.sectionTitle}>
          {activeCategory === 'All' ? 'All Services' : activeCategory}
        </Text>

        {loading ? (
          <ActivityIndicator color="#0B2540" style={{ marginTop: 40 }} />
        ) : filtered.length === 0 ? (
          <View style={styles.empty}>
            <MaterialIcons name="search-off" size={40} color="#D0E0EE" />
            <Text style={styles.emptyText}>No services found</Text>
          </View>
        ) : (
          <View style={styles.grid}>
            {filtered.map(s => (
              <TouchableOpacity
                key={s.id}
                style={styles.card}
                activeOpacity={0.92}
                onPress={() => router.push({ pathname: '/service-detail', params: { id: s.id } })}
              >
                <Image
                  source={{ uri: s.cover_image || 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&q=80' }}
                  style={styles.cardImage}
                  resizeMode="cover"
                />
                <View style={styles.ratingBadge}>
                  <MaterialIcons name="star" size={11} color="#F5A623" />
                  <Text style={styles.ratingBadgeText}>{s.rating?.toFixed(1) || '0.0'}</Text>
                </View>
                <View style={styles.avatarWrap}>
                  <Image
                    source={{ uri: s.profiles?.avatar_url || 'https://images.unsplash.com/photo-1531891437562-4301cf35b7e4?w=200&q=80' }}
                    style={styles.cardAvatar}
                  />
                </View>
                <View style={styles.cardBody}>
                  <Text style={styles.cardName} numberOfLines={1}>{s.profiles?.full_name || 'Provider'}</Text>
                  <Text style={styles.cardRole} numberOfLines={1}>{s.title}</Text>
                  <View style={styles.cardFooter}>
                    <Text style={styles.cardPrice}>{s.price}</Text>
                    <TouchableOpacity
                      style={styles.bookBtn}
                      onPress={() => router.push({ pathname: '/service-detail', params: { id: s.id } })}
                    >
                      <Text style={styles.bookBtnText}>Book</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F8FB' },
  scroll: { paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  greeting: { fontSize: 13, color: '#7A94AD' },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#0B2540', marginTop: 2 },
  avatarCircle: { width: 42, height: 42, borderRadius: 21, backgroundColor: '#E8F0F8' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 12, marginHorizontal: 20, marginBottom: 20, paddingHorizontal: 14, borderWidth: 1, borderColor: '#E2EDF6', height: 48 },
  searchIcon: { marginRight: 8 },
  searchInput: { flex: 1, fontSize: 14, color: '#0B2540' },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#0B2540', marginHorizontal: 20, marginBottom: 12 },
  catScroll: { paddingLeft: 20, marginBottom: 20 },
  catChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999, backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#D8E8F4', marginRight: 8 },
  catChipActive: { backgroundColor: '#0B2540', borderColor: '#0B2540' },
  catChipText: { fontSize: 13, fontWeight: '600', color: '#0B2540' },
  catChipTextActive: { color: '#FFFFFF' },
  empty: { alignItems: 'center', marginTop: 40, gap: 10 },
  emptyText: { fontSize: 14, color: '#A0B4C5' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, gap: 12 },
  card: { width: '47%', backgroundColor: '#FFFFFF', borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#EAF0F6' },
  cardImage: { width: '100%', height: 100, backgroundColor: '#E8F0F8' },
  ratingBadge: { position: 'absolute', top: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 999, paddingHorizontal: 7, paddingVertical: 3 },
  ratingBadgeText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  avatarWrap: { position: 'absolute', top: 76, left: 12, borderRadius: 20, borderWidth: 2, borderColor: '#FFFFFF', backgroundColor: '#FFFFFF' },
  cardAvatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E8F0F8' },
  cardBody: { paddingTop: 22, paddingHorizontal: 12, paddingBottom: 12 },
  cardName: { fontSize: 13, fontWeight: '700', color: '#0B2540' },
  cardRole: { fontSize: 12, color: '#7A94AD', marginTop: 2, marginBottom: 8 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardPrice: { fontSize: 14, fontWeight: '800', color: '#0B2540' },
  bookBtn: { backgroundColor: '#0B2540', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 5 },
  bookBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
});
