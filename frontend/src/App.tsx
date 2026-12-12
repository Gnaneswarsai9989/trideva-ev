import { I18nProvider } from "@/i18n";
import { lazy, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import SiteLayout from "./components/layout/SiteLayout";
import { AboutPage, B2BPage, BatteriesPage, ContactPage, EventsPage, DealersPage, GalleryPage, HomePage, ModelsPage, TechnologyPage } from "./pages/SitePages";
import ModelPage from "./pages/ModelPage";
import NotFound from "./pages/NotFound";

// The admin console is code-split so public visitors never download it.
const AdminRoot = lazy(() => import("./admin/AdminRoot"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { refetchOnWindowFocus: false, retry: 1 },
  },
});

const Fallback = () => (
  <div className="grid min-h-screen place-items-center">
    <div className="h-7 w-7 animate-spin rounded-full border-2 border-primary/20 border-t-primary" />
  </div>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <I18nProvider>
    <TooltipProvider>
      <Toaster />
      <BrowserRouter>
        <Suspense fallback={<Fallback />}>
          <Routes>
            <Route element={<SiteLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/models" element={<ModelsPage />} />
              <Route path="/models/:slug" element={<ModelPage />} />
              <Route path="/technology" element={<TechnologyPage />} />
              <Route path="/gallery" element={<GalleryPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/b2b" element={<B2BPage />} />
              <Route path="/batteries" element={<BatteriesPage />} />
              <Route path="/events" element={<EventsPage />} />
              <Route path="/dealers" element={<DealersPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>
            <Route path="/admin/*" element={<AdminRoot />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </TooltipProvider>
    </I18nProvider>
  </QueryClientProvider>
);

export default App;
