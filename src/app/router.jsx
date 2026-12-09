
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
import PackageDetailsPage from "../features/packages/pages/PackageDetailsPage.jsx";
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

// Dashboard Pages
import TouristDashboardPage from "../features/tourist/pages/TouristDashboardPage.jsx";
import GuideDashboardPage from "../features/guide/pages/GuideDashboardPage.jsx";
import GuideTripsPage from "../features/guide/pages/GuideTripsPage.jsx";
import AdminDashboardPage from "../features/admin/pages/AdminDashboardPage.jsx";
import AdminPlacesPage from "../features/admin/pages/AdminPlacesPage.jsx";
import AdminPackagesPage from "../features/admin/pages/AdminPackagesPage.jsx";
import AdminUsersPage from "../features/admin/pages/AdminUsersPage.jsx";
import AdminGuidesPage from "../features/admin/pages/AdminGuidesPage.jsx";
import ChatPage from "../features/chat/pages/ChatPage.jsx";
// Tourist Bookings & Trips
import TouristBookingsPage from "../features/bookings/pages/TouristBookingsPage.jsx";
import TouristTripsPage from "../features/trips/pages/TouristTripsPage.jsx";
import BookingPage from "../features/bookings/pages/BookingPage.jsx";
// import FavoritesPage from "../features/favorites/pages/FavoritesPage.jsx";
// import MyReviewsPage from "../features/reviews/pages/MyReviewsPage.jsx";

// Tourist Favorites & Reviews
import FavoritesPage from "../features/favorites/pages/FavoritesPage.jsx";
import MyReviewsPage from "../features/reviews/pages/MyReviewsPage.jsx";

// Guide
import GuideDashboardProfilePage from "../features/guide/pages/GuideProfilePage.jsx";
import GuideBookingsPage from "../features/guide/pages/GuideBookingsPage.jsx";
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
      { path: "packages", element: <PackagesPage /> },
      { path: "packages/:id", element: <PackageDetailsPage /> },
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
                element: <TouristBookingsPage />,
              },
              {
                path: "dashboard/tourist/trips",
                element: <TouristTripsPage />,
              },
              
              {
                path: "dashboard/tourist/favorites",
                element: <FavoritesPage />,
              },
              {
                path: "dashboard/tourist/reviews",
                element: <MyReviewsPage />,
              },
              {
                path: "dashboard/tourist/messages",
                element: <ChatPage />,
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
                element: <GuideBookingsPage />,
              },
              {
              
                
                path: "dashboard/guide/trips",
 
                element: <GuideTripsPage />,
              },
              {
                path: "dashboard/guide/messages",
                element: <ChatPage />,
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
                element: <AdminUsersPage />,
              },
              {
                path: "dashboard/admin/guides",
                element: <AdminGuidesPage />,
              },
              {
                path: "dashboard/admin/places",
                element: <AdminPlacesPage />,
              },
              {
                path: "dashboard/admin/packages",
                element: <AdminPackagesPage />,
              },
            ],
          },
        ],
      },
    ],
  },
]);

export default router;
