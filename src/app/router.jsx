
import { createBrowserRouter } from "react-router-dom";

import MainLayout from "../components/layout/MainLayout.jsx";
import AuthLayout from "../components/layout/AuthLayout.jsx";
import DashboardLayout from "../components/layout/DashboardLayout.jsx";
import DashboardPlaceholder from "../components/shared/DashboardPlaceholder.jsx";
import TouristProfilePage from "../features/profile/pages/TouristProfilePage.jsx";

// Public Pages
import HomePage from "../features/home/pages/HomePage.jsx";
import PlacesPage from "../features/places/pages/PlacesPage.jsx";
import PlaceDetailsPage from "../features/places/pages/PlaceDetailsPage.jsx";
import GovernoratesPage from "../features/places/pages/GovernoratesPage.jsx";
import GuidesPage from "../features/guides/pages/GuidesPage.jsx";
import GuideProfilePage from "../features/guides/pages/GuideProfilePage.jsx";
import PackagesPage from "../features/packages/pages/PackagesPage.jsx";
import AboutPage from "../features/about/pages/AboutPage.jsx";
import ContactPage from "../features/contact/pages/ContactPage.jsx";
import NotFoundPage from "../features/not-found/pages/NotFoundPage.jsx";

// Auth Pages
import SignupPage from "../features/auth/pages/SignupPage.jsx";
import LoginPage from "../features/auth/pages/LoginPage.jsx";
import ForgotPasswordPage from "../features/auth/pages/ForgotPasswordPage.jsx";

// Route Guards
import ProtectedRoute from "./guards/ProtectedRoute.jsx";
import RoleRoute from "./guards/RoleRoute.jsx";
import DashboardRedirect from "./guards/DashboardRedirect.jsx";

// Dashboard Overview Pages
import TouristDashboardPage from "../features/tourist/pages/TouristDashboardPage.jsx";
import GuideDashboardPage from "../features/guide/pages/GuideDashboardPage.jsx";
import AdminDashboardPage from "../features/admin/pages/AdminDashboardPage.jsx";


import GuideDashboardProfilePage from "../features/guide/pages/GuideProfilePage.jsx";
import BookingPage from "../features/bookings/pages/BookingPage.jsx";

import FavoritesPage from "../features/favorites/pages/FavoritesPage.jsx";
import MyReviewsPage from "../features/reviews/pages/MyReviewsPage.jsx";

import AdminUsersPage from "../features/admin/pages/AdminUsersPage.jsx";
import AdminGuidesPage from "../features/admin/pages/AdminGuidesPage.jsx";

const router = createBrowserRouter([
  // Authentication Layout
  {
    element: <AuthLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
      { path: "/forgot-password", element: <ForgotPasswordPage /> },
    ],
  },

  // Main Website Layout
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "places", element: <PlacesPage /> },
      { path: "places/:placeId", element: <PlaceDetailsPage /> },
      { path: "governorates", element: <GovernoratesPage /> },
      { path: "guides", element: <GuidesPage /> },
      { path: "guides/:guideId", element: <GuideProfilePage /> },
      { path: "packages", element: <PackagesPage /> },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: "booking",
            element: <BookingPage />,
          },
        ],
      },
      { path: "about", element: <AboutPage /> },
      { path: "contact", element: <ContactPage /> },
      { path: "*", element: <NotFoundPage /> },

      
    ],
    
  },

  // Dashboard Routes
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: "dashboard",
        element: <DashboardRedirect />,
      },

      // Tourist Dashboard
      {
        element: <RoleRoute allowedRoles={["tourist"]} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              {
                path: "dashboard/tourist",
                element: <TouristDashboardPage />,
              },
              {
                path: "dashboard/tourist/profile",
                element: <TouristProfilePage />,
              },
              {
                path: "dashboard/tourist/bookings",
                element: (
                  <DashboardPlaceholder
                    title="My Bookings"
                    titleAr="حجوزاتي"
                  />
                ),
              },
              {
                path: "dashboard/tourist/trips",
                element: (
                  <DashboardPlaceholder
                    title="My Trips"
                    titleAr="رحلاتي"
                  />
                ),
              },
              {
                  path: "dashboard/tourist/favorites",
                  element: <FavoritesPage />,
                },
                {
                  path: "dashboard/tourist/reviews",
                  element: <MyReviewsPage />,
                },
            ],
          },
        ],
      },

      // Guide Dashboard
      {
        element: <RoleRoute allowedRoles={["guide"]} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              {
                path: "dashboard/guide",
                element: <GuideDashboardPage />,
              },
              {
                path: "dashboard/guide/profile",
                element: <GuideDashboardProfilePage />,
              },
              {
                path: "dashboard/guide/bookings",
                element: (
                  <DashboardPlaceholder
                    title="Booking Requests"
                    titleAr="طلبات الحجز"
                  />
                ),
              },
              {
                path: "dashboard/guide/trips",
                element: (
                  <DashboardPlaceholder
                    title="My Trips"
                    titleAr="رحلاتي"
                  />
                ),
              },
            ],
          },
        ],
      },

      // Admin Dashboard
      {
        element: <RoleRoute allowedRoles={["admin"]} />,
        children: [
          {
            element: <DashboardLayout />,
            children: [
              {
                path: "dashboard/admin",
                element: <AdminDashboardPage />,
              },
              {
                path: "dashboard/admin/users",
                element: (
                  <DashboardPlaceholder
                    title="Users Management"
                    titleAr="إدارة المستخدمين"
                  />
                ),
              },
              {
                path: "dashboard/admin/guides",
                element: (
                  <DashboardPlaceholder
                    title="Guides Management"
                    titleAr="إدارة المرشدين"
                  />
                ),
              },
              {
                path: "dashboard/admin/places",
                element: (
                  <DashboardPlaceholder
                    title="Places Management"
                    titleAr="إدارة الأماكن"
                  />
                ),
              },
              {
                path: "dashboard/admin/packages",
                element: (
                  <DashboardPlaceholder
                    title="Packages Management"
                    titleAr="إدارة الباقات"
                  />
                ),
              },
            ],
          },
        ],
      },
    ],
  },
]);

export default router;
