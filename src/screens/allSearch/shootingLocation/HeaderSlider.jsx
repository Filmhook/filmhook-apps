import FastImage from "@d11/react-native-fast-image";
import Ionicons from "@react-native-vector-icons/ionicons";
import { useState } from "react";
import { Dimensions, ScrollView, TouchableOpacity, View } from "react-native";
import Video from "react-native-video";
import { Images } from "../../../constants/assetsImports";
import styles from "./ShootingLocationStyles";

const { width } = Dimensions.get("window");

const isVideo = (url = "") =>
    url?.endsWith(".mp4") || url?.endsWith(".webm") || url?.endsWith(".mov");

export default function HeaderSlider({
    images = [],
    muted,
    setMuted,
    onPressItem,
    isOutdoorLocation,
}) {
    const sliderStyle = isOutdoorLocation ? { height: 220 } : undefined;

    const fallback = Images.BasementsAttics;
    const [imgErrors, setImgErrors] = useState({});

    return (
        <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={sliderStyle}
        >
            {images.map((item, index) => {
                const validUrl =
                    typeof item === "string" && item.trim() !== "" ? item : null;

                const isValidVideo = validUrl && isVideo(validUrl);
                const imageSource =
                    validUrl && !imgErrors[index]
                        ? { uri: validUrl }
                        : fallback;
                return (
                    <View key={index} style={{ width }}>
                        <TouchableOpacity
                            activeOpacity={0.9}
                            onPress={() => onPressItem(item)}
                        >
                            {isValidVideo ? (
                                <View style={styles.videoWrapper}>
                                    <Video
                                        source={{ uri: validUrl }}
                                        style={styles.headerImage}
                                        resizeMode="cover"
                                        muted={muted}
                                        repeat
                                        paused={false}
                                        pointerEvents="none"
                                    />

                                    <TouchableOpacity
                                        onPress={() => setMuted(prev => !prev)}
                                        style={styles.videoSoundBtn}
                                    >
                                        <Ionicons
                                            name={muted ? "volume-mute" : "volume-high"}
                                            size={20}
                                            color="#fff"
                                        />
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <FastImage
                                    source={imageSource}
                                    style={styles.headerImage}
                                    onError={() =>
                                        setImgErrors(prev => ({
                                            ...prev,
                                            [index]: true,
                                        }))
                                    }
                                />
                            )}
                        </TouchableOpacity>
                    </View>
                );
            })}
        </ScrollView>
    );
}