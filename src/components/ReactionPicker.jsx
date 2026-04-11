import LottieView from 'lottie-react-native';
import React, { useContext, useRef, useState } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
} from 'react-native';
import { Images } from '../constants/assetsImports';
import { ThemeContext } from '../theme/ThemeProvider';
import {
  Text,
  View
} from './../components/themed';
const REACTIONS = [
  { key: 'like', label: 'Like', emoji: '👍', color: '#1877F2' },
  { key: 'love', label: 'Love', emoji: '❤️', color: '#F33E58' },
  { key: 'care', label: 'Care', emoji: '🤗', color: '#F7B928' },
  { key: 'haha', label: 'Haha', emoji: '😂', color: '#F7B928' },
  { key: 'sad', label: 'Sad', emoji: '😢', color: '#578DCA' },
  { key: 'angry', label: 'Angry', emoji: '😡', color: '#E9710F' },
];

const LOTTIE_MAP = {
  like: require('../constants/like.json'),
  love: require('../constants/heart.json'),
  care: require('../constants/hugging.json'),
  haha: require('../constants/triedemoji.json'),
  sad: require('../constants/cryingemoji.json'),
  angry: require('../constants/angryemoji.json'),
};

const ReactionItem = ({ reaction, onSelect }) => (
  <Pressable onPress={() => onSelect(reaction)} style={styles.reactionItem}>
    <Text style={styles.emoji}>{reaction.emoji}</Text>
  </Pressable>
);

const ReactionPicker = ({
  visible,
  onClose,
  onReactionSelect,
  onLikePress,
  onLikeLongPress,
  selectedReaction,
  likeCount,
  themeColor,
}) => {
  const theme = useContext(ThemeContext);
  const reactionJustSelected = useRef(false);
  const justOpenedRef = useRef(false);
  const [animationType, setAnimationType] = useState(null);
  const handleSelect = (reaction) => {
    reactionJustSelected.current = true;

    onReactionSelect(reaction);
    onClose();

    setTimeout(() => {
      reactionJustSelected.current = false;
    }, 300);
  };
  const animationRef = useRef(null);
  const [showAnimation, setShowAnimation] = useState(false);
  const prevReaction = useRef(selectedReaction);

  React.useEffect(() => {
    const curr = selectedReaction;

    if (!curr) {
      setShowAnimation(false);
      setAnimationType(null);
      return;
    }

    setAnimationType(curr);
    setShowAnimation(false);

    // small reset trick
    setTimeout(() => {
      setShowAnimation(true);

      setTimeout(() => {
        setShowAnimation(false);
      }, 800);
    }, 50);

  }, [selectedReaction]);
  const handleLikePress = () => {
    if (reactionJustSelected.current) return;
    if (justOpenedRef.current) return;

    if (visible) {
      onClose();
      return;
    }
    onLikePress();
  };
  const getDisplayEmoji = () => {
    if (!selectedReaction) return null;
    return REACTIONS.find(r => r.key === selectedReaction)?.emoji ?? null;
  };

  return (
    <View style={styles.wrapper}>
      {visible && (
        <View style={[styles.reactionBar, { backgroundColor: theme.backgroundColorSecondary }]}>
          {REACTIONS.map((r) => (
            <ReactionItem key={r.key} reaction={r} onSelect={handleSelect} />
          ))}
        </View>
      )}

      <View style={styles.likeRow}>
        <Pressable
          onPress={handleLikePress}
          onLongPress={() => {
            justOpenedRef.current = true;
            onLikeLongPress();
            setTimeout(() => { justOpenedRef.current = false; }, 500);
          }}
          delayLongPress={400}
        >
          <View style={{ alignItems: 'center', justifyContent: 'center' }}>

            {showAnimation && animationType && selectedReaction && (
              <LottieView
                ref={animationRef}
                source={LOTTIE_MAP[animationType]}
                autoPlay
                loop={false}
                style={styles.animation}
              />
            )}
            {getDisplayEmoji() ? (
              <Text style={styles.reactionEmoji}>
                {getDisplayEmoji()}
              </Text>
            ) : (
              <Image
                source={Images.likelight}
                style={styles.icon}
              />
            )}
          </View>
        </Pressable>
        {Number(likeCount) > 0 && (
          <Text style={styles.likeCount}>
            {likeCount}
          </Text>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'relative',
    alignItems: 'flex-start',
    width: "100%",
  },
  reactionBar: {
    position: 'absolute',
    bottom: 48,
    left: 0,
    flexDirection: 'row',
    borderRadius: 40,
    paddingHorizontal: 10,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 12,
    zIndex: 10,
    gap: 6,
  },
  reactionItem: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  emoji: {
    fontSize: 30,
  },
  likeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    zIndex: 11,
    position: 'relative',
    top: -2
  },
  likeCount: {
    fontWeight: '500',
    fontSize: 15,
    marginRight: 6,
    top: 2
  },
  icon: {
    width: 35,
    height: 35,
  },
  reactionEmoji: {
    fontSize: 28,
  },
  animation: {
    position: 'absolute',
    width: 80,
    height: 80,
    zIndex: 20,
  },
});

export default ReactionPicker;
export { REACTIONS };

