// app.js

const express = require('express');
const morgan = require('morgan');
const path = require('path');

const MovieRouter = require('./Routes/RoutesMovie');
//Custom Error Class
const CustomError = require('./Utils/CustomError');
//gloqbal error handling middleware
const errorController = require('./Controllers/errorController');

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

//Route Using MovieRouter
app.use('/movies', MovieRouter);
//Default Route for undefined routes - 404 

app.all('*', (req, res, next) => {
  // res.status(404).json({
  //   message: `Can't find ${req.originalUrl} on this server!`,
  //   status: "fail "
  // })
  // const err = new Error(`Can't find ${req.originalUrl} on this server!`);
  // err.status = 'fail';
  // err.statusCode = 404;
  // next(err); // forward to global error handling middleware
  const err = new CustomError(`Can't find ${req.originalUrl} on this server!`, 404);
  next(err); // forward to global error handling middleware
});

// Global Error Handling Middleware
// Global Error Handling Middleware
app.use(errorController);


module.exports = app;
