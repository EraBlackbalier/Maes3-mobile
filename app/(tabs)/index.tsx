import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, FlatList, RefreshControl, SafeAreaView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { FeedCard } from '../../components/FeedCard';
import mobileService, { FeedItem } from '../../services/mobile.service';

type FilterType = 'all' | 'roadmap' | 'node';

export default function FeedScreen() {
  const router = useRouter();
  const [feed, setFeed] = useState<FeedItem[]>([]);
  const [filteredFeed, setFilteredFeed] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [filter, setFilter] = useState<FilterType>('all');

  useEffect(() => {
    loadFeed();
  }, []);

  // Recargar feed cuando la pantalla vuelve a estar activa
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (nextAppState === 'active' && feed.length > 0) {
        // Recargar silenciosamente cuando la app vuelve al foreground
        loadFeed(1);
      }
    });

    return () => {
      subscription.remove();
    };
  }, [feed.length]);

  const loadFeed = async (pageNum: number = 1) => {
    try {
      if (pageNum === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await mobileService.getFeed(pageNum, 10);
      
      if (response.success) {
        const newFeed = pageNum === 1 ? response.data : [...feed, ...response.data];
        setFeed(newFeed);
        applyFilter(newFeed, filter);
        setHasMore(response.data.length >= 10);
        setPage(pageNum);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo cargar el feed',
      });
    } finally {
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    }
  };

  const applyFilter = (feedData: FeedItem[], filterType: FilterType) => {
    if (filterType === 'all') {
      setFilteredFeed(feedData);
    } else {
      setFilteredFeed(feedData.filter(item => item.type === filterType));
    }
  };

  const handleFilterChange = (newFilter: FilterType) => {
    setFilter(newFilter);
    applyFilter(feed, newFilter);
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadFeed(1);
  }, []);

  const loadMore = () => {
    if (!loadingMore && hasMore) {
      loadFeed(page + 1);
    }
  };

  const handleLike = async (item: FeedItem) => {
    // Actualización optimista
    const previousFeed = [...feed];
    const itemIndex = feed.findIndex(f => f.id === item.id);
    
    if (itemIndex === -1) return;
    
    const currentItem = feed[itemIndex];
    const hasLiked = currentItem.stats.likes > 0; // Simplificado
    
    // Actualizar UI inmediatamente
    setFeed(prev => prev.map(feedItem => 
      feedItem.id === item.id 
        ? { 
            ...feedItem, 
            stats: { 
              ...feedItem.stats, 
              likes: hasLiked ? feedItem.stats.likes - 1 : feedItem.stats.likes + 1 
            } 
          }
        : feedItem
    ));
    
    try {
      const response = await mobileService.toggleReaction({
        entity_type: item.type,
        entity_id: item.id,
        type: 'like',
      });
      
      // Actualizar con datos reales del servidor
      if (response.success) {
        setFeed(prev => prev.map(feedItem => 
          feedItem.id === item.id 
            ? { 
                ...feedItem, 
                stats: { 
                  ...feedItem.stats, 
                  likes: response.data.likes_count 
                } 
              }
            : feedItem
        ));
      }
    } catch (error: any) {
      // Revertir en caso de error
      setFeed(previousFeed);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo dar like',
      });
    }
  };

  const handleComment = (item: FeedItem) => {
    router.push(`/item/${item.type}/${item.id}`);
  };

  const handleItemPress = (item: FeedItem) => {
    router.push(`/item/${item.type}/${item.id}`);
  };

  const renderItem = ({ item }: { item: FeedItem }) => (
    <FeedCard
      item={item}
      onPress={() => handleItemPress(item)}
      onLike={() => handleLike(item)}
      onComment={() => handleComment(item)}
    />
  );

  const renderHeader = () => (
    <View style={styles.filterContainer}>
      <TouchableOpacity
        style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
        onPress={() => handleFilterChange('all')}
      >
        <Ionicons 
          name="apps" 
          size={18} 
          color={filter === 'all' ? '#000' : '#FFD700'} 
        />
        <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>Todos</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.filterButton, filter === 'roadmap' && styles.filterButtonActive]}
        onPress={() => handleFilterChange('roadmap')}
      >
        <Ionicons 
          name="map" 
          size={18} 
          color={filter === 'roadmap' ? '#000' : '#FFD700'} 
        />
        <Text style={[styles.filterText, filter === 'roadmap' && styles.filterTextActive]}>Roadmaps</Text>
      </TouchableOpacity>
      
      <TouchableOpacity
        style={[styles.filterButton, filter === 'node' && styles.filterButtonActive]}
        onPress={() => handleFilterChange('node')}
      >
        <Ionicons 
          name="document-text" 
          size={18} 
          color={filter === 'node' ? '#000' : '#FFD700'} 
        />
        <Text style={[styles.filterText, filter === 'node' && styles.filterTextActive]}>Nodos</Text>
      </TouchableOpacity>
    </View>
  );

  const renderFooter = () => {
    if (!loadingMore) return null;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#FFD700" />
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Feed</Text>
      </View>
      
      <FlatList
        data={filteredFeed}
        renderItem={renderItem}
        keyExtractor={(item) => `${item.type}-${item.id}`}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={renderHeader}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh}
            tintColor="#FFD700"
          />
        }
        onEndReached={loadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={renderFooter}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Ionicons name="folder-open-outline" size={64} color="#FFD700" />
            <Text style={styles.emptyText}>No hay contenido disponible</Text>
            <Text style={styles.emptySubtext}>Intenta cambiar el filtro</Text>
          </View>
        }
      />
      
      <Toast />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  header: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#FFD700',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
  },
  listContent: {
    paddingVertical: 8,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFD700',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#FFC107',
    marginTop: 8,
  },
  filterContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
    backgroundColor: '#1A1A1A',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#2A2A2A',
    borderWidth: 1,
    borderColor: '#FFD700',
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: '#FFD700',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  filterTextActive: {
    color: '#000',
  },
});
