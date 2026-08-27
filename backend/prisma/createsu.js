/*
 * Complete this script so that it is able to add a superuser to the database
 * Usage example: 
 *   node prisma/createsu.js clive123 clive.su@mail.utoronto.ca SuperUser123!
 */
'use strict';

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const [utorid, email, password] = process.argv.slice(2);

async function seedData() {
    const admin = {
        role: "admin",
        password: password,
        email: email,
        activated: true,
        admin: {create: {utorid: utorid}},
    };
    await prisma.account.create({ data: admin });
}

seedData().finally(() => prisma.$disconnect());
