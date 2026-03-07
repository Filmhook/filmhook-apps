// CallHistoryScreen.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    Pressable,
    RefreshControl,
    SafeAreaView,
    StatusBar,
    StyleSheet,
} from 'react-native';
import privateAPI from '../../api/privateAPI';
import { CALL_STATUS } from '../../call/CallState';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { useCall } from '../../context/CallContext';
import { CallServices } from '../../hooks/services';
import { getUserId } from '../../utils/utils';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const formatDuration = (seconds) => {
    if (!seconds || seconds === 0) return null;
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return m > 0 ? `${m}m ${s}s` : `${s}s`;
};

const formatTime = (isoString) => {
    if (!isoString) return '';
    const date = new Date(isoString + 'Z');
    const now = new Date();
    const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const isToday = date.toDateString() === now.toDateString();
    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);
    const isYesterday = date.toDateString() === yesterday.toDateString();
    if (isToday) return timeStr;
    if (isYesterday) return `Yesterday, ${timeStr}`;
    return `${date.toLocaleDateString([], { day: 'numeric', month: 'short' })}, ${timeStr}`;
};

const getCallIcon = (direction, status, callType) => {
    if (status === 'missed') return { name: 'call-outline', color: '#FF3B30' };
    if (direction === 'incoming')
        return { name: callType === 'audio' || callType === 'voice' ? 'call-outline' : 'videocam-outline', color: '#34C759' };
    return { name: callType === 'audio' || callType === 'voice' ? 'call-outline' : 'videocam-outline', color: '#007AFF' };
};

const getDirectionArrowIcon = (direction, status) => {
    if (status === 'missed') return { name: 'arrow-down-outline', color: '#FF3B30' };
    if (direction === 'incoming') return { name: 'arrow-down-outline', color: '#34C759' };
    return { name: 'arrow-up-outline', color: '#007AFF' };
};

// ─── Group Call Modal ─────────────────────────────────────────────────────────

const GroupCallModal = ({ visible, groupName, memberCount, loading, onSelect, onClose }) => (
    <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={onClose}
    >
        <Pressable style={gcStyles.overlay} onPress={onClose}>
            <Pressable style={gcStyles.sheet} onPress={() => { }}>
                <View style={gcStyles.handle} />
                <Text style={gcStyles.groupName} numberOfLines={2}>{groupName}</Text>
                <Text style={gcStyles.subtitle}>Choose call type</Text>

                <TouchableOpacity
                    style={gcStyles.option}
                    onPress={() => onSelect('voice')}
                    activeOpacity={0.7}
                    disabled={loading}
                >
                    <View style={[gcStyles.iconWrap, { backgroundColor: '#E8F5E9' }]}>
                        <Ionicons name="call" size={24} color="#34C759" />
                    </View>
                    <View style={gcStyles.optionText}>
                        <Text style={gcStyles.optionTitle}>Voice Call</Text>
                        <Text style={gcStyles.optionDesc}>
                            Audio only{memberCount ? ` · ${memberCount} members` : ''}
                        </Text>
                    </View>
                    {loading
                        ? <ActivityIndicator size="small" color="#8E8E93" />
                        : <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
                    }
                </TouchableOpacity>

                <TouchableOpacity
                    style={gcStyles.option}
                    onPress={() => onSelect('video')}
                    activeOpacity={0.7}
                    disabled={loading}
                >
                    <View style={[gcStyles.iconWrap, { backgroundColor: '#E3F2FD' }]}>
                        <Ionicons name="videocam" size={24} color="#007AFF" />
                    </View>
                    <View style={gcStyles.optionText}>
                        <Text style={gcStyles.optionTitle}>Video Call</Text>
                        <Text style={gcStyles.optionDesc}>
                            Face-to-face{memberCount ? ` · ${memberCount} members` : ''}
                        </Text>
                    </View>
                    {loading
                        ? <ActivityIndicator size="small" color="#8E8E93" />
                        : <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />
                    }
                </TouchableOpacity>

                <TouchableOpacity
                    style={gcStyles.cancelBtn}
                    onPress={onClose}
                    disabled={loading}
                >
                    <Text style={gcStyles.cancelText}>Cancel</Text>
                </TouchableOpacity>
            </Pressable>
        </Pressable>
    </Modal>
);

