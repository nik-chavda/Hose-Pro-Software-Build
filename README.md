# Hose Pro - Hydraulic Hose Design & Inventory Software

A desktop engineering & inventory software for hydraulic shops and OEMs.

## Features

- Create hydraulic hose drawings using templates or custom templates
- Store hose data locally 
- Reuse existing hoses instead of recreating drawings
- Import hoses via Excel
- Manage physical hose inventory (warehouse)
- Calculate hose pricing based on configuration
- Work offline, fast, and reliably
- Scale later into validation, lifecycle, and smart features

## Tech Stack

- **Desktop Framework**: Electron
- **Frontend**: React
- **Drawing Engine**: Canvas/SVG (2D)
- **Local Database**: SQLite
- **ORM**: Prisma
- **File Storage**: Local filesystem

## Installation

1. Clone the repository
2. Install dependencies:
   ```
   npm install
   ```
3. Run in development mode:
   ```
   npm run dev
   ```
4. Build for production:
   ```
   npm run dist:win
   ```

## Architecture

This application follows a local-first architecture designed to work fully offline with the capability to sync to the cloud in later phases.

## Documentation

Comprehensive documentation is available in the [`docs/`](./docs) directory:

- **[Architecture Analysis](./docs/architecture_analysis.md)** - Complete architectural review and recommendations
- **[Tech Stack](./docs/tech_stack.md)** - Detailed technology stack overview
- **[Documentation Index](./docs/README.md)** - Full documentation index

## License

MIT