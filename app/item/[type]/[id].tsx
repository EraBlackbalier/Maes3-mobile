import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { Button } from '../../../components/Button';
import mobileService from '../../../services/mobile.service';

interface ItemDetails {
  id: string;
  type: 'node' | 'roadmap';
  title: string;
  description: string;
  cover_image?: string;
  topic?: string;
  author: {
    username: string;
    avatar?: string;
  };
  stats: {
    likes: number;
    comments: number;
  };
  user_reaction?: 'like' | 'dislike' | null;
  comments: Array<{
    id: number;
    content: string;
    author: {
      username: string;
      avatar?: string;
    };
    created_at: string;
  }>;
  nodes?: Array<{
    id: string;
    title: string;
    topic: string;
  }>;
}

export default function ItemDetailScreen() {
  const { type, id } = useLocalSearchParams<{ type: 'node' | 'roadmap'; id: string }>();
  const router = useRouter();
  const [item, setItem] = useState<ItemDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    loadItem();
  }, [type, id]);

  const loadItem = async () => {
    try {
      console.log('Loading item:', { type, id });
      const response = await mobileService.getItem(type, id);
      console.log('Item response:', response);
      
      if (response.success) {
        setItem(response.data);
      } else {
        console.error('Response not successful:', response);
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: response.message || 'No se pudo cargar el contenido',
        });
      }
    } catch (error: any) {
      console.error('Error loading item:', error);
      console.error('Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
      });
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || error.message || 'No se pudo cargar el contenido',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!item) return;

    // Optimistic update
    const previousReaction = item.user_reaction;
    const previousLikes = item.stats.likes;

    try {
      // Update UI immediately
      setItem(prev => prev ? {
        ...prev,
        stats: {
          ...prev.stats,
          likes: previousReaction === 'like' ? previousLikes - 1 : previousLikes + 1,
        },
        user_reaction: previousReaction === 'like' ? null : 'like',
      } : null);

      const response = await mobileService.toggleReaction({
        entity_type: type,
        entity_id: id,
        type: 'like',
      });

      console.log('Toggle reaction response:', response);

      if (response.success) {
        // Update with server response
        setItem(prev => prev ? {
          ...prev,
          stats: {
            ...prev.stats,
            likes: response.data.likes_count,
          },
          user_reaction: response.data.user_reaction,
        } : null);
      } else {
        // Revert on failure
        setItem(prev => prev ? {
          ...prev,
          stats: {
            ...prev.stats,
            likes: previousLikes,
          },
          user_reaction: previousReaction,
        } : null);
      }
    } catch (error: any) {
      console.error('Like error:', error);
      
      // Revert optimistic update
      setItem(prev => prev ? {
        ...prev,
        stats: {
          ...prev.stats,
          likes: previousLikes,
        },
        user_reaction: previousReaction,
      } : null);

      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.response?.data?.message || 'No se pudo dar like',
      });
    }
  };

  const handleAddComment = async () => {
    if (!commentText.trim()) return;

    setSubmittingComment(true);
    try {
      const response = await mobileService.addComment({
        entity_type: type,
        entity_id: id,
        content: commentText,
      });

      if (response.success) {
        setItem(prev => prev ? {
          ...prev,
          comments: [response.data, ...prev.comments],
          stats: {
            ...prev.stats,
            comments: prev.stats.comments + 1,
          },
        } : null);
        setCommentText('');
        Toast.show({
          type: 'success',
          text1: 'Comentario agregado',
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo agregar el comentario',
      });
    } finally {
      setSubmittingComment(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#FFD700" />
      </View>
    );
  }

  if (!item) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.errorText}>No se encontró el contenido</Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={100}
    >
      <ScrollView style={styles.container}>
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

            {item.topic && (
              <View style={styles.topicBadge}>
                <Text style={styles.topicText}>{item.topic}</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{item.title}</Text>
          
          {item.description && (
            <Text style={styles.description}>{item.description}</Text>
          )}

          {item.nodes && item.nodes.length > 0 && (
            <View style={styles.nodesSection}>
              <Text style={styles.sectionTitle}>Nodos en este Roadmap</Text>
              {item.nodes.map((node) => (
                <TouchableOpacity 
                  key={node.id} 
                  style={styles.nodeItem}
                  onPress={() => router.push(`/item/node/${node.id}`)}
                  activeOpacity={0.7}
                >
                  <Ionicons name="document-text-outline" size={20} color="#FFD700" />
                  <View style={styles.nodeInfo}>
                    <Text style={styles.nodeTitle}>{node.title}</Text>
                    <Text style={styles.nodeTopic}>{node.topic}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={20} color="#FFD700" />
                </TouchableOpacity>
              ))}
            </View>
          )}

          <View style={styles.actionsContainer}>
            <TouchableOpacity 
              style={[styles.actionButton, item.user_reaction === 'like' && styles.actionButtonActive]}
              onPress={handleLike}
            >
              <Ionicons 
                name={item.user_reaction === 'like' ? 'heart' : 'heart-outline'} 
                size={24} 
                color={item.user_reaction === 'like' ? '#FFD700' : '#FFD700'} 
              />
              <Text style={[styles.actionText, item.user_reaction === 'like' && styles.actionTextActive]}>
                {item.stats.likes}
              </Text>
            </TouchableOpacity>

            <View style={styles.actionButton}>
              <Ionicons name="chatbubble-outline" size={24} color="#FFD700" />
              <Text style={styles.actionText}>{item.stats.comments}</Text>
            </View>
          </View>

          <View style={styles.commentsSection}>
            <Text style={styles.sectionTitle}>Comentarios</Text>
            
            <View style={styles.addCommentContainer}>
              <TextInput
                style={styles.commentInput}
                placeholder="Escribe un comentario..."
                placeholderTextColor="#999999"
                value={commentText}
                onChangeText={setCommentText}
                multiline
              />
              <Button
                title="Enviar"
                onPress={handleAddComment}
                loading={submittingComment}
                disabled={!commentText.trim()}
                style={styles.commentButton}
              />
            </View>

            {item.comments.map((comment) => (
              <View key={comment.id} style={styles.commentItem}>
                <View style={styles.commentHeader}>
                  {comment.author.avatar ? (
                    <Image source={{ uri: comment.author.avatar }} style={styles.commentAvatar} />
                  ) : (
                    <View style={[styles.commentAvatar, styles.avatarPlaceholder]}>
                      <Ionicons name="person" size={16} color="#FFD700" />
                    </View>
                  )}
                  <Text style={styles.commentAuthor}>{comment.author.username}</Text>
                </View>
                <Text style={styles.commentContent}>{comment.content}</Text>
              </View>
            ))}

            {item.comments.length === 0 && (
              <Text style={styles.noCommentsText}>No hay comentarios aún</Text>
            )}
          </View>
        </View>
      </ScrollView>

      <Toast />
    </KeyboardAvoidingView>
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
  coverImage: {
    width: '100%',
    height: 250,
    backgroundColor: '#1A1A1A',
  },
  content: {
    padding: 16,
    backgroundColor: '#000000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  authorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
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
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  authorName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  topicBadge: {
    backgroundColor: '#2A2A2A',
    paddingHorizontal: 12,
    paddingVertical: 6,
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#FFC107',
    lineHeight: 24,
    marginBottom: 24,
  },
  nodesSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 12,
  },
  nodeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#1A1A1A',
    borderRadius: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#333333',
  },
  nodeInfo: {
    marginLeft: 12,
    flex: 1,
  },
  nodeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  nodeTopic: {
    fontSize: 12,
    color: '#FFC107',
    marginTop: 2,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#333333',
    marginBottom: 24,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#1A1A1A',
    borderWidth: 1,
    borderColor: '#333333',
  },
  actionButtonActive: {
    backgroundColor: '#2A2A2A',
    borderColor: '#FFD700',
  },
  actionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFD700',
  },
  actionTextActive: {
    color: '#FFD700',
  },
  commentsSection: {
    marginBottom: 24,
  },
  addCommentContainer: {
    marginBottom: 16,
  },
  commentInput: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 12,
    fontSize: 14,
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: 8,
    color: '#FFD700',
    borderWidth: 1,
    borderColor: '#333333',
  },
  commentButton: {
    marginTop: 0,
  },
  commentItem: {
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#333333',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  commentAvatar: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 8,
  },
  commentAuthor: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  commentContent: {
    fontSize: 14,
    color: '#FFC107',
    lineHeight: 20,
  },
  noCommentsText: {
    fontSize: 14,
    color: '#FFC107',
    textAlign: 'center',
    paddingVertical: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FFD700',
  },
});
