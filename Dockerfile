# AI Study Assistant - Multi-stage Docker build
# Backend (Node.js/Express)

# Build stage
FROM node:18-alpine AS backend-builder
WORKDIR /app/backend
COPY backend/package*.json ./
RUN npm ci --only=production
COPY backend/src ./src

# Frontend build stage (React)
FROM node:18-alpine AS frontend-builder
WORKDIR /app/frontend/student
COPY frontend/student/package*.json ./
RUN npm ci
COPY frontend/student/ ./
RUN npm run build

# Admin build stage (Angular)
FROM node:18-alpine AS admin-builder
WORKDIR /app/frontend/admin
COPY frontend/admin/package*.json ./
RUN npm ci
COPY frontend/admin/ ./
RUN npm run build

# Production stage
FROM node:18-alpine
WORKDIR /app

# Install serve for static files
RUN npm install -g serve

# Copy backend
COPY --from=backend-builder /app/backend ./backend
COPY --from=frontend-builder /app/frontend/student/build ./frontend/student/build
COPY --from=admin-builder /app/frontend/admin/dist ./frontend/admin/dist

# Expose ports
EXPOSE 5000 3000 4200

# Start backend server
CMD ["node", "backend/src/server.js"]
