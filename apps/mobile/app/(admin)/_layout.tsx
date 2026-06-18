import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, useWindowDimensions } from 'react-native';
import { Slot, useRouter, usePathname } from 'expo-router';
import { useAuth } from '../../src/lib/AuthContext';
import { Ionicons } from '@expo/vector-icons';

interface SidebarItemProps {
  name: string;
  icon: keyof typeof Ionicons.glyphMap;
  path: string;
  active: boolean;
  onPress: () => void;
}

const SidebarItem: React.FC<SidebarItemProps> = ({ name, icon, active, onPress }) => {
  return (
    <TouchableOpacity
      style={[styles.sidebarItem, active && styles.sidebarItemActive]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={icon} size={20} color={active ? '#ffffff' : '#9ca3af'} />
      <Text style={[styles.sidebarText, active && styles.sidebarTextActive]}>{name}</Text>
    </TouchableOpacity>
  );
};

const MENU_ITEMS = [
  { name: 'Dashboard', icon: 'grid-outline' as const, path: '/(admin)/dashboard' },
  { name: 'Users', icon: 'people-outline' as const, path: '/(admin)/users' },
  { name: 'Businesses', icon: 'business-outline' as const, path: '/(admin)/businesses' },
  { name: 'Offers', icon: 'pricetag-outline' as const, path: '/(admin)/offers' },
  { name: 'Orders', icon: 'cart-outline' as const, path: '/(admin)/orders' },
  { name: 'Payments', icon: 'card-outline' as const, path: '/(admin)/payments' },
  { name: 'Banners', icon: 'images-outline' as const, path: '/(admin)/banners' },
  { name: 'Categories', icon: 'list-outline' as const, path: '/(admin)/categories' },
  { name: 'Coupons', icon: 'gift-outline' as const, path: '/(admin)/coupons' },
  { name: 'Notifications', icon: 'notifications-outline' as const, path: '/(admin)/notifications' },
  { name: 'Settings', icon: 'settings-outline' as const, path: '/(admin)/settings' },
];

export default function AdminLayout() {
  const { logout, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const { width } = useWindowDimensions();
  const isLargeScreen = width >= 768;

  const handleLogout = async () => {
    await logout();
    router.replace('/(auth)/login');
  };

  return (
    <View style={styles.root}>
      {/* Sidebar - Always visible on wide screens, scrollable */}
      <View style={[styles.sidebar, !isLargeScreen && styles.sidebarCollapsed]}>
        <View style={styles.sidebarHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>A</Text>
          </View>
          {isLargeScreen && (
            <View style={styles.headerInfo}>
              <Text style={styles.adminTitle} numberOfLines={1}>Admin Panel</Text>
              <Text style={styles.adminEmail} numberOfLines={1}>{user?.email}</Text>
            </View>
          )}
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.menuContainer}>
            {MENU_ITEMS.map((item) => {
              // Active if pathname matches exactly
              const active = pathname === item.path;
              return (
                <SidebarItem
                  key={item.path}
                  name={isLargeScreen ? item.name : ''}
                  icon={item.icon}
                  path={item.path}
                  active={active}
                  onPress={() => router.push(item.path as any)}
                />
              );
            })}
          </View>
        </ScrollView>

        <View style={styles.sidebarFooter}>
          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
            <Ionicons name="log-out-outline" size={22} color="#ef4444" />
            {isLargeScreen && <Text style={styles.logoutText}>Log Out</Text>}
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Content Area */}
      <View style={styles.mainContent}>
        <Slot />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, flexDirection: 'row', backgroundColor: '#111827' },
  sidebar: { width: 260, backgroundColor: '#1f2937', borderRightWidth: 1, borderColor: '#374151', paddingVertical: 20 },
  sidebarCollapsed: { width: 70, paddingHorizontal: 10 },
  sidebarHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 24, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#7B2FF7', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  headerInfo: { flex: 1 },
  adminTitle: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  adminEmail: { color: '#9ca3af', fontSize: 12 },
  scroll: { flex: 1 },
  menuContainer: { paddingHorizontal: 12, gap: 4 },
  sidebarItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, gap: 12, marginBottom: 4 },
  sidebarItemActive: { backgroundColor: '#374151' },
  sidebarText: { color: '#9ca3af', fontSize: 14, fontWeight: '500' },
  sidebarTextActive: { color: '#ffffff', fontWeight: '600' },
  sidebarFooter: { paddingHorizontal: 16, paddingTop: 16, borderTopWidth: 1, borderColor: '#374151' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  logoutText: { color: '#ef4444', fontSize: 14, fontWeight: '600' },
  mainContent: { flex: 1, backgroundColor: '#111827' },
});
