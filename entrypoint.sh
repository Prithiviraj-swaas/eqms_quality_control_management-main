#!/bin/sh

# install command to pull necessary node packages
npm install

# prisma generate command for client schema
npx prisma generate --schema=src/prisma/client-schema.prisma 

# prisma generate command for governance schema
npx prisma generate --schema=src/prisma/governance-schema.prisma

# command to start the api application
node server.js
