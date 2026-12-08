// Entry point: starts the app on a port. All app setup lives in app.js.
import app from './app.js';

const PORT = Number(process.env.PORT) || 3000;
const APP_NAME = process.env.APP_NAME || 'My API';

app.listen(PORT, () => {
  console.log(`${APP_NAME} running on http://localhost:${PORT}`);
});
