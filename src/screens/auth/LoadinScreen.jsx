import LottieView from "lottie-react-native";
import React from "react";
import { Dimensions, StatusBar, StyleSheet } from "react-native";
import { View } from "../../components/themed";

const { width } = Dimensions.get("window");

const LoadingScreen = ({ navigation }) => {
  return (
    <View style={styles.container}>
      <StatusBar hidden />

      <LottieView
        source={require("../../constants/filmhook-loader.json")}
        autoPlay
        loop={false}
        onAnimationFinish={() => navigation.navigate("SignUpRoot")}
        style={styles.animation}
      />

    </View>
  );
};

export default LoadingScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "white",
  },
  animation: {
    width: width * 0.9,
    height: width * 0.9,
  },
});