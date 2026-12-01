import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSystemStore } from "./store/useSystemStore";
import CustomerLayout from "./layouts/CustomerLayout";
import PosLayout from "./layouts/PosLayout";
import AdminLayout from "./layouts/AdminLayout";
import LoginPage from "./pages/LoginPage";
import CustomerHomePage from "./pages/customer/CustomerHomePage";
import MenuMerchPage from "./pages/customer/MenuMerchPage";
import PosDashboardPage from "./pages/pos/PosDashboardPage";
import AdminCmsPage from "./pages/admin/AdminCmsPage";

function ProtectedRoute({ allowedRoles, children }) {
  const currentRole = useSystemStore((s) => s.currentRole);
  if (!allowedRoles.includes(currentRole)) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

export default function App() {
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <CustomerLayout onOpenCart={() => setIsCartOpen(true)}>
              <CustomerHomePage
                isCartOpen={isCartOpen}
                setIsCartOpen={setIsCartOpen}
              />
            </CustomerLayout>
          }
        />

        <Route
          path="/menu"
          element={
            <CustomerLayout onOpenCart={() => setIsCartOpen(true)}>
              <MenuMerchPage />
            </CustomerLayout>
          }
        />

        <Route path="/login" element={<LoginPage />} />

        <Route
          path="/pos"
          element={
            <ProtectedRoute allowedRoles={["pos", "admin"]}>
              <PosLayout>
                <PosDashboardPage />
              </PosLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout>
                <AdminCmsPage />
              </AdminLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
