import { useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./AuthProvider";
import AdminLayout from "./AdminLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import EnquiriesPage from "./pages/EnquiriesPage";
import ProductsPage from "./pages/ProductsPage";
import MessagesPage from "./pages/MessagesPage";
import ContentPage from "./pages/ContentPage";
import TeamPage from "./pages/TeamPage";
import WebsitePage from "./pages/WebsitePage";
import ThemesPage from "./pages/ThemesPage";
import SettingsPage from "./pages/SettingsPage";

export default function AdminRoot() {
  useEffect(() => {
    const prev = document.title;
    document.title = "Admin · Trideva EV";
    const meta = document.createElement("meta");
    meta.name = "robots";
    meta.content = "noindex, nofollow";
    document.head.appendChild(meta);
    return () => {
      document.title = prev;
      meta.remove();
    };
  }, []);

  return (
    <AuthProvider>
      <Routes>
        <Route path="login" element={<LoginPage />} />
        <Route element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="enquiries" element={<EnquiriesPage />} />
          <Route path="products" element={<ProductsPage />} />
          <Route path="messages" element={<MessagesPage />} />
          <Route path="website" element={<WebsitePage />} />
          <Route path="themes" element={<ThemesPage />} />
          <Route path="gallery" element={<ContentPage key="gallery" type="gallery" />} />
          <Route path="dealers" element={<ContentPage key="dealers" type="dealers" />} />
          <Route path="testimonials" element={<ContentPage key="testimonials" type="testimonials" />} />
          <Route path="faqs" element={<ContentPage key="faqs" type="faqs" />} />
          <Route path="events" element={<ContentPage key="events" type="events" />} />
          <Route path="team" element={<TeamPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
      </Routes>
    </AuthProvider>
  );
}
