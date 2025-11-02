# Contact List App

A React-based contact manager I built with a clean UI and some handy features. Keeps things simple while looking good.

## What it does

- View and manage your contacts in a nice card layout
- Search through names, emails, and phone numbers all at once
- Add new contacts with built-in validation
- Edit existing contacts right in the card
- Delete with a confirmation click (because accidents happen)
- Import contacts from CSV or VCF files - just drag and drop
- Switch between dark and light themes
- Everything saves automatically to your browser

The country code selector was a fun one - pulls real data from an API and falls back to a hardcoded list if needed.

## Running locally

You'll need Node.js installed. Then:

```bash
npm install
npm run dev
```

Open http://localhost:5173 and you're good to go.

There are some sample CSV and VCF files in the root if you want to test the import feature.

To build for production:
```bash
npm run build
```

## Deploying

I've set this up to work with GitHub Pages. Update the placeholders in `package.json` and `vite.config.js` with your repo details, then:

```bash
npm run deploy
```

Works on Vercel and Netlify too if that's your thing.

## How it's built

Pretty straightforward React setup:
- Component-based structure (ContactList, SearchBar, AddContact, etc.)
- Context API for theme switching
- LocalStorage for persistence
- Vite for the dev server and build

Used vanilla CSS instead of a framework - wanted to keep it lightweight and show I can actually write CSS.

## Some design choices

**Search**: Made it search everything at once instead of separate fields. Easier when you can't remember if you saved someone's email or phone.

**Validation**: Email and phone validation happens as you type. Country codes get prepended automatically which is nice.

**Import**: Supports CSV and VCF because those are what people actually use. Drag and drop made more sense than a file picker.

**Dark mode**: Obviously needed dark mode. Used CSS custom properties to make the theme switching smooth.

**Groups & Favorites**: Added a grouping system so you can organize contacts into Family, Friends, Work, etc. Star your favorites and filter by them. You can create custom groups too.

**Timestamps**: Shows when each contact was added because sometimes that's useful to know.

## Known limitations

- Everything's in localStorage, so clearing browser data = losing contacts
- No backend (yet) - this is all client-side
- Import only works with specific CSV/VCF formats

## What could be added

- Export to CSV/VCF
- Contact photos
- Better sorting options
- Bulk operations
- Keyboard shortcuts
- Maybe a backend API for real persistence

## Tech used

- React 18
- Vite
- REST Countries API for the country codes
- Just CSS, no Tailwind or Bootstrap

---

Built for a coding assignment, November 2025
