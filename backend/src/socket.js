'use strict';

const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const SECRET_KEY = 'secret';

let _io = null;
function getIO() { return _io; }

function attach_sockets(server) {
  const io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || true,
      credentials: true,
    },
  });
  _io = io;

  io.on('connection', (socket) => {
    const token = socket.handshake.auth.token;
    if (!token) return socket.disconnect();

    try {
      const decoded = jwt.verify(token, SECRET_KEY);
      socket.userId = decoded.id;
      socket.join('account:' + socket.userId);
    } catch (err) {
      return socket.disconnect();
    }

    (async () => {
      try {
        const activeNeg = await prisma.negotiation.findFirst({
          where: {
            status: 'active',
            expiresAt: { gte: new Date() },
            OR: [
              { interest: { candidateId: socket.userId } },
              { interest: { businessId: socket.userId } },
            ],
          },
        });
        if (activeNeg) {
          socket.join('negotiation:' + activeNeg.id);
        }
      } catch {}
    })();

    socket.on('negotiation:message', async (data) => {
      if (!socket.userId) {
        return socket.emit('negotiation:error', { error: "Not authenticated", message: "Not authenticated" });
      }

      const { negotiation_id, text } = data || {};
      const nid = Number(negotiation_id);
      if (!Number.isFinite(nid) || typeof text !== 'string' || !text.trim()) {
        return socket.emit('negotiation:error', { error: "Bad request", message: "Invalid message payload" });
      }

      const negotiation = await prisma.negotiation.findUnique({
        where: { id: nid },
        include: { interest: true },
      });

      if (!negotiation || negotiation.status !== 'active' || negotiation.expiresAt <= new Date()) {
        return socket.emit('negotiation:error', { error: "Negotiation not found (or not active)", message: "Negotiation not found or not active" });
      }

      if (negotiation.interest.candidateId !== socket.userId && negotiation.interest.businessId !== socket.userId) {
        return socket.emit('negotiation:error', { error: "Not part of this negotiation", message: "Not part of this negotiation" });
      }

      const account = await prisma.account.findUnique({ where: { id: socket.userId } });
      if (!account || (account.role !== 'regular' && account.role !== 'business')) {
        return socket.emit('negotiation:error', { error: "Not authenticated", message: "Not authenticated" });
      }

      // Join immediately so this socket receives the broadcast (async join on connect can race).
      socket.join('negotiation:' + nid);

      io.to('negotiation:' + nid).emit('negotiation:message', {
        negotiation_id: nid,
        sender: { role: account.role, id: socket.userId },
        text: text.trim(),
        createdAt: new Date(),
      });
    });
  });

  return io;
}

module.exports = { attach_sockets, getIO };