require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const seedDefaultUsers = require('./utils/seedUsers');
const http = require('http');
const { Server } = require('socket.io');

const app = express();

// Connect to Database and seed default users
const startServer = async () => {
  await connectDB();
  await seedDefaultUsers();
  
  // Create HTTP server and attach Socket.io
  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: 'http://localhost:3000', // Your React app's URL
      methods: ['GET', 'POST'],
    },
  });

  // Store 'io' instance so controllers can access it
  app.set('socketio', io);

  // Socket.io connection logic
  io.on('connection', (socket) => {
    console.log('A user connected with socket id:', socket.id);
    
    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });

  // Init Middleware
  app.use(cors());
  app.use(express.json());

  // Define Routes
  app.use('/api/auth', require('./routes/auth.routes'));
  app.use('/api/reports', require('./routes/report.routes'));
  app.use('/api/users', require('./routes/user.routes')); // <-- We will add this

  // Health check route
  app.get('/', (req, res) => res.send('API Running'));

  const PORT = process.env.PORT || 5001;

  // Start the server
  server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
};

startServer();
