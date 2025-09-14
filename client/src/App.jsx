import React from 'react';
import Navbar from './components/Navbar';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAtomValue } from 'jotai';
import Home from './components/Home';
import { authUserAtom } from './lib/auth.atoms';
import Login from './components/Auth/Login';
import Signup from './components/Auth/Signup';
import UserProfile from './components/Profile/UserProfile';
import TripCreateForm from './components/Trip/TripCreateForm';
import MyTripsList from './components/Trip/MyTripsList';
import TripDetailView from './components/TripDetailView';
import ExplorePage from './components/ExplorePage';

function App() {
  const user = useAtomValue(authUserAtom);

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explore" element={<ExplorePage />} />

        <Route
          path="/login"
          element={user ? <Navigate to="/" replace /> : <Login />}
        />
        <Route
          path="/signup"
          element={user ? <Navigate to="/" replace /> : <Signup />}
        />
        
        <Route
          path="/profile"
          element={user ? <UserProfile /> : <Navigate to="/login" replace />}
        />

        {/* Trip Routes */}
        <Route
          path="/trips/my"
          element={user ? <MyTripsList /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/trips/new"
          element={user ? <TripCreateForm /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/trips/:tripId"
          element={user ? <TripDetailView /> : <Navigate to="/login" replace />}
        />

        {/* Protected routes - add these back when you have the components */}
        {/* 
        <Route path="/explore" element={<TripsList />} />
        <Route
          path="/trips/:id"
          element={user ? <TripRedirect /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/trips/:id/planner"
          element={user ? <TripPlanner /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/trips/:id/detail"
          element={user ? <TripDetail /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/trips/:id/edit"
          element={user ? <TripEdit /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/calendar"
          element={user ? <MyCalendar /> : <Navigate to="/login" replace />}
        />
        <Route
          path="/community"
          element={user ? <CommunityChat /> : <Navigate to="/login" replace />}
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
