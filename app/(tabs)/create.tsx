import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Animated, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Toast from 'react-native-toast-message';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import contentService from '../../services/content.service';

type ContentType = 'node' | 'roadmap';

export default function CreateScreen() {
  const router = useRouter();
  const [contentType, setContentType] = useState<ContentType>('node');
  const [loading, setLoading] = useState(false);
  const [fadeAnim] = useState(new Animated.Value(1));
  const [scaleAnim] = useState(new Animated.Value(1));

  // Node fields
  const [nodeTitle, setNodeTitle] = useState('');
  const [nodeTopic, setNodeTopic] = useState('');
  const [nodeDescription, setNodeDescription] = useState('');
  const [nodeCoverImage, setNodeCoverImage] = useState('');

  // Roadmap fields
  const [roadmapName, setRoadmapName] = useState('');
  const [roadmapDescription, setRoadmapDescription] = useState('');
  const [roadmapTags, setRoadmapTags] = useState('');
  const [roadmapCoverImage, setRoadmapCoverImage] = useState('');

  const animateContentChange = (newType: ContentType) => {
    // Fade out
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 150,
        useNativeDriver: true,
      }),
      Animated.timing(scaleAnim, {
        toValue: 0.95,
        duration: 150,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setContentType(newType);
      // Fade in
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start();
    });
  };

  const resetForm = () => {
    setNodeTitle('');
    setNodeTopic('');
    setNodeDescription('');
    setNodeCoverImage('');
    setRoadmapName('');
    setRoadmapDescription('');
    setRoadmapTags('');
    setRoadmapCoverImage('');
  };

  const handleCreateNode = async () => {
    if (!nodeTitle.trim()) {
      Alert.alert('Error', 'El título es requerido');
      return;
    }
    if (!nodeTopic.trim()) {
      Alert.alert('Error', 'El tema es requerido');
      return;
    }

    setLoading(true);
    try {
      await contentService.createNode({
        title: nodeTitle,
        topic: nodeTopic,
        description: nodeDescription,
        cover_image: nodeCoverImage || undefined,
      });

      Toast.show({
        type: 'success',
        text1: 'Éxito',
        text2: 'Nodo creado correctamente',
      });

      resetForm();
      router.push('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo crear el nodo');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateRoadmap = async () => {
    if (!roadmapName.trim()) {
      Alert.alert('Error', 'El nombre es requerido');
      return;
    }

    setLoading(true);
    try {
      await contentService.createRoadmap({
        name: roadmapName,
        description: roadmapDescription,
        tags: roadmapTags,
        cover_image: roadmapCoverImage || undefined,
      });

      Toast.show({
        type: 'success',
        text1: 'Éxito',
        text2: 'Roadmap creado correctamente',
      });

      resetForm();
      router.push('/(tabs)');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'No se pudo crear el roadmap');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Crear Contenido</Text>
      </View>

      <View style={styles.typeSelector}>
        <TouchableOpacity
          style={[styles.typeButton, contentType === 'node' && styles.typeButtonActive]}
          onPress={() => animateContentChange('node')}
          activeOpacity={0.8}
        >
          <Ionicons 
            name="document-text" 
            size={26} 
            color={contentType === 'node' ? '#000000' : '#FFD700'} 
          />
          <Text style={[styles.typeButtonText, contentType === 'node' && styles.typeButtonTextActive]}>
            Nodo
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.typeButton, contentType === 'roadmap' && styles.typeButtonActive]}
          onPress={() => animateContentChange('roadmap')}
          activeOpacity={0.8}
        >
          <Ionicons 
            name="map" 
            size={26} 
            color={contentType === 'roadmap' ? '#000000' : '#FFD700'} 
          />
          <Text style={[styles.typeButtonText, contentType === 'roadmap' && styles.typeButtonTextActive]}>
            Roadmap
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.form} contentContainerStyle={styles.formContent}>
        <Animated.View style={{ opacity: fadeAnim, transform: [{ scale: scaleAnim }] }}>
        {contentType === 'node' ? (
          <>
            <Input
              label="Título *"
              placeholder="Ej: Introducción a React"
              value={nodeTitle}
              onChangeText={setNodeTitle}
              icon="text-outline"
            />

            <Input
              label="Tema *"
              placeholder="Ej: Programación, Diseño, etc."
              value={nodeTopic}
              onChangeText={setNodeTopic}
              icon="pricetag-outline"
            />

            <Input
              label="Descripción"
              placeholder="Describe tu nodo..."
              value={nodeDescription}
              onChangeText={setNodeDescription}
              multiline
              numberOfLines={4}
              style={styles.textArea}
            />

            <Input
              label="Imagen de portada (URL)"
              placeholder="https://ejemplo.com/imagen.jpg"
              value={nodeCoverImage}
              onChangeText={setNodeCoverImage}
              icon="image-outline"
              autoCapitalize="none"
            />

            <Button
              title="Crear Nodo"
              onPress={handleCreateNode}
              loading={loading}
              style={styles.submitButton}
            />
          </>
        ) : (
          <>
            <Input
              label="Nombre *"
              placeholder="Ej: Ruta de aprendizaje Frontend"
              value={roadmapName}
              onChangeText={setRoadmapName}
              icon="text-outline"
            />

            <Input
              label="Descripción"
              placeholder="Describe tu roadmap..."
              value={roadmapDescription}
              onChangeText={setRoadmapDescription}
              multiline
              numberOfLines={4}
              style={styles.textArea}
            />

            <Input
              label="Etiquetas"
              placeholder="Ej: frontend, javascript, react"
              value={roadmapTags}
              onChangeText={setRoadmapTags}
              icon="pricetags-outline"
            />

            <Input
              label="Imagen de portada (URL)"
              placeholder="https://ejemplo.com/imagen.jpg"
              value={roadmapCoverImage}
              onChangeText={setRoadmapCoverImage}
              icon="image-outline"
              autoCapitalize="none"
            />

            <Button
              title="Crear Roadmap"
              onPress={handleCreateRoadmap}
              loading={loading}
              style={styles.submitButton}
            />
          </>
        )}
        </Animated.View>
      </ScrollView>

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
  typeSelector: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
    backgroundColor: '#1A1A1A',
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 18,
    borderRadius: 16,
    backgroundColor: '#2A2A2A',
    borderWidth: 2,
    borderColor: '#333333',
  },
  typeButtonActive: {
    backgroundColor: '#FFD700',
    borderColor: '#FFD700',
    shadowColor: '#FFD700',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 8,
    elevation: 6,
  },
  typeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#999999',
  },
  typeButtonTextActive: {
    color: '#000000',
  },
  form: {
    flex: 1,
    backgroundColor: '#000000',
  },
  formContent: {
    padding: 16,
    paddingBottom: 32,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    marginTop: 8,
  },
});
