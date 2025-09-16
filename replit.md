# Overview

This is a Smart Packing List Generator - a full-stack web application that generates personalized packing lists based on destination, trip type, and weather data. The application fetches real-time weather information from OpenMeteo API and creates intelligent recommendations for what to pack. Users can interact with their packing lists through a modern web interface, check off items, download PDFs, and get product recommendations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **Routing**: wouter for client-side routing (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state management
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design system variables
- **Forms**: React Hook Form with Zod validation for type-safe form handling

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful API with centralized route registration
- **Data Validation**: Zod schemas for request/response validation shared between client and server
- **Development**: tsx for TypeScript execution in development

## Database Architecture
- **ORM**: Drizzle ORM configured for PostgreSQL
- **Database**: PostgreSQL (configured but schema not fully implemented in current codebase)
- **Migrations**: Drizzle Kit for database migrations
- **Connection**: Neon Database serverless PostgreSQL connection

## Data Flow & Business Logic
- **Weather Integration**: OpenMeteo API for real-time weather data and geocoding
- **Packing Logic**: Smart algorithm that generates packing lists based on trip parameters and weather conditions
- **PDF Generation**: jsPDF for client-side PDF generation of packing lists
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)

## Component Structure
- **Shared Types**: Common TypeScript interfaces and Zod schemas in `/shared` directory
- **Client Components**: Modular React components with separation of concerns (forms, checklists, weather display)
- **Server Routes**: Clean API endpoint organization with proper error handling
- **Utility Functions**: Shared utilities for PDF generation, weather data processing, and UI helpers

## Key Features
- Real-time weather data integration
- Intelligent packing recommendations based on destination, trip type, and weather
- Interactive checklist with persistent state
- PDF export functionality
- Product recommendations with external links
- Responsive design with mobile support
- Toast notifications for user feedback

# External Dependencies

## APIs
- **OpenMeteo Weather API**: Real-time weather data and forecasting
- **OpenMeteo Geocoding API**: Location coordinate resolution for weather queries

## Database
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **PostgreSQL**: Primary database with Drizzle ORM integration

## Third-party Services
- **Font Services**: Google Fonts integration for typography
- **Image Hosting**: Unsplash for product recommendation images

## Development Tools
- **Replit Integration**: Vite plugins for Replit-specific development features
- **Build Tools**: esbuild for server bundling, Vite for client bundling
- **Type Checking**: TypeScript compiler with strict mode enabled

## UI Libraries
- **Radix UI**: Unstyled, accessible UI primitives
- **Embla Carousel**: Carousel/slider functionality
- **Lucide React**: Icon library
- **jsPDF**: Client-side PDF generation
- **date-fns**: Date manipulation utilities