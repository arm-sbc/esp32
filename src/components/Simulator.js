import React, { useState, useEffect } from 'react';
import './Simulator.css';

const Simulator = ({ workspace }) => {
  const [ledStates, setLedStates] = useState({
    '2': false,
    '4': false,
    'LED_BUILTIN': false
  });
  const [buttonStates, setButtonStates] = useState({
    '0': false,
    '1': false,
    '3': false
  });

  useEffect(() => {
    if (workspace) {
      // Listen for workspace changes to update simulation
      const changeListener = () => {
        // This is a simplified simulation
        // In a real implementation, you would parse the blocks and simulate the logic
        simulateCode();
      };

      workspace.addChangeListener(changeListener);
      return () => {
        workspace.removeChangeListener(changeListener);
      };
    }
  }, [workspace]);

  const simulateCode = () => {
    // Basic simulation - in real implementation, this would be more sophisticated
    const blocks = workspace?.getAllBlocks() || [];
    
    // Reset states
    const newLedStates = { ...ledStates };
    const newButtonStates = { ...buttonStates };

    // Simple simulation logic
    blocks.forEach(block => {
      if (block.type === 'esp32_led') {
        const pin = block.getFieldValue('PIN');
        const state = block.getFieldValue('STATE');
        newLedStates[pin] = state === 'ON';
      }
    });

    setLedStates(newLedStates);
  };

  const handleButtonPress = (pin, pressed) => {
    setButtonStates(prev => ({
      ...prev,
      [pin]: pressed
    }));
  };

  return (
    <div className="simulator-container" style={{ display: 'flex', gap: '20px', height: '100%', padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <div className="simulator-board" style={{ flex: 1, backgroundColor: '#333', borderRadius: '8px', padding: '20px', color: '#ffffff', display: 'flex', flexDirection: 'column' }}>
        <h3 style={{ marginTop: 0, color: '#ffffff', textAlign: 'center', fontFamily: 'Arial, sans-serif' }}>ESP32 Board Simulation</h3>
        <div className="board-layout" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div className="led-section" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#cccccc', fontFamily: 'Arial, sans-serif' }}>LEDs</h4>
            <div className="led-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
              {Object.entries(ledStates).map(([pin, state]) => (
                <div key={pin} className="led-item" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' }}>
                  <div 
                    className={`led-indicator ${state ? 'on' : 'off'}`}
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '50%',
                      border: '2px solid #666',
                      transition: 'all 0.3s ease',
                      backgroundColor: state ? '#ff0000' : '#222',
                      borderColor: state ? '#ff0000' : '#444',
                      boxShadow: state ? '0 0 10px #ff0000, 0 0 20px #ff0000' : 'none'
                    }}
                    title={`Pin ${pin}`}
                  />
                  <span className="led-label" style={{ fontSize: '12px', color: '#aaaaaa', fontFamily: 'Arial, sans-serif' }}>{pin}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="button-section" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h4 style={{ margin: '0 0 15px 0', color: '#cccccc', fontFamily: 'Arial, sans-serif' }}>Buttons</h4>
            <div className="button-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
              {Object.entries(buttonStates).map(([pin, pressed]) => (
                <div key={pin} className="button-item" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <button
                    className={`button-simulator ${pressed ? 'pressed' : ''}`}
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      backgroundColor: pressed ? '#444' : '#666',
                      border: '2px solid #888',
                      cursor: 'pointer',
                      transition: 'all 0.1s ease',
                      color: '#ffffff',
                      fontSize: '12px',
                      fontWeight: 'bold',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontFamily: 'Arial, sans-serif',
                      transform: pressed ? 'scale(0.95)' : 'scale(1)',
                      boxShadow: pressed ? 'inset 0 2px 4px rgba(0,0,0,0.3)' : 'none'
                    }}
                    onMouseDown={() => handleButtonPress(pin, true)}
                    onMouseUp={() => handleButtonPress(pin, false)}
                    onMouseLeave={() => handleButtonPress(pin, false)}
                    title={`Button D${pin}`}
                  >
                    D{pin}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="simulator-controls" style={{ flex: 1, backgroundColor: '#ffffff', borderRadius: '8px', padding: '20px', maxWidth: '400px', fontFamily: 'Arial, sans-serif' }}>
        <h3 style={{ marginTop: 0, color: '#333333', fontFamily: 'Arial, sans-serif' }}>Simulation Controls</h3>
        <div className="control-panel" style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
          <button 
            className="sim-button" 
            onClick={simulateCode}
            style={{
              padding: '10px 20px',
              border: 'none',
              backgroundColor: '#2196f3',
              color: '#ffffff',
              borderRadius: '4px',
              cursor: 'pointer',
              fontFamily: 'Arial, sans-serif'
            }}
          >
            Run Simulation
          </button>
          <button 
            className="sim-button" 
            onClick={() => {
              setLedStates({
                '2': false,
                '4': false,
                'LED_BUILTIN': false
              });
              setButtonStates({
                '0': false,
                '1': false,
                '3': false
              });
            }}
            style={{
              padding: '10px 20px',
              border: 'none',
              backgroundColor: '#2196f3',
              color: '#ffffff',
              borderRadius: '4px',
              cursor: 'pointer',
              fontFamily: 'Arial, sans-serif'
            }}
          >
            Reset
          </button>
        </div>
        
        <div className="simulation-info" style={{ borderTop: '1px solid #eee', paddingTop: '20px' }}>
          <h4 style={{ marginTop: 0, color: '#333333', fontSize: '16px', fontFamily: 'Arial, sans-serif' }}>Current States</h4>
          <div className="state-display" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <div className="state-section" style={{ backgroundColor: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
              <h5 style={{ margin: '0 0 10px 0', color: '#555555', fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>LED States:</h5>
              {Object.entries(ledStates).map(([pin, state]) => (
                <div key={pin} className="state-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontSize: '12px', fontFamily: 'Arial, sans-serif' }}>
                  <span className="state-label" style={{ color: '#666666', fontFamily: 'Arial, sans-serif' }}>Pin {pin}:</span>
                  <span className={`state-value ${state ? 'on' : 'off'}`} style={{ fontWeight: 'bold', color: state ? '#4caf50' : '#f44336', fontFamily: 'Arial, sans-serif' }}>
                    {state ? 'ON' : 'OFF'}
                  </span>
                </div>
              ))}
            </div>
            
            <div className="state-section" style={{ backgroundColor: '#f5f5f5', padding: '10px', borderRadius: '4px' }}>
              <h5 style={{ margin: '0 0 10px 0', color: '#555555', fontSize: '14px', fontFamily: 'Arial, sans-serif' }}>Button States:</h5>
              {Object.entries(buttonStates).map(([pin, pressed]) => (
                <div key={pin} className="state-item" style={{ display: 'flex', justifyContent: 'space-between', padding: '3px 0', fontSize: '12px', fontFamily: 'Arial, sans-serif' }}>
                  <span className="state-label" style={{ color: '#666666', fontFamily: 'Arial, sans-serif' }}>Button D{pin}:</span>
                  <span className={`state-value ${pressed ? 'pressed' : 'released'}`} style={{ fontWeight: 'bold', color: pressed ? '#4caf50' : '#f44336', fontFamily: 'Arial, sans-serif' }}>
                    {pressed ? 'PRESSED' : 'RELEASED'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulator;
