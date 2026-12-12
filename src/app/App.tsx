import { BrowserRouter } from 'react-router-dom';
import { AppProvider } from './AppContext';
import { AppRoutes } from './routes';

export function App() {
  return (
    <BrowserRouter>
      <AppProvider>
        <AppRoutes />
      </AppProvider>
    </BrowserRouter>
  );
}
