const { postJson } = require('./http');

const PTERODACTYL_API_URL = process.env.PTERODACTYL_API_URL;
const PTERODACTYL_API_KEY = process.env.PTERODACTYL_API_KEY;

async function createUser(userData) {
  const response = await postJson(`${PTERODACTYL_API_URL}/api/application/users`, userData, {
    headers: {
      'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  });
  return response.attributes;
}

async function createServer(serverData) {
  const response = await postJson(`${PTERODACTYL_API_URL}/api/application/servers`, serverData, {
    headers: {
      'Authorization': `Bearer ${PTERODACTYL_API_KEY}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    }
  });
  return response.attributes;
}

module.exports = { createUser, createServer };
