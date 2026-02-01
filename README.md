# EPL Widget

A React Native app for tracking English Premier League matches, cup competitions, and league standings with spoiler-protected scores.

## Features

- **Matchweek**: View current EPL matchweek games with hidden scores
- **Cups**: Track EPL teams in Champions League, Europa League, and FA Cup
- **Table**: Full Premier League standings with zone indicators
- **Spoiler Protection**: Tap to reveal individual match scores

## Setup

### Prerequisites

- Node.js 18+
- React Native CLI
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### API Key

1. Register for a free API key at [football-data.org](https://www.football-data.org/)
2. Copy `.env.example` to `.env`
3. Add your API key to `.env`
4. Update `src/api/footballData.ts` with your API key

### Installation

```bash
# Install dependencies
npm install

# Start Metro bundler
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

## Project Structure

```
src/
├── api/              # API client for football-data.org
├── components/       # Reusable UI components
├── navigation/       # React Navigation setup
├── screens/          # Main app screens
├── theme/            # Colors and styling
└── types/            # TypeScript types
```

## API Endpoints Used

- `GET /v4/competitions/PL/matches` - EPL matches
- `GET /v4/competitions/CL/matches` - Champions League
- `GET /v4/competitions/EL/matches` - Europa League
- `GET /v4/competitions/FAC/matches` - FA Cup
- `GET /v4/competitions/PL/standings` - EPL table

Note: EFL Cup (Carabao Cup) is not available on the football-data.org free tier.

## License

MIT
