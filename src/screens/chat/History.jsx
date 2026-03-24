// CallHistoryScreen.js
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    Modal,
    Pressable,
    RefreshControl,
    StatusBar,
    StyleSheet,
} from 'react-native';
import { Swipeable } from 'react-native-gesture-handler';
import privateAPI from '../../api/privateAPI';
import { CALL_STATUS } from '../../call/CallState';
import { Text, TouchableOpacity, View } from '../../components/themed';
import { useCall } from '../../context/CallContext';
import { CallServices } from '../../hooks/services';
import { ThemeContext } from '../../theme/ThemeProvider';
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
    const timePart = isoString.split('T')[1];
    let [hours, minutes] = timePart.split(':');
    hours = parseInt(hours, 10);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHour = hours % 12 || 12;
    return `${displayHour}:${minutes} ${ampm}`;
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

// ─── Resolve call record ID ───────────────────────────────────────────────────
// Adjust field names to match your backend response exactly
const getCallRecordId = (item) => item.callId ?? item.id ?? item.callHistoryId ?? null;


// ─── Group Call Modal ─────────────────────────────────────────────────────────


const GroupCallModal = ({ visible, groupName, memberCount, loading, onSelect, onClose }) => (
    <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
        <Pressable style={gcStyles.overlay} onPress={onClose}>
            <Pressable style={gcStyles.sheet} onPress={() => { }}>
                <View style={gcStyles.handle} />
                <Text style={gcStyles.groupName} numberOfLines={2}>{groupName}</Text>
                <Text style={gcStyles.subtitle}>Choose call type</Text>

                <TouchableOpacity style={gcStyles.option} onPress={() => onSelect('voice')} activeOpacity={0.7} disabled={loading}>
                    <View style={[gcStyles.iconWrap, { backgroundColor: '#E8F5E9' }]}>
                        <Ionicons name="call" size={24} color="#34C759" />
                    </View>
                    <View style={gcStyles.optionText}>
                        <Text style={gcStyles.optionTitle}>Voice Call</Text>
                        <Text style={gcStyles.optionDesc}>Audio only{memberCount ? ` · ${memberCount} members` : ''}</Text>
                    </View>
                    {loading ? <ActivityIndicator size="small" color="#8E8E93" /> : <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />}
                </TouchableOpacity>

                <TouchableOpacity style={gcStyles.option} onPress={() => onSelect('video')} activeOpacity={0.7} disabled={loading}>
                    <View style={[gcStyles.iconWrap, { backgroundColor: '#E3F2FD' }]}>
                        <Ionicons name="videocam" size={24} color="#007AFF" />
                    </View>
                    <View style={gcStyles.optionText}>
                        <Text style={gcStyles.optionTitle}>Video Call</Text>
                        <Text style={gcStyles.optionDesc}>Face-to-face{memberCount ? ` · ${memberCount} members` : ''}</Text>
                    </View>
                    {loading ? <ActivityIndicator size="small" color="#8E8E93" /> : <Ionicons name="chevron-forward" size={18} color="#C7C7CC" />}
                </TouchableOpacity>

                <TouchableOpacity style={gcStyles.cancelBtn} onPress={onClose} disabled={loading}>
                    <Text style={gcStyles.cancelText}>Cancel</Text>
                </TouchableOpacity>
            </Pressable>
        </Pressable>
    </Modal>
);


// ─── Clear / Delete Confirm Modal ─────────────────────────────────────────────


