import FastImage from '@d11/react-native-fast-image';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useContext, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
} from 'react-native';
import { ReactServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';
import { getUserId } from '../../utils/utils';
import { Text, TouchableOpacity, View } from './../../components/themed';

const getAvatarColor = (name = '') => {
  const colors = [
    '#eae4e4', '#e91e63', '#9c27b0', '#572f9c',
    '#6674c5', '#2196f3', '#03a9f4', '#00bcd4',
    '#009688', '#4caf50', '#8bc34a', '#cddc39',
    '#ffc107', '#ff9800', '#ff5722'
  ];

  let sum = 0;
  for (let i = 0; i < name.length; i++) {
    sum += name.charCodeAt(i);
  }

  return colors[sum % colors.length];
};

const getTextColor = (bgColor) => {
  const color = bgColor.replace('#', '');
  const r = parseInt(color.substring(0, 2), 16);
  const g = parseInt(color.substring(2, 4), 16);
  const b = parseInt(color.substring(4, 6), 16);

  const darken = (val) => Math.max(0, val - 80);

  return `rgb(${darken(r)}, ${darken(g)}, ${darken(b)})`;
};




const REACTION_TABS = [
    { key: 'ALL', label: 'All', emoji: null },
    { key: 'LIKE', label: 'Like', emoji: '👍' },
    { key: 'LOVE', label: 'Love', emoji: '❤️' },
    { key: 'CARE', label: 'Care', emoji: '🤗' },
    { key: 'HAPPY', label: 'Haha', emoji: '😂' },
    { key: 'SAD', label: 'Sad', emoji: '😢' },
    { key: 'ANGRY', label: 'Angry', emoji: '😡' },
];

const Reactors = () => {
    const navigation = useNavigation();
    const route = useRoute();
    const { postId } = route.params;

    const [reactions, setReactions] = useState([]);
    const [filtered, setFiltered] = useState([]);
    const [activeTab, setActiveTab] = useState('ALL');
    const [loading, setLoading] = useState(true);
    const [loginUserId, setLoginUserId] = useState(null);
     const theme=useContext(ThemeContext)
    const [totalReactions, setTotalReactions] = useState(0);

    const fetchReactions = useCallback(async () => {
        try {
            setLoading(true);
            const id = await getUserId();
            setLoginUserId(id);
            const response = await ReactServices.getPostReactions(postId, id);
            const total = response.data?.totalReactions ?? 0;
            setTotalReactions(total);
            const data = response.data?.reactedUsers ?? [];
            setReactions(data);
            setFiltered(data);
        } catch (error) {
            console.log('Error fetching reactions:', error.message);
        } finally {
            setLoading(false);
        }
    }, [postId]);

    useEffect(() => {
        fetchReactions();
    }, [fetchReactions]);

    useEffect(() => {
        if (activeTab === 'ALL') {
            setFiltered(reactions);
        } else {
            setFiltered(reactions.filter(r => r.reaction === activeTab));
        }
    }, [activeTab, reactions]);

    const getEmojiForReaction = (reaction) => {
        return REACTION_TABS.find(t => t.key === reaction)?.emoji ?? '👍';
    };

    const renderTab = ({ key, label, emoji }) => {
        const count = key === 'ALL' ? totalReactions : reactions.filter(r => r.reaction === key).length;
        if (key !== 'ALL' && count === 0) return null;
        const isActive = activeTab === key;
        return (
            <TouchableOpacity
                key={key}
                onPress={() => setActiveTab(key)}
                style={[styles.tab, isActive && styles.activeTab]}
            >
                {emoji && <Text style={styles.tabEmoji}>{emoji}</Text>}
                <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
                    {key === 'ALL' ? `All ${count}` : count}
                </Text>
            </TouchableOpacity>
        );
    };
  const renderItem = ({ item }) => {
  const isValidImage =
    item?.profilePic &&
    item.profilePic.trim() !== '' &&
    item.profilePic !== 'null';

  const bgColor = getAvatarColor(item?.name || '');

  return (
    <TouchableOpacity
      style={styles.reactorRow}
      onPress={() => navigation.navigate('ProfileRoot', {
        userId: item.userId,
        userName: item.name,
      })}
    >
    <View style={{ position: 'relative' }}>

  <View style={styles.avatar}>
    {isValidImage ? (
      <FastImage
        source={{ uri: item.profilePic }}
        style={{ width: '100%', height: '100%' }}
        resizeMode="cover"
      />
    ) : (
      <View
        style={[
          styles.initialAvatar,
          { backgroundColor: bgColor }
        ]}
      >
        <Text
          style={[
            styles.initialText,
            { color: getTextColor(bgColor) }
          ]}
        >
          {item?.name?.trim()?.charAt(0)?.toUpperCase() || '?'}
        </Text>
      </View>
    )}
  </View>

  {/* ⭐ Rating */}
{item.userId === 1 && (
  <View style={styles.reviewContainer}>
    <Ionicons name="star" size={12} color="#FFD700" />
    <Text style={styles.reviewText}>5.0</Text>
  </View>
)}
</View>

<View style={styles.userInfo}>
  <Text style={styles.userName}>{item.name}</Text>
</View>
     
    </TouchableOpacity>
  );
};
    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color={theme.color} />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Reactions</Text>
                <View style={{ width: 40 }} />
            </View>

            {/* Tabs */}
            <View style={styles.tabsContainer}>
                {REACTION_TABS.map(tab => renderTab(tab))}
            </View>

            {/* List */}
            {loading ? (
                <ActivityIndicator size="large" color="#1877F2" style={styles.loader} />
            ) : filtered.length === 0 ? (
                <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>No reactions yet</Text>
                </View>
            ) : (
                <FlatList
                    data={filtered}
                    keyExtractor={(item, index) => `${item.userId}-${index}`}
                    renderItem={renderItem}
                    contentContainerStyle={styles.listContent}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    initialAvatar: {
  width: '100%',
  height: '100%',
  borderRadius: 5,
  justifyContent: 'center',
  alignItems: 'center',
},

initialText: {
  fontSize: 18,
  fontWeight: 'bold',
},
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    backBtn: {
        width: 40,
        height: 40,
        justifyContent: 'center',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: '700',
    },
    tabsContainer: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
        gap: 6,
    },
    tab: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        backgroundColor: '#F2F2F2',
        gap: 4,
    },
    activeTab: {
        backgroundColor: '#1877F2',
    },
    tabEmoji: {
        fontSize: 14,
    },
    tabLabel: {
        fontSize: 13,
        fontWeight: '600',
        color: '#333',
    },
    activeTabLabel: {
        color: '#fff',
    },
    listContent: {
        paddingVertical: 8,
    },
    reactorRow: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 10,
        gap: 14,
    },
    avatarWrapper: {
        position: 'relative',
    },
    avatar: {
        width: 50,
  height: 50,
  borderRadius: 5,        // ✅ square
  borderWidth: 1,
  borderColor: "gray",
  overflow: 'hidden',  
    },
    reviewContainer: {
  position: 'absolute',
  bottom: -5,
  alignSelf: 'center',
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#545454',
  paddingHorizontal: 9,
  paddingVertical: 1,
  borderBottomLeftRadius: 6,
  borderBottomRightRadius: 6,
},

reviewText: {
  color: '#fff',
  fontSize: 12,
  fontWeight: '700',
  marginLeft: 2,
},
    reactionBadge: {
        position: 'absolute',
        bottom: -2,
        right: -4,
        backgroundColor: '#fff',
        borderRadius: 10,
        width: 22,
        height: 22,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 2,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 3,
        shadowOffset: { width: 0, height: 1 },
    },
    reactionBadgeEmoji: {
        fontSize: 13,
    },
    userInfo: {
        flex: 1,
    },
    userName: {
        fontSize: 15,
        fontWeight: '600',
    },
    loader: {
        flex: 1,
        marginTop: 60,
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        fontSize: 15,
        color: '#8E8E93',
    },
});

export default Reactors;
