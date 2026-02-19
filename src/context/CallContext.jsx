import React, { createContext, useContext, useState } from 'react';
import { CALL_STATUS } from '../call/CallState';

const CallContext = createContext(null);

const initialCallState = {
  status: CALL_STATUS.IDLE,
  type: null,
  channel: null,
  token: null,
  localUid: null,
  remoteUid: null,

  remoteName: null,
  remoteAvatar: null,

  localName: null,
  localAvatar: null,

  isCaller: false,
};

export const CallProvider = ({ children }) => {
  const [callState, setCallState] = useState(initialCallState);

  const resetCall = () => {
    setCallState(initialCallState);
  };

  return (
    <CallContext.Provider
      value={{
        callState,
        setCallState,
        resetCall,
      }}
    >
      {children}
    </CallContext.Provider>
  );
};

export const useCall = () => {
  const context = useContext(CallContext);
  if (!context) {
    throw new Error('useCall must be used inside CallProvider');
  }
  return context;
};
