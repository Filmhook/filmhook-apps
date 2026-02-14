import React, { createContext, useContext, useState } from 'react';
import { CALL_STATUS } from '../call/CallState';

const CallContext = createContext(null);

export const CallProvider = ({ children }) => {
  const [callState, setCallState] = useState({
    status: CALL_STATUS.IDLE,
    type: null,       // audio | video
    channel: null,
    token: null,
    localUid: null,
    remoteUid: null,
    name: null,
    avatar: null,
    isCaller: false,
  });

  const resetCall = () => {
    setCallState({
      status: CALL_STATUS.IDLE,
      type: null,
      channel: null,
      token: null,
      localUid: null,
      remoteUid: null,
      name: null,
      avatar: null,
      isCaller: false,
    });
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
