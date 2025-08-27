const express = require('express');
const movieController = require('../Controllers/movieController');

const router = express.Router();


//Aggregation Pipeline match & group
router.route('/movie-stats').get(movieController.getMovieStats);

//Aggregation Pipeline unwind & project
router.route('/movies-by-genre/:genre').get(movieController.getMovieByGenre);


//aliasing Route
router
  .route('/top-rated')
  .get(movieController.aliasTopRated, movieController.getAllMovies);


router
  .route('/')
  .get(movieController.getAllMovies)
  .post(movieController.validateBody, movieController.addNewMovie); // for POST

router
  .route('/:id')
  .get(movieController.getMovieById)
  .patch(movieController.validateBody, movieController.updateMovie) // ✅ PATCH validator here
  .delete(movieController.deleteMovie);

module.exports = router;