const ConfirmDeleteModal = ({ visible, onConfirm, onClose, loading, isMulti, isClearAll }) => {
    const title = isClearAll
        ? 'Clear Call History'
        : isMulti
            ? 'Delete Selected'
            : 'Delete Call';

    const message = isClearAll
        ? 'All call history will be permanently deleted. This action cannot be undone.'
        : isMulti
            ? 'Selected call records will be permanently deleted.'
            : 'This call record will be permanently deleted.';

    return (
        <Modal transparent visible={visible} animationType="fade" onRequestClose={!loading ? onClose : undefined}>
            <Pressable style={clearStyles.overlay} onPress={!loading ? onClose : undefined}>
                <Pressable style={clearStyles.dialog} onPress={() => { }}>
                    <View style={clearStyles.iconWrap}>
                        <Ionicons name="trash-outline" size={28} color="#FF3B30" />
                    </View>
                    <Text style={clearStyles.title}>{title}</Text>
                    <Text style={clearStyles.message}>{message}</Text>
                    <View style={clearStyles.actions}>
                        <TouchableOpacity style={clearStyles.cancelBtn} onPress={onClose} disabled={loading} activeOpacity={0.7}>
                            <Text style={clearStyles.cancelText}>Cancel</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            style={[clearStyles.confirmBtn, loading && clearStyles.confirmBtnDisabled]}
                            onPress={onConfirm}
                            disabled={loading}
                            activeOpacity={0.7}
                        >
                            {loading
                                ? <ActivityIndicator size="small" color="#fff" />
                                : <Text style={clearStyles.confirmText}>{isClearAll ? 'Clear All' : 'Delete'}</Text>
                            }
                        </TouchableOpacity>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
};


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


const CallItem = ({ item, onCallBack, onGroupCallPress, onDeleteSingle, isSelecting, isSelected, onSelectToggle }) => {
    const swipeableRef = useRef(null);
    const isGroup = item.groupCall;
    const displayName = isGroup ? item.groupName : item.userName ?? 'Unknown';
    const { name: arrowIcon, color: arrowColor } = getDirectionArrowIcon(item.direction, item.status);
    const { name: callIcon, color: callIconColor } = getCallIcon(item.direction, item.status, item.callType);
    const duration = formatDuration(item.durationSeconds);
    const isMissed = item.status === 'missed';
    const callTypeLabel = item.callType === 'voice' || item.callType === 'audio' ? 'Voice' : 'Video';
    const canCallBack = !isGroup && item.userId != null;
    const theme = useContext(ThemeContext);


    const renderRightActions = () => (
        <TouchableOpacity
            style={styles.deleteAction}
            onPress={() => {
                swipeableRef.current?.close();
                onDeleteSingle(item);
            }}
            activeOpacity={0.8}
        >
            <Ionicons name="trash-outline" size={22} color="#fff" />
            <Text style={styles.deleteActionText}>Delete</Text>
        </TouchableOpacity>
    );

    const handlePress = () => {
        if (isSelecting) {
            onSelectToggle(item);
        }
    };

    const handleLongPress = () => {
        if (!isSelecting) {
            onSelectToggle(item);
        }
    };

    return (
        <Swipeable
            ref={swipeableRef}
            renderRightActions={isSelecting ? null : renderRightActions}
            overshootRight={false}
            rightThreshold={40}
            enabled={!isSelecting}
        >
            <TouchableOpacity
                style={[styles.callItem, isSelected && { backgroundColor: theme.backgroundColorSecondary }]}
                activeOpacity={0.7}
                onPress={handlePress}
                onLongPress={handleLongPress}
                delayLongPress={300}
            >
                {/* ── Selection checkbox ─────────────────────────── */}
                {isSelecting && (
                    <View style={[styles.checkbox, isSelected && styles.checkboxSelected]}>
                        {isSelected && <Ionicons name="checkmark" size={14} color="#fff" />}
                    </View>
                )}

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
                            {'  '}{callTypeLabel}
                            {/* {isMissed ? 'Missed' : item.status === 'completed' ? 'Completed' : item.status} */}
                            {duration ? ` · ${duration}` : ''}
                        </Text>
                    </View>
                </View>

                {!isSelecting && (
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
                    </View>
                )}

                {isSelecting && (
                    <Text style={styles.callTime}>{formatTime(item.startTime)}</Text>
                )}
            </TouchableOpacity>
        </Swipeable>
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

    // ─── Group call state ─────────────────────────────────────────────────────
    const [groupModalVisible, setGroupModalVisible] = useState(false);
    const [selectedGroupItem, setSelectedGroupItem] = useState(null);
    const [groupCallLoading, setGroupCallLoading] = useState(false);
    const [groupMemberCount, setGroupMemberCount] = useState(0);

    // ─── Selection state ──────────────────────────────────────────────────────
    const [isSelecting, setIsSelecting] = useState(false);
    const [selectedIds, setSelectedIds] = useState(new Set()); // stores callId/id values

    // ─── Delete modal state ───────────────────────────────────────────────────
    const [deleteModal, setDeleteModal] = useState({
        visible: false,
        loading: false,
        mode: 'single',   // 'single' | 'multi' | 'all'
        targetItem: null, // used for 'single' mode
    });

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


    // ─── Selection Helpers ────────────────────────────────────────────────────


    const toggleSelectItem = useCallback((item) => {
        const id = getCallRecordId(item);
        if (id == null) return;

        setIsSelecting(true);
        setSelectedIds(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            if (next.size === 0) setIsSelecting(false);
            return next;
        });
    }, []);

    const cancelSelection = useCallback(() => {
        setIsSelecting(false);
        setSelectedIds(new Set());
    }, []);

    const selectAll = useCallback(() => {
        const allIds = new Set(calls.map(getCallRecordId).filter(Boolean));
        setSelectedIds(allIds);
    }, [calls]);


    // ─── Build delete payload ─────────────────────────────────────────────────
    // Separates normal callIds from groupCallIds per your API contract


    const buildDeletePayload = useCallback((items) => {
        const callIds = [];
        const groupCallIds = [];

        items.forEach(item => {
            const id = getCallRecordId(item);
            if (id == null) return;
            if (item.groupCall) {
                groupCallIds.push(id);
            } else {
                callIds.push(id);
            }
        });

        return { callIds, groupCallIds };
    }, []);


    // ─── Core delete API call ─────────────────────────────────────────────────


    const executeDelete = useCallback(async (payload) => {
        // payload: { userId, callIds?, groupCallIds?, clearAll? }
        const res = await privateAPI.post('/api/call/clear-history', payload);
        if (!res?.data || res.data.status !== 1) {
            throw new Error(res.data?.message || 'Failed to delete');
        }
    }, []);


    // ─── Delete Single (swipe) ────────────────────────────────────────────────


    const handleDeleteSingle = useCallback((item) => {
        setDeleteModal({ visible: true, loading: false, mode: 'single', targetItem: item });
    }, []);

    const confirmDeleteSingle = useCallback(async () => {
        const item = deleteModal.targetItem;
        if (!item || !uid) return;

        setDeleteModal(prev => ({ ...prev, loading: true }));

        try {
            const { callIds, groupCallIds } = buildDeletePayload([item]);
            await executeDelete({
                userId: Number(uid),
                ...(callIds.length > 0 && { callIds }),
                ...(groupCallIds.length > 0 && { groupCallIds }),
            });

            const id = getCallRecordId(item);
            setCalls(prev => prev.filter(c => getCallRecordId(c) !== id));
            setDeleteModal({ visible: false, loading: false, mode: 'single', targetItem: null });
        } catch (err) {
            console.log('Delete single error:', err.response?.data || err.message);
            Alert.alert('Error', err.response?.data?.message || err.message || 'Failed to delete');
            setDeleteModal(prev => ({ ...prev, loading: false }));
        }
    }, [deleteModal.targetItem, uid, buildDeletePayload, executeDelete]);


    // ─── Delete Selected (multi) ──────────────────────────────────────────────


    const handleDeleteSelected = useCallback(() => {
        if (selectedIds.size === 0) return;
        setDeleteModal({ visible: true, loading: false, mode: 'multi', targetItem: null });
    }, [selectedIds]);

    const confirmDeleteSelected = useCallback(async () => {
        if (!uid) return;
        setDeleteModal(prev => ({ ...prev, loading: true }));

        try {
            const selectedItems = calls.filter(c => selectedIds.has(getCallRecordId(c)));
            const { callIds, groupCallIds } = buildDeletePayload(selectedItems);

            await executeDelete({
                userId: Number(uid),
                ...(callIds.length > 0 && { callIds }),
                ...(groupCallIds.length > 0 && { groupCallIds }),
            });

            setCalls(prev => prev.filter(c => !selectedIds.has(getCallRecordId(c))));
            setSelectedIds(new Set());
            setIsSelecting(false);
            setDeleteModal({ visible: false, loading: false, mode: 'multi', targetItem: null });
        } catch (err) {
            console.log('Delete selected error:', err.response?.data || err.message);
            Alert.alert('Error', err.response?.data?.message || err.message || 'Failed to delete');
            setDeleteModal(prev => ({ ...prev, loading: false }));
        }
    }, [uid, calls, selectedIds, buildDeletePayload, executeDelete]);


    // ─── Clear All ────────────────────────────────────────────────────────────


    const handleClearAll = useCallback(() => {
        setDeleteModal({ visible: true, loading: false, mode: 'all', targetItem: null });
    }, []);

    const confirmClearAll = useCallback(async () => {
        if (!uid) return;
        setDeleteModal(prev => ({ ...prev, loading: true }));

        try {
            await executeDelete({ userId: Number(uid), clearAll: true });
            setCalls([]);
            cancelSelection();
            setDeleteModal({ visible: false, loading: false, mode: 'all', targetItem: null });
        } catch (err) {
            console.log('Clear all error:', err.response?.data || err.message);
            Alert.alert('Error', err.response?.data?.message || err.message || 'Failed to clear history');
            setDeleteModal(prev => ({ ...prev, loading: false }));
        }
    }, [uid, executeDelete, cancelSelection]);


    // ─── Unified confirm handler ──────────────────────────────────────────────


    const handleConfirmDelete = useCallback(() => {
        if (deleteModal.mode === 'single') confirmDeleteSingle();
        else if (deleteModal.mode === 'multi') confirmDeleteSelected();
        else confirmClearAll();
    }, [deleteModal.mode, confirmDeleteSingle, confirmDeleteSelected, confirmClearAll]);

    const closeDeleteModal = useCallback(() => {
        if (deleteModal.loading) return;
        setDeleteModal({ visible: false, loading: false, mode: 'single', targetItem: null });
    }, [deleteModal.loading]);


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

            const rawIds = Array.isArray(selectedGroupItem?.groupUserIds) ? selectedGroupItem.groupUserIds : [];
            const memberIds = [...new Set(rawIds.map(Number))].filter(id => id !== Number(uid));

            const body = {
                hostUserId: uid,
                memberIds,
                callType,
                hostName: localName ?? '',
                hostPic: localAvatar ?? '',
            };

            const res = await privateAPI.post('/api/call/group/start', body);

            if (!res?.data || res.data.status !== 1) {
                Alert.alert('Group Call Failed', res.data?.message || 'Server error');
                return;
            }

            const responseData = res.data.data ?? {};
            const membersFromResponse = Array.isArray(responseData.members) ? responseData.members : [];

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

            setGroupMemberCount(dynamicMemberIds.length);

            const finalChannel = responseData.channelName ?? responseData.channel ?? responseData.channelId ?? null;
            const groupCallId = responseData.groupCallId ?? responseData.id ?? null;

            if (!finalChannel) { Alert.alert('Error', 'Backend did not return a channel name.'); return; }
            if (!groupCallId) { Alert.alert('Error', 'Backend did not return a groupCallId.'); return; }

            const tokenRes = await privateAPI.post('/agora/rtc-token', {
                userId: uid,
                channelName: finalChannel,
                expirationTimeInSeconds: 3600,
            });

            const rtcToken = tokenRes?.data?.data ?? null;
            if (!rtcToken) { Alert.alert('Token Error', 'Could not fetch RTC token.'); return; }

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
                memberIds: dynamicMemberIds,
                membersMap,
                ...(callType === 'video' && { autoStartVideo: true }),
            });

        } catch (err) {
            Alert.alert('Group Call Failed', err.response?.data?.message || err.message);
        } finally {
            setGroupCallLoading(false);
        }
    }, [uid, setCallState, groupCallLoading, selectedGroupItem]);


    // ─── Render ───────────────────────────────────────────────────────────────


    const renderItem = ({ item }) => {
        const id = getCallRecordId(item);
        return (
            <CallItem
                item={item}
                onCallBack={handleCallBack}
                onGroupCallPress={handleGroupCallPress}
                onDeleteSingle={handleDeleteSingle}
                isSelecting={isSelecting}
                isSelected={selectedIds.has(id)}
                onSelectToggle={toggleSelectItem}
            />
        );
    };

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
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#fff" />

            {/* ── Header ──────────────────────────────────────────────────── */}
            <View style={styles.header}>
                {isSelecting ? (
                    <>
                        <TouchableOpacity onPress={cancelSelection} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                            <Ionicons name="close" size={24} color="#007AFF" />
                        </TouchableOpacity>
                        <Text style={styles.headerTitle}>
                            {selectedIds.size > 0 ? `${selectedIds.size} Selected` : 'Select Calls'}
                        </Text>
                        <View style={styles.headerActions}>
                            <TouchableOpacity
                                onPress={selectAll}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                style={{ marginRight: 14 }}
                            >
                                <Text style={styles.selectAllText}>All</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleDeleteSelected}
                                disabled={selectedIds.size === 0}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                            >
                                <Ionicons
                                    name="trash-outline"
                                    size={22}
                                    color={selectedIds.size > 0 ? '#FF3B30' : '#C7C7CC'}
                                />
                            </TouchableOpacity>
                        </View>
                    </>
                ) : (
                    <>
                        <Text style={styles.headerTitle}>Calls</Text>
                        {calls.length > 0 && (
                            <TouchableOpacity
                                style={styles.clearBtn}
                                onPress={handleClearAll}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                activeOpacity={0.6}
                            >
                                <Ionicons name="trash-outline" size={20} color="#FF3B30" />
                            </TouchableOpacity>
                        )}
                    </>
                )}
            </View>

            {/* ── List ────────────────────────────────────────────────────── */}
            <FlatList
                data={calls}
                renderItem={renderItem}
                keyExtractor={keyExtractor}
                ListEmptyComponent={<EmptyState />}
                refreshControl={
                    !isSelecting
                        ? <RefreshControl refreshing={refreshing} onRefresh={() => fetchCallHistory(true)} tintColor="#007AFF" />
                        : undefined
                }
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                contentContainerStyle={calls.length === 0 && styles.emptyFlex}
                showsVerticalScrollIndicator={false}
            />

            {/* ── Modals ───────────────────────────────────────────────────── */}
            <GroupCallModal
                visible={groupModalVisible}
                groupName={selectedGroupItem?.groupName ?? 'Group Call'}
                memberCount={groupMemberCount}
                loading={groupCallLoading}
                onSelect={startGroupCall}
                onClose={() => { if (!groupCallLoading) setGroupModalVisible(false); }}
            />

            <ConfirmDeleteModal
                visible={deleteModal.visible}
                loading={deleteModal.loading}
                mode={deleteModal.mode}
                isMulti={deleteModal.mode === 'multi'}
                isClearAll={deleteModal.mode === 'all'}
                onConfirm={handleConfirmDelete}
                onClose={closeDeleteModal}
            />
        </View>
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
    headerTitle: { fontSize: 28, fontWeight: '700', letterSpacing: 0.3 },
    headerActions: { flexDirection: 'row', alignItems: 'center' },
    selectAllText: { fontSize: 16, color: '#007AFF', fontWeight: '500' },
    clearBtn: {
        width: 36, height: 36, borderRadius: 18,
        backgroundColor: '#FFF0EF',
        alignItems: 'center', justifyContent: 'center',
    },
    callItem: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12 },
    callItemSelected: { backgroundColor: 'red' },
    checkbox: {
        width: 22, height: 22, borderRadius: 11,
        borderWidth: 2, borderColor: '#C7C7CC',
        marginRight: 10, alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#fff',
    },
    checkboxSelected: { backgroundColor: '#007AFF', borderColor: '#007AFF' },
    avatarWrapper: { position: 'relative', marginRight: 14, backgroundColor: 'transparent' },
    avatar: { width: 50, height: 50, borderRadius: 25 },
    avatarFallback: { backgroundColor: '#8E8E93', alignItems: 'center', justifyContent: 'center' },
    avatarInitials: { color: '#fff', fontSize: 18, fontWeight: '600' },
    callTypeBadge: {
        position: 'absolute', bottom: 0, right: 0, width: 18, height: 18, borderRadius: 9,
        alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff',
    },
    callInfo: { flex: 1, gap: 4, backgroundColor: "transparent" },
    callName: { fontSize: 16, fontWeight: '500' },
    missedText: { color: '#FF3B30' },
    callMeta: { flexDirection: 'row', alignItems: 'center', backgroundColor: "transparent" },
    callSubtitle: { fontSize: 13, color: '#8E8E93' },
    missedSubtitle: { color: '#FF3B30' },
    callRight: { alignItems: 'flex-end', gap: 8 },
    callTime: { fontSize: 12, color: '#8E8E93' },
    callBackBtn: { padding: 4 },
    deleteAction: {
        backgroundColor: '#FF3B30',
        justifyContent: 'center',
        alignItems: 'center',
        width: 80,
        gap: 4,
    },
    deleteActionText: { color: '#fff', fontSize: 12, fontWeight: '600' },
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
    sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingBottom: 36, paddingTop: 12 },
    handle: { width: 36, height: 4, backgroundColor: '#E0E0E0', borderRadius: 2, alignSelf: 'center', marginBottom: 18 },
    groupName: { fontSize: 17, fontWeight: '700', color: '#000', textAlign: 'center' },
    subtitle: { fontSize: 13, color: '#8E8E93', textAlign: 'center', marginTop: 4, marginBottom: 20 },
    option: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#F2F2F7' },
    iconWrap: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
    optionText: { flex: 1 },
    optionTitle: { fontSize: 16, fontWeight: '500', color: '#000' },
    optionDesc: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
    cancelBtn: { marginTop: 16, paddingVertical: 14, backgroundColor: '#F2F2F7', borderRadius: 14, alignItems: 'center' },
    cancelText: { fontSize: 16, fontWeight: '600', color: '#FF3B30' },
});

const clearStyles = StyleSheet.create({
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
    dialog: {
        width: '100%', borderRadius: 20, paddingHorizontal: 24, paddingVertical: 28, alignItems: 'center',
        shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.15, shadowRadius: 24, elevation: 10, backgroundColor: "white"
    },
    iconWrap: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#FFF0EF', alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    title: { fontSize: 18, fontWeight: '700', color: '#000', marginBottom: 8, textAlign: 'center' },
    message: { fontSize: 14, color: '#8E8E93', textAlign: 'center', lineHeight: 20, marginBottom: 24 },
    actions: { flexDirection: 'row', gap: 12, width: '100%' },
    cancelBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, backgroundColor: '#F2F2F7', alignItems: 'center', justifyContent: 'center' },
    cancelText: { fontSize: 15, fontWeight: '600', color: '#3A3A3C' },
    confirmBtn: { flex: 1, paddingVertical: 13, borderRadius: 12, backgroundColor: '#FF3B30', alignItems: 'center', justifyContent: 'center', minHeight: 46 },
    confirmBtnDisabled: { backgroundColor: '#FF3B3080' },
    confirmText: { fontSize: 15, fontWeight: '600', color: '#fff' },
});

export default History;
