import { Client } from '@stomp/stompjs';
import { useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';

// ── Singleton state ────────────────────────────────────────────────────────
let globalClient = null;
let isConnected = false;
const subscribers = new Map();        // postId → { reaction: Set, comment: Set, commentUpdate: Set }
const stompSubscriptions = new Map(); // postId → STOMP subscription handle
// ──────────────────────────────────────────────────────────────────────────

const subscribeToPost = (client, postId) => {
    const key = String(postId);

    if (stompSubscriptions.has(key)) {
        console.log(`↩️ [Socket] Already subscribed to /topic/post/${key}`);
        return;
    }

    console.log(`📡 [Socket] Subscribing to /topic/post/${key}`);

    const sub = client.subscribe(`/topic/post/${key}`, (msg) => {
        console.log(`📨 [Socket] Raw message for post ${key}:`, msg.body);
        try {
            const data = JSON.parse(msg.body);
            const callbacks = subscribers.get(key);

            if (data.event === 'POST_REACTION_UPDATE') {
                console.log(`🎯 [Socket] POST_REACTION_UPDATE for post ${key}:`, data.data);
                callbacks?.reaction?.forEach(cb => cb(data.data));

            } else if (data.event === 'POST_COMMENT_UPDATE') {
                console.log(`💬 [Socket] POST_COMMENT_UPDATE for post ${key}:`, data.data);
                callbacks?.comment?.forEach(cb => cb(data.data));

            } else if (data.event === 'POST_COMMENT_UPDATED') {
                console.log(`✏️ [Socket] POST_COMMENT_UPDATED for post ${key}:`, data.data);
                callbacks?.commentUpdate?.forEach(cb => cb(data.data));

            } else if (data.event === 'COMMENT_LIKE_UPDATE') {
                console.log(`👍 [Socket] COMMENT_LIKE_UPDATE for post ${key}:`, data.data);
                callbacks?.commentLike?.forEach(cb => cb(data.data));

            } else if (data.event === 'POST_COMMENT_DELETED') {
                console.log(`🗑️ [Socket] POST_COMMENT_DELETED for post ${key}:`, data.data);
                callbacks?.commentDelete?.forEach(cb => cb(data.data));

            } else {
                console.log(`⚠️ [Socket] Unknown event: ${data.event ?? data.type}`);
            }
        } catch (e) {
            console.warn('❌ [Socket] Parse error:', e, '| raw:', msg.body);
        }
    });

    stompSubscriptions.set(key, sub);
};

const getOrCreateClient = () => {
    if (globalClient) return globalClient;

    console.log('🌐 [Socket] Creating global STOMP client');

    const client = new Client({
        webSocketFactory: () => new SockJS('http://192.168.0.21:8080/ws'),
        reconnectDelay: 5000,

        onConnect: () => {
            console.log('✅ [Socket] Global client STOMP handshake complete');
            isConnected = true;

            subscribers.forEach((_, postId) => {
                subscribeToPost(client, postId);
            });
        },

        onDisconnect: () => {
            console.log('🔌 [Socket] Global client disconnected');
            isConnected = false;
            stompSubscriptions.clear();
        },

        onWebSocketError: (e) => console.warn('❌ [Socket] WebSocket error:', e),
        onStompError: (frame) => console.warn('❌ [Socket] STOMP error:', frame),
    });

    client.activate();
    globalClient = client;
    return client;
};

// ── Hook ───────────────────────────────────────────────────────────────────
export const usePostSocket = (postId, { onReactionUpdate, onCommentUpdate, onCommentUpdated, onCommentLikeUpdate, onCommentDeleted } = {}) => {
    const reactionRef       = useRef(onReactionUpdate);
    const commentRef        = useRef(onCommentUpdate);
    const commentUpdateRef  = useRef(onCommentUpdated);
    const commentLikeRef    = useRef(onCommentLikeUpdate);
    const commentDeleteRef  = useRef(onCommentDeleted);       // ✅ NEW

    reactionRef.current      = onReactionUpdate;
    commentRef.current       = onCommentUpdate;
    commentUpdateRef.current = onCommentUpdated;
    commentLikeRef.current   = onCommentLikeUpdate;
    commentDeleteRef.current = onCommentDeleted;              // ✅ NEW

    useEffect(() => {
        if (!postId) return;
        const key = String(postId);

        if (!subscribers.has(key)) {
            subscribers.set(key, {
                reaction:      new Set(),
                comment:       new Set(),
                commentUpdate: new Set(),
                commentLike:   new Set(),
                commentDelete: new Set(),   // ✅ NEW
            });
        }

        const reactionCb      = (payload) => reactionRef.current?.(payload);
        const commentCb       = (payload) => commentRef.current?.(payload);
        const commentUpdateCb = (payload) => commentUpdateRef.current?.(payload);
        const commentLikeCb   = (payload) => commentLikeRef.current?.(payload);
        const commentDeleteCb = (payload) => commentDeleteRef.current?.(payload);  // ✅ NEW

        subscribers.get(key).reaction.add(reactionCb);
        subscribers.get(key).comment.add(commentCb);
        subscribers.get(key).commentUpdate.add(commentUpdateCb);
        subscribers.get(key).commentLike.add(commentLikeCb);
        subscribers.get(key).commentDelete.add(commentDeleteCb);  // ✅ NEW

        const client = getOrCreateClient();
        if (isConnected) {
            subscribeToPost(client, key);
        } else {
            console.log(`⏳ [Socket] postId ${key} queued — will subscribe after onConnect`);
        }

        return () => {
            const subs = subscribers.get(key);
            subs?.reaction.delete(reactionCb);
            subs?.comment.delete(commentCb);
            subs?.commentUpdate.delete(commentUpdateCb);
            subs?.commentLike.delete(commentLikeCb);
            subs?.commentDelete.delete(commentDeleteCb);  // ✅ NEW

            if (
                subs?.reaction.size === 0 &&
                subs?.comment.size === 0 &&
                subs?.commentUpdate.size === 0 &&
                subs?.commentLike.size === 0 &&
                subs?.commentDelete.size === 0             // ✅ NEW
            ) {
                stompSubscriptions.get(key)?.unsubscribe();
                stompSubscriptions.delete(key);
                subscribers.delete(key);
                console.log(`🗑️ [Socket] Fully removed subscription for postId: ${key}`);
            }
        };
    }, [postId]);
};