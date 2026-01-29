# Tableau Dashboard Embedding App

This is a Next.js application that embeds Tableau dashboards based on URL parameters.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Running the Application](#running-the-application)
  - [Development Mode](#development-mode)
  - [Production Mode](#production-mode)
- [Development vs Production](#development-vs-production)
  - [Development Mode Features](#development-mode-features)
  - [Production Mode Features](#production-mode-features)
- [Docker Configuration](#docker-configuration)
  - [Development Docker Setup](#development-docker-setup)
  - [Production Docker Setup](#production-docker-setup)
  - [Docker Compose Development](#docker-compose-development)
  - [Docker Compose Production](#docker-compose-production)
- [Project Structure](#project-structure)
- [Environment Variables](#environment-variables)
- [Component Usage](#component-usage)
  - [Example URL Parameter Usage](#example-url-parameter-usage)
  - [TableauEmbed Component Implementation](#tableauembed-component-implementation)
- [Component Styling](#component-styling)
- [Available Scripts](#available-scripts)
- [Useful Docker Commands](#useful-docker-commands)
- [Troubleshooting](#troubleshooting)
  - [Common Issues](#common-issues)
- [Error Handling](#error-handling)
- [Performance Optimization](#performance-optimization)
- [Security Considerations](#security-considerations)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgments](#XXXXXXXXXXXXXXX)

## Features
[Rest of the content continues as before...]


## Features

- Loads different Tableau dashboards based on the `embedId` URL parameter
- Modern loading states with animations
- Error handling with retry capability
- Responsive design
- Development and production Docker environments
- Hot-reloading in development mode
- Production-optimized builds
- Environment-specific configurations

## Prerequisites

Before you begin, ensure you have the following installed:
- Docker
- Docker Compose
- Node.js 18.x or later (for local development)
- npm 9.x or later (for local development)

## Getting Started

Clone the repository:

```bash
git clone <repository-url>
cd tableau-embeds
```

## Running the Application

### Development Mode

Development mode includes hot-reloading and debugging capabilities:

```bash
# Start development environment
npm run docker:dev

# Rebuild development environment
npm run docker:dev:build

# Stop development environment
docker compose -f docker-compose.dev.yml down
```

### Production Mode

Production mode runs an optimized build:

```bash
# Start production environment
npm run docker:prod

# Rebuild production environment
npm run docker:prod:build

# Stop production environment
docker compose down
```

## Development vs Production

### Development Mode Features
- Hot-reloading enabled
- Source maps for debugging
- Development error messages
- Mounts local files for real-time updates
- Includes all dependencies
- Development-specific environment variables

### Production Mode Features
- Optimized builds
- Minimal dependencies
- Enhanced performance
- Security optimizations
- Production-specific environment variables
- Multi-stage Docker builds

## Docker Configuration

### Development Docker Setup

```dockerfile
# Dockerfile.dev
FROM node:18-alpine

WORKDIR /app

# Install dependencies
COPY package*.json ./
RUN npm install

# Copy the rest of the application
COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
```

### Production Docker Setup

```dockerfile
# Dockerfile.prod
FROM node:18-alpine AS builder

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

FROM node:18-alpine AS runner

WORKDIR /app

COPY --from=builder /app/package*.json ./
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.js ./

RUN npm ci --only=production

EXPOSE 3000

CMD ["npm", "start"]
```

### Docker Compose Development

```yaml
# docker-compose.dev.yml
version: '3.8'
services:
  web:
    build: 
      context: .
      dockerfile: Dockerfile.dev
    ports:
      - "3000:3000"
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
    command: npm run dev
```

### Docker Compose Production

```yaml
# docker-compose.yml
version: '3.8'
services:
  web:
    build: 
      context: .
      dockerfile: Dockerfile.prod
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    restart: unless-stopped
```

## Project Structure

```
tableau-embeds/
├── components/
│   └── TableauEmbed.jsx      # Main Tableau embedding component
├── pages/
│   └── index.js              # Main application page
├── public/                   # Static assets
├── styles/                   # Global styles
├── Dockerfile.dev           # Development Docker configuration
├── Dockerfile.prod          # Production Docker configuration
├── docker-compose.yml       # Production Docker Compose
├── docker-compose.dev.yml   # Development Docker Compose
├── package.json            # Project dependencies and scripts
├── next.config.js         # Next.js configuration
└── README.md              # Project documentation
```

## Environment Variables

### Development
Create a `.env.development` file:

```env
NODE_ENV=development
NEXT_PUBLIC_API_URL=http://localhost:3000
```

### Production
Create a `.env.production` file:

```env
NODE_ENV=production
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

## Component Usage

The TableauEmbed component can be used as follows:

```jsx
// pages/index.js
import TableauEmbed from '../components/TableauEmbed';

export default function Home() {
  return (
    <TableauEmbed 
      onDashboardDataChange={(name) => {
        console.log('Dashboard name:', name);
      }}
    />
  );
}
```

### Example URL Parameter Usage:
```
http://localhost:3000/?embedId=sales-dashboard
```

### TableauEmbed Component Implementation:

```jsx
// components/TableauEmbed.jsx
'use client';

import { useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';

const TableauEmbed = ({ onDashboardDataChange }) => {
  const vizRef = useRef(null);
  const searchParams = useSearchParams();
  const embedId = searchParams.get('embedId');

  useEffect(() => {
    if (!embedId) {
      console.error('No embedId provided in URL parameters');
      return;
    }

    const initializeViz = async () => {
      try {
        // Loading state implementation
        if (vizRef.current) {
          vizRef.current.innerHTML = `
            <div class="loading-container">
              <div class="loading-content">
                <div class="loading-spinner-wrapper">
                  <svg class="loading-spinner" viewBox="0 0 50 50">
                    <circle
                      cx="25"
                      cy="25"
                      r="20"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="4"
                    />
                  </svg>
                </div>
                <div class="loading-text-wrapper">
                  <div class="loading-text">Loading visualization</div>
                  <div class="loading-dots">
                    <span>.</span><span>.</span><span>.</span>
                  </div>
                </div>
              </div>
            </div>
          `;
        }

        // Fetch dashboard data
        const response = await fetch(
          `https://jsapi.mtcanalytics.org:11000/embed/tableau/${embedId}`,
          {
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache'
            }
          }
        );

        if (!response.ok) {
          throw new Error('Failed to fetch Tableau URL and token');
        }

        const data = await response.json();
        const { url, token, name } = data;

        if (onDashboardDataChange) {
          onDashboardDataChange(name);
        }

        // Initialize Tableau
        await loadTableauScript();
        
        if (vizRef.current) {
          vizRef.current.innerHTML = '';
        }

        const vizElement = document.createElement('tableau-viz');
        vizElement.setAttribute('src', url);
        vizElement.setAttribute('token', token);
        vizElement.setAttribute('toolbar', 'bottom');
        vizElement.setAttribute('hide-tabs', false);

        if (vizRef.current) {
          vizRef.current.appendChild(vizElement);
        }

      } catch (error) {
        console.error('Error initializing Tableau viz:', error);
        if (vizRef.current) {
          vizRef.current.innerHTML = `
            <div class="error-container">
              <div class="error-content">
                <div class="error-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div class="error-title">Unable to Load Dashboard</div>
                <div class="error-message">
                  We encountered an issue while loading your visualization.
                  <div class="error-details">${error.message}</div>
                </div>
                <button class="retry-button" onclick="window.location.reload()">
                  <svg class="retry-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Try Again
                </button>
              </div>
            </div>
          `;
        }
      }
    };

    initializeViz();

    return () => {
      if (vizRef.current) {
        vizRef.current.innerHTML = '';
      }
    };
  }, [embedId, onDashboardDataChange]);

  return (
    <div ref={vizRef} className="tableau-container" />
  );
};

export default TableauEmbed;
```

## Component Styling

Add the following styles to your component:

```jsx
<style jsx global>{`
  .tableau-container {
    width: 100%;
    height: 100%;
    min-height: 600px;
    position: relative;
    background: #f9fafb;
    border-radius: 12px;
    overflow: hidden;
  }

  .loading-container {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #f9fafb;
  }

  .loading-content {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 1.5rem;
    padding: 2rem;
    max-width: 400px;
    text-align: center;
  }

  .loading-spinner-wrapper {
    width: 60px;
    height: 60px;
    color: #3b82f6;
  }

  .loading-spinner {
    animation: rotate 2s linear infinite;
    width: 100%;
    height: 100%;
  }

  .loading-spinner circle {
    stroke-linecap: round;
    animation: dash 1.5s ease-in-out infinite;
  }

  .loading-text-wrapper {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .loading-text {
    color: #1f2937;
    font-size: 1.25rem;
    font-weight: 600;
  }

  .loading-dots span {
    animation: dots 1.5s infinite;
    font-size: 1.25rem;
    color: #3b82f6;
  }

  .loading-dots span:nth-child(2) {
    animation-delay: 0.5s;
  }

  .loading-dots span:nth-child(3) {
    animation-delay: 1s;
  }

  @keyframes rotate {
    100% {
      transform: rotate(360deg);
    }
  }

  @keyframes dash {
    0% {
      stroke-dasharray: 1, 150;
      stroke-dashoffset: 0;
    }
    50% {
      stroke-dasharray: 90, 150;
      stroke-dashoffset: -35;
    }
    100% {
      stroke-dasharray: 90, 150;
      stroke-dashoffset: -124;
    }
  }

  @keyframes dots {
    0%, 20% {
      opacity: 0;
    }
    40% {
      opacity: 1;
    }
    100% {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .loading-spinner,
    .loading-dots span {
      animation: none;
    }
  }
`}</style>
```

## Available Scripts

Add these scripts to your `package.json`:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "docker:dev": "docker compose -f docker-compose.dev.yml up",
    "docker:dev:build": "docker compose -f docker-compose.dev.yml up --build",
    "docker:prod": "docker compose up",
    "docker:prod:build": "docker compose up --build"
  }
}
```

## Useful Docker Commands

```bash
# View logs
docker compose logs -f

# Shell into container
docker compose exec web sh

# Check container status
docker compose ps

# Remove all containers and volumes
docker compose down -v
```

## Troubleshooting

### Common Issues

1. Port already in use:
```bash
# Find process using port 3000
lsof -i :3000
# Kill the process
kill -9 <PID>
```

2. Container not starting:
```bash
# Check container logs
docker compose logs -f web
```

3. Node modules issues:
```bash
# Remove node_modules and rebuild
rm -rf node_modules
docker compose -f docker-compose.dev.yml up --build
```

## Error Handling

The application includes comprehensive error handling:

- Network errors
- Invalid embed IDs
- Loading failures
- Tableau API errors

Each error state includes:
- User-friendly error messages
- Retry capabilities
- Detailed error logging (in development)

## Performance Optimization

The application includes several performance optimizations:

1. Multi-stage Docker builds
2. Production build optimization
3. Minimal dependencies in production
4. Optimized loading states
5. Efficient error handling

## Security Considerations

- Environment variables for sensitive data
- Production-optimized Docker configuration
- Minimal attack surface in production builds
- Secure dependency management

## Contributing

We welcome contributions to improve the Tableau Dashboard Embedding App. Here's how you can contribute:

1. Fork the Repository
```bash
# Clone your fork
git clone https://github.com/your-username/tableau-embeds.git

# Create your feature branch
git checkout -b feature/AmazingFeature
```

2. Make Changes
- Write clean, maintainable code
- Follow existing code style and conventions
- Add comments where necessary
- Update documentation as needed

3. Test Your Changes
```bash
# Run development environment
npm run docker:dev

# Test your changes thoroughly
```

4. Commit Changes
```bash
# Add your changes
git add .

# Commit with a descriptive message
git commit -m 'Add some AmazingFeature'

# Push to your branch
git push origin feature/AmazingFeature
```

5. Submit a Pull Request
- Create a Pull Request from your feature branch to our main branch
- Provide a clear description of the changes
- Reference any related issues

### Contribution Guidelines

- Write meaningful commit messages
- One feature/bug fix per pull request
- Update documentation for any changed functionality
- Add tests for new features
- Ensure all tests pass before submitting

## License

```text
MIT License

Copyright (c) [year] [fullname]

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Acknowledgments

### Technologies
- [Next.js](https://nextjs.org/) - The React Framework for Production
- [Docker](https://www.docker.com/) - Container Platform
- [Tableau](https://www.tableau.com/) - Data Visualization Platform

### Special Thanks
- Next.js team for the excellent framework
- Tableau team for the embedding API
- Docker team for containerization support
- All contributors who have helped improve this project

### Additional Resources
- [Next.js Documentation](https://nextjs.org/docs)
- [Tableau Embedding API Documentation](https://help.tableau.com/current/api/embedding_api/en-us/index.html)
- [Docker Documentation](https://docs.docker.com/)

## Support

If you encounter any issues or need support:

1. Check the [Troubleshooting](#troubleshooting) section
2. Search existing [Issues](https://github.com/your-repo/issues)
3. Create a new Issue with:
   - Clear description of the problem
   - Steps to reproduce
   - Expected vs actual behavior
   - Environment details

## Roadmap

Future improvements planned for this project:

- [ ] Add authentication support
- [ ] Implement caching layer
- [ ] Add more customization options
- [ ] Improve error handling
- [ ] Add automated testing
- [ ] Implement monitoring and analytics

## Version History

- 1.0.0
  - Initial Release
  - Basic embedding functionality
  - Docker support
  - Development and production environments

- 1.1.0
  - Added error handling
  - Improved loading states
  - Enhanced documentation

## Contact

Project Link: [https://github.com/your-username/tableau-embeds](https://github.com/your-username/tableau-embeds)

---

Remember to ⭐️ this repository if you found it helpful!


