# Panel Art Direction Analyzer

A Next.js 14 application that analyzes uploaded images as sequential comic book panels using Claude AI, returning structured JSON describing art direction.

## Features

- Upload multiple images (max 8)
- Preview uploaded images
- Send to Claude for analysis
- Display structured JSON response
- Clean, minimal UI with Tailwind CSS

## Tech Stack

- Next.js 14 (App Router)
- TypeScript
- Server Actions
- Anthropic Claude API
- Zod for validation
- Tailwind CSS

## Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Create `.env.local` file in the root directory:
   ```
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   ```

4. Run the development server:
   ```bash
   npm run dev
   ```

5. Open [http://localhost:3000](http://localhost:3000)

## Usage

1. Click "Choose Files" to select up to 8 images
2. Preview the uploaded images
3. Click "Analyze Panels" to send to Claude
4. View the structured JSON response

## Performance Notes

- Limited to 8 images per request
- For large images, consider resizing client-side before upload to reduce API costs and improve performance
- Claude API has token limits; optimize image sizes accordingly

## Project Structure

```
src/
├── app/
│   ├── actions.ts      # Server actions
│   ├── layout.tsx
│   ├── page.tsx        # Main page component
│   └── globals.css
└── lib/
    ├── claude.ts       # Claude API integration
    └── schemas.ts      # Zod schemas
```
