// This file is generated with cursor.

import { io } from 'socket.io-client';
import { api } from './api';

let socket = null;
let socketAuthToken = null;

export function getSocket() {
  const token = api.getToken();
  if (!token) return null;

  // One client per tab; do not spawn another while the first is still handshaking.
  if (socket && socketAuthToken !== token) {
    socket.disconnect();
    socket = null;
    socketAuthToken = null;
  }

  if (!socket) {
    socketAuthToken = token;
    socket = io(api.API_BASE, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });
  }

  return socket;
}

export function disconnectSocket() {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  socketAuthToken = null;
}
