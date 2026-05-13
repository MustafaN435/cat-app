import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { CatImage, fetchCatImages } from "../api/cats";
import { fetchVotes, voteCat } from "../api/votes";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList } from "../navigation/AppNavigator";
import { useFocusEffect } from "@react-navigation/native";
import { useCallback } from "react";
import {
  favouriteCat,
  unfavouriteCat,
  fetchFavourites,
} from "../api/favourites";
import axios from "axios";

type Props = NativeStackScreenProps<RootStackParamList, "Home">;

export default function HomeScreen({ navigation }: Props) {
  const [cats, setCats] = useState<CatImage[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [favourites, setFavourites] = useState<any[]>([]);
  const [votes, setVotes] = useState<any[]>([]);

  const translateX = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  const currentCat = cats[currentIndex];
  const currentFavourite = favourites.find((fav) => {
    const favouriteImageId = fav.image_id || fav.image?.id;

    return favouriteImageId === currentCat?.id;
  });

  const isFavourite = !!currentFavourite;

  const currentCatVotes = votes.filter((vote) => {
    return (
      vote.image_id === currentCat?.id || vote.image?.id === currentCat?.id
    );
  });

  const currentScore = currentCatVotes.reduce((score, vote) => {
    return vote.value === 1 ? score + 1 : score - 1;
  }, 0);

  const loadCats = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await fetchCatImages();
      const favouriteData = await fetchFavourites();
      const voteData = await fetchVotes();

      setCats(data);
      setFavourites(favouriteData);
      setVotes(voteData);
      setCurrentIndex(0);
    } catch (err) {
      setError("Unable to load cat images. Please try again.");
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadCats();
    }, []),
  );

  const moveToNextCat = (direction: "left" | "right") => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: direction === "right" ? 500 : -500,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      if (currentIndex < cats.length - 1) {
        setCurrentIndex((prev) => prev + 1);
      } else {
        loadCats();
      }

      translateX.setValue(0);
      opacity.setValue(1);
    });
  };

  const handleFavourite = async () => {
    if (actionLoading || !currentCat) return;

    try {
      setActionLoading(true);

      if (isFavourite && currentFavourite?.id) {
        await unfavouriteCat(currentFavourite.id);

        setFavourites((prev) =>
          prev.filter((fav) => fav.id !== currentFavourite.id),
        );

        return;
      }

      const newFavourite = await favouriteCat(currentCat.id);

      setFavourites((prev) => [
        ...prev,
        {
          ...newFavourite,
          image_id: currentCat.id,
        },
      ]);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log("Favourite error:", error.response?.data);

        const updatedFavourites = await fetchFavourites();
        setFavourites(updatedFavourites);
      } else {
        console.log("Favourite error:", error);
      }
    } finally {
      setActionLoading(false);
    }
  };

  const handleVoteUp = async () => {
    if (actionLoading || !currentCat) return;

    try {
      setActionLoading(true);

      const newVote = await voteCat(currentCat.id, 1);

      setVotes((prev) => [
        ...prev,
        {
          ...newVote,
          image_id: currentCat.id,
          value: 1,
        },
      ]);

      moveToNextCat("right");
    } catch (error) {
      console.log("Vote up error:", error);
    } finally {
      setActionLoading(false);
    }
  };

  const handleVoteDown = async () => {
    if (actionLoading || !currentCat) return;

    try {
      setActionLoading(true);

      const newVote = await voteCat(currentCat.id, 0);

      setVotes((prev) => [
        ...prev,
        {
          ...newVote,
          image_id: currentCat.id,
          value: 0,
        },
      ]);

      moveToNextCat("left");
    } catch (error) {
      console.log("Vote down error:", error);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={styles.loadingText}>Loading cats...</Text>
      </SafeAreaView>
    );
  }

  if (error) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>

        <TouchableOpacity style={styles.retryButton} onPress={loadCats}>
          <Text style={styles.retryButtonText}>Try Again</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!currentCat) {
    return (
      <SafeAreaView style={styles.center}>
        <Text style={styles.loadingText}>No uploaded cats yet.</Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => navigation.navigate("Upload")}
        >
          <Text style={styles.retryButtonText}>Upload Your First Cat</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.header}>
          <View>
            <Text style={styles.headerTitle}>Cat Gallery</Text>
            <Text style={styles.headerSubtitle}>
              Vote and favourite your uploads
            </Text>
          </View>

          <TouchableOpacity
            style={styles.uploadButton}
            onPress={() => navigation.navigate("Upload")}
          >
            <Text style={styles.uploadButtonText}>＋</Text>
          </TouchableOpacity>
        </View>

        <Animated.View
          style={[
            styles.imageWrapper,
            {
              opacity,
              transform: [{ translateX }],
            },
          ]}
        >
          <Image
            source={{ uri: currentCat.url }}
            style={styles.catImage}
            resizeMode="cover"
          />
        </Animated.View>

        <View style={styles.actions}>
          <TouchableOpacity disabled={actionLoading} onPress={handleFavourite}>
            <Text style={styles.actionIcon}>{isFavourite ? "❤️" : "♡"}</Text>
          </TouchableOpacity>

          <View style={styles.voteButtons}>
            <TouchableOpacity disabled={actionLoading} onPress={handleVoteUp}>
              <Text style={styles.actionIcon}>👍</Text>
            </TouchableOpacity>

            <TouchableOpacity disabled={actionLoading} onPress={handleVoteDown}>
              <Text style={styles.actionIcon}>👎</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.scoreText}>Score: {currentScore}</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    padding: 16,
  },
  center: {
    flex: 1,
    backgroundColor: "#f8fafc",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: "#64748b",
  },
  errorText: {
    fontSize: 16,
    color: "#ef4444",
    textAlign: "center",
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: "#ff6b4a",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
  },
  retryButtonText: {
    color: "#ffffff",
    fontWeight: "700",
  },
  card: {
    backgroundColor: "#ffffff",
    borderRadius: 28,
    padding: 18,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 5,
  },
  imageWrapper: {
    width: "100%",
  },
  catImage: {
    width: "100%",
    height: 430,
    backgroundColor: "#e5e7eb",
  },
  actions: {
    marginTop: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  voteButtons: {
    flexDirection: "row",
    gap: 30,
  },
  actionIcon: {
    fontSize: 38,
  },
  scoreText: {
    marginTop: 14,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
    color: "#374151",
  },
  uploadNavButton: {
    backgroundColor: "#ff6b4a",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignSelf: "flex-end",
    marginBottom: 16,
  },
  uploadNavButtonText: {
    color: "#ffffff",
    fontWeight: "800",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#111827",
  },
  headerSubtitle: {
    marginTop: 4,
    fontSize: 14,
    fontWeight: "500",
    color: "#6b7280",
  },
  uploadButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#ff6b4a",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  uploadButtonText: {
    color: "#ffffff",
    fontSize: 30,
    fontWeight: "600",
    marginTop: -2,
  },
});
