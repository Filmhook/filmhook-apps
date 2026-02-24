export const CALL_STATUS = {
  IDLE: 'IDLE',
  OUTGOING: 'OUTGOING',
  INCOMING: 'INCOMING',
  RINGING: 'RINGING',
  CONNECTED: 'CONNECTED',
  ENDED: 'ENDED',
  ACCEPTED: 'ACCEPTED',  // ✅ Must exist
  isGroup: false,       // ✅ Add this
  participants: [],     // ✅ List of participant IDs for group call
};
