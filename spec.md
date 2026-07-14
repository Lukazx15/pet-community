# Pet Community Project Specification

## Overview
Pet Community is a full-stack web application designed to connect pet owners and enthusiasts. It allows users to browse, register, and manage profiles for their pets. 

## Architecture
The project follows a decoupled client-server architecture within a single repository:
- **Frontend**: A single-page application (SPA) located at the root of the project, built with React and Vite.
- **Backend**: A RESTful API built with NestJS, located in the `backend/` directory.

## Features
- **User Authentication**: Secure user registration, login, and password reset functionalities.
- **Role-Based Access Control**: Differentiates between regular users and administrators.
- **Pet Management**: Authenticated users can create, read, update, and delete (CRUD) pet profiles (including name, type, owner, contact info, and image).
- **Pet Discovery**: View a list of pets with support for searching by name, filtering by pet type, and pagination.
- **Responsive UI**: A modern, mobile-friendly interface with interactive elements and modals for data entry and authentication.

## Data Model (Prisma Schema)
### User
- `id`: UUID (Primary Key)
- `username`: String (Unique)
- `password`: String (Hashed)
- `displayName`: String
- `role`: Enum (`user`, `admin`)
- `createdAt`, `updatedAt`: Timestamps

### Pet
- `id`: UUID (Primary Key)
- `petName`: String
- `petType`: String
- `ownerName`: String
- `zone`: String
- `phone`: String
- `description`: String (Optional)
- `imageUrl`: String (Optional)
- `userId`: String (Foreign Key to User)
- `createdAt`, `updatedAt`: Timestamps
