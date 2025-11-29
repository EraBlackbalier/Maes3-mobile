import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FeedItem } from '../services/mobile.service';

interface FeedCardProps {
  item: FeedItem;
  onPress: () => void;
  onLike: () => void;
  onComment: () => void;
}

export const FeedCard: React.FC<FeedCardProps> = ({ item, onPress, onLike, onComment }) => {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {item.cover_image && (
        <Image source={{ uri: item.cover_image }} style={styles.coverImage} />
      )}
      
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.authorInfo}>
            {item.author.avatar ? (
              <Image source={{ uri: item.author.avatar }} style={styles.avatar} />
            ) : (
              <View style={[styles.avatar, styles.avatarPlaceholder]}>
                <Ionicons name="person" size={20} color="#FFD700" />
              </View>
            )}
            <Text style={styles.authorName}>{item.author.username}</Text>
          </View>
          
          {item.type === 'node' && item.topic && (
            <View style={styles.topicBadge}>
              <Text style={styles.topicText}>{item.topic}</Text>
            </View>
          )}
        </View>

        <Text style={styles.title} numberOfLines={2}>{item.title}</Text>
        
        {item.description && (
          <Text style={styles.description} numberOfLines={3}>{item.description}</Text>
        )}

        <View style={styles.footer}>
          <View style={styles.stats}>
            <TouchableOpacity style={styles.statButton} onPress={onLike}>
              <Ionicons name="heart-outline" size={20} color="#FFD700" />
              <Text style={styles.statText}>{item.stats.likes}</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.statButton} onPress={onComment}>
              <Ionicons name="chatbubble-outline" size={20} color="#FFD700" />
              <Text style={styles.statText}>{item.stats.comments}</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.typeBadge}>
            <Ionicons 
              name={item.type === 'roadmap' ? 'map-outline' : 'document-text-outline'} 
              size={16} 
              color="#FFD700" 
            />
            <Text style={styles.typeText}>{item.type === 'roadmap' ? 'Roadmap' : 'Nodo'}</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333333',
  },
  coverImage: {
    width: '100%',
    height: 200,
    backgroundColor: '#2A2A2A',
  },
  content: {
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    marginRight: 8,
  },
  avatarPlaceholder: {
    backgroundColor: '#2A2A2A',
    justifyContent: 'center',
    alignItems: 'center',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  topicBadge: {
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  topicText: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#FFC107',
    lineHeight: 20,
    marginBottom: 12,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stats: {
    flexDirection: 'row',
    gap: 16,
  },
  statButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 14,
    color: '#FFD700',
  },
  typeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  typeText: {
    fontSize: 12,
    color: '#FFD700',
    fontWeight: '500',
  },
});
