import { Component, type ErrorInfo, type ReactNode, useEffect } from 'react';
import { ToastContainer } from './components/Common/ToastContainer';
import { AppShell } from './components/Layout/AppShell';
import { BrandingModal } from './components/Modals/BrandingModal';
import { DriverSimulatorDrawer } from './components/Simulator/DriverSimulatorDrawer';
import { ACCENT_PRESETS } from './data/brandingPresets';
import { AutomationPage } from './pages/AutomationPage';
import { DashboardPage } from './pages/DashboardPage';
import { FlowBuilderPage } from './pages/FlowBuilderPage';
import { ReportsPage } from './pages/ReportsPage';
import { TrackingPage } from './pages/TrackingPage';
import { useAppStore } from './store/useAppStore';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class DemoErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error.message };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Handled gracefully in fallback UI
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm space-y-3">
            <h1 className="text-base font-bold text-slate-900">
              Terjadi Gangguan Tampilan Demo
            </h1>
            <p className="text-xs text-slate-600">{this.state.message}</p>
            <button
              type="button"
              onClick={() => {
                window.localStorage.removeItem('driverbot-demo-state-v1');
                window.location.reload();
              }}
              className="rounded-lg bg-teal-700 px-4 py-2 text-xs font-semibold text-white"
            >
              Reset State & Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App() {
  const activeNav = useAppStore((s) => s.activeNav);
  const accentPreset = useAppStore((s) => s.branding.accentPreset);

  useEffect(() => {
    const palette = ACCENT_PRESETS[accentPreset] || ACCENT_PRESETS.teal;
    const root = document.documentElement;
    root.style.setProperty('--accent-primary', palette.primary);
    root.style.setProperty('--accent-primary-hover', palette.hover);
    root.style.setProperty('--accent-primary-soft', palette.soft);
    root.style.setProperty('--accent-primary-tint', palette.tint);
  }, [accentPreset]);

  return (
    <DemoErrorBoundary>
      <AppShell>
        {activeNav === 'dashboard' && <DashboardPage />}
        {activeNav === 'flows' && <FlowBuilderPage />}
        {activeNav === 'automation' && <AutomationPage />}
        {activeNav === 'tracking' && <TrackingPage />}
        {activeNav === 'reports' && <ReportsPage />}
      </AppShell>
      <DriverSimulatorDrawer />
      <BrandingModal />
      <ToastContainer />
    </DemoErrorBoundary>
  );
}

export default App;
