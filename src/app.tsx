
import { BrowserRouter, Routes, Route } from "react-router";
import { Home } from "./pages/home";
import { Login } from "./pages/login";
import { Register } from "./pages/register";
import { AuthContext } from "./contexts/auth-provider";
import { ProtectedRoute } from "./components/guards/protected-route";
import { PublicRoute } from "./components/guards/public-route";
import { SettingProfile } from "./pages/setting-profile";

export function App() {
  return (
    <BrowserRouter>
      <AuthContext>
        <Routes>
          <Route
            index
            element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            }
          />
          <Route
            path="/setting-profile"
            element={
              <ProtectedRoute>
                <SettingProfile />
              </ProtectedRoute>
            }
          />
          <Route
            path="/login"
            element={
              <PublicRoute>
                <Login />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <Register />
              </PublicRoute>
            }
          />
        </Routes>
      </AuthContext>
    </BrowserRouter>
  )
}

