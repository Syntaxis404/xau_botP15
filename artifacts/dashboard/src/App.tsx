import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Dashboard from "@/components/Dashboard";
import InstallPrompt from "@/components/InstallPrompt";
import ErrorBoundary, { clearCorruptedStorage } from "@/components/ErrorBoundary";
import { BotDataProvider } from "@/store/BotDataProvider";
import AppShell from "@/components/layout/AppShell";

clearCorruptedStorage();

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BotDataProvider>
          <ErrorBoundary label="App">
            <AppShell>
              {({ activeSection }) => (
                <Dashboard activeSection={activeSection} />
              )}
            </AppShell>
          </ErrorBoundary>
          <Toaster />
          <InstallPrompt />
        </BotDataProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
