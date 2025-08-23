// controllers/movieController.js
const Movie = require('../Models/movieModel')
const qs = require('qs');
const ApiFeatures = require('../Utils/ApiFeatures')


//aggregation pipeline $unwind & $project
exports.getMovieByGenre = async (req, res) => {
  try {
    const genre = req.params.genre;
    const data = await Movie.aggregate([
      { $unwind: "$genres" },
      {
        $group: {
          _id: "$genres",
          movieCount: { $sum: 1 },
          movies: { $push: "$name" }
        }
      },
      { $sort: { movieCount: -1 } }, // optional alphabetical sort
      { $match: {_id: genre}}
    ]);

    res.json({
      status: "success",
      count: data.length,
      data
    });
  } catch (err) {
    res.status(500).json({ status: "error", message: err.message });
  }
};






//aliasing Route
exports.aliasTopRated = (req, res, next) => {
  // Convert to a plain object before modifying
  req.query = {
    ...req.query,
    sort: '-ratings',
    limit: '7'
  };

  console.log('✅ Alias middleware triggered: Top Rated');
  console.log('🎯 Alias-modified req.query:', req.query);
  next();
};

//aggregation pipeline $match & $group
exports.getMovieStats = async (req, res) => {
  try {
    const stats = await Movie.aggregate([
      // Stage 1: Filter by rating >= 4.5 and valid release field
      { 
        $match: { 
          ratings: { $gte: 4.5 },
          release: { $exists: true, $ne: null }
        } 
      },

      // Stage 2: Group by YEAR and GENRE (ensure release is converted to a Date)
      {
        $group: {
          _id: { 
            year: { $year: { $toDate: "$release" } }, 
            genre: "$genre"
          },
          avgRating: { $avg: "$ratings" },
          avgPrice: { $avg: "$price" },
          minPrice: { $min: "$price" },
          maxPrice: { $max: "$price" },
          totalPrice: { $sum: "$price" },
          movieCount: { $sum: 1 }
        }
      },

      // Stage 3: Sort by year ascending, then genre alphabetically
      { $sort: { "_id.year": 1, "_id.genre": 1 } }
    ]);

    res.status(200).json({
      status: 'success',
      data: stats
    });

  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};













exports.getAllMovies = async (req, res) => {
  try {
    console.log('🎯 Final query received in getAllMovies:', req.query);


    const parsedQuery = qs.parse(req.originalUrl.split('?')[1] || '');
    const features = new ApiFeatures(Movie.find(), parsedQuery)
    .filter()
    .sort()
    .limitFields()
    .paginate();


    const movies = await features.query;

    res.status(200).json({
      status: 'success',
      results: movies.length,
      currentPage: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 10,
      data: { movies }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
};




exports.getMovieById = async (req, res) => {

  try {
    const movie = await Movie.findOne({ _id: req.params.id });

    if(movie.release > Date.now()){
      return res.status(200).json({
        status: "success",
        message: "Movie is coming soon"
      })
    }

    if(!movie){
      return res.status(404).json({
        status: "fail",
        message: "Movie not Found"
      })
    }

    res.status(200).json({
      status: "success",
      data: {movie}
    });
    
  } catch (error) {
    res.status(404).json({
      status: "fail",
      message: error.message
    })
  } 
};

exports.addNewMovie = async (req, res) => {
  try {
    const movie = await Movie.create(req.body);

    res.status(201).json({
      status: "success",
      data: {
        movie
      }
    })
  } catch (error) {
     res.status(400).json({
      status: "Error Occur",
      message: error.message
    });
   
};
};

exports.updateMovie = async (req, res) => {
  try {
    const updateMovie = await Movie.findByIdAndUpdate(req.params.id, req.body, {new: true, runValidators: true});
    res.status(200).json({
    status: "success",
    data: {
      movie: updateMovie
    }
  })} catch (error) {
    res.status(404).json({
      status: "fail",
      message: error.message
    })
  }
};

exports.deleteMovie = async (req, res) => {
  try {
    const movieDelete = await Movie.findByIdAndDelete(req.params.id);
    if(!movieDelete){
      return res.status(404).json({
        status: "fail",
        message: "Movie not found"
      })
    }
    res.status(200).json({
      status: "success",
      data: movieDelete,
      message: `Movie ${movieDelete.name} has been deleted`
    });
  } catch (error) {
    res.status(500).json({
      status: "Error",
      message: error.message
    })
  }
};

// controllers/movieController.js
exports.validateBody = (req, res, next) => {
    if (!req.body || Object.keys(req.body).length === 0) {
        return res.status(400).json({
            status: "fail",
            message: "Request body cannot be empty"
        });
    }
    next();
}

 
exports.validatePatchBody = (req, res, next) => {
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({
      status: "fail",
      message: "No data provided for update"
    });
  }

  const allowedFields = ['name', 'duration', 'release'];
  const incomingFields = Object.keys(req.body);

  const invalidFields = incomingFields.filter(field => !allowedFields.includes(field));

  if (invalidFields.length > 0) {
    return res.status(400).json({
      status: "fail",
      message: `Invalid field(s): ${invalidFields.join(', ')}. Only name, duration, and release are allowed.`
    });
  }

  next();
};



