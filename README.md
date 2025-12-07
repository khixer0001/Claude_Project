# Ecommerce Microservices Platform

A full-stack ecommerce platform built with React and Node.js using a microservices architecture. Features include product management, shopping cart, user profiles, and real-time chat support.

## Architecture

This project uses a microservices architecture with the following services:

- **Auth Service** (Port 3001) - User authentication and JWT token management
- **Items Service** (Port 3002) - Product catalog and inventory management
- **Cart Service** (Port 3003) - Shopping cart operations
- **Profile Service** (Port 3004) - User profiles, addresses, and order history
- **Chat Service** (Port 3005) - Real-time chat with WebSocket support
- **API Gateway** (Port 3000) - Routes requests to appropriate services
- **Frontend** (Port 5173) - React application with Vite

## Tech Stack

### Backend
- **Fastify** - Fast and low overhead web framework
- **PostgreSQL** - Primary database
- **Redis** - Caching and session storage
- **WebSocket** - Real-time chat functionality
- **JWT** - Authentication tokens
- **bcrypt** - Password hashing

### Frontend
- **React 18** - UI library
- **Vite** - Build tool and dev server
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **Context API** - State management

## Project Structure

```
.
├── services/
│   ├── auth/          # Authentication service
│   ├── items/         # Items/products service
│   ├── cart/          # Shopping cart service
│   ├── profile/       # User profile service
│   ├── chat/          # Chat service
│   └── gateway/       # API gateway
├── frontend/          # React frontend
├── docker-compose.yml # Docker composition
└── package.json       # Root package.json
```

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Docker (optional, for containerized deployment)

### Installation

#### Option 1: Local Development

1. **Clone the repository**
```bash
git clone <repository-url>
cd Claude_Project
```

2. **Set up environment variables**

For each service, copy `.env.example` to `.env`:
```bash
# Auth service
cp services/auth/.env.example services/auth/.env

# Items service
cp services/items/.env.example services/items/.env

# Cart service
cp services/cart/.env.example services/cart/.env

# Profile service
cp services/profile/.env.example services/profile/.env

# Chat service
cp services/chat/.env.example services/chat/.env

# Gateway
cp services/gateway/.env.example services/gateway/.env

# Frontend
cp frontend/.env.example frontend/.env
```

3. **Install dependencies**

Install dependencies for all services:
```bash
# Install root dependencies
npm install

# Install service dependencies
cd services/auth && npm install && cd ../..
cd services/items && npm install && cd ../..
cd services/cart && npm install && cd ../..
cd services/profile && npm install && cd ../..
cd services/chat && npm install && cd ../..
cd services/gateway && npm install && cd ../..
cd frontend && npm install && cd ..
```

4. **Set up databases**

Make sure PostgreSQL and Redis are running:
```bash
# PostgreSQL should be accessible at postgresql://localhost:5432
# Redis should be accessible at redis://localhost:6379
```

5. **Start the services**

You can start all services individually or use the provided npm scripts:

```bash
# Start individual services (in separate terminals)
cd services/auth && npm run dev
cd services/items && npm run dev
cd services/cart && npm run dev
cd services/profile && npm run dev
cd services/chat && npm run dev
cd services/gateway && npm run dev
cd frontend && npm run dev

# Or use concurrently to run all at once
npm run dev:all
```

#### Option 2: Docker Deployment

1. **Build and start all services**
```bash
docker-compose up -d
```

2. **View logs**
```bash
docker-compose logs -f
```

3. **Stop services**
```bash
docker-compose down
```

## API Documentation

### Auth Service (Port 3001)

#### POST `/api/auth/register`
Register a new user
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### POST `/api/auth/login`
Login user
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

#### GET `/api/auth/verify`
Verify JWT token (requires Authorization header)

#### GET `/api/auth/me`
Get current user details (requires Authorization header)

### Items Service (Port 3002)

#### GET `/api/items`
Get all items with pagination
Query params: `category`, `minPrice`, `maxPrice`, `page`, `limit`

#### GET `/api/items/:id`
Get item by ID

#### POST `/api/items`
Create new item
```json
{
  "name": "Product Name",
  "description": "Product description",
  "price": 29.99,
  "category": "Electronics",
  "image_url": "https://example.com/image.jpg",
  "stock": 100
}
```

#### PUT `/api/items/:id`
Update item

#### DELETE `/api/items/:id`
Delete item

#### GET `/api/items/search/:query`
Search items

