# 🌊 Sea Guardian

> **AI-Powered Marine Conservation Platform**

Sea Guardian is an interactive web application that combines 3D mapping technology with AI-powered analysis to help monitor and protect marine ecosystems. Built with Next.js, Google Maps API, and Google Genkit AI.

## ✨ Features

### 🗺️ **Interactive 3D/2D Mapping**

- **3D Underwater View**: Immersive marine environment visualization
- **2D Satellite View**: Traditional map interface with terrain data
- **Real-time Toggle**: Seamless switching between map modes
- **Focus Area**: Okinawa marine waters and surrounding regions

### 🐋 **Species Monitoring System**

- **Marine Species**: Whales, Sea Turtles, Dolphins
- **Visual Markers**: Custom SVG icons with color-coded species
- **Interactive Tooltips**: Hover for detailed sighting information
- **Realistic Data**: Based on actual marine research locations

### 🛡️ **Protected Zone Management**

- **Conservation Areas**: Polygon overlays for protected regions
- **Protection Levels**: High/Medium conservation classifications
- **Interactive Details**: Click zones for detailed information
- **Visual Indicators**: Color-coded protection status

### 🤖 **AI-Powered Assistant**

- **Natural Language Queries**: "Where are most dolphin sightings?"
- **Coordinate Processing**: "Show me lat lon 26.185, 127.6"
- **Dynamic Polygon Creation**: AI generates circular areas from coordinates
- **Contextual Responses**: Uses real map data for intelligent answers

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Google Maps API key
- Google AI API key (for Genkit)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/your-username/sea-guardian.git
   cd sea-guardian
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment Setup**
   Create `.env.local` file:

   ```env
   NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_api_key
   NEXT_PUBLIC_MAP_ID=your_map_id
   GOOGLE_AI_API_KEY=your_google_ai_api_key
   ```

4. **Start development server**

   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:9002](http://localhost:9002)

## 🏗️ Tech Stack

### **Frontend**

- **Framework**: Next.js 15.3.3 with React 18
- **Styling**: Tailwind CSS + Radix UI components
- **Maps**: Google Maps JavaScript API (3D & 2D)
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod validation

### **AI & Backend**

- **AI Framework**: Google Genkit
- **AI Model**: Gemini AI
- **Server Actions**: Next.js API routes
- **Type Safety**: TypeScript throughout

### **Data & Visualization**

- **Spatial Data**: GeoJSON format
- **3D Rendering**: Google Maps 3D API
- **Interactive Elements**: Custom React components

## 📊 Data Structure

The application uses GeoJSON format for spatial data:

```typescript
// Species Sightings (Point Features)
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": { "species": "whales" },
      "geometry": {
        "type": "Point",
        "coordinates": [128.45, 26.05]
      }
    }
  ]
}

// Protected Zones (Polygon Features)
{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "properties": {
        "name": "Southern Reef Conservation Area",
        "protection_level": "High"
      },
      "geometry": {
        "type": "Polygon",
        "coordinates": [[[127.55, 26.15], [127.65, 26.15], ...]]
      }
    }
  ]
}
```

## 🤖 AI Features

### **Smart Coordinate Processing**

```typescript
// User Input: "Show me lat lon 26.185, 127.6"
// AI Output: Perfect circular polygon on map
const polygon = createCircularPolygon(
  { lat: 26.185, lng: 127.6 },
  5.5, // radius in km
  16 // smoothness points
);
```

### **AI Flows**

1. **Species Question Flow**: Answers marine biology queries
2. **Coordinate Polygon Flow**: Creates map areas from coordinates
3. **Context-Aware Responses**: Uses real map data

### **Supported Query Types**

- **Species Questions**: "Where are most dolphin sightings?"
- **Coordinate Queries**: "Show me lat lon 26.185, 127.6"
- **Conservation Info**: "Why is this area protected?"
- **Data Analysis**: "What species are in this region?"

## 🎨 Design System

### **Color Palette**

- **Primary**: Deep blue (#3B5998) - Ocean depths
- **Background**: Light gray-blue (#E0E5F0) - Subtle backdrop
- **Accent**: Muted orange (#D98E3E) - Protected zones
- **Typography**: Inter font family

### **UI Components**

- **Sidebar Navigation**: Control panel + AI assistant
- **Toggle Controls**: Species, zones, routes
- **Responsive Design**: Mobile-friendly layout
- **Smooth Animations**: CSS transitions

## 📁 Project Structure

```
sea-guardian/
├── src/
│   ├── ai/                    # AI flows and Genkit configuration
│   │   ├── flows/            # AI processing flows
│   │   └── genkit.ts         # Genkit setup
│   ├── app/                  # Next.js app directory
│   ├── components/          # React components
│   │   ├── layout/          # Header, app shell
│   │   ├── map/             # Map components (2D/3D)
│   │   ├── sidebar/         # Control panel, AI assistant
│   │   └── ui/              # Reusable UI components
│   ├── hooks/               # Custom React hooks
│   └── lib/                 # Utilities and data
│       ├── actions.ts       # Server actions
│       ├── map-data.ts      # GeoJSON data
│       ├── polygon-utils.ts # Coordinate utilities
│       └── types.ts         # TypeScript types
├── docs/                    # Documentation
└── public/                  # Static assets
```

## 🔧 Available Scripts

```bash
# Development
npm run dev              # Start development server
npm run build           # Build for production
npm run start           # Start production server

# AI Development
npm run genkit:dev      # Start Genkit development server
npm run genkit:watch    # Watch mode for AI flows

# Code Quality
npm run lint            # Run ESLint
npm run typecheck       # TypeScript type checking
```

## 🌍 Demo Scenarios

### **Scenario 1: Species Research**

1. Ask AI: "Where are most dolphin sightings?"
2. AI analyzes map data and provides detailed response
3. View highlighted areas on the map

### **Scenario 2: Area Investigation**

1. Input coordinates: "Show me lat lon 26.185, 127.6"
2. AI creates perfect circular polygon
3. Visual area appears on map with details

### **Scenario 3: Conservation Planning**

1. Toggle protected zones overlay
2. View conservation levels and boundaries
3. AI explains protection rationale

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Maps API** for 3D mapping capabilities
- **Google Genkit** for AI integration
- **Radix UI** for accessible component primitives
- **Marine conservation organizations** for data inspiration

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/louisyoong/sea-guardian/issues)
- **Discussions**: [GitHub Discussions](https://github.com/louisyoong/sea-guardian/discussions)

---

**Built with ❤️ for marine conservation**

_Sea Guardian - Protecting our oceans through technology and AI_
