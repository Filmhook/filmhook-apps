import { Dimensions, Image, ScrollView, TouchableOpacity, View } from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons";
import Video from "react-native-video";
import styles from "./ShootingLocationStyles";

const { width } = Dimensions.get("window");

const isVideo = (url = "") =>
    url.endsWith(".mp4") || url.endsWith(".webm") || url.endsWith(".mov");

export default function HeaderSlider({
    images = [],
    muted,
    setMuted,
    onPressItem,
    isOutdoorLocation,
}) {
    const sliderStyle = isOutdoorLocation
        ? { height: 220 }
        : undefined;
    return (
        <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            style={sliderStyle}
        >
            {images.map((item, index) => (
                <View key={index} style={{ width }}>
                    <TouchableOpacity activeOpacity={0.9} onPress={() => onPressItem(item)}>
                        {isVideo(item) ? (
                            <View style={styles.videoWrapper}>
                                <Video
                                    source={{ uri: item }}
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
                            <Image source={{ uri: item }} style={styles.headerImage} />
                        )}
                    </TouchableOpacity>
                </View>
            ))}
        </ScrollView>
    );
}