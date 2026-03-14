import LottieView from "lottie-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Dimensions, Image, StyleSheet } from "react-native";
import { responsiveHeight, responsiveWidth } from "react-native-responsive-dimensions";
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
            height: responsiveHeight(17),
            width: responsiveWidth(87),
          }}
          source={Images.loginfilmhook}
          resizeMode="contain"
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
  },
  animation: {
    width: width * 0.95,
    height: width * 0.95,
  },
});