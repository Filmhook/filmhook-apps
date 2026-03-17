import { createContext, useCallback, useContext, useState } from 'react';

const OnlineStatusContext = createContext({});

export const OnlineStatusProvider = ({ children }) => {
    const [onlineMap, setOnlineMap] = useState({}); // { [userId]: true/false }

    const updateOnlineStatus = useCallback((userId, onlineStatus) => {
        setOnlineMap(prev => ({ ...prev, [String(userId)]: onlineStatus }));
    }, []);

    const getOnlineStatus = useCallback((userId) => {
        return onlineMap[String(userId)] ?? false;
    }, [onlineMap]);

    return (
        <OnlineStatusContext.Provider value={{ onlineMap, updateOnlineStatus, getOnlineStatus }}>
            {children}
        </OnlineStatusContext.Provider>
    );
};

export const useOnlineStatus = () => useContext(OnlineStatusContext);
