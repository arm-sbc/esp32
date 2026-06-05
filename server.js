const express = require('express');
const cors = require('cors');
const path = require('path');
const { spawn } = require('child_process');
const fs = require('fs').promises;
const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'build')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'ESP32 Visual Programming Server is running',
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// Arduino CLI compilation endpoint
app.post('/api/compile', async (req, res) => {
  try {
    const { code, projectName } = req.body;
    
    // Create temporary project directory
    const projectDir = `/tmp/${projectName || 'esp32_project'}_${Date.now()}`;
    await fs.mkdir(projectDir, { recursive: true });
    
    // Write the Arduino sketch
    const sketchPath = path.join(projectDir, `${projectName || 'sketch'}.ino`);
    await fs.writeFile(sketchPath, code);
    
    // Run Arduino CLI compilation
    const compileProcess = spawn('arduino-cli', [
      'compile',
      '--fqbn', 'esp32:esp32:esp32',
      sketchPath
    ]);
    
    let output = '';
    let error = '';
    
    compileProcess.stdout.on('data', (data) => {
      output += data.toString();
    });
    
    compileProcess.stderr.on('data', (data) => {
      error += data.toString();
    });
    
    compileProcess.on('close', (code) => {
      // Clean up temporary directory
      fs.rm(projectDir, { recursive: true, force: true }).catch(console.error);
      
      if (code === 0) {
        res.json({
          success: true,
          output: output,
          message: 'Compilation successful'
        });
      } else {
        res.status(400).json({
          success: false,
          error: error,
          message: 'Compilation failed'
        });
      }
    });
    
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
      message: 'Server error during compilation'
    });
  }
});

// Flash firmware endpoint (placeholder for Web Serial implementation)
app.post('/api/flash', (req, res) => {
  res.json({
    success: true,
    message: 'Flash endpoint ready for Web Serial implementation'
  });
});

// Save project endpoint
app.post('/api/projects', async (req, res) => {
  try {
    const { name, blocks, code } = req.body;
    const projectData = {
      id: Date.now().toString(),
      name,
      blocks,
      code,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    // In production, save to database
    // For now, save to file
    const projectsDir = path.join(__dirname, 'projects');
    await fs.mkdir(projectsDir, { recursive: true });
    await fs.writeFile(
      path.join(projectsDir, `${projectData.id}.json`),
      JSON.stringify(projectData, null, 2)
    );
    
    res.json({
      success: true,
      project: projectData
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Get projects endpoint
app.get('/api/projects', async (req, res) => {
  try {
    const projectsDir = path.join(__dirname, 'projects');
    const files = await fs.readdir(projectsDir);
    const projects = [];
    
    for (const file of files) {
      if (file.endsWith('.json')) {
        const data = await fs.readFile(path.join(projectsDir, file), 'utf8');
        projects.push(JSON.parse(data));
      }
    }
    
    res.json({
      success: true,
      projects
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

// Serve React app for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`ESP32 Visual Programming Server running on port ${PORT}`);
});
