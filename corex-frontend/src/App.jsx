import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";

import Login from "./pages/Login";
import Register from "./pages/Register";
import OnboardingAge from "./pages/OnboardingAge";
import OnboardingBody from "./pages/OnboardingBody";
import OnboardingGoal from "./pages/OnboardingGoal";
import Dashboard from "./pages/Dashboard";
import ProtectedRoute from "./components/ProtectedRoutes";
import Food from "./pages/Food";
import Activity from "./pages/Activity";
import Profile from "./pages/Profile";
import Welcome from "./pages/Welcome";
import AIPlanner from "./pages/AIPlanner"; // RENAME: Recipes -> AIPlanner
import BottomNav from "./components/BottomNav";
import Achievements from "./pages/Achievements";
import AICoach from "./components/AICoach";
import AchievementNotifier from "./components/AchievementNotifier";


function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public routes */}
            <Route path="/" element={<Welcome />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected onboarding routes */}
            <Route
              path="/onboarding/age"
              element={
                <ProtectedRoute>
                  <OnboardingAge />
                </ProtectedRoute>
              }
            />

            <Route
              path="/onboarding/body"
              element={
                <ProtectedRoute>
                  <OnboardingBody />
                </ProtectedRoute>
              }
            />

            <Route
              path="/onboarding/goal"
              element={
                <ProtectedRoute>
                  <OnboardingGoal />
                </ProtectedRoute>
              }
            />

            {/* Protected dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/food" element={<Food />} />
            <Route path="/activity" element={<ProtectedRoute><Activity /></ProtectedRoute>} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/recipes" element={<ProtectedRoute><AIPlanner /></ProtectedRoute>} />
            <Route path="/achievements" element={<ProtectedRoute><Achievements /></ProtectedRoute>} />
          </Routes>

          {/* Render global components inside the router */}
          <AICoach />
          <AchievementNotifier />
          <BottomNav />
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
