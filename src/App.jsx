import React from 'react';
import { useAI } from './hooks/useAI';
import { useChat } from './hooks/useChat';
import { useDocument } from './hooks/useDocument';
import { useRecording } from './hooks/useRecording';

import HistorySidebar from './components/HistorySidebar';
import ModesSidebar from './components/ModesSidebar';
import ModeHeader from './components/ModeHeader';
import ChatArea from './components/ChatArea';
import LoadingScreen from './components/LoadingScreen';

import './App.css'; 

function App() {
  const useAIProps = useAI();
  const useChatProps = useChat();
  const useDocumentProps = useDocument();
  const useRecordingProps = useRecording();

  React.useEffect(() => {
    useDocumentProps.clearDocument();
  }, [useChatProps.currentSession?.id]);

  if (!useAIProps.ready) {
    return <LoadingScreen progress={useAIProps.loadingProgress} />;
  }

  return (
    <div className="app-container">
      <HistorySidebar 
        sessions={useChatProps.sessions}
        currentSessionId={useChatProps.currentSession?.id}
        setCurrentSessionId={useChatProps.setCurrentSessionId}
        createChat={useChatProps.createSession}
        deleteChat={useChatProps.deleteSession}
      />
      
      <main className="main-content">
        <ModeHeader 
          currentModeId={useChatProps.currentSession?.mode}
          isModelReady={useAIProps.ready}
        />
        <ChatArea 
          session={useChatProps.currentSession}
          addMessage={useChatProps.addMessage}
          updateLastMessage={useChatProps.updateLastMessage}
          useAIProps={useAIProps}
          useDocumentProps={useDocumentProps}
          useRecordingProps={useRecordingProps}
        />
      </main>

      <ModesSidebar 
        currentModeId={useChatProps.currentSession?.mode}
        setMode={useChatProps.setMode}
      />
    </div>
  );
}

export default App;
