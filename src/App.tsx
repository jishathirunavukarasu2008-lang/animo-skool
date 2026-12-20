import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { TopHUD } from './components/TopHUD';
import { SplashScreen } from './components/SplashScreen';
import { AvatarPickerModal } from './components/AvatarPickerModal';
import { ProfileSelect } from './pages/ProfileSelect';
import { HomeScreen } from './pages/HomeScreen';
import { AnimoIslandPage } from './pages/AnimoIslandPage';
import { AvatarStudio } from './pages/AvatarStudio';
import { MathModule } from './pages/MathModule';
import { AbacusModule } from './pages/AbacusModule';
import { CodingModule } from './pages/CodingModule';
import { LogicModule } from './pages/LogicModule';
import { StoriesSongsPage } from './pages/StoriesSongsPage';
import { RewardsPage } from './pages/RewardsPage';
import { SettingsPage } from './pages/SettingsPage';
import { ParentDashboard } from './pages/ParentDashboard';
import { Clock, ShieldCheck } from 'lucide-react';

const AppContent: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    isParentMode,
    setIsParentMode,
    isScreenTimeLimitReached,
    childProfile,
    parentSettings,
    reducedMotion,
  } = useApp();

  const [hasStarted, setHasStarted] = useState(false);
  const [hasPickedProfile, setHasPickedProfile] = useState(false);
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);

  const isDashboardRoute = location.pathname === '/dashboard' || isParentMode;
  const isProfileRoute = location.pathname === '/profile';
  const showHUD = hasStarted && hasPickedProfile && !isDashboardRoute && !isProfileRoute;

  if (!hasStarted) {
    return (
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
        <SplashScreen
          onStart={() => {
            setHasStarted(true);
            navigate('/profile');
          }}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion={reducedMotion ? 'always' : 'user'}>
      <div className={`min-h-screen bg-sky-100 flex flex-col font-fredoka ${reducedMotion ? 'reduced-motion' : ''}`}>
        {showHUD && (
          <TopHUD
            onOpenParentDashboard={() => {
              setIsParentMode(true);
              navigate('/dashboard');
            }}
            onOpenAvatarPicker={() => setIsAvatarPickerOpen(true)}
          />
        )}

        {/* Screen-Time Child-Safe Limit Overlay */}
        {isScreenTimeLimitReached && !isDashboardRoute && !isProfileRoute && (
          <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white border-4 border-amber-400 rounded-3xl p-6 sm:p-8 max-w-md w-full text-center shadow-2xl space-y-4">
              <div className="w-16 h-16 mx-auto rounded-full bg-amber-100 flex items-center justify-center text-amber-600">
                <Clock className="w-9 h-9" />
              </div>
              <h2 className="text-2xl font-black text-slate-800">Time for a Rest, {childProfile.name}!</h2>
              <p className="text-sm text-slate-600 font-medium">
                You have reached today's {parentSettings.screenTimeLimitMinutes}-minute learning limit. Great job exploring today!
              </p>
              <button
                type="button"
                onClick={() => {
                  setIsParentMode(true);
                  navigate('/dashboard');
                }}
                className="btn-cartoon w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3 rounded-2xl flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-5 h-5" /> Parent Controls
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 flex flex-col">
          <Routes>
            <Route
              path="/"
              element={hasPickedProfile ? <HomeScreen /> : <Navigate to="/profile" replace />}
            />
            <Route
              path="/profile"
              element={
                <ProfileSelect
                  onSelectChild={() => {
                    setHasPickedProfile(true);
                    setIsParentMode(false);
                    navigate('/');
                  }}
                  onSelectParent={() => {
                    setIsParentMode(true);
                    navigate('/dashboard');
                  }}
                />
              }
            />
            <Route path="/island" element={<AnimoIslandPage />} />
            <Route path="/avatar" element={<AvatarStudio />} />
            <Route path="/math" element={<MathModule />} />
            <Route path="/abacus" element={<AbacusModule />} />
            <Route path="/coding" element={<CodingModule />} />
            <Route path="/logic" element={<LogicModule />} />
            <Route path="/stories" element={<StoriesSongsPage />} />
            <Route path="/songs" element={<StoriesSongsPage />} />
            <Route path="/rewards" element={<RewardsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/dashboard" element={<ParentDashboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <AvatarPickerModal
          isOpen={isAvatarPickerOpen}
          onClose={() => setIsAvatarPickerOpen(false)}
        />
      </div>
    </MotionConfig>
  );
};

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AppProvider>
  );
}
