# MedChain - Medicine Supply Chain Management System

## Overview

MedChain is a comprehensive medicine supply chain management system designed to digitize and streamline the pharmaceutical distribution process in Namibia. The platform provides real-time tracking, inventory management, price transparency, and role-based access control for suppliers, distributors, pharmacies, hospitals, and government entities. The system aims to reduce costs, improve transparency, and enhance healthcare access by modernizing the traditional supply chain workflow.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for fast development and building
- **UI Component System**: Shadcn/ui components built on Radix UI primitives for accessibility and customization
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management and caching
- **Routing**: Wouter for lightweight client-side routing
- **Forms**: React Hook Form with Zod validation for type-safe form handling

### Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Database ORM**: Drizzle ORM with PostgreSQL for type-safe database operations
- **Database Provider**: Neon Database (serverless PostgreSQL) for scalable cloud hosting
- **Authentication**: Replit Auth with OpenID Connect for secure user authentication
- **Session Management**: Express sessions with PostgreSQL storage using connect-pg-simple

### Data Storage Design
- **Primary Database**: PostgreSQL with comprehensive schema including:
  - User management with role-based access (supplier, distributor, pharmacy, hospital, government)
  - Medicine catalog with detailed specifications and regulatory information
  - Batch tracking with expiry dates and supplier information
  - Inventory management with real-time stock levels per organization
  - Transaction logging for complete audit trail
  - Shipment tracking with status updates and item details
  - Stock alerts system for automated notifications

### Authentication & Authorization
- **Authentication Method**: Replit Auth integration using OpenID Connect protocol
- **Session Storage**: PostgreSQL-backed sessions with configurable TTL
- **Role-Based Access**: Five distinct user roles with appropriate permissions
- **Security Features**: HTTPS enforcement, secure cookie settings, and CSRF protection

### API Architecture
- **Design Pattern**: RESTful API endpoints with consistent resource-based URLs
- **Data Validation**: Zod schemas for runtime type checking and validation
- **Error Handling**: Centralized error handling with appropriate HTTP status codes
- **Request Logging**: Comprehensive logging of API requests with performance metrics

## External Dependencies

### Database Services
- **Neon Database**: Serverless PostgreSQL hosting with automatic scaling
- **Connection Pooling**: @neondatabase/serverless for efficient connection management

### Authentication Services
- **Replit Auth**: Integrated authentication service for user management
- **OpenID Connect**: Industry-standard authentication protocol implementation

### Development Tools
- **Vite**: Fast build tool with hot module replacement for development
- **TypeScript**: Static type checking across the entire application stack
- **ESBuild**: Fast JavaScript bundler for production builds

### UI Component Libraries
- **Radix UI**: Unstyled, accessible UI primitives for complex components
- **Lucide React**: Comprehensive icon library with consistent design
- **TailwindCSS**: Utility-first CSS framework with custom design system

### Additional Integrations
- **React Query**: Advanced data fetching and caching with background updates
- **Date-fns**: Modern date utility library for timestamp formatting
- **Zod**: Runtime type validation for API contracts and form validation