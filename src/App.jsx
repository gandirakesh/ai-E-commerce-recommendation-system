import { BrowserRouter, Routes, Route } from 'react-router-dom';
import HomePage   from './pages/HomePage';
import CameraPage from './pages/CameraPage';
import Navbar     from './components/Navbar';
import BottomNav  from './components/BottomNav';

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"       element={<HomePage />}   />
        <Route path="/camera" element={<CameraPage />} />
      </Routes>
      <BottomNav />
    </BrowserRouter>
  );
}