### Cart Service (Port 3003)

#### GET `/api/cart/:userId`
Get user's cart

#### POST `/api/cart/:userId/items`
Add item to cart
```json
{
  "itemId": 1,
  "quantity": 2,
  "price": 29.99
}
```

#### PUT `/api/cart/:userId/items/:itemId`
Update cart item quantity
```json
{
  "quantity": 3
}
```

#### DELETE `/api/cart/:userId/items/:itemId`
Remove item from cart

#### DELETE `/api/cart/:userId`
Clear cart

### Profile Service (Port 3004)

#### GET `/api/profile/:userId`
Get user profile

#### POST `/api/profile/:userId`
Create/update profile
```json
{
  "first_name": "John",
  "last_name": "Doe",
  "email": "john@example.com",
  "phone": "+1234567890"
}
```

#### GET `/api/profile/:userId/addresses`
Get user addresses

#### POST `/api/profile/:userId/addresses`
Add new address

#### PUT `/api/profile/:userId/addresses/:addressId`
Update address

#### DELETE `/api/profile/:userId/addresses/:addressId`
Delete address

#### GET `/api/profile/:userId/orders`
Get user orders

### Chat Service (Port 3005)

#### GET `/api/chat/conversations/:userId`
Get user conversations

#### GET `/api/chat/conversations/:conversationId/messages`
Get conversation messages

#### POST `/api/chat/conversations`
Create new conversation

#### POST `/api/chat/messages`
Send message

#### PUT `/api/chat/conversations/:conversationId/read`
Mark messages as read

#### WebSocket `/ws?userId={userId}`
Connect to WebSocket for real-time chat

### API Gateway (Port 3000)

All the above endpoints are accessible through the gateway at `http://localhost:3000`

## Frontend Pages

- `/` - Home page
- `/login` - Login page
- `/register` - Registration page
- `/items` - Product listing
- `/items/:id` - Product detail page
- `/cart` - Shopping cart (protected)
- `/profile` - User profile (protected)
- `/chat` - Chat support (protected)

## Database Schema

### Users Table
```sql
id, email, password_hash, role, is_active, created_at, updated_at
```

### Items Table
```sql
id, name, description, price, category, image_url, stock, created_at, updated_at
```

### Carts Table
```sql
id, user_id, created_at, updated_at
```

### Cart Items Table
```sql
id, cart_id, item_id, quantity, price, created_at, updated_at
```

### Profiles Table
```sql
id, user_id, first_name, last_name, email, phone, avatar_url, created_at, updated_at
```

### Addresses Table
```sql
id, user_id, address_type, street_address, city, state, postal_code, country, is_default, created_at, updated_at
```

### Orders Table
```sql
id, user_id, total, status, shipping_address_id, created_at, updated_at
```

### Conversations Table
```sql
id, user_id, support_id, status, created_at, updated_at
```

### Messages Table
```sql
id, conversation_id, sender_id, sender_type, content, is_read, created_at
```

## Environment Variables

### Backend Services
```env
PORT=<service-port>
DATABASE_URL=postgresql://ecommerce:ecommerce123@localhost:5432/ecommerce
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key-change-in-production
```

### Frontend
```env
VITE_API_URL=http://localhost:3000
```

## Development

### Running Tests
```bash
# Add your test commands here
npm test
```

### Code Style
This project uses ESLint and Prettier for code formatting.

### Adding New Services
1. Create a new directory in `services/`
2. Initialize with `npm init`
3. Add Fastify and required dependencies
4. Create service structure following existing patterns
5. Update `docker-compose.yml`
6. Update API gateway routes

## Production Deployment

### Security Considerations
- Change all default passwords and secrets
- Use environment variables for sensitive data
- Enable HTTPS/SSL
- Implement rate limiting
- Set up proper CORS policies
- Use production-grade PostgreSQL and Redis instances
- Implement proper logging and monitoring

### Scaling
Each microservice can be scaled independently based on load:
```bash
docker-compose up -d --scale items-service=3
```

## Troubleshooting

### Database Connection Issues
- Ensure PostgreSQL is running
- Check DATABASE_URL in .env files
- Verify database credentials

### Port Conflicts
- Check if ports 3000-3005 and 5173 are available
- Modify port numbers in .env files if needed

### WebSocket Connection Issues
- Ensure the WebSocket URL is correct
- Check CORS configuration
- Verify the chat service is running

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For issues and questions, please open an issue on GitHub.
