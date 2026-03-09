import { useState } from 'react';
import { AppProvider } from './hooks/useAppContext';
import { MainView } from './components/main/MainView';
import { JournalView } from './components/journal/JournalView';
import { SettingsView } from './components/settings/SettingsView';
import { BottomNav } from './components/layout/BottomNav';

function App() {
  const [activeTab, setActiveTab] = useState('main');

  const renderView = () => {
    switch (activeTab) {
      case 'main': return <MainView />;
      case 'journal': return <JournalView />;
      case 'settings': return <SettingsView />;
      default: return <MainView />;
    }
  };

  return (
    <AppProvider>
      <main className="flex-1 pb-20">
        {renderView()}
      </main>
      <BottomNav activeTab={activeTab} setActiveTab={setActiveTab} />
    </AppProvider>
  );
}

export default App;
