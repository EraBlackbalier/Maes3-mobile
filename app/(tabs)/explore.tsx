import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, FlatList, SafeAreaView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { FeedCard } from '../../components/FeedCard';
import mobileService, { FeedItem } from '../../services/mobile.service';

export default function ExploreScreen() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<FeedItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Ingresa al menos 2 caracteres',
      });
      return;
    }

    setLoading(true);
    setHasSearched(true);
    
    try {
      const response = await mobileService.search(searchQuery);
      
      if (response.success) {
        const allResults = [
          ...(response.data.nodes || []),
          ...(response.data.roadmaps || []),
        ];
        setSearchResults(allResults);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo realizar la búsqueda',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (item: FeedItem) => {
    // Actualización optimista
    const previousResults = [...searchResults];
    const itemIndex = searchResults.findIndex(r => r.id === item.id);
    
    if (itemIndex === -1) return;
    
    const currentItem = searchResults[itemIndex];
    const hasLiked = currentItem.stats.likes > 0;
    
    // Actualizar UI inmediatamente
    setSearchResults(prev => prev.map(resultItem => 
      resultItem.id === item.id 
        ? { 
            ...resultItem, 
            stats: { 
              ...resultItem.stats, 
              likes: hasLiked ? resultItem.stats.likes - 1 : resultItem.stats.likes + 1 
            } 
          }
        : resultItem
    ));
    
    try {
      const response = await mobileService.toggleReaction({
        entity_type: item.type,
        entity_id: item.id,
        type: 'like',
      });
      
      // Actualizar con datos reales del servidor
      if (response.success) {
        setSearchResults(prev => prev.map(resultItem => 
          resultItem.id === item.id 
            ? { 
                ...resultItem, 
                stats: { 
                  ...resultItem.stats, 
                  likes: response.data.likes_count 
                } 
              }
            : resultItem
        ));
      }
    } catch (error) {
      // Revertir en caso de error
      setSearchResults(previousResults);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo dar like',
      });
    }
  };

  const handleItemPress = (item: FeedItem) => {
    router.push(`/item/${item.type}/${item.id}`);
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
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Explorar</Text>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#FFD700" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar nodos y roadmaps..."
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => {
              setSearchQuery('');
              setSearchResults([]);
              setHasSearched(false);
            }}>
              <Ionicons name="close-circle" size={20} color="#FFD700" />
            </TouchableOpacity>
          )}
        </View>
        
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Buscar</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#FFD700" />
        </View>
      ) : hasSearched ? (
        <FlatList
          data={searchResults}
          renderItem={renderItem}
          keyExtractor={(item) => `${item.type}-${item.id}`}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={64} color="#FFD700" />
              <Text style={styles.emptyText}>No se encontraron resultados</Text>
              <Text style={styles.emptySubtext}>Intenta con otros términos</Text>
            </View>
          }
        />
      ) : (
        <View style={styles.emptyContainer}>
          <Ionicons name="search-outline" size={64} color="#FFD700" />
          <Text style={styles.emptyText}>Busca contenido</Text>
          <Text style={styles.emptySubtext}>Encuentra nodos y roadmaps</Text>
        </View>
      )}
      
      <Toast />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000000',
  },
  header: {
    backgroundColor: '#1A1A1A',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFD700',
    textAlign: 'center',
    textShadowColor: '#FFD700',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 10,
  },
  searchContainer: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#1A1A1A',
    gap: 8,
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2A2A2A',
    borderRadius: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: '#333333',
  },
  searchIcon: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    paddingVertical: 12,
    fontSize: 16,
    color: '#FFD700',
  },
  searchButton: {
    backgroundColor: '#FFD700',
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  searchButtonText: {
    color: '#000000',
    fontWeight: '700',
    fontSize: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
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
    color: '#FFD700',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#FFC107',
    marginTop: 8,
  },
});
