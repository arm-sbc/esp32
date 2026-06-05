import React, { useEffect, useRef, useState } from 'react';
import * as Blockly from 'blockly';
import './BlocklyComponent.css';

const BlocklyComponent = ({ onWorkspaceReady, onCodeGenerated }) => {
  const blocklyDiv = useRef(null);
  const workspace = useRef(null);
  const [code, setCode] = useState('');

  // Define custom ESP32 blocks
  const defineCustomBlocks = () => {
    // Check if Blockly is properly loaded
    if (!Blockly || !Blockly.Blocks) {
      console.error('Blockly is not properly loaded');
      return;
    }

    // Digital Write Block
    Blockly.Blocks['esp32_digital_write'] = {
      init: function() {
        this.appendDummyInput()
          .appendField("Digital Write")
          .appendField(new Blockly.FieldDropdown([["D2", "2"], ["D3", "3"], ["D4", "4"], ["D5", "5"], ["D6", "6"], ["D7", "7"], ["D8", "8"], ["D9", "9"]]), "PIN");
        this.appendDummyInput()
          .appendField(new Blockly.FieldDropdown([["HIGH", "HIGH"], ["LOW", "LOW"]]), "STATE");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(230);
        this.setTooltip("Set digital pin to HIGH or LOW");
      }
    };

    // Digital Read Block
    Blockly.Blocks['esp32_digital_read'] = {
      init: function() {
        this.appendDummyInput()
          .appendField("Digital Read")
          .appendField(new Blockly.FieldDropdown([["D2", "2"], ["D3", "3"], ["D4", "4"], ["D5", "5"], ["D6", "6"], ["D7", "7"], ["D8", "8"], ["D9", "9"]]), "PIN");
        this.setOutput(true, "Boolean");
        this.setColour(230);
        this.setTooltip("Read digital pin state");
      }
    };

    // Delay Block
    Blockly.Blocks['esp32_delay'] = {
      init: function() {
        this.appendDummyInput()
          .appendField("Delay")
          .appendField(new Blockly.FieldNumber("1000", 0), "TIME")
          .appendField("ms");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(160);
        this.setTooltip("Wait for specified milliseconds");
      }
    };

    // LED On/Off Block
    Blockly.Blocks['esp32_led'] = {
      init: function() {
        this.appendDummyInput()
          .appendField("LED")
          .appendField(new Blockly.FieldDropdown([["On", "ON"], ["Off", "OFF"]]), "STATE")
          .appendField("on pin")
          .appendField(new Blockly.FieldDropdown([["D2", "2"], ["D4", "4"], ["LED_BUILTIN", "LED_BUILTIN"]]), "PIN");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(20);
        this.setTooltip("Turn LED on or off");
      }
    };

    // Button Read Block
    Blockly.Blocks['esp32_button'] = {
      init: function() {
        this.appendDummyInput()
          .appendField("Button")
          .appendField(new Blockly.FieldDropdown([["D0", "0"], ["D1", "1"], ["D3", "3"]]), "PIN")
          .appendField("is");
        this.appendDummyInput()
          .appendField(new Blockly.FieldDropdown([["Pressed", "PRESSED"], ["Released", "RELEASED"]]), "STATE");
        this.setOutput(true, "Boolean");
        this.setColour(230);
        this.setTooltip("Read button state");
      }
    };

    // Serial Print Block
    Blockly.Blocks['esp32_serial_print'] = {
      init: function() {
        this.appendValueInput("TEXT")
          .setCheck("String")
          .appendField("Serial Print");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(160);
        this.setTooltip("Print text to serial monitor");
      }
    };

    // If Block
    Blockly.Blocks['esp32_if'] = {
      init: function() {
        this.appendValueInput("CONDITION")
          .setCheck("Boolean")
          .appendField("if");
        this.appendStatementInput("DO")
          .appendField("do");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(210);
        this.setTooltip("Execute statements if condition is true");
      }
    };

    // While Loop Block
    Blockly.Blocks['esp32_while'] = {
      init: function() {
        this.appendValueInput("CONDITION")
          .setCheck("Boolean")
          .appendField("while");
        this.appendStatementInput("DO")
          .appendField("do");
        this.setPreviousStatement(true, null);
        this.setNextStatement(true, null);
        this.setColour(290);
        this.setTooltip("Execute statements while condition is true");
      }
    };

    // Custom code generators - no dependency on Blockly.JavaScript
    const generateCodeForBlock = (block) => {
      switch (block.type) {
        case 'esp32_digital_write':
          const pin = block.getFieldValue('PIN');
          const state = block.getFieldValue('STATE');
          return `digitalWrite(${pin}, ${state});\n`;
        
        case 'esp32_digital_read':
          const readPin = block.getFieldValue('PIN');
          return `digitalRead(${readPin})`;
        
        case 'esp32_delay':
          const time = block.getFieldValue('TIME');
          return `delay(${time});\n`;
        
        case 'esp32_led':
          const ledPin = block.getFieldValue('PIN');
          const ledState = block.getFieldValue('STATE');
          const digitalWriteState = ledState === 'ON' ? 'HIGH' : 'LOW';
          return `digitalWrite(${ledPin}, ${digitalWriteState});\n`;
        
        case 'esp32_button':
          const buttonPin = block.getFieldValue('PIN');
          const buttonState = block.getFieldValue('STATE');
          const condition = buttonState === 'PRESSED' ? 'LOW' : 'HIGH';
          return `digitalRead(${buttonPin}) == ${condition}`;
        
        case 'esp32_serial_print':
          // For text input, we'll handle this in the main generator
          return `Serial.println("Hello World");\n`;
        
        case 'esp32_if':
          // Handle if statements in main generator
          return '';
        
        case 'esp32_while':
          // Handle while statements in main generator
          return '';
        
        default:
          return '';
      }
    };
  };

  const generateArduinoCode = (workspace) => {
    let code = '// Auto-generated ESP32 Arduino code\n\n';
    code += 'void setup() {\n';
    code += '  // Initialize serial communication\n';
    code += '  Serial.begin(115200);\n';
    code += '  \n';
    code += '  // Initialize pins\n';
    
    // Get all blocks to determine pin initialization
    const blocks = workspace.getAllBlocks();
    const pins = new Set();
    
    blocks.forEach(block => {
      if (block.type === 'esp32_digital_write' || block.type === 'esp32_led') {
        pins.add(block.getFieldValue('PIN'));
      } else if (block.type === 'esp32_digital_read' || block.type === 'esp32_button') {
        pins.add(block.getFieldValue('PIN'));
      }
    });
    
    pins.forEach(pin => {
      code += `  pinMode(${pin}, OUTPUT);\n`;
    });
    
    code += '}\n\n';
    code += 'void loop() {\n';
    
    // Generate main code from blocks using custom generator
    const topBlocks = workspace.getTopBlocks();
    topBlocks.forEach(block => {
      code += generateCodeForBlock(block);
    });
    
    code += '}\n';
    
    return code;
  };

  useEffect(() => {
    if (blocklyDiv.current) {
      // Check if Blockly is properly loaded
      if (!Blockly || typeof Blockly.inject !== 'function') {
        console.error('Blockly is not properly loaded');
        return;
      }

      // Define custom blocks before initializing workspace
      defineCustomBlocks();

      // Initialize Blockly workspace
      const toolbox = {
        "kind": "categoryToolbox",
        "contents": [
          {
            "kind": "category",
            "name": "ESP32 GPIO",
            "colour": 230,
            "cssclass": "esp32-gpio",
            "contents": [
              {
                "kind": "block",
                "type": "esp32_digital_write"
              },
              {
                "kind": "block",
                "type": "esp32_digital_read"
              },
              {
                "kind": "block",
                "type": "esp32_led"
              },
              {
                "kind": "block",
                "type": "esp32_button"
              }
            ]
          },
          {
            "kind": "category",
            "name": "Control",
            "colour": 210,
            "cssclass": "control",
            "contents": [
              {
                "kind": "block",
                "type": "esp32_if"
              },
              {
                "kind": "block",
                "type": "esp32_while"
              },
              {
                "kind": "block",
                "type": "controls_repeat_ext",
                "inputs": {
                  "TIMES": {
                    "name": "TIMES",
                    "type": "input_value",
                    "shadow": {
                      "type": "math_number",
                      "fields": {
                        "NUM": 3
                      }
                    }
                  }
                }
              }
            ]
          },
          {
            "kind": "category",
            "name": "Logic",
            "colour": 290,
            "cssclass": "logic",
            "contents": [
              {
                "kind": "block",
                "type": "logic_operation"
              },
              {
                "kind": "block",
                "type": "logic_compare"
              },
              {
                "kind": "block",
                "type": "logic_boolean"
              }
            ]
          },
          {
            "kind": "category",
            "name": "Math",
            "colour": 160,
            "contents": [
              {
                "kind": "block",
                "type": "math_number"
              },
              {
                "kind": "block",
                "type": "math_arithmetic"
              }
            ]
          },
          {
            "kind": "category",
            "name": "Text",
            "colour": 330,
            "cssclass": "text",
            "contents": [
              {
                "kind": "block",
                "type": "text"
              },
              {
                "kind": "block",
                "type": "text_join"
              }
            ]
          },
          {
            "kind": "category",
            "name": "ESP32 Functions",
            "colour": 20,
            "cssclass": "esp32-functions",
            "contents": [
              {
                "kind": "block",
                "type": "esp32_delay"
              },
              {
                "kind": "block",
                "type": "esp32_serial_print"
              }
            ]
          }
        ]
      };

      workspace.current = Blockly.inject(blocklyDiv.current, {
        toolbox: toolbox,
        grid: {
          spacing: 20,
          length: 3,
          colour: '#ccc',
          snap: true
        },
        zoom: {
          controls: true,
          wheel: true,
          startScale: 1.0,
          maxScale: 3,
          minScale: 0.3,
          scaleSpeed: 1.2
        },
        trashcan: true
      });

      // Fix text visibility and block colors after initialization
      setTimeout(() => {
        const fixBlocklyTextAndColors = () => {
          // Fix text elements
          const textElements = document.querySelectorAll('.blocklyText, .blocklyText text, .blocklyText tspan, .blockly-field-text text, .blockly-field-label text');
          textElements.forEach(el => {
            el.style.fill = '#000000';
            el.style.color = '#000000';
            el.setAttribute('fill', '#000000');
            el.setAttribute('color', '#000000');
          });

          // Remove forced white backgrounds from blocks
          const blockElements = document.querySelectorAll('.blocklyDraggable > rect, .blocklyBlockCanvas .blocklyDraggable rect');
          blockElements.forEach(el => {
            // Remove any forced white fill to restore block colors
            if (el.style.fill === 'white' || el.style.fill === '#ffffff') {
              el.style.fill = '';
            }
            if (el.getAttribute('fill') === 'white' || el.getAttribute('fill') === '#ffffff') {
              el.removeAttribute('fill');
            }
          });
        };

        // Apply fixes immediately and periodically
        fixBlocklyTextAndColors();
        setInterval(fixBlocklyTextAndColors, 1000);
      }, 500);

      // Notify parent component that workspace is ready
      if (onWorkspaceReady) {
        onWorkspaceReady(workspace.current);
      }

      // Add change listener to generate code
      const changeListener = () => {
        const arduinoCode = generateArduinoCode(workspace.current);
        setCode(arduinoCode);
        if (onCodeGenerated) {
          onCodeGenerated(arduinoCode);
        }
      };

      workspace.current.addChangeListener(changeListener);

      // Generate initial code
      changeListener();

      return () => {
        if (workspace.current) {
          workspace.current.removeChangeListener(changeListener);
          workspace.current.dispose();
        }
      };
    }
  }, []); // Empty dependency array - run only once

  return (
    <div className="blockly-workspace">
      <div ref={blocklyDiv} className="blockly-div" />
    </div>
  );
};

export default BlocklyComponent;
