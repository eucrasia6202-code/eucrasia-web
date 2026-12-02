import { lazy, Suspense, useState } from "react";
import { BrowserRouter, Route, Routes, useLocation, Navigate, Link } from "react-router-dom";
import PageWrapper from "./components/PageWrapper";
import Header from "./components/Header";
const Footer = lazy(() => import("./components/Footer"));
import ScrollToTop from "./components/ScrollToTop";
import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";
import AdminRoute from "./components/AdminRoute";
import AdminLayout from "./components/admin/AdminLayout";
import BackToTop from "./components/BackToTop";
import LoadingScreen from "./components/LoadingScreen";

import Home from "./pages/Home";
const About = lazy(() => import("./pages/About"));
const Doctors = lazy(() => import("./pages/Doctors"));
const DoctorProduct = lazy(() => import("./pages/DoctorProduct"));
const TherapeuticIndex = lazy(() => import("./pages/TherapeuticIndex"));
const MasterTherapeuticIndex = lazy(() => import("./pages/MasterTherapeuticIndex"));
const Kits = lazy(() => import("./pages/Kits"));
const KitProduct = lazy(() => import("./pages/KitProduct"));
const Cart = lazy(() => import("./pages/Cart"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Blogs = lazy(() => import("./pages/Blogs"));
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Contact = lazy(() => import("./pages/Contact"));
const WhyEucrasia = lazy(() => import("./pages/WhyEucrasia"));
const Login = lazy(() => import("./pages/Login"));
const Profile = lazy(() => import("./pages/Profile"));
const OrderHistory = lazy(() => import("./pages/OrderHistory"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const ProductManagement = lazy(() => import("./pages/admin/ProductManagement"));
const OrderManagement = lazy(() => import("./pages/admin/OrderManagement"));
const UserManagement = lazy(() => import("./pages/admin/UserManagement"));
const BlogManagement = lazy(() => import("./pages/admin/BlogManagement"));
const ReviewManagement = lazy(() => import("./pages/admin/ReviewManagement"));
const ReviewForm = lazy(() => import("./pages/ReviewForm"));
const Reviews = lazy(() => import("./pages/Reviews"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsConditions = lazy(() => import("./pages/TermsConditions"));



const MainContent = () => {
  const location = useLocation();

  const isAdmin = location.pathname.startsWith('/admin');
  const isLogin = location.pathname === '/login';
  const hideChrome = isAdmin || isLogin;

  const PageFallback = () => (
    <main className="min-h-[60vh] flex items-center justify-center" role="status" aria-live="polite" aria-label="Loading page">
      <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" aria-hidden="true" />
    </main>
  );

  return (
    <>
      {!hideChrome && <Header />}
      <PageWrapper routeKey={location.pathname}>
        <Suspense fallback={<PageFallback />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/orders" element={<OrderHistory />} />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <AdminRoute>
              <AdminLayout>
                <AdminDashboard />
              </AdminLayout>
            </AdminRoute>
          } />
          <Route path="/admin/products" element={
            <AdminRoute>
              <AdminLayout>
                <ProductManagement />
              </AdminLayout>
            </AdminRoute>
          } />
          <Route path="/admin/orders" element={
            <AdminRoute>
              <AdminLayout>
                <OrderManagement />
              </AdminLayout>
            </AdminRoute>
          } />
          <Route path="/admin/users" element={
            <AdminRoute>
              <AdminLayout>
                <UserManagement />
              </AdminLayout>
            </AdminRoute>
          } />
          <Route path="/admin/blogs" element={
            <AdminRoute>
              <AdminLayout>
                <BlogManagement />
              </AdminLayout>
            </AdminRoute>
          } />
          <Route path="/admin/reviews" element={
            <AdminRoute>
              <AdminLayout>
                <ReviewManagement />
              </AdminLayout>
            </AdminRoute>
          } />

          <Route path="/about" element={<About />} />
          <Route path="/why-eucrasia" element={<WhyEucrasia />} />
          <Route path="/therapeutic-index" element={<MasterTherapeuticIndex />} />

          <Route path="/doctors" element={<Doctors />} />
          <Route path="/doctors/:productId" element={<DoctorProduct />} />
          <Route path="/doctors/:productId/therapeutic-index" element={<TherapeuticIndex variant="doctor" />} />
          <Route path="/combo-packs" element={<Kits />} />
          <Route path="/combo-pack" element={<Navigate to="/combo-packs" replace />} />
          <Route path="/store" element={<Navigate to="/combo-packs" replace />} />
          <Route path="/product/:kitId" element={<KitProduct />} />
          <Route path="/product/:productId/therapeutic-index" element={<TherapeuticIndex variant="kit" />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/blogs" element={<Blogs />} />
          <Route path="/blogs/:id" element={<BlogPost />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/review" element={<ReviewForm />} />
          <Route path="/reviews" element={<Reviews />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/terms-conditions" element={<TermsConditions />} />
          <Route path="*" element={
            <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-6">
              <h1 className="text-4xl font-bold text-emerald-900 mb-4">404</h1>
              <p className="text-lg text-slate-600 mb-8">Page not found</p>
              <Link to="/" className="rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white">Go home</Link>
            </div>
          } />
        </Routes>
        </Suspense>
      </PageWrapper>
      <Suspense fallback={<div className="h-64" />}>
        {!hideChrome && <Footer />}
      </Suspense>
      {!hideChrome && <BackToTop />}
    </>
  );
};

const AppContent = ({ initialLoad, setInitialLoad }) => {
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  
  // Only show initial typing load if NOT admin
  const shouldShowLoad = initialLoad && !isAdmin;

  return (
    <>
      {shouldShowLoad && <LoadingScreen onComplete={() => setInitialLoad(false)} />}
      <ScrollToTop />
      <MainContent />
    </>
  );
};

const App = () => {
  const [initialLoad, setInitialLoad] = useState(true);

  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppContent initialLoad={initialLoad} setInitialLoad={setInitialLoad} />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
};

export default App;
