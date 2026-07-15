import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Linking,
  StyleSheet,
} from "react-native";
import { Video } from "expo-av";

export default function MessageItem({
  item,
  isMe = false,
  navigation,
  onPress,
  onLongPress,
  variant = "private", // private | department | home
  showAvatar = true,
  showAuthor = true,
}) {
  const openPrivateChat = () => {
    if (!navigation || isMe) return;

    navigation.navigate("Privatechat", {
      uid: item.uid,
    });
  };

  const openFile = async (url) => {
    try {
      await Linking.openURL(url);
    } catch (e) {
      console.log(e);
    }
  };

  const getColor = (name = "") => {
    const colors = [
      "#0b525b",
      "#e17055",
      "#6c5ce7",
      "#00b894",
      "#fd79a8",
      "#0984e3",
    ];

    let hash = 0;

    for (let i = 0; i < name.length; i++) {
      hash += name.charCodeAt(i);
    }

    return colors[hash % colors.length];
  };

  const getInitials = (name = "") =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const formattedTime = item.timestamp?.toDate
    ? item.timestamp.toDate().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

  const bubbleStyle =
    variant === "department"
      ? [styles.departmentBubble, isMe && styles.departmentBubbleMe]
      : [styles.privateBubble, isMe && styles.privateBubbleMe];

  return (
    <View
      style={[
        styles.row,
        {
          justifyContent: isMe ? "flex-end" : "flex-start",
        },
      ]}
    >
      {!isMe &&
        showAvatar &&
        (item.photoURL ? (
          <Image source={{ uri: item.photoURL }} style={styles.avatar} />
        ) : (
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: getColor(item.auteur),
              },
            ]}
          >
            <Text style={styles.avatarText}>{getInitials(item.auteur)}</Text>
          </View>
        ))}

      <View style={bubbleStyle}>
        {!isMe && showAuthor && (
          <TouchableOpacity onPress={openPrivateChat}>
            <Text style={styles.author}>{item.auteur}</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          activeOpacity={0.8}
          onPress={onPress}
          onLongPress={onLongPress}
        >
          {(!item.messageType || item.messageType === "text") && (
            <Text style={[styles.message, isMe && styles.myText]}>
              {item.message}
            </Text>
          )}

          {item.messageType === "image" && (
            <Image source={{ uri: item.mediaUrl }} style={styles.media} />
          )}

          {item.messageType === "video" && (
            <Video
              source={{ uri: item.mediaUrl }}
              style={styles.media}
              useNativeControls
              resizeMode="contain"
            />
          )}

          {item.messageType === "file" && (
            <TouchableOpacity onPress={() => openFile(item.mediaUrl)}>
              <Text style={[styles.file, isMe && styles.myText]}>
                📎 {item.fileName || "Fichier"}
              </Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        <Text style={[styles.time, isMe && styles.myTime]}>
          {formattedTime}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "flex-end",
    marginVertical: 6,
    paddingHorizontal: 12,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 8,
  },

  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 12,
  },

  departmentBubble: {
    maxWidth: "72%",
    backgroundColor: "#fff",
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    padding: 10,
    elevation: 2,
  },

  departmentBubbleMe: {
    backgroundColor: "#0b525b",
    borderBottomLeftRadius: 16,
    borderBottomRightRadius: 4,
  },

  privateBubble: {
    maxWidth: "75%",
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 10,
    elevation: 2,
  },

  privateBubbleMe: {
    backgroundColor:  "#0b525b",
  },

  author: {
    fontWeight: "700",
    color: "#0b525b",
    fontSize: 11,
    marginBottom: 4,
  },

  message: {
    color: "#333",
    fontSize: 14,
    lineHeight: 20,
  },

  myText: {
    color: "#fff",
  },

  file: {
    color: "#0b525b",
    fontWeight: "600",
  },

  media: {
    width: 220,
    height: 220,
    borderRadius: 12,
  },

  time: {
    alignSelf: "flex-end",
    color: "#999",
    fontSize: 10,
    marginTop: 6,
  },

  myTime: {
    color: "rgba(255,255,255,0.7)",
  },
});
