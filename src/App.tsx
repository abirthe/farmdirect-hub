import { featureOn } from "@/lib/features";
import { lazy, Suspense, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import { cn } from "@/lib/utils";

// Route-level code splitting for production performance & fast initial paint
const Index = lazy(() => import("./pages/Index"));
const Login = lazy(() => import("./pages/Login"));
const Signup = lazy(() => import("./pages/Signup"));
const FarmerDashboard = lazy(() => import("./pages/FarmerDashboard"));
const FarmRegister = lazy(() => import("./pages/FarmRegister"));
const BuyerDashboard = lazy(() => import("./pages/BuyerDashboard"));
const Marketplace = lazy(() => import("./pages/Marketplace"));
const ListingDetail = lazy(() => import("./pages/ListingDetail"));
const EscrowPage = lazy(() => import("./pages/EscrowPage"));
const About = lazy(() => import("./pages/About"));
const LegalPage = lazy(() => import("./pages/LegalPage"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const RfqPage = lazy(() => import("./pages/RfqPage"));
const ForwardContractsPage = lazy(() => import("./pages/ForwardContractsPage"));
const DisputesPage = lazy(() => import("./pages/DisputesPage"));
const TraceabilityPage = lazy(() => import("./pages/TraceabilityPage"));
const FinancingPage = lazy(() => import("./pages/FinancingPage"));
const DemandForecastPage = lazy(() => import("./pages/DemandForecastPage"));
const CommodityReportsPage = lazy(() => import("./pages/CommodityReportsPage"));
const ProfileSettings = lazy(() => import("./pages/ProfileSettings"));
const YieldDetail = lazy(() => import("./pages/YieldDetail"));
const Notifications = lazy(() => import("./pages/Notifications"));
const NotFound = lazy(() => import("./pages/NotFound"));
const ProtectedRoute = lazy(() => import("./components/layout/ProtectedRoute"));

import { CurrencyProvider } from "@/contexts/CurrencyContext";
import { AuthProvider } from "@/contexts/AuthContext";

const queryClient = new QueryClient();

// Pages where we hide the site footer (standalone/auth layouts)
const NO_FOOTER_PATHS = ["/login", "/signup"];
// Pages where Navbar shows transparent against a dark hero
const HERO_PATHS = ["/"];

const ROUTE_TITLES: Record<string, string> = {
  "/": "ML-Powered Agriculture Marketplace",
  "/about": "About AgroDirect Cooperative",
  "/login": "Secure Sign In",
  "/signup": "Create Farmer or Buyer Account",
  "/marketplace": "Transparent Crop Marketplace",
  "/reports": "Regional Commodity Intelligence",
  "/trace": "Agricultural Batch Traceability",
  "/rfq": "Requests for Quotes (RFQ)",
  "/forward": "Forward Supply Contracts",
  "/disputes": "Escrow Disputes & Resolution",
  "/farmer": "Farmer Cockpit & Intelligence",
  "/farmer/register": "Register Agricultural Farmland",
  "/buyer": "Commercial Procurement Centre",
  "/admin": "Platform Administration",
  "/financing": "Agricultural Credit & Insurance",
  "/forecasts": "Regional Shortage Forecasts",
  "/settings": "Profile & Account Settings",
  "/notifications": "Alerts & Notifications",
};

const AppLayout = () => {
  const location = useLocation();
  const hideFooter = NO_FOOTER_PATHS.some((p) => location.pathname === p);
  const isHero = HERO_PATHS.some((p) => location.pathname === p);

  // Dynamic SEO title synchronization
  useEffect(() => {
    const routeTitle = ROUTE_TITLES[location.pathname] || "Direct Agricultural Trade";
    document.title = `${routeTitle} | AgroDirect Hub`;
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main-content" className="skip-nav">Skip to main content</a>
      <Navbar />
      <main id="main-content" className={cn("flex-1", !isHero && "pt-16 md:pt-[72px]")}>
        <Suspense fallback={<PageSkeleton />}>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/privacy" element={<LegalPage kind="privacy" />} />
            <Route path="/terms" element={<LegalPage kind="terms" />} />
            <Route path="/cookies" element={<LegalPage kind="cookies" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/marketplace" element={<Marketplace />} />
            <Route path="/marketplace/:id" element={<ListingDetail />} />
            {featureOn("reports") && <Route path="/reports" element={<CommodityReportsPage />} />}
            <Route path="/trace" element={<TraceabilityPage />} />
            <Route path="/trace/:orderId" element={<TraceabilityPage />} />
            
            {/* Shared Protected Routes (Both Buyer & Farmer) */}
            <Route element={<ProtectedRoute />}>
              <Route path="/escrow/:id" element={<EscrowPage />} />
              <Route path="/settings" element={<ProfileSettings />} />
              <Route path="/notifications" element={<Notifications />} />
              {featureOn("rfq") && <Route path="/rfq" element={<RfqPage />} />}
              {featureOn("forward") && <Route path="/forward" element={<ForwardContractsPage />} />}
              <Route path="/disputes" element={<DisputesPage />} />
            </Route>

            {/* Farmer-Only Protected Network */}
            <Route element={<ProtectedRoute role="farmer" />}>
              <Route path="/farmer" element={<FarmerDashboard />} />
              <Route path="/farmer/register" element={<FarmRegister />} />
              <Route path="/farmer/yield/:farmId" element={<YieldDetail />} />
              {featureOn("financing") && <Route path="/financing" element={<FinancingPage />} />}
            </Route>

            {/* Buyer-Only Protected Network */}
            <Route element={<ProtectedRoute role="buyer" />}>
              <Route path="/buyer" element={<BuyerDashboard />} />
              {featureOn("forecasts") && <Route path="/forecasts" element={<DemandForecastPage />} />}
            </Route>

            {/* Admin Routes */}
            <Route element={<ProtectedRoute role="admin" />}>
              <Route path="/admin" element={<AdminDashboard />} />
            </Route>
            
            {/* Catch-all 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
};

import { GlobalErrorBoundary } from "@/components/common/GlobalErrorBoundary";

const App = () => (
  <GlobalErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AuthProvider>
          <CurrencyProvider>
            <BrowserRouter>
              <AppLayout />
            </BrowserRouter>
          </CurrencyProvider>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </GlobalErrorBoundary>
);

export default App;