// ─── Avatar Component ─────────────────────────────────────────────────────────

const Avatar = ({ url, name, isGroup }) => {
    const initials = name
        ? name.trim().split(' ').slice(0, 2).map((w) => w[0]).join('').toUpperCase()
        : '?';
    if (url) return <Image source={{ uri: url }} style={styles.avatar} />;
    return (
        <View style={[styles.avatar, styles.avatarFallback]}>
            {isGroup
                ? <Ionicons name="people" size={22} color="#fff" />
                : <Text style={styles.avatarInitials}>{initials}</Text>
            }
        </View>
    );
};

// ─── Call Item Component ──────────────────────────────────────────────────────

const CallItem = ({ item, onCallBack, onGroupCallPress }) => {
    const isGroup = item.groupCall;
    const displayName = isGroup ? item.groupName : item.userName ?? 'Unknown';
    const { name: arrowIcon, color: arrowColor } = getDirectionArrowIcon(item.direction, item.status);
    const { name: callIcon, color: callIconColor } = getCallIcon(item.direction, item.status, item.callType);
    const duration = formatDuration(item.durationSeconds);
    const isMissed = item.status === 'missed';
    const callTypeLabel = item.callType === 'voice' || item.callType === 'audio' ? 'Voice' : 'Video';
    const canCallBack = !isGroup && item.userId != null;

    return (
        <TouchableOpacity style={styles.callItem} activeOpacity={0.7}>
            <View style={styles.avatarWrapper}>
                <Avatar url={item.profilePicUrl} name={displayName} isGroup={isGroup} />
                <View style={[styles.callTypeBadge, { backgroundColor: callIconColor }]}>
                    <Ionicons name={callIcon} size={10} color="#fff" />
                </View>
            </View>

            <View style={styles.callInfo}>
                <Text style={[styles.callName, isMissed && styles.missedText]} numberOfLines={1}>
                    {displayName}
                </Text>
                <View style={styles.callMeta}>
                    <Ionicons name={arrowIcon} size={13} color={arrowColor} />
                    <Text style={[styles.callSubtitle, isMissed && styles.missedSubtitle]}>
                        {'  '}
                        {callTypeLabel} ·{' '}
                        {isMissed ? 'Missed' : item.status === 'completed' ? 'Completed' : item.status}
                        {duration ? ` · ${duration}` : ''}
                    </Text>
                </View>
            </View>

            <View style={styles.callRight}>
                <Text style={styles.callTime}>{formatTime(item.startTime)}</Text>

                {canCallBack && (
                    <TouchableOpacity
                        style={styles.callBackBtn}
                        onPress={() => onCallBack(item)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Ionicons
                            name={item.callType === 'voice' || item.callType === 'audio' ? 'call' : 'videocam'}
                            size={18}
                            color="#007AFF"
                        />
                    </TouchableOpacity>
                )}

                {isGroup && (
                    <TouchableOpacity
                        style={styles.callBackBtn}
                        onPress={() => onGroupCallPress(item)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Ionicons name="call" size={18} color="#34C759" />
                    </TouchableOpacity>
                )}
            </View>
        </TouchableOpacity>
    );
};

// ─── Empty State ──────────────────────────────────────────────────────────────

const EmptyState = () => (
    <View style={styles.emptyContainer}>
        <Ionicons name="call-outline" size={60} color="#C7C7CC" />
        <Text style={styles.emptyTitle}>No Call History</Text>
        <Text style={styles.emptySubtitle}>Your recent calls will appear here</Text>
    </View>
);

// ─── Main Screen ──────────────────────────────────────────────────────────────

const History = () => {
    const [calls, setCalls] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState(null);
    const [uid, setUid] = useState(null);

    const [groupModalVisible, setGroupModalVisible] = useState(false);
    const [selectedGroupItem, setSelectedGroupItem] = useState(null);
    const [groupCallLoading, setGroupCallLoading] = useState(false);
    const [groupMemberCount, setGroupMemberCount] = useState(0);

    const { setCallState } = useCall();

    useEffect(() => {
        (async () => {
            const id = await getUserId();
            setUid(id);
        })();
    }, []);

    const fetchCallHistory = useCallback(async (isRefresh = false) => {
        try {
            const userId = await getUserId();
            isRefresh ? setRefreshing(true) : setLoading(true);
            setError(null);
            const response = await CallServices.getCallHistory(userId);
            setCalls(response.data.data);
        } catch (err) {
            setError('Could not connect to server. Please try again.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchCallHistory();
    }, [fetchCallHistory]);

    // ─── 1:1 Call Back ────────────────────────────────────────────────────────

    const handleCallBack = useCallback(async (item) => {
        if (!uid) { Alert.alert('Please wait', 'User session not ready yet.'); return; }
        if (item.groupCall || !item.userId) return;

        const callType = item.callType === 'audio' || item.callType === 'voice' ? 'voice' : 'video';

        try {
            const localName = await AsyncStorage.getItem('username');
            const localAvatar = await AsyncStorage.getItem('profilePic');

            const startRes = await privateAPI.post('/api/call/start', {
                callerId: uid,
                receiverId: Number(item.userId),
                callType,
            });

            if (!startRes?.data) { Alert.alert('Server Error', 'No response from server'); return; }
            if (startRes.data.status !== 1) { Alert.alert('Call Failed', 'Backend returned an error'); return; }
            if (!startRes.data.data) { Alert.alert('Call Failed', 'Backend returned empty data'); return; }

            const { channelName, receiverName, receiverPic, rtcToken } = startRes.data.data;

            setCallState({
                status: CALL_STATUS.OUTGOING,
                type: callType === 'voice' ? 'audio' : 'video',
                channel: channelName,
                token: rtcToken,
                localUid: uid,
                remoteUid: Number(item.userId),
                remoteName: receiverName,
                remoteAvatar: receiverPic,
                localName,
                localAvatar,
                isCaller: true,
                membersMap: {},
                ...(callType === 'video' && { autoStartVideo: true }),
            });
        } catch (error) {
            console.log('Callback error:', error.response?.data || error.message);
            Alert.alert('Call Failed', JSON.stringify(error.response?.data) || error.message);
        }
    }, [uid, setCallState]);

    // ─── Group Call ───────────────────────────────────────────────────────────

    const handleGroupCallPress = useCallback((item) => {
        setSelectedGroupItem(item);

        // ✅ Show member count from groupUserIds immediately (before API call)
        const rawIds = Array.isArray(item.groupUserIds) ? item.groupUserIds : [];
        const uniqueIds = [...new Set(rawIds.map(Number))];
        setGroupMemberCount(uniqueIds.length);

        setGroupModalVisible(true);
    }, []);

    const startGroupCall = useCallback(async (callType) => {
        if (!uid || groupCallLoading) return;
        setGroupCallLoading(true);

        try {
            const localName = await AsyncStorage.getItem('username');
            const localAvatar = await AsyncStorage.getItem('profilePic');

            // ✅ Use groupUserIds from the history item — deduplicated, exclude self
            const rawIds = Array.isArray(selectedGroupItem?.groupUserIds)
                ? selectedGroupItem.groupUserIds
                : [];
            const memberIds = [...new Set(rawIds.map(Number))].filter(id => id !== Number(uid));

            console.log('╔══ GROUP CALL REQUEST ══════════════════════════════');
            console.log('║ groupUserIds (raw) :', rawIds);
            console.log('║ memberIds (deduped):', memberIds);
            console.log('╚═══════════════════════════════════════════════════');

            const body = {
                hostUserId: uid,
                memberIds,           // ✅ from history response, not static
                callType,
                hostName: localName ?? '',
                hostPic: localAvatar ?? '',
            };

            console.log('╔══ GROUP CALL REQUEST BODY ═════════════════════════');
            console.log('║ Body    :', JSON.stringify(body, null, 2));
            console.log('╚═══════════════════════════════════════════════════');

            const res = await privateAPI.post('/api/call/group/start', body);

            console.log('╔══ GROUP CALL RESPONSE ═════════════════════════════');
            console.log('║ HTTP Status :', res?.status);
            console.log('║ Full body   :', JSON.stringify(res?.data, null, 2));
            console.log('╚═══════════════════════════════════════════════════');

            if (!res?.data || res.data.status !== 1) {
                Alert.alert('Group Call Failed', res.data?.message || 'Server error');
                return;
            }

            const responseData = res.data.data ?? {};

            // ✅ Build membersMap from response — no AsyncStorage needed
            const membersFromResponse = Array.isArray(responseData.members)
                ? responseData.members
                : [];

            const membersMap = {};
            const dynamicMemberIds = [];

            membersFromResponse.forEach(member => {
                const mId = Number(member.userId ?? member.id);
                const mName = member.userName ?? member.name ?? `User ${mId}`;
                const mAvatar = member.profilePicUrl ?? member.profilePic ?? member.avatar ?? null;
                if (!isNaN(mId)) {
                    membersMap[mId] = { name: mName, avatar: mAvatar };
                    dynamicMemberIds.push(mId);
                }
            });

            console.log('╔══ MEMBERS MAP ═════════════════════════════════════');
            console.log('║', JSON.stringify(membersMap, null, 2));
            console.log('║ IDs :', dynamicMemberIds);
            console.log('╚═══════════════════════════════════════════════════');

            // ✅ Update modal member count from response
            setGroupMemberCount(dynamicMemberIds.length);

            const finalChannel =
                responseData.channelName ??
                responseData.channel ??
                responseData.channelId ??
                null;
            const groupCallId = responseData.groupCallId ?? responseData.id ?? null;

            console.log('╔══ PARSED FROM GROUP START ═════════════════════════');
            console.log('║ finalChannel :', finalChannel);
            console.log('║ groupCallId  :', groupCallId);
            console.log('║ All keys     :', Object.keys(responseData));
            console.log('╚═══════════════════════════════════════════════════');

            if (!finalChannel) {
                Alert.alert('Error', 'Backend did not return a channel name.');
                return;
            }
            if (!groupCallId) {
                Alert.alert('Error', 'Backend did not return a groupCallId.');
                return;
            }

            const tokenRes = await privateAPI.post('/agora/rtc-token', {
                userId: uid,
                channelName: finalChannel,
                expirationTimeInSeconds: 3600,
            });

            console.log('╔══ RTC TOKEN RESPONSE ══════════════════════════════');
            console.log('║ HTTP Status :', tokenRes?.status);
            console.log('║ Full body   :', JSON.stringify(tokenRes?.data, null, 2));
            console.log('╚═══════════════════════════════════════════════════');

            const rtcToken = tokenRes?.data?.data ?? null;

            if (!rtcToken) {
                Alert.alert('Token Error', 'Could not fetch RTC token.');
                return;
            }

            setGroupModalVisible(false);

            setCallState({
                status: CALL_STATUS.OUTGOING,
                type: callType === 'voice' ? 'audio' : 'video',
                channel: finalChannel,
                token: rtcToken,
                localUid: uid,
                localName: localName ?? '',
                localAvatar: localAvatar ?? '',
                isCaller: true,
                isGroupCall: true,
                groupCallId,
                groupName: selectedGroupItem?.groupName ?? 'Group Call',
                memberIds: dynamicMemberIds,   // ✅ from group/start response
                membersMap,                    // ✅ { uid: { name, avatar } } from response
                ...(callType === 'video' && { autoStartVideo: true }),
            });

        } catch (err) {
            console.log('╔══ GROUP CALL ERROR ════════════════════════════════');
            console.log('║ message         :', err.message);
            console.log('║ response.status :', err.response?.status);
            console.log('║ response.data   :', JSON.stringify(err.response?.data, null, 2));
            console.log('╚═══════════════════════════════════════════════════');
            Alert.alert('Group Call Failed', err.response?.data?.message || err.message);
        } finally {
            setGroupCallLoading(false);
        }
    }, [uid, setCallState, groupCallLoading, selectedGroupItem]);

    // ─────────────────────────────────────────────────────────────────────────

    const renderItem = ({ item }) => (
        <CallItem
            item={item}
            onCallBack={handleCallBack}
            onGroupCallPress={handleGroupCallPress}
        />
    );

    const keyExtractor = (item, index) =>
        `${item.userId ?? item.groupName}-${item.startTime}-${index}`;

    if (loading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#007AFF" />
            </View>
        );
    }

    if (error) {
        return (
            <View style={styles.centered}>
                <Ionicons name="cloud-offline-outline" size={50} color="#C7C7CC" />
                <Text style={styles.errorText}>{error}</Text>
                <TouchableOpacity style={styles.retryBtn} onPress={() => fetchCallHistory()}>
                    <Text style={styles.retryText}>Retry</Text>
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            <View style={styles.header}>
                <Text style={styles.headerTitle}>Calls</Text>
            </View>

            <FlatList
                data={calls}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                ListEmptyComponent={<EmptyState />}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={() => fetchCallHistory(true)}
                        tintColor="#007AFF"
                    />
                }
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={calls.length === 0 && styles.emptyFlex}
                showsVerticalScrollIndicator={false}
            />

            <GroupCallModal
                visible={groupModalVisible}
                groupName={selectedGroupItem?.groupName ?? 'Group Call'}
                memberCount={groupMemberCount}   // ✅ from groupUserIds, updated after response
                loading={groupCallLoading}
                onSelect={startGroupCall}
                onClose={() => {
                    if (!groupCallLoading) setGroupModalVisible(false);
                }}
            />
        </SafeAreaView>
    );
};

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
    container: { flex: 1 },
    centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, backgroundColor: '#F2F2F7' },
    header: {
        flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
        paddingHorizontal: 20, paddingVertical: 14,
         borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#C6C6C8',
    },
    headerTitle: { fontSize: 28, fontWeight: '700', color: '#000', letterSpacing: 0.3 },
    callItem: { flexDirection: 'row', alignItems: 'center',  paddingHorizontal: 16, paddingVertical: 12 },
    avatarWrapper: { position: 'relative', marginRight: 14 },
    avatar: { width: 50, height: 50, borderRadius: 25 },
    avatarFallback: { backgroundColor: '#8E8E93', alignItems: 'center', justifyContent: 'center' },
    avatarInitials: { color: '#fff', fontSize: 18, fontWeight: '600' },
    callTypeBadge: {
        position: 'absolute', bottom: 0, right: 0, width: 18, height: 18, borderRadius: 9,
        alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff',
    },
    callInfo: { flex: 1, gap: 4 },
    callName: { fontSize: 16, fontWeight: '500', color: '#000' },
    missedText: { color: '#FF3B30' },
    callMeta: { flexDirection: 'row', alignItems: 'center' },
    callSubtitle: { fontSize: 13, color: '#8E8E93' },
    missedSubtitle: { color: '#FF3B30' },
    callRight: { alignItems: 'flex-end', gap: 8 },
    callTime: { fontSize: 12, color: '#8E8E93' },
    callBackBtn: { padding: 4 },
    separator: { height: StyleSheet.hairlineWidth, backgroundColor: '#C6C6C8', marginLeft: 80 },
    emptyFlex: { flex: 1 },
    emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingTop: 80 },
    emptyTitle: { fontSize: 18, fontWeight: '600', color: '#3A3A3C' },
    emptySubtitle: { fontSize: 14, color: '#8E8E93' },
    errorText: { fontSize: 15, color: '#3A3A3C', textAlign: 'center', paddingHorizontal: 30 },
    retryBtn: { marginTop: 4, paddingHorizontal: 24, paddingVertical: 10, backgroundColor: '#007AFF', borderRadius: 20 },
    retryText: { color: '#fff', fontWeight: '600', fontSize: 15 },
});

const gcStyles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
    sheet: {
         borderTopLeftRadius: 24, borderTopRightRadius: 24,
        paddingHorizontal: 20, paddingBottom: 36, paddingTop: 12,
    },
    handle: {
        width: 36, height: 4, backgroundColor: '#E0E0E0',
        borderRadius: 2, alignSelf: 'center', marginBottom: 18,
    },
    groupName: { fontSize: 17, fontWeight: '700', color: '#000', textAlign: 'center' },
    subtitle: { fontSize: 13, color: '#8E8E93', textAlign: 'center', marginTop: 4, marginBottom: 20 },
    option: {
        flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
        borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#F2F2F7',
    },
    iconWrap: {
        width: 48, height: 48, borderRadius: 24,
        alignItems: 'center', justifyContent: 'center', marginRight: 14,
    },
    optionText: { flex: 1 },
    optionTitle: { fontSize: 16, fontWeight: '500', color: '#000' },
    optionDesc: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
    cancelBtn: {
        marginTop: 16, paddingVertical: 14,
        backgroundColor: '#F2F2F7', borderRadius: 14, alignItems: 'center',
    },
    cancelText: { fontSize: 16, fontWeight: '600', color: '#FF3B30' },
});

export default History;
