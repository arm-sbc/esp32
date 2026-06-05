import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import BlocklyComponent from './components/BlocklyComponent';
import CodeGenerator from './components/CodeGenerator';
import Simulator from './components/Simulator';
import DraggablePanel from './components/DraggablePanel';
import ApiService from './services/ApiService';

function App() {
  const [workspace, setWorkspace] = useState(null);
  const [generatedCode, setGeneratedCode] = useState('');
  const [activeTab, setActiveTab] = useState('blocks');
  const [isConnected, setIsConnected] = useState(false);
  const [isCompiling, setIsCompiling] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (message, type = 'info') => {
    setLogs(prev => [...prev, { message, type, timestamp: new Date() }]);
  };

  // Check server connection status
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const result = await ApiService.healthCheck();
        if (result.success) {
          setIsConnected(true);
          addLog('Connected to ESP32 server', 'success');
        }
      } catch (error) {
        setIsConnected(false);
        addLog('Failed to connect to ESP32 server', 'error');
      }
    };

    checkConnection();
    
    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const handleWorkspaceReady = (ws) => {
    setWorkspace(ws);
    addLog('Blockly workspace initialized', 'success');
  };

  const handleCodeGenerated = (code) => {
    setGeneratedCode(code);
    addLog('Code generated successfully', 'info');
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
  };

  const handleCompile = async () => {
    if (!generatedCode) {
      addLog('No code to compile', 'error');
      return;
    }

    setIsCompiling(true);
    addLog('Starting compilation...', 'info');

    try {
      const result = await ApiService.compileCode(generatedCode, 'esp32_sketch');
      
      if (result.success) {
        addLog('Compilation successful!', 'success');
        addLog(result.output, 'info');
      } else {
        addLog('Compilation failed: ' + result.message, 'error');
        addLog(result.error, 'error');
      }
    } catch (error) {
      addLog('Compilation error: ' + error.message, 'error');
    } finally {
      setIsCompiling(false);
    }
  };

  const handleFlash = async () => {
    if (!generatedCode) {
      addLog('No code to flash', 'error');
      return;
    }

    setIsFlashing(true);
    addLog('Starting flash process...', 'info');

    try {
      // First compile the code
      const compileResult = await ApiService.compileCode(generatedCode, 'esp32_sketch');
      
      if (!compileResult.success) {
        addLog('Compilation failed before flashing', 'error');
        setIsFlashing(false);
        return;
      }

      addLog('Code compiled, preparing to flash...', 'info');
      
      // TODO: Implement Web Serial API for actual flashing
      const flashResult = await ApiService.flashFirmware({
        code: generatedCode,
        compiled: true
      });

      if (flashResult.success) {
        addLog('Flash process initiated', 'success');
        addLog('Note: Web Serial API implementation needed for actual flashing', 'info');
      } else {
        addLog('Flash failed: ' + flashResult.message, 'error');
      }
    } catch (error) {
      addLog('Flash error: ' + error.message, 'error');
    } finally {
      setIsFlashing(false);
    }
  };

  const handleSave = async () => {
    if (!workspace || !generatedCode) {
      addLog('No project to save', 'error');
      return;
    }

    try {
      const projectData = {
        name: `ESP32_Project_${Date.now()}`,
        blocks: Blockly.Xml.domToText(Blockly.Xml.workspaceToDom(workspace)),
        code: generatedCode
      };

      const result = await ApiService.saveProject(projectData);
      
      if (result.success) {
        addLog('Project saved successfully', 'success');
        addLog(`Project ID: ${result.project.id}`, 'info');
      } else {
        addLog('Failed to save project', 'error');
      }
    } catch (error) {
      addLog('Save error: ' + error.message, 'error');
    }
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>ESP32 Visual Programming</h1>
        <div className="connection-status">
          <span className={`status-indicator ${isConnected ? 'connected' : 'disconnected'}`}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </span>
        </div>
      </header>

      <main className="main-content">
        <div className="toolbar">
          <button 
            className={`tab-button ${activeTab === 'blocks' ? 'active' : ''}`}
            onClick={() => handleTabChange('blocks')}
          >
            Blocks
          </button>
          <button 
            className={`tab-button ${activeTab === 'code' ? 'active' : ''}`}
            onClick={() => setActiveTab('code')}
          >
            Code
          </button>
          <button 
            className={`tab-button ${activeTab === 'simulator' ? 'active' : ''}`}
            onClick={() => setActiveTab('simulator')}
          >
            Simulator
          </button>
        </div>

        <div className="content-area" style={{ position: 'relative', minHeight: '500px' }}>
          {activeTab === 'blocks' && (
            <div className="blocks-workspace">
              <BlocklyComponent 
                onWorkspaceReady={handleWorkspaceReady}
                onCodeGenerated={handleCodeGenerated}
              />
            </div>
          )}

          {activeTab === 'code' && (
            <DraggablePanel 
              title="Code Generator" 
              onClose={() => setActiveTab('blocks')}
              defaultPosition={{ x: 10, y: 10 }}
            >
              <CodeGenerator code={generatedCode} />
            </DraggablePanel>
          )}

          {activeTab === 'simulator' && (
            <DraggablePanel 
              title="ESP32 Simulator" 
              onClose={() => setActiveTab('blocks')}
              defaultPosition={{ x: 10, y: 10 }}
            >
              <Simulator workspace={workspace} />
            </DraggablePanel>
          )}
        </div>

        <div className="action-bar">
          <button 
            className="action-button compile" 
            disabled={!workspace || isCompiling}
            onClick={handleCompile}
          >
            {isCompiling ? 'Compiling...' : 'Compile'}
          </button>
          <button 
            className="action-button flash" 
            disabled={!workspace || isFlashing}
            onClick={handleFlash}
          >
            {isFlashing ? 'Flashing...' : 'Flash to ESP32'}
          </button>
          <button 
            className="action-button save"
            onClick={handleSave}
          >
            Save Project
          </button>
        </div>

        {logs.length > 0 && (
          <DraggablePanel 
            title="Console Logs" 
            onClose={() => setLogs([])}
            defaultPosition={{ x: 10, y: 10 }}
          >
            <div className="logs-content">
              {logs.map((log, index) => (
                <div key={index} className={`log-entry log-${log.type}`}>
                  <span className="log-time">
                    {log.timestamp.toLocaleTimeString()}
                  </span>
                  <span className="log-message">{log.message}</span>
                </div>
              ))}
              <button onClick={() => setLogs([])} className="clear-logs">
                Clear Logs
              </button>
            </div>
          </DraggablePanel>
        )}
      </main>
    </div>
  );
}

export default App;
