import { Client } from '@stomp/stompjs';
import { useEffect, useRef } from 'react';
import SockJS from 'sockjs-client';

// ── Singleton state ────────────────────────────────────────────────────────
let globalClient = null;
let isConnected = false;                // ← track actual STOMP handshake, not just .active
const subscribers = new Map();          // postId (string) → Set of callbacks
const stompSubscriptions = new Map();   // postId (string) → STOMP subscription handle
// ──────────────────────────────────────────────────────────────────────────

const subscribeToPost = (client, postId) => {
    const key = String(postId);

    // Already have a live STOMP subscription for this postId — skip
    if (stompSubscriptions.has(key)) {
        console.log(`↩️ [Socket] Already subscribed to /topic/post/${key}`);
        return;
    }

    console.log(`📡 [Socket] Subscribing to /topic/post/${key}`);

    const sub = client.subscribe(`/topic/post/${key}`, (msg) => {
        console.log(`📨 [Socket] Raw message for post ${key}:`, msg.body);
        try {
            const data = JSON.parse(msg.body);
            // ✅ NEW — match actual server shape
            if (data.event === 'POST_REACTION_UPDATE') {
                console.log(`🎯 [Socket] POST_REACTION_UPDATE for post ${key}:`, data.data);
                subscribers.get(key)?.forEach(cb => cb(data.data)); // ← data.data not data.payload
            } else {
                console.log(`⚠️ [Socket] Unknown event: ${data.event}`);
            }
        } catch (e) {
            console.warn('❌ [Socket] Parse error:', e, '| raw:', msg.body);
        }
    });

    stompSubscriptions.set(key, sub);
};

const getOrCreateClient = () => {
    if (globalClient) return globalClient;  // return existing client regardless of state

    console.log('🌐 [Socket] Creating global STOMP client');

    const client = new Client({
        webSocketFactory: () => new SockJS('https://filmhookapps.com/ws'),
        reconnectDelay: 5000,

        onConnect: () => {
            console.log('✅ [Socket] Global client STOMP handshake complete');
            isConnected = true;  // ← only true after actual handshake

            // Subscribe to every postId that registered before connection was ready
            subscribers.forEach((_, postId) => {
                subscribeToPost(client, postId);
            });
        },

        onDisconnect: () => {
            console.log('🔌 [Socket] Global client disconnected');
            isConnected = false;
            stompSubscriptions.clear(); // handles are dead after disconnect
        },

        onWebSocketError: (e) => console.warn('❌ [Socket] WebSocket error:', e),
        onStompError: (frame) => console.warn('❌ [Socket] STOMP error:', frame),
    });

    client.activate();
    globalClient = client;
    return client;
};

// ── Hook ───────────────────────────────────────────────────────────────────
export const usePostSocket = (postId, onReactionUpdate) => {
    const callbackRef = useRef(onReactionUpdate);
    callbackRef.current = onReactionUpdate; // always latest, no stale closure

    useEffect(() => {
        if (!postId) return;

        const key = String(postId); // normalize to string for consistent Map keys
        console.log(`🔍 [Socket] Registering for postId: ${key}`);

        // 1. Register callback
        if (!subscribers.has(key)) {
            subscribers.set(key, new Set());
        }
        const cb = (payload) => callbackRef.current(payload);
        subscribers.get(key).add(cb);

        // 2. Ensure global client exists (creates + activates if needed)
        const client = getOrCreateClient();

        // 3. Only subscribe directly if STOMP handshake is already done
        //    Otherwise onConnect will pick it up from the subscribers Map
        if (isConnected) {
            subscribeToPost(client, key);
        } else {
            console.log(`⏳ [Socket] postId ${key} queued — will subscribe after onConnect`);
        }

        return () => {
            console.log(`🧹 [Socket] Unregistering for postId: ${key}`);
            subscribers.get(key)?.delete(cb);

            if (subscribers.get(key)?.size === 0) {
                // No more listeners for this post — unsubscribe from STOMP too
                stompSubscriptions.get(key)?.unsubscribe();
                stompSubscriptions.delete(key);
                subscribers.delete(key);
                console.log(`🗑️ [Socket] Fully removed subscription for postId: ${key}`);
            }
        };
    }, [postId]);
};