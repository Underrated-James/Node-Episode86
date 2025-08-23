const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const { error } = require('console');
const movie = require('../Models/movieModel')
dotenv.config({path: '../config.env'});

//connect to db 
mongoose.connect(process.env.CONN_STR)
  .then(() => console.log("DB connect successfully"))
  .catch(err => console.error(err));

//movie data path to variable
const movies = JSON.parse(fs.readFileSync(`${__dirname}/movies.json`, 'utf-8'));


//delete existing movie documents from collection 
const deleteMovies = async() => {
    try {
        await movie.deleteMany();
        console.log("data success deleted")
    } catch (error) {
        console.log(error.message)
    }
}

//inserting movie array to db 
const importMovies = async() => {
    try {
        await movie.create(movies)
        console.log("data inserted successfully")
    } catch (error) {
        console.log(error.message)
    }
}

if(process.argv[2] === '--import'){
    importMovies();
}
if(process.argv[2] === '--delete'){
    deleteMovies();
}