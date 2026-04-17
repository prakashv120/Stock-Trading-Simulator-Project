import React, { createContext, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

const SocketContext = createContext();

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const [socket, setSocket] = useState(null);
  const { user, fetchUser } = useContext(AuthContext);

  useEffect(() => {
    const newSocket = io('http://localhost:5001', {
      transports: ['websocket']
    });
    setSocket(newSocket);

    newSocket.on('trade-executed', (data) => {
      // If the trade belongs to the current user, refresh their data
      if (user && data.userId === user._id) {
        fetchUser();
      }
    });

    return () => newSocket.close();
  }, [user?._id]); // Re-connect or update listeners when user changes

  return (
    <SocketContext.Provider value={socket}>
      {children}
    </SocketContext.Provider>
  );
};
