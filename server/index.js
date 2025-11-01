const express = require('express');
const cors = require('cors');
const multer = require('multer');
const csvParser = require('csv-parser');
const fs = require('fs');
const path = require('path');
const { signup, login, verifyToken } = require('./auth');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }

  req.userId = decoded.userId;
  next();
};

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + '-' + file.originalname);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
      cb(null, true);
    } else {
      cb(new Error('Only CSV files are allowed'));
    }
  }
});

// Helper function to process CSV file
const processCSV = (filePath) => {
  return new Promise((resolve, reject) => {
    const results = [];
    let headers = [];
    let rowCount = 0;
    
    fs.createReadStream(filePath)
      .pipe(csvParser())
      .on('headers', (headerList) => {
        headers = headerList;
      })
      .on('data', (data) => {
        rowCount++;
        if (rowCount <= 1000) {
          // Store first 1000 rows for preview
          results.push(data);
        }
      })
      .on('end', () => {
        resolve({
          data: results,
          headers: headers,
          totalRows: rowCount,
          previewRows: results.length
        });
      })
      .on('error', (error) => {
        reject(error);
      });
  });
};

// Helper function to calculate statistics
const calculateStats = (data, headers) => {
  const stats = {};
  
  headers.forEach(header => {
    const allValues = data.map(row => {
      const val = row[header];
      // Try to parse as number
      const numVal = parseFloat(val);
      if (!isNaN(numVal) && isFinite(numVal) && val !== null && val !== '' && String(val).trim() !== '') {
        return numVal;
      }
      return null;
    });
    
    const values = allValues.filter(v => v !== null);
    const numericPercentage = allValues.length > 0 ? values.length / allValues.length : 0;
    
    // Classify as numeric only if at least 70% of values are numeric and we have enough numeric values
    // Also check if there are many unique values (high cardinality suggests numeric)
    const uniqueValues = new Set(allValues.filter(v => v !== null && v !== '')).size;
    const isLikelyNumeric = values.length > 0 && numericPercentage >= 0.7 && 
                           (uniqueValues > 10 || (values.length > 5 && uniqueValues / values.length > 0.5));
    
    if (isLikelyNumeric) {
      const sorted = [...values].sort((a, b) => a - b);
      stats[header] = {
        type: 'numeric',
        count: values.length,
        min: sorted[0],
        max: sorted[sorted.length - 1],
        sum: values.reduce((a, b) => a + b, 0),
        mean: values.reduce((a, b) => a + b, 0) / values.length,
        median: sorted.length % 2 === 0
          ? (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2
          : sorted[Math.floor(sorted.length / 2)]
      };
    } else {
      // String/categorical data
      const valueCounts = {};
      data.forEach(row => {
        const val = row[header];
        valueCounts[val] = (valueCounts[val] || 0) + 1;
      });
      
      stats[header] = {
        type: 'categorical',
        count: data.length,
        uniqueValues: Object.keys(valueCounts).length,
        topValues: Object.entries(valueCounts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 10)
          .map(([value, count]) => ({ value, count }))
      };
    }
  });
  
  return stats;
};

// Auth Routes
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    const result = await signup(name, email, password);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    const result = await login(email, password);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(401).json({ error: error.message });
  }
});

app.get('/api/auth/verify', authenticateToken, (req, res) => {
  res.json({ success: true, message: 'Token is valid' });
});

// Protected Routes
app.post('/api/upload', authenticateToken, upload.single('csvFile'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const filePath = req.file.path;
    const processed = await processCSV(filePath);
    
    // Calculate statistics on preview data
    const stats = calculateStats(processed.data, processed.headers);
    
    // Clean up file after processing
    setTimeout(() => {
      fs.unlink(filePath, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }, 10000); // Delete after 10 seconds
    
    res.json({
      success: true,
      data: processed.data,
      headers: processed.headers,
      totalRows: processed.totalRows,
      previewRows: processed.previewRows,
      stats: stats,
      fileName: req.file.originalname
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

