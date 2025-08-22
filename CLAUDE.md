# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Figma Accessibility Analyzer is a React-based web application that helps designers and developers analyze Figma designs for accessibility compliance. Users can upload design screenshots, and the application uses AI (GPT-4o via Azure OpenAI) to generate detailed accessibility reports focusing on screen reader compatibility and interactive elements.

## Development Commands

```bash
# Development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Lint code
pnpm lint
```

## Technology Stack

- **Frontend**: React 19.1.1 with Vite build system
- **UI Framework**: Material-UI v7 with Emotion CSS-in-JS
- **AI Integration**: Azure OpenAI GPT-4o via `openai` npm package
- **Package Manager**: PNPM
- **Styling**: Material-UI theme system with custom styling
- **Markdown Rendering**: react-markdown for AI report display

## Architecture Overview

### Core Components
- **App.jsx**: Main application component with two-column layout
- **model.js**: Azure OpenAI integration with image support
- **Drag-and-drop upload**: Native HTML5 drag events with visual feedback

### Application Flow
1. User uploads Figma screenshot via drag-and-drop or file picker
2. Application sends image to Azure OpenAI with accessibility analysis prompt
3. AI returns structured report on screen reader compatibility
4. Results displayed in right panel with copy-to-clipboard functionality

### Key Features
- **Image Upload**: Supports drag-and-drop and click-to-upload with preview
- **AI Analysis**: Specialized prompt for accessibility analysis
- **Report Generation**: Markdown-formatted accessibility reports
- **Responsive Design**: Two-column layout that adapts to screen sizes

## Configuration

### Environment Variables
The application currently has Azure OpenAI credentials hardcoded in `src/model.js`. These should be moved to environment variables:

```
VITE_AZURE_OPENAI_ENDPOINT
VITE_AZURE_OPENAI_KEY
VITE_AZURE_OPENAI_DEPLOYMENT
VITE_AZURE_OPENAI_API_VERSION
```

### Build Configuration
- **Vite**: Fast development server and build tool
- **ESLint**: Code linting with React and modern JavaScript rules
- **SWC**: Fast React compilation via Vite plugin

## Development Notes

### Security Considerations
- Azure OpenAI credentials are currently hardcoded and should be moved to environment variables
- The `dangerouslyAllowBrowser: true` flag is set for the OpenAI client - consider using a backend proxy for production

### AI Integration
- The accessibility analysis prompt is specialized for screen reader compatibility
- Image analysis uses GPT-4o's vision capabilities
- Responses are formatted as structured Markdown reports

### UI/UX Patterns
- Material-UI components with custom theming
- Loading states and error handling
- Responsive grid layout with proper spacing
- Drag-and-drop with visual feedback

### Code Style
- Functional components with React hooks
- Emotion CSS-in-JS styling via Material-UI sx prop
- Consistent naming conventions and file structure
- ESLint configuration enforces code quality

## File Structure
```
src/
├── App.jsx          # Main application component
├── model.js         # Azure OpenAI integration
├── App.css         # Global styles
├── main.jsx        # React entry point
└── assets/         # Static assets
```

## Opportunities for Enhancement

### Testing
- No testing framework is currently configured
- Consider adding React Testing Library for component tests
- AI integration could benefit from mocked responses

### Performance
- Image uploads could be optimized with compression
- Consider implementing caching for AI responses
- React optimizations for large reports

### Accessibility
- The accessibility analyzer itself could benefit from enhanced ARIA labels
- Keyboard navigation improvements
- Screen reader testing for the application interface