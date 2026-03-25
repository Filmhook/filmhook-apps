import FastImage from '@d11/react-native-fast-image';
import Ionicons from '@react-native-vector-icons/ionicons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    StyleSheet,
} from 'react-native';
import { Images } from '../../constants/assetsImports';
import { ReactServices } from '../../hooks/services';
import { getUserId } from '../../utils/utils';
import { Text, TouchableOpacity, View } from './../../components/themed';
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
    const renderItem = ({ item }) => (
        <TouchableOpacity
            style={styles.reactorRow}
            onPress={() => navigation.navigate('ProfileRoot', {
                userId: item.userId,
                userName: item.name,
            })}
        >
            <View style={styles.avatarWrapper}>
                <FastImage
                    source={item.profilePic ? { uri: item.profilePic } : Images.profile3d}  // ✅ profilePic not userProfilePic
                    style={styles.avatar}
                    resizeMode="cover"
                />
                <View style={styles.reactionBadge}>
                    <Text style={styles.reactionBadgeEmoji}>
                        {getEmojiForReaction(item.reaction)}
                    </Text>
                </View>
            </View>

            <View style={styles.userInfo}>
                <Text style={styles.userName}>{item.name}</Text>
            </View>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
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
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingTop: 50,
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
        color: '#1C1C1E',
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
        borderRadius: 25,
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
        color: '#1C1C1E',
    },
    userType: {
        fontSize: 12,
        color: '#8E8E93',
        marginTop: 2,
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
