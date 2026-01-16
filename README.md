# Meme Coin Launcher 🚀

Launch meme coins on Solana and Base in under 60 seconds. AI-powered trend detection helps you catch the next viral moment.

## Features

- **Multi-Chain Support**: Deploy tokens on Solana (SPL) or Base (ERC-20)
- **One-Click Launch**: Enter name, symbol, upload image, and launch
- **IPFS Storage**: Token metadata stored permanently on IPFS via Pinata
- **AI Trend Scanner**: Scans news, social media, and historical dates for opportunities
- **Launch History**: Track all your deployed tokens
- **Testnet Support**: Test on devnet/testnet before going live

## Quick Start

### Prerequisites

- Node.js 18+
- npm or yarn
- Phantom wallet (for Solana)
- MetaMask (for Base)

### Installation

```bash
# Install dependencies
npm install

# Copy environment template
cp .env.example .env.local

# Configure your API keys in .env.local
# (see Configuration section below)

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to access the launcher.

## Configuration

Create a `.env.local` file with the following variables:

```env
# Required for IPFS uploads
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
NEXT_PUBLIC_PINATA_GATEWAY=https://gateway.pinata.cloud/ipfs

# Optional: Custom RPC endpoints (recommended for production)
NEXT_PUBLIC_SOLANA_RPC_URL=https://api.mainnet-beta.solana.com
NEXT_PUBLIC_BASE_RPC_URL=https://mainnet.base.org

# Optional: AI Trend Scanner
CLAUDE_API_KEY=your_claude_api_key
NEWS_API_KEY=your_news_api_key
```

### Getting API Keys

1. **Pinata (IPFS)**: Sign up at [pinata.cloud](https://app.pinata.cloud/developers/api-keys)
2. **News API**: Get a free key at [newsapi.org](https://newsapi.org/)
3. **Claude API**: Get access at [anthropic.com](https://console.anthropic.com/)

## Usage

### Launching a Token

1. Connect your wallet (Phantom for Solana, MetaMask for Base)
2. Select your chain and network (start with testnet!)
3. Fill in token details:
   - Name (e.g., "Doge Moon")
   - Symbol (e.g., "DMOON")
   - Description
   - Upload an image
4. Click "Launch" and approve the transaction
5. Your token is now live!

### Using the Trend Scanner

1. Go to the "Trend Scanner" tab
2. Click "Scan Now" to search for trends
3. Filter by category if desired
4. Click "Quick Launch" on any trend to pre-fill the launch form

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── api/               # API routes
│   │   ├── scan/          # Trend scanner endpoint
│   │   └── upload/        # IPFS upload endpoint
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Main page
├── components/            # React components
│   ├── CoinLauncherForm   # Main launch form
│   ├── TrendFeed          # Trend display
│   ├── ChainSelector      # Chain/network picker
│   └── ...
├── lib/                   # Core libraries
│   ├── solana.ts          # Solana token creation
│   ├── base.ts            # Base token creation
│   └── ipfs.ts            # IPFS utilities
├── scanner/               # AI trend scanner
├── store/                 # Zustand state management
├── types/                 # TypeScript definitions
└── config/                # Constants and config
```

## Supported Chains

| Chain | Token Standard | Testnet | Mainnet |
|-------|---------------|---------|---------|
| Solana | SPL Token | Devnet | Mainnet-Beta |
| Base | ERC-20 | Sepolia | Base Mainnet |

## Costs

- **Solana**: ~0.01 SOL ($1-2)
- **Base**: ~0.0005 ETH ($1-2)

## Security Considerations

- **Never share private keys** - The app uses wallet signing, never raw keys
- **Start on testnet** - Always test before mainnet
- **Verify transactions** - Review in your wallet before approving
- **IPFS is permanent** - Metadata cannot be deleted once uploaded

## Development

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Run production server
npm start

# Run trend scanner CLI
npm run scanner
```

## Roadmap

- [ ] Liquidity pool creation (Raydium, Uniswap)
- [ ] Auto-generated AI images
- [ ] Twitter/X integration for trend scanning
- [ ] Reddit monitoring
- [ ] Telegram alerts
- [ ] Multi-wallet token distribution
- [ ] Token analytics dashboard

## License

MIT

## Disclaimer

This tool is for educational and entertainment purposes. Creating tokens involves financial risk. Always do your own research and comply with local regulations. The creators are not responsible for any financial losses.
