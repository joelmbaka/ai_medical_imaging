import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

interface AnalysisResult {
  diagnosis: string;
  confidence: number;
  findings: string[];
  recommendations: string[];
}

export default function Index() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    requestPermissions();
  }, []);

  const requestPermissions = async () => {
    try {
      const cameraPermission = await ImagePicker.requestCameraPermissionsAsync();
      const mediaPermission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      
      if (cameraPermission.status === 'granted' && mediaPermission.status === 'granted') {
        setHasPermission(true);
      } else {
        setHasPermission(false);
        Alert.alert(
          'Permissions Required',
          'This app needs camera and photo library permissions to analyze medical images.',
          [{ text: 'OK' }]
        );
      }
    } catch (error) {
      console.error('Permission request failed:', error);
      setHasPermission(false);
    }
  };

  const showImagePicker = () => {
    if (!hasPermission) {
      Alert.alert('Permissions Required', 'Please grant camera and photo library permissions to continue.');
      return;
    }

    Alert.alert(
      'Upload Medical Image',
      'Choose the source for your CT scan or X-ray image',
      [
        {
          text: 'Camera',
          onPress: takePhoto,
        },
        {
          text: 'Photo Library',
          onPress: pickFromGallery,
        },
        {
          text: 'Cancel',
          style: 'cancel',
        },
      ],
      { cancelable: true }
    );
  };

  const takePhoto = async () => {
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1, // High quality for medical images
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setAnalysis(null); // Clear previous analysis
        analyzeImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Camera access failed:', error);
      Alert.alert('Error', 'Failed to access camera. Please try again.');
    }
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 1, // High quality for medical images
        allowsMultipleSelection: false,
      });

      if (!result.canceled && result.assets[0]) {
        setSelectedImage(result.assets[0].uri);
        setAnalysis(null); // Clear previous analysis
        analyzeImage(result.assets[0].uri);
      }
    } catch (error) {
      console.error('Gallery access failed:', error);
      Alert.alert('Error', 'Failed to access photo library. Please try again.');
    }
  };

  const analyzeImage = async (imageUri: string) => {
    setIsAnalyzing(true);
    
    try {
      // Connect to your backend API
      await callBackendAPI(imageUri);
    } catch (error) {
      console.error('Analysis failed:', error);
      Alert.alert('Analysis Error', 'Failed to analyze the image. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Call backend API for real AI analysis
  const callBackendAPI = async (imageUri: string): Promise<void> => {
    try {
      const formData = new FormData();
      
      // Create file object from image URI
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      formData.append('image', blob, 'medical-image.jpg');
      formData.append('image_type', 'chest_xray'); // You can make this dynamic
      
      // Replace with your actual backend URL
      const backendUrl = __DEV__ 
        ? 'http://localhost:8000/analyze'  // Development
        : 'https://your-backend-url.com/analyze'; // Production
      
      const apiResponse = await fetch(backendUrl, {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
        },
      });

      if (apiResponse.ok) {
        const result = await apiResponse.json();
        setAnalysis({
          diagnosis: result.diagnosis,
          confidence: result.confidence,
          findings: result.findings,
          recommendations: result.recommendations
        });
      } else {
        throw new Error(`API Error: ${apiResponse.status}`);
      }
    } catch (error) {
      console.error('Backend API call failed:', error);
      // Fallback to simulation for demo
      await simulateAIAnalysis();
    }
  };

  // Fallback simulation for when backend is not available
  const simulateAIAnalysis = async (): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        setAnalysis({
          diagnosis: 'Normal chest X-ray (Demo Mode)',
          confidence: 92.5,
          findings: [
            'Clear lung fields bilaterally',
            'Normal cardiac silhouette',
            'No acute abnormalities detected',
            'Adequate inspiration'
          ],
          recommendations: [
            'No immediate action required',
            'Continue routine monitoring',
            'Consult with radiologist if symptoms persist',
            'Note: This is demo mode - connect backend for real AI analysis'
          ]
        });
        resolve();
      }, 3000);
    });
  };

  const resetAnalysis = () => {
    setSelectedImage(null);
    setAnalysis(null);
    setIsAnalyzing(false);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={styles.title}>AI Medical Imaging</Text>
          <Text style={styles.subtitle}>Upload CT Scan or X-Ray for Analysis</Text>
        </View>

        <View style={styles.uploadSection}>
          <TouchableOpacity style={styles.uploadButton} onPress={showImagePicker}>
            <Text style={styles.uploadButtonText}>📷 Upload Medical Image</Text>
          </TouchableOpacity>
        </View>

        {selectedImage && (
          <View style={styles.imageSection}>
            <Text style={styles.sectionTitle}>Uploaded Image</Text>
            <View style={styles.imageContainer}>
              <Image source={{ uri: selectedImage }} style={styles.medicalImage} />
            </View>
          </View>
        )}

        {isAnalyzing && (
          <View style={styles.analysisSection}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.analyzingText}>Analyzing medical image...</Text>
            <Text style={styles.analyzingSubtext}>This may take a few moments</Text>
          </View>
        )}

        {analysis && !isAnalyzing && (
          <View style={styles.resultsSection}>
            <Text style={styles.sectionTitle}>AI Analysis Results</Text>
            
            <View style={styles.diagnosisCard}>
              <Text style={styles.diagnosisTitle}>Diagnosis</Text>
              <Text style={styles.diagnosisText}>{analysis.diagnosis}</Text>
              <Text style={styles.confidenceText}>
                Confidence: {analysis.confidence}%
              </Text>
            </View>

            <View style={styles.findingsCard}>
              <Text style={styles.cardTitle}>Key Findings</Text>
              {analysis.findings.map((finding, index) => (
                <Text key={index} style={styles.findingItem}>
                  • {finding}
                </Text>
              ))}
            </View>

            <View style={styles.recommendationsCard}>
              <Text style={styles.cardTitle}>Recommendations</Text>
              {analysis.recommendations.map((recommendation, index) => (
                <Text key={index} style={styles.recommendationItem}>
                  • {recommendation}
                </Text>
              ))}
            </View>

            <View style={styles.disclaimer}>
              <Text style={styles.disclaimerText}>
                ⚠️ This AI analysis is for educational purposes only and should not replace professional medical diagnosis. Always consult with a qualified healthcare provider.
              </Text>
            </View>
          </View>
        )}

        {selectedImage && (
          <TouchableOpacity style={styles.resetButton} onPress={resetAnalysis}>
            <Text style={styles.resetButtonText}>Analyze New Image</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 20,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  uploadSection: {
    padding: 20,
  },
  uploadButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    paddingHorizontal: 30,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  uploadButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  imageSection: {
    padding: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  imageContainer: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  medicalImage: {
    width: '100%',
    height: 250,
    borderRadius: 8,
    resizeMode: 'contain',
  },
  analysisSection: {
    padding: 20,
    alignItems: 'center',
  },
  analyzingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#333',
    marginTop: 15,
  },
  analyzingSubtext: {
    fontSize: 14,
    color: '#666',
    marginTop: 5,
  },
  resultsSection: {
    padding: 20,
  },
  diagnosisCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  diagnosisTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  diagnosisText: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
    marginBottom: 8,
  },
  confidenceText: {
    fontSize: 14,
    color: '#666',
  },
  findingsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  recommendationsCard: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  findingItem: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  recommendationItem: {
    fontSize: 14,
    color: '#333',
    marginBottom: 6,
    lineHeight: 20,
  },
  disclaimer: {
    backgroundColor: '#fff3cd',
    borderRadius: 12,
    padding: 15,
    borderLeftWidth: 4,
    borderLeftColor: '#ffc107',
  },
  disclaimerText: {
    fontSize: 12,
    color: '#856404',
    lineHeight: 18,
  },
  resetButton: {
    marginHorizontal: 20,
    marginBottom: 30,
    backgroundColor: '#6c757d',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 12,
    alignItems: 'center',
  },
  resetButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
