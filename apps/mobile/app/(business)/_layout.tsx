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
      <Ionicons name={icon} size={20} color={active ? '#ffffff' : '#a78bfa'} />
      <Text style={[styles.sidebarText, active && styles.sidebarTextActive]}>{name}</Text>
    </TouchableOpacity>
  );
};

const MENU_ITEMS = [
  { name: 'Dashboard', icon: 'grid-outline' as const, path: '/(business)/dashboard' },
  { name: 'Products', icon: 'cube-outline' as const, path: '/(business)/products' },
  { name: 'Offers', icon: 'pricetag-outline' as const, path: '/(business)/offers' },
  { name: 'Analytics', icon: 'analytics-outline' as const, path: '/(business)/analytics' },
  { name: 'Payments', icon: 'cash-outline' as const, path: '/(business)/payments' },
];

export default function BusinessLayout() {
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
            <Text style={styles.avatarText}>B</Text>
          </View>
          {isLargeScreen && (
            <View style={styles.headerInfo}>
              <Text style={styles.businessTitle} numberOfLines={1}>Partner Portal</Text>
              <Text style={styles.businessEmail} numberOfLines={1}>{user?.email}</Text>
            </View>
          )}
        </View>

        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          <View style={styles.menuContainer}>
            {MENU_ITEMS.map((item) => {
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
  root: { flex: 1, flexDirection: 'row', backgroundColor: '#faf5ff' },
  sidebar: { width: 260, backgroundColor: '#2e1065', borderRightWidth: 1, borderColor: '#4c1d95', paddingVertical: 20 },
  sidebarCollapsed: { width: 70, paddingHorizontal: 10 },
  sidebarHeader: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 24, gap: 12 },
  avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#c084fc', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#ffffff', fontSize: 18, fontWeight: '700' },
  headerInfo: { flex: 1 },
  businessTitle: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
  businessEmail: { color: '#c084fc', fontSize: 12 },
  scroll: { flex: 1 },
  menuContainer: { paddingHorizontal: 12, gap: 4 },
  sidebarItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10, gap: 12, marginBottom: 4 },
  sidebarItemActive: { backgroundColor: '#4c1d95' },
  sidebarText: { color: '#c084fc', fontSize: 14, fontWeight: '500' },
  sidebarTextActive: { color: '#ffffff', fontWeight: '600' },
  sidebarFooter: { paddingHorizontal: 16, paddingTop: 16, borderTopWidth: 1, borderColor: '#4c1d95' },
  logoutBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 16, borderRadius: 10 },
  logoutText: { color: '#ef4444', fontSize: 14, fontWeight: '600' },
  mainContent: { flex: 1, backgroundColor: '#faf5ff' },
});
