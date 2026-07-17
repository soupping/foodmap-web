import { Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import MapPage from "./pages/MapPage";
import TimelinePage from "./pages/TimelinePage";
import AddPage from "./pages/AddPage";
import DetailPage from "./pages/DetailPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/map" replace />} />
        <Route path="/map" element={<MapPage />} />
        <Route path="/timeline" element={<TimelinePage />} />
      </Route>
      <Route path="/add" element={<AddPage />} />
      <Route path="/detail/:id" element={<DetailPage />} />
    </Routes>
  );
}
