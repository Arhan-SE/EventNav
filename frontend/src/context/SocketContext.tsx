'use client';

import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';

export interface FriendLocation {
  friendId: string;
  name: string;
  avatar: string;
  lat: number;
  lng: number;
  timestamp: string;
  expiresAt: string;
}

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  friendLocations: FriendLocation[];
  activeLocationShares: string[]; // friendIds we are currently receiving locations from
  updateMyLocation: (lat: number, lng: number) => void;
  sendLocation: (lat: number, lng: number) => void;
  myLocation: { lat: number; lng: number } | null;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isAuthenticated, user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [friendLocations, setFriendLocations] = useState<FriendLocation[]>([]);
  const [myLocation, setMyLocation] = useState<{ lat: number; lng: number } | null>(null);
  const geoWatchRef = useRef<number | null>(null);

  const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

  useEffect(() => {
    if (!isAuthenticated || !token) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
      }
      setIsConnected(false);
      setFriendLocations([]);
      return;
    }

    const socketInstance = io(WS_URL, {
      query: { token },
      auth: { token },
      transports: ['websocket'],
    });

    socketInstance.on('connect', () => {
      setIsConnected(true);
      console.log('Realtime WS connected:', socketInstance.id);
      
      // Auto subscribe to crowd alerts
      socketInstance.emit('subscribe_crowd_alerts');
    });

    socketInstance.on('disconnect', () => {
      setIsConnected(false);
      console.log('Realtime WS disconnected');
    });

    // Listen to friend location updates from server
    socketInstance.on('friend_location_update', (data: { friendId: string; lat: number; lng: number; timestamp: string }) => {
      setFriendLocations((prev) => {
        const index = prev.findIndex((f) => f.friendId === data.friendId);
        if (index >= 0) {
          const updated = [...prev];
          updated[index] = { ...updated[index], lat: data.lat, lng: data.lng, timestamp: data.timestamp };
          return updated;
        }
        return prev;
      });
    });

    setSocket(socketInstance);

    // Start tracking user location
    if (typeof window !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setMyLocation({ lat: latitude, lng: longitude });
          socketInstance.emit('update_location', { lat: latitude, lng: longitude });
        },
        (err) => console.warn('Could not retrieve initial location', err),
        { enableHighAccuracy: true }
      );

      geoWatchRef.current = navigator.geolocation.watchPosition(
        (pos) => {
          const { latitude, longitude } = pos.coords;
          setMyLocation({ lat: latitude, lng: longitude });
          socketInstance.emit('update_location', { lat: latitude, lng: longitude });
        },
        (err) => console.warn('Location tracking error', err),
        { enableHighAccuracy: true }
      );
    }

    return () => {
      socketInstance.disconnect();
      if (geoWatchRef.current !== null) {
        navigator.geolocation.clearWatch(geoWatchRef.current);
      }
    };
  }, [isAuthenticated, token]);

  // Periodically fetch initial live friend positions on mount/login
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const fetchLiveFriends = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';
        const res = await fetch(`${API_URL}/friends/live`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setFriendLocations(data);
        }
      } catch (err) {
        console.error('Error fetching live friends', err);
      }
    };

    fetchLiveFriends();
    const interval = setInterval(fetchLiveFriends, 20000); // refresh every 20 seconds
    return () => clearInterval(interval);
  }, [isAuthenticated, token]);

  const sendLocation = (lat: number, lng: number) => {
    if (socket && isConnected) {
      socket.emit('update_location', { lat, lng });
    }
  };

  const updateMyLocation = (lat: number, lng: number) => {
    setMyLocation({ lat, lng });
    sendLocation(lat, lng);
  };

  const activeLocationShares = friendLocations.map((f) => f.friendId);

  return (
    <SocketContext.Provider
      value={{
        socket,
        isConnected,
        friendLocations,
        activeLocationShares,
        updateMyLocation,
        sendLocation,
        myLocation,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
