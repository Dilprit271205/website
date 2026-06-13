# DeskGuard

DeskGuard is a standalone frontend demo for library seat booking and anti-hoarding.

- React and Vite
- Interactive SVG floor map
- Browser-local booking state and activity history
- Responsive layout and dark mode
- No backend or database required

## Run

Install Docker Desktop first, then run:

```powershell
cd "C:\Users\user\Desktop\New folder"
docker compose up --build
```

Open:

```text
http://127.0.0.1:3000
```

All demo data is saved in the browser with `localStorage`.

## Useful Commands

Stop everything:

```powershell
docker compose down
```

## Local Development

```powershell
cd "C:\Users\user\Desktop\New folder"
cd frontend
npm install
npm run dev
```
