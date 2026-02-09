# REAL-TIME CHAT APPLICATION

Application full-stack conforme à l’énoncé :

- Node.js + Express
- MongoDB (Docker)
- Socket.io
- React + Tailwind + DaisyUI
- JWT custom authentication
- Architecture REST + WebSocket
- Gestion complète des rôles

------------------------------------------------------------

ARCHITECTURE

Business logic :
- Middleware (auth, roles)
- Logique serveur dans routes + couche Mongoose
- Séparation claire :
  - Models
  - Middlewares
  - Routes

Database access :
- Mongoose ODM
- Aucune logique DB directe dans le front

Testabilité :
- Middleware indépendant
- Permissions vérifiables sans interface

------------------------------------------------------------

RÔLES (Hiérarchie)

OWNER (3)
ADMIN  (2)
MEMBER (1)

Règles :

- 1 seul OWNER par serveur
- Le créateur devient OWNER
- OWNER ne peut pas quitter son serveur
- ADMIN ne peut pas gérer les rôles
- MEMBER accès basique

------------------------------------------------------------

PERMISSIONS:
ancien OWNER → ADMIN
nouveau user → OWNER

MEMBER peut :
- écrire message
- voir membres
- voir présence
- supprimer son message

ADMIN peut :
- créer channel
- supprimer channel
- modifier channel
- créer invitation
- supprimer message d’un member

OWNER peut :
- tout ce que ADMIN peut faire
- modifier les rôles
- transférer l’ownership
- supprimer serveur

------------------------------------------------------------

ENDPOINTS IMPLÉMENTÉS

AUTH
POST   /api/auth/signup
POST   /api/auth/login
POST   /api/auth/logout

SERVERS
POST   /api/servers
GET    /api/servers
GET    /api/server/:id
PUT    /api/servers/:id
DELETE /api/servers/:id
POST   /api/servers/:id/join
DELETE /api/servers/:id/leave
GET    /api/servers/:id/members
PUT    /api/servers/:id/members/:userId
POST   /api/servers/:id/invites
POST   /api/servers/:id/transfer-ownership

CHANNELS
POST   /api/servers/:serverId/channels
GET    /api/servers/:serverId/channels
GET    /api/channels/:id
PUT    /api/channels/:id
DELETE /api/channels/:id

MESSAGES
POST   /api/channels/:id/messages
GET    /api/channels/:id/messages
DELETE /api/messages/:id

------------------------------------------------------------

SOCKET SPECIFICATION

Event : server:join
Payload : { serverId }
Ack : { ok: true, role }

Event : server:leave
Payload : { serverId }

Event : presence:update
Payload : { serverId, onlineUserIds }

Event : message:new
Payload : { channelId, message }

Event : typing:start
Payload : { channelId, userId }

Event : typing:stop
Payload : { channelId, userId }

------------------------------------------------------------

DOCKER

docker compose up --build
docker compose down

Mongo access :
docker exec -it messenger_mongo mongosh -u root -p rootpassword --authenticationDatabase admin
use test

------------------------------------------------------------

SÉCURITÉ

- JWT en cookie httpOnly
- Middleware protectRoute
- Middleware requireServerRole
- Hiérarchie stricte
- Arcjet rate limiting
- bcrypt password hashing
- Cloudinary upload sécurisé

------------------------------------------------------------

DIAGRAMME RELATIONNEL 

User ──────< Membership >────── Server ──────< Channel ──────< ChannelMessage
                               |
                               └──── Invite



------------------------------------------------------------

CONFORMITÉ ÉNONCÉ

✔ multi-serveurs
✔ multi-canaux
✔ rôles stricts
✔ permissions appliquées
✔ persistance MongoDB
✔ REST + WebSocket
✔ UI respectée
✔ messages persistants
✔ owner unique
✔ owner ne peut pas leave