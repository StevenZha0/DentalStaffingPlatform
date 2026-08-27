#!/usr/bin/env node
'use strict';

const dotenv = require("dotenv");
dotenv.config();
const { server } = require("./index.js");
const port = process.env.PORT || 3000;

server.listen(port, () => {
    console.log(`Server running on port ${port}`);
});

server.on('error', (err) => {
    console.error(`cannot start server: ${err.message}`);
    process.exit(1);
});