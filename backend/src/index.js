'use strict';

// The code in this file is reorganized by cursor.

const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { create_app } = require('./app');
const { attach_sockets } = require('./socket');

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const corsOptions = {
    origin: FRONTEND_URL,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true
};

const api = create_app();
const app = express();
app.use(cors(corsOptions));
app.options('*', cors(corsOptions));
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));
app.use(api);

const server = http.createServer(app);
attach_sockets(server);

module.exports = { app, server };
