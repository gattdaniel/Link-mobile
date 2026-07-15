import React from "react";
import { StyleSheet, View } from "react-native";

export default function Divider({ light }) {
  return (
    <View
      style={[
        styles.hr,
        { backgroundColor: light ? "rgba(255,255,255,0.4)" : "#ccc" },
      ]}
    />
  );
}

const styles = StyleSheet.create({
  hr: {
    height: 1,
    width: "100%",
    marginVertical: 10,
  },
});
