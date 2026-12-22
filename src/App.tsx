import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect, type ReactNode } from "react";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { Projects } from "@/components/Projects";
import { About } from "@/components/About";
import { Process } from "@/components/Process";
import { Services } from "@/components/Services";
import { Testimonials } from "@/components/Testimonials";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Analytics } from "@/components/Analytics";
import { useHtmlLang, useLang } from "@/lib/i18n";
import { plainScroll, resetScroll, startSmoothScroll } from "@/lib/smoothScroll";

const ProjectDetail = lazy(() => import("@/components/ProjectDetail").then(m => ({ default: m.ProjectDetail })));
const AdminLogin = lazy(() => import("@/components/AdminLogin").then(m => ({ default: m.default })));
const AdminDashboard = lazy(() => import("@/components/AdminDashboard").then(m => ({ default: m.default })));
const AboutPage = lazy(() => import("@/pages/AboutPage").then(m => ({ default: m.AboutPage })));
const ProjectsPage = lazy(() => import("@/pages/ProjectsPage").then(m => ({ default: m.ProjectsPage })));
const ServicesPage = lazy(() => import("@/pages/ServicesPage").then(m => ({ default: m.ServicesPage })));
const CarePlanPage = lazy(() => import("@/pages/CarePlanPage").then(m => ({ default: m.CarePlanPage })));
const ServiceDetailPage = lazy(() => import("@/pages/ServiceDetailPage").then(m => ({ default: m.ServiceDetailPage })));
const IndustryPage = lazy(() => import("@/pages/IndustryPage").then(m => ({ default: m.IndustryPage })));
const IndustriesPage = lazy(() => import("@/pages/IndustriesPage").then(m => ({ default: m.IndustriesPage })));
const ContactPage = lazy(() => import("@/pages/ContactPage").then(m => ({ default: m.ContactPage })));
const InquiryPage = lazy(() => import("@/pages/InquiryPage").then(m => ({ default: m.InquiryPage })));
const LostLeadsPage = lazy(() => import("@/pages/LostLeadsPage").then(m => ({ default: m.LostLeadsPage })));
const AuditPage = lazy(() => import("@/pages/AuditPage").then(m => ({ default: m.AuditPage })));
const DemosPage = lazy(() => import("@/pages/DemosPage").then(m => ({ default: m.DemosPage })));
const DemoPage = lazy(() => import("@/pages/DemoPage").then(m => ({ default: m.DemoPage })));
const ClientZonePage = lazy(() => import("@/pages/ClientZonePage").then(m => ({ default: m.ClientZonePage })));
const ClientLinkPage = lazy(() => import("@/pages/ClientZonePage").then(m => ({ default: m.ClientLinkPage })));
const BlogPage = lazy(() => import("@/pages/BlogPage").then(m => ({ default: m.BlogPage })));
const BlogPostPage = lazy(() => import("@/pages/BlogPage").then(m => ({ default: m.BlogPostPage })));
const PricesPage = lazy(() => import("@/pages/PricesPage").then(m => ({ default: m.PricesPage })));
const NotFoundPage = lazy(() => import("@/pages/NotFoundPage").then(m => ({ default: m.NotFoundPage })));
const BookingPage = lazy(() => import("@/pages/BookingPage").then(m => ({ default: m.BookingPage })));

function LoadingFallback() {
  const en = useLang() === "en";
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-foreground" role="status" aria-label={en ? "Loading" : "Načítání"} />
    </div>
  );
}

function HomePage() {
  return (
    <>
      <Navbar />
      {/* Lowkey Studio home: offer first, then the work, how we work, who we are, references. */}
      {/* Each section is its own Suspense boundary, so React takes over the ready HTML piece by
          piece and the page stays responsive on slow phones. */}
      <main>
        <Hero />
        <Suspense><Services /></Suspense>
        <Suspense><Projects /></Suspense>
        <Suspense><Process /></Suspense>
        <Suspense><About /></Suspense>
        <Suspense><Testimonials /></Suspense>
        <Suspense><Contact /></Suspense>
      </main>
      <Suspense><Footer /></Suspense>
    </>
  );
}

/** Light wheel smoothing on the public pages; a new page starts at the top. */
function ScrollManager() {
  const { pathname, hash } = useLocation();
  const plain = plainScroll(pathname);
  useEffect(() => (plain ? undefined : startSmoothScroll()), [plain]);
  useEffect(() => {
    if (!hash) resetScroll();
  }, [pathname, hash]);
  return null;
}

/** Sets <html lang> from the URL; lives inside the router. */
function HtmlLang() {
  useHtmlLang();
  return null;
}

/** Everything around the router; shared by the browser and the build-time render (entry-server.tsx). */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-background text-foreground overflow-x-clip">
        <Analytics />
        {children}
      </div>
    </ThemeProvider>
  );
}

export function AppRoutes() {
  return (
    <>
      <HtmlLang />
      <ScrollManager />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/sluzby/pece-o-web" element={<CarePlanPage />} />
        <Route path="/sluzby/:slug" element={<ServiceDetailPage />} />
        <Route path="/obory" element={<IndustriesPage />} />
        <Route path="/obory/:slug" element={<IndustryPage />} />
        <Route path="/ukazky" element={<DemosPage />} />
        <Route path="/ukazky/:slug" element={<DemoPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/project/:id" element={<ProjectDetail />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/cenik" element={<PricesPage />} />
        <Route path="/poptavka" element={<InquiryPage />} />
        <Route path="/rezervace" element={<BookingPage />} />
        <Route path="/kalkulacka" element={<LostLeadsPage />} />
        <Route path="/audit-webu" element={<AuditPage />} />
        <Route path="/klient" element={<ClientZonePage />} />
        <Route path="/klient/prihlaseni" element={<ClientLinkPage />} />
        {/* English pages (keys: switching language remounts the page instead of reusing its state) */}
        <Route path="/en" element={<HomePage key="en" />} />
        <Route path="/en/about" element={<AboutPage key="en" />} />
        <Route path="/en/projects" element={<ProjectsPage key="en" />} />
        <Route path="/en/services" element={<ServicesPage key="en" />} />
        <Route path="/en/contact" element={<ContactPage key="en" />} />
        <Route path="/en/project/:id" element={<ProjectDetail key="en" />} />
        <Route path="/blog" element={<BlogPage />} />
        <Route path="/blog/:slug" element={<BlogPostPage />} />
        <Route path="/en/blog" element={<BlogPage key="en" />} />
        <Route path="/en/blog/:slug" element={<BlogPostPage key="en" />} />
        {/* the three old quote forms now open the wizard at the right type */}
        <Route path="/poptavka/web" element={<Navigate to="/poptavka?typ=web" replace />} />
        <Route path="/poptavka/app" element={<Navigate to="/poptavka?typ=app" replace />} />
        <Route path="/poptavka/custom" element={<Navigate to="/poptavka?typ=system" replace />} />
        <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </>
  );
}

function App() {
  return (
    <Providers>
      <Router>
        <AppRoutes />
      </Router>
    </Providers>
  );
}

export default App;
