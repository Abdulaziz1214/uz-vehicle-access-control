import { Route, Routes } from 'react-router-dom';
import { ScannerPage } from './pages/ScannerPage';
import { AdminPage } from './pages/AdminPage';
import { ToastViewport } from './components/ToastViewport';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<ScannerPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
      <ToastViewport />
    </>
  );
}
