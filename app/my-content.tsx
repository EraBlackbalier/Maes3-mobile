import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { FeedCard } from '../components/FeedCard';
import mobileService, { FeedItem } from '../services/mobile.service';
import Toast from 'react-native-toast-message';

type ContentFilter = 'all' | 'nodes' | 'roadmaps';

export default function MyContentScreen() {
  const router = useRouter();
  const [filter, setFilter] = useState<ContentFilter>('all');
  const [content, setContent] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadContent();
  }, [filter]);

  const loadContent = async () => {
    setLoading(true);
    try {
      const response = await mobileService.getMyContent(filter);
      
      if (response.success) {
        const allContent: FeedItem[] = [];
        
        if (response.data.nodes) {
          allContent.push(...response.data.nodes);
        }
        if (response.data.roadmaps) {
          allContent.push(...response.data.roadmaps);
        }
        
        setContent(allContent);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo cargar el contenido',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleItemPress = (item: FeedItem) => {
    router.push(`/item/${item.type}/${item.id}`);
  };

  const handleLike = async (item: FeedItem) => {
    try {
      await mobileService.toggleReaction({
        entity_type: item.type,
        entity_id: item.id,
        type: 'like',
      });
      
      setContent(prev => prev.map(contentItem => 
        contentItem.id === item.id 
          ? { ...contentItem, stats: { ...contentItem.stats, likes: contentItem.stats.likes + 1 } }
          : contentItem
      ));
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo dar like',
      });
    }
  };

  const renderItem = ({ item }: { item: FeedItem }) => (
    <FeedCard
      item={item}
      onPress={() => handleItemPress(item)}
      onLike={() => handleLike(item)}
      onComment={() => handleItemPress(item)}
    />
  );

  return (
    <View style={styles.container}>
      <View style={styles.filterContainer}>
        <TouchableOpacity
          style={[styles.filterButton, filter === 'all' && styles.filterButtonActive]}
          onPress={() => setFilter('all')}
        >
          <Text style={[styles.filterText, filter === 'all' && styles.filterTextActive]}>
            Todos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, filter === 'nodes' && styles.filterButtonActive]}
          onPress={() => setFilter('nodes')}
        >
          <Text style={[styles.filterText, filter === 'nodes' && styles.filterTextActive]}>
            Nodos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.filterButton, filter === 'roadmaps' && styles.filterButtonActive]}
          onPress={() => setFilter('roadmaps')}
        >
          <Text style={[styles.filterText, filter === 'roadmaps' && styles.filterTextActive]}>
            Roadmaps
          </Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      ) : (
        <FlatList
          data={content}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No tienes contenido aún</Text>
              <Text style={styles.emptySubtext}>Crea tu primer nodo o roadmap</Text>
            </View>
          }
        />
      )}

      <Toast />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  filterContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  filterButton: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    alignItems: 'center',
  },
  filterButtonActive: {
    backgroundColor: '#007AFF',
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  filterTextActive: {
    color: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingVertical: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
  },
});
