import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { SafeAreaView } from "react-native-safe-area-context";
import { uploadCatImage } from "../api/uploads";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";

type Props = NativeStackScreenProps<RootStackParamList, "Upload">;

export default function UploadScreen({ navigation }: Props) {
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission needed", "Please allow access to your photos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
    }
  };

  const handleUpload = async () => {
    if (!imageUri) {
      Alert.alert("No image selected", "Please select a cat image first.");
      return;
    }

    try {
      setUploading(true);
      await uploadCatImage(imageUri);

      Alert.alert("Success", "Cat image uploaded successfully.");
      setImageUri(null);
      navigation.navigate("Home");
    } catch (error) {
      console.log("Upload error:", error);
      Alert.alert("Upload failed", "Unable to upload image. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Upload Cat</Text>
      <Text style={styles.subtitle}>Choose a cat image from your gallery</Text>

      <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
        {imageUri ? (
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
        ) : (
          <Text style={styles.imagePickerText}>Tap to select image</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.uploadButton, uploading && styles.disabledButton]}
        onPress={imageUri ? handleUpload : pickImage}
        disabled={uploading}
      >
        {uploading ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.uploadButtonText}>
            {imageUri ? "Upload Image" : "Choose Image"}
          </Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f8fafc",
  },
  title: {
    fontSize: 30,
    fontWeight: "800",
    color: "#111827",
  },
  subtitle: {
    marginTop: 6,
    fontSize: 16,
    color: "#6b7280",
  },
  imagePicker: {
    marginTop: 32,
    height: 360,
    borderRadius: 24,
    borderWidth: 2,
    borderStyle: "dashed",
    borderColor: "#d1d5db",
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
  },
  imagePickerText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#6b7280",
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  uploadButton: {
    marginTop: 24,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#ff6b4a",
    alignItems: "center",
    justifyContent: "center",
  },
  disabledButton: {
    opacity: 0.6,
  },
  uploadButtonText: {
    color: "#ffffff",
    fontSize: 17,
    fontWeight: "800",
  },
});
