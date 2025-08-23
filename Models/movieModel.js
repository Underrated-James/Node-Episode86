const mongoose = require('mongoose');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid'); // Import UUID generator
const { error } = require('console');

const movieSchema = new mongoose.Schema({
  name: { 
    type: String, 
    required: [true, 'Movie name is required'], 
    unique: true,
    trim: true 
  },
  release: { 
    type: Date, 
    required: [true, 'Release year is required']
  },
  duration: { 
    type: Number, 
    required: [true, 'Duration is required'] 
  },
  ratings: { 
    type: Number, 
    required: [true, 'Ratings is required'] 
  },
  totalRatings: {
    type: Number,
    required: [true, 'Total Ratings is required']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true
  },
  createdAt: {
    type: Date,
    required: [true, 'Created date is required']
  },
  genre:{
    type: String,
    required: [true, 'Genre is required']
  },
  directors: {
    type: String,
    required: [true, 'Directors is required']
  },
  coverImage: {
    type: String,
    required: [true, 'Movie Image is required']
  },
  actors: {
    type: String,
    required: [true, 'Description is required']
  },
  price: {
    type: Number,
    required: [true, 'Description is required']
  },
  createdBy: String
});

// Virtual property for duration in "Xh Ym" format
movieSchema.virtual('durationFormatted').get(function () {
  if (!this.duration) return null; // if duration is missing
  const hours = Math.floor(this.duration / 60);
  const minutes = this.duration % 60;
  return `${hours}h ${minutes}m`;
});

// Optional: Automatically convert _id to id in JSON output
movieSchema.set('toJSON', {
  virtuals: true,
  versionKey: false, // removes __v
  transform: (_, ret) => {
    ret.id = ret.id || ret._id?.toString(); // fallback to _id if id missing
    delete ret._id;
  }
});

movieSchema.pre('save', function(next){
  console.log(this);
  next();
})

//executed before the document save in database
//save()  or create()
//insertMany, findbyIdandupdate will not work
movieSchema.pre('save', function(next) {
  this.createdBy = 'QUINS';
  next();
})

movieSchema.post('save', function(doc, next) {
  const logsDir = path.join(__dirname, '../Logs');
  const logPath = path.join(logsDir, 'log.txt'); 

  // create Logs folder if it doesn't exist
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true }); // ✅ ensures nested dirs too
  } 

  const content = `A new movie document with name ${doc.name} has been created by ${doc.createdBy}\n`; 
  
  // ✅ use logPath instead of hardcoded string
  fs.writeFileSync(logPath, content, { flag: 'a' });  

  next(); // ✅ call next to avoid hanging
});

movieSchema.pre(/^find/, function(next) {
  this.find({ release: { $lte: Date.now() } }); // modify query before execution
  this.startTime = Date.now()
  next();
});

const path = require('path'); // add this at top with your other imports

movieSchema.pre(/^find/, function(next) {
  this.find({ release: { $lte: Date.now() } }); 
  this.endTime = Date.now();

  const logsDir = path.join(__dirname, '../Logs');
  const logPath = path.join(logsDir, 'log.txt');

  // Ensure Logs folder exists
  if (!fs.existsSync(logsDir)) {
    fs.mkdirSync(logsDir, { recursive: true });
  }

  const content = `Query took ${this.endTime - this.startTime} milliseconds to fetch the documents.\n`;

  fs.writeFileSync(logPath, content, { flag: 'a' }); // ✅ safe path

  next();
});




const Movie = mongoose.model('Movie', movieSchema);

module.exports = Movie;
