// app.js

const express = require('express');
const morgan = require('morgan');
const path = require('path');

const MovieRouter = require('./Routes/RoutesMovie');

const app = express();

// Custom logger middleware
const logger = (req, res, next) => {
  console.log('Custom middleware executed');
  next();
};

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(logger);
app.use((req, res, next) => {
  req.requestTime = new Date().toISOString();
  next();
});

// Routes
app.get('/', (req, res) => {
  res.status(200).json({ message: 'Hello, world', status: 200 });
});

app.use('/movies', MovieRouter);

module.exports = app;
