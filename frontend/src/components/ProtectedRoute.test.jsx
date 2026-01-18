import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import { AuthContext } from "../context/AuthContext";

const renderWithProviders = ({ user, loading = false }, adminOnly = false) => {
  return render(
    <AuthContext.Provider value={{ user, loading }}>
      <MemoryRouter initialEntries={["/private"]}>
        <Routes>
          <Route
            path="/private"
            element={
              <ProtectedRoute adminOnly={adminOnly}>
                <span>Private Content</span>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<span>Login View</span>} />
          <Route path="/dashboard" element={<span>Dashboard View</span>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
};

describe("ProtectedRoute", () => {
  it("redirects to login when no user is present", () => {
    renderWithProviders({ user: null, loading: false });

    expect(screen.getByText("Login View")).toBeInTheDocument();
  });

  it("redirects non-admin users away from admin routes", () => {
    renderWithProviders({ user: { role: "student" }, loading: false }, true);

    expect(screen.getByText("Dashboard View")).toBeInTheDocument();
  });

  it("renders children when user meets requirements", () => {
    renderWithProviders({ user: { role: "admin" }, loading: false }, true);

    expect(screen.getByText("Private Content")).toBeInTheDocument();
  });
});

