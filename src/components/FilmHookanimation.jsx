import LottieView from "lottie-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Image, StyleSheet } from "react-native";
import { Text } from "react-native-paper";
import { Images } from "../constants/assetsImports";
import { View } from "./themed";

const { width } = Dimensions.get("window");

const FilmhookAnimation = () => {

  const animationRef = useRef(null);
  const [showImage, setShowImage] = useState(false);

  useEffect(() => {
    animationRef.current?.play();
  }, []);

  return (
    <View style={styles.container}>

      {!showImage ? (
        <LottieView
          ref={animationRef}
          source={require("../constants/figma-loader.json")}
          autoPlay
          loop={false}
          onAnimationFinish={() => setShowImage(true)}
          style={styles.animation}
        />
      ) : (
        <Image
          style={{
            width: width * 0.75,
            height: width * 0.45,
          }}
          source={Images.loginfilmhook}
          resizeMode="center"
        />
      )}

    </View>
  );
};

export default FilmhookAnimation;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    height: "0.5",
  },

  animation: {
    width: width * 0.75,
    height: width * 0.45,
  },
